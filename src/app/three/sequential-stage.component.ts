import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  PLATFORM_ID,
  afterNextRender,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { NavigationEnd, Router } from '@angular/router';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  PORTFOLIO_CHAPTERS,
  THEME_PALETTES,
  type StageQualityProfile,
  resolveStageQualityProfile,
  shouldResizeWebGLCanvas,
} from '../core/portfolio-stage.config';
import { computeCalibratedStationProgress, computeSequentialCameraPose } from './stage-spline';
import { Theme } from '../services/theme';
import { ScrollService } from '../services/scroll';
import { StageBridgeService } from '../services/stage-bridge';
import {
  createGlowSpriteTexture,
  createMachinedSurfaceTexture,
  createRunwayGridTexture,
  createSkyDome,
} from './stage-textures';
import {
  buildAllAnimatronicStations,
  createRunwayAtmosphere,
  createSharedStageMaterials,
  syncSharedMaterialsPalette,
  type AnimatronicStation,
} from './animatronic-stations';
import { getVisitAtmosphere } from '../utils/inaka-easter-egg';

@Component({
  selector: 'app-sequential-stage',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="stage-canvas-shell transition-opacity duration-500"
      [class.opacity-0]="!visible()"
      [class.opacity-100]="visible()"
      aria-hidden="true"
    >
      <canvas #canvas class="w-full h-full block"></canvas>
    </div>
  `,
  styles: [
    `
      :host {
        display: contents;
      }
    `,
  ],
})
export class SequentialStageComponent implements OnDestroy {
  private readonly canvasRef = viewChild<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);
  private readonly ngZone = inject(NgZone);
  private readonly theme = inject(Theme);
  private readonly scrollService = inject(ScrollService);
  private readonly bridge = inject(StageBridgeService);
  private readonly router = inject(Router);

  readonly visible = signal(false);

  private destroyed = false;
  private rafId = 0;
  private paused = false;
  private unsubScroll: (() => void) | null = null;
  private unsubRouter: { unsubscribe: () => void } | null = null;
  private unsubThemePainter: (() => void) | null = null;
  private resizeTimer: ReturnType<typeof setTimeout> | null = null;
  private onHomeRoute = true;

  private renderer: THREE.WebGLRenderer | null = null;
  private scene: THREE.Scene | null = null;
  private camera: THREE.PerspectiveCamera | null = null;

  private stations: AnimatronicStation[] = [];
  private skyHandle: ReturnType<typeof createSkyDome> | null = null;
  private runwayHandle: ReturnType<typeof createRunwayAtmosphere> | null = null;
  private mats: ReturnType<typeof createSharedStageMaterials> | null = null;
  private machinedTexDark: THREE.CanvasTexture | null = null;
  private machinedTexLight: THREE.CanvasTexture | null = null;
  private gridTexDark: THREE.CanvasTexture | null = null;
  private gridTexLight: THREE.CanvasTexture | null = null;
  private glowTex: THREE.CanvasTexture | null = null;
  private keyLight: THREE.DirectionalLight | null = null;
  private fillLight: THREE.DirectionalLight | null = null;
  private hemiLight: THREE.HemisphereLight | null = null;
  private rimLight: THREE.PointLight | null = null;
  private envRenderTarget: THREE.WebGLRenderTarget | null = null;

  // Live animation state (updated outside Angular CD)
  private targetScrollProgress = 0;
  private smoothScrollProgress = 0;
  private scrollVelocity = 0;
  private pointerX = 0;
  private pointerY = 0;
  private smoothPointerX = 0;
  private smoothPointerY = 0;
  private lastViewportW = 0;
  private lastViewportH = 0;
  private reducedMotion = false;
  private lastReportedChapter = -1;
  private lastMeasuredScrollHeight = 0;
  private lastMeasuredMaxScroll = 1;
  private chapterAnchors: number[] = [];
  private stationSlotTargets: ({
    x: number;
    y: number;
    scale: number;
    slotCenterX: number;
    slotDocCenterY: number;
  } | null)[] = [];
  private stationMeshBounds: { w: number; h: number; centerX: number; centerY: number }[] = [];
  private bodyResizeObserver: ResizeObserver | null = null;
  private resizeObserverRafId = 0;
  private anchorsDirty = true;
  private quality: StageQualityProfile | null = null;
  private currentPixelRatio = 1;
  private lastRafTs = 0;
  private perfSampleMs = 0;
  private perfSampleCount = 0;

  private readonly raycaster = new THREE.Raycaster();
  private readonly ndc = new THREE.Vector2();
  private readonly mobileRayTmp = new THREE.Vector3();

  private onPointerMoveBound: ((e: PointerEvent) => void) | null = null;
  private onWindowClickBound: ((e: MouseEvent) => void) | null = null;
  private onResizeBound: (() => void) | null = null;
  private onScrollBound: (() => void) | null = null;
  private onVisBound: (() => void) | null = null;

  constructor() {
    effect(() => {
      const themeOption = this.theme.currentTheme();
      if (!this.isBrowser || !this.scene) return;
      this.applyThemePalette(themeOption);
    });

    afterNextRender(() => {
      if (!this.isBrowser) return;
      this.reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
      this.ngZone.runOutsideAngular(() => {
        this.initThreeScene();
      });
    });
  }

  private initThreeScene(): void {
    const canvas = this.canvasRef()?.nativeElement;
    if (!canvas || this.destroyed) return;

    const shell = canvas.parentElement;
    const initW = shell?.clientWidth || window.innerWidth || 1280;
    const initH = shell?.clientHeight || window.innerHeight || 800;
    this.lastViewportW = initW;
    this.lastViewportH = initH;

    const isTouch =
      window.matchMedia?.('(pointer: coarse)')?.matches || (navigator.maxTouchPoints ?? 0) > 0;
    const quality = resolveStageQualityProfile(
      initW,
      isTouch,
      window.devicePixelRatio || 1,
      navigator.hardwareConcurrency || 8
    );
    this.quality = quality;
    this.currentPixelRatio = quality.maxPixelRatio;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: quality.antialias,
        alpha: false,
        preserveDrawingBuffer: false,
        powerPreference: 'high-performance',
      });
    } catch {
      // Headless / WebGL-disabled environment fallback
      this.ngZone.run(() => this.visible.set(false));
      return;
    }

    renderer.setPixelRatio(this.currentPixelRatio);
    renderer.setSize(initW, initH, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    this.renderer = renderer;

    const pal = THEME_PALETTES[this.theme.currentTheme()];
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(pal.fogHex, 0.048);

    // Studio IBL reflections so brushed metallic bevels and glass refractions pop cleanly
    if (quality.enableEnvironment) {
      const pmrem = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      this.envRenderTarget = pmrem.fromScene(roomEnv, 0.04);
      scene.environment = this.envRenderTarget.texture;
      (scene as THREE.Scene & { environmentIntensity?: number }).environmentIntensity = pal.isDark ? 0.65 : 0.62;
      roomEnv.dispose();
      pmrem.dispose();
    }

    this.scene = scene;

    const isMobile = initW < 768;
    const camera = new THREE.PerspectiveCamera(isMobile ? 48 : 42, initW / initH, 0.2, 240);
    this.camera = camera;

    // 3-point studio lighting (warm key, cool fill, hemisphere bounce, accent rim)
    const hemi = new THREE.HemisphereLight(
      pal.isDark ? 0xe2e8f0 : 0xfff8eb,
      pal.isDark ? 0x161925 : 0x8d8272,
      pal.isDark ? 1.2 : 1.05
    );
    scene.add(hemi);
    this.hemiLight = hemi;

    const key = new THREE.DirectionalLight(pal.isDark ? 0xfff3db : 0xfff9f0, pal.isDark ? 2.4 : 2.35);
    key.position.set(8, 12, 10);
    scene.add(key);
    this.keyLight = key;

    const fill = new THREE.DirectionalLight(pal.isDark ? 0x93c5fd : 0xdbeafe, pal.isDark ? 1.15 : 0.95);
    fill.position.set(-10, 4, -6);
    scene.add(fill);
    this.fillLight = fill;

    const rim = new THREE.PointLight(pal.accentHex, pal.isDark ? 3.8 : 2.0, 28, 1.5);
    scene.add(rim);
    this.rimLight = rim;

    // Procedural textures & materials
    this.glowTex = createGlowSpriteTexture();
    this.machinedTexDark = createMachinedSurfaceTexture(true);
    this.machinedTexLight = createMachinedSurfaceTexture(false);
    this.gridTexDark = createRunwayGridTexture(true);
    this.gridTexLight = createRunwayGridTexture(false);

    const activeMachined = pal.isDark ? this.machinedTexDark : this.machinedTexLight;
    const activeGrid = pal.isDark ? this.gridTexDark : this.gridTexLight;

    this.skyHandle = createSkyDome(pal);
    scene.add(this.skyHandle.mesh);

    this.runwayHandle = createRunwayAtmosphere(pal, activeGrid, this.glowTex, {
      lowPower: quality.lowPower,
    });
    scene.add(this.runwayHandle.group);

    this.mats = createSharedStageMaterials(pal, activeMachined, this.glowTex, {
      lowPower: quality.lowPower,
    });
    this.stations = buildAllAnimatronicStations(this.mats, pal);
    this.stationMeshBounds = this.stations.map((s) => {
      const savedPos = s.group.position.clone();
      s.group.position.set(0, 0, 0);
      s.group.scale.setScalar(1);
      s.group.updateMatrixWorld(true);
      const box = new THREE.Box3();
      s.group.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          box.expandByObject(child);
        }
      });
      s.group.position.copy(savedPos);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      return {
        w: Math.max(0.5, size.x),
        h: Math.max(0.5, size.y),
        centerX: center.x,
        centerY: center.y,
      };
    });
    for (const s of this.stations) {
      scene.add(s.group);
    }

    this.onHomeRoute = this.checkHomeRoute();
    this.measureChapterAnchors();
    this.syncScrollTargetFromDom(0);

    this.unsubRouter = this.router.events.subscribe((ev) => {
      if (!(ev instanceof NavigationEnd)) return;
      const wasHome = this.onHomeRoute;
      this.onHomeRoute = this.checkHomeRoute();
      if (!this.onHomeRoute) {
        this.ngZone.run(() => this.bridge.setHovered3DLabel(null));
        setTimeout(() => {
          if (!this.destroyed) this.measureChapterAnchors();
        }, 60);
      } else if (!wasHome) {
        setTimeout(() => {
          if (this.destroyed) return;
          this.measureChapterAnchors();
          this.syncScrollTargetFromDom(this.targetScrollProgress);
          this.smoothScrollProgress = this.targetScrollProgress;
        }, 60);
      }
    });

    if (typeof ResizeObserver !== 'undefined') {
      this.bodyResizeObserver = new ResizeObserver(() => {
        this.anchorsDirty = true;
        if (!this.resizeObserverRafId) {
          this.resizeObserverRafId = requestAnimationFrame(() => {
            this.resizeObserverRafId = 0;
            if (!this.destroyed) {
              this.measureChapterAnchors();
              this.syncScrollTargetFromDom(this.targetScrollProgress);
            }
          });
        }
      });
      this.bodyResizeObserver.observe(document.body);
    }
    void document.fonts?.ready?.then(() => {
      if (!this.destroyed) {
        this.measureChapterAnchors();
        this.syncScrollTargetFromDom(this.targetScrollProgress);
      }
    });

    this.unsubScroll = this.scrollService.onScroll(({ progress, velocity }) => {
      this.syncScrollTargetFromDom(progress);
      this.scrollVelocity = velocity;
    });

    // Pointer parallax & non-blocking raycast hover (skip hover raycast on touch drags)
    this.onPointerMoveBound = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      this.pointerX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      this.pointerY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      this.ndc.set(this.pointerX, -this.pointerY);

      const target = e.target as HTMLElement | null;
      if (!this.onHomeRoute || target?.closest('a, button, input, textarea, label, [role="button"]')) {
        this.ngZone.run(() => this.bridge.setHovered3DLabel(null));
        return;
      }

      const hit = this.raycastActiveStation();
      const label = hit ? hit.station.label : null;
      if (label !== this.bridge.hovered3DLabel()) {
        this.ngZone.run(() => this.bridge.setHovered3DLabel(label));
      }
    };

    // Click interaction on open 3D space (never intercepts links/buttons/inputs)
    this.onWindowClickBound = (e: MouseEvent) => {
      if (!this.onHomeRoute) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('a, button, input, textarea, label, [role="button"]')) return;
      this.ndc.set(
        (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2,
        -(e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2
      );
      const hit = this.raycastActiveStation();
      if (!hit) return;

      hit.station.triggerAction?.(hit.object);
      if (hit.station.index === 5) {
        const visit = getVisitAtmosphere();
        this.ngZone.run(() => this.bridge.revealSecretWhisper(`${visit.code} — ${visit.note}`));
      }

      // Map 3D totem/pod clicks back to UI state
      let cur: THREE.Object3D | null = hit.object;
      while (cur) {
        if (typeof cur.userData['projectIndex'] === 'number') {
          const pIdx = cur.userData['projectIndex'] as number;
          this.ngZone.run(() => this.bridge.setActiveProject(pIdx));
          break;
        }
        if (typeof cur.userData['skillIndex'] === 'number') {
          const sIdx = cur.userData['skillIndex'] as number;
          this.ngZone.run(() => this.bridge.setActiveSkillCategory(sIdx));
          break;
        }
        if (typeof cur.userData['whyIndex'] === 'number') {
          const wIdx = cur.userData['whyIndex'] as number;
          this.ngZone.run(() => this.bridge.setHoveredWhy(wIdx));
          break;
        }
        cur = cur.parent;
      }
    };

    this.onResizeBound = () => {
      if (this.resizeTimer) clearTimeout(this.resizeTimer);
      this.resizeTimer = setTimeout(() => this.handleViewportResize(), 120);
    };

    this.onScrollBound = () => {
      this.syncScrollTargetFromDom(this.targetScrollProgress);
    };

    this.onVisBound = () => {
      this.paused = document.hidden;
      if (!this.paused && !this.destroyed) {
        this.clock.getDelta(); // reset delta spike after tab switch
        this.lastRafTs = 0;
        this.perfSampleMs = 0;
        this.perfSampleCount = 0;
        this.animate();
      }
    };

    window.addEventListener('pointermove', this.onPointerMoveBound, { passive: true });
    window.addEventListener('click', this.onWindowClickBound, { passive: true });
    window.addEventListener('resize', this.onResizeBound, { passive: true });
    window.addEventListener('scroll', this.onScrollBound, { passive: true });
    document.addEventListener('visibilitychange', this.onVisBound);

    this.animate();
    this.unsubThemePainter = this.theme.registerSyncPainter((themeOption) => {
      if (!this.scene || !this.renderer || !this.camera || this.destroyed) return;
      this.applyThemePalette(themeOption);
      this.renderer.render(this.scene, this.camera);
    });
    this.ngZone.run(() => this.visible.set(true));
  }

  private checkHomeRoute(): boolean {
    const path = (this.router.url || '/').split(/[?#]/)[0] || '/';
    return path === '/';
  }

  private raycastActiveStation(): { station: AnimatronicStation; object: THREE.Object3D } | null {
    if (!this.camera || !this.onHomeRoute) return null;
    const activeIdx = this.bridge.activeChapterIndex();
    const candidateStations = this.stations.filter((s) => Math.abs(s.index - activeIdx) <= 1);
    const roots = candidateStations.flatMap((s) => s.interactiveRoots);
    if (!roots.length) return null;

    this.raycaster.setFromCamera(this.ndc, this.camera);
    const intersects = this.raycaster.intersectObjects(roots, true);
    if (!intersects.length) return null;

    const hitObj = intersects[0].object;
    for (const station of candidateStations) {
      let cur: THREE.Object3D | null = hitObj;
      while (cur) {
        if (station.interactiveRoots.includes(cur)) {
          return { station, object: hitObj };
        }
        cur = cur.parent;
      }
    }
    return null;
  }

  private measureChapterAnchors(): void {
    const anchors: number[] = [];
    const slotTargets: ({
      x: number;
      y: number;
      scale: number;
      slotCenterX: number;
      slotDocCenterY: number;
    } | null)[] = [];
    const scrollH = document.documentElement.scrollHeight;
    const maxScroll = Math.max(1, scrollH - document.documentElement.clientHeight);

    const shell = this.renderer?.domElement.parentElement;
    const vpW = shell?.clientWidth || window.innerWidth || 1280;
    const vpH = shell?.clientHeight || window.innerHeight || 800;
    const isDesktopLayout = vpW >= 1024;
    const isMobileCam = vpW < 768;

    const tmpCam = this.camera
      ? new THREE.PerspectiveCamera(this.camera.fov, vpW / vpH, this.camera.near, this.camera.far)
      : null;
    const tmpPos = new THREE.Vector3();
    const tmpLook = new THREE.Vector3();
    const tmpRay = new THREE.Vector3();

    for (let i = 0; i < PORTFOLIO_CHAPTERS.length; i++) {
      const ch = PORTFOLIO_CHAPTERS[i];
      const el = document.getElementById(ch.id);
      if (el) {
        const sectionRect = el.getBoundingClientRect();
        const rectTop = sectionRect.top + window.scrollY;
        const clampedTop = Math.max(0, Math.min(maxScroll, rectTop));
        anchors.push(ch.id === 'hero' ? 0 : clampedTop);

        const slotEl = el.querySelector<HTMLElement>('[data-stage-slot]');
        const slotRect = slotEl?.getBoundingClientRect();
        if (tmpCam && slotRect && slotRect.width > 40 && slotRect.height > 40) {
          const slotLocalTop = slotRect.top - sectionRect.top;
          const slotCenterX = slotRect.left + slotRect.width * 0.5;
          const slotDocCenterY = slotRect.top + window.scrollY + slotRect.height * 0.5;
          const slotRefY = isDesktopLayout ? slotLocalTop + slotRect.height * 0.5 : slotRect.height * 0.5 + 88;
          const ndcX = (slotCenterX / vpW) * 2 - 1;
          const ndcY = 1 - (slotRefY / vpH) * 2;

          const pose = computeSequentialCameraPose(ch.stationT, isMobileCam, tmpPos, tmpLook);
          tmpCam.position.copy(pose.position);
          tmpCam.lookAt(pose.lookAt);
          tmpCam.updateMatrixWorld();

          tmpRay.set(ndcX, ndcY, 0.5).unproject(tmpCam).sub(pose.position).normalize();
          const tPlane = (ch.stationPos[2] - pose.position.z) / tmpRay.z;
          const worldX = pose.position.x + tmpRay.x * tPlane;
          const worldY = pose.position.y + tmpRay.y * tPlane;

          const distZ = Math.abs(pose.position.z - ch.stationPos[2]);
          const visH = 2 * distZ * Math.tan(THREE.MathUtils.degToRad(tmpCam.fov) * 0.5);
          const visW = visH * tmpCam.aspect;
          const slotWorldW = visW * (slotRect.width / vpW);
          const slotWorldH = visH * (slotRect.height / vpH);

          const bounds = this.stationMeshBounds[i] ?? { w: 2.5, h: 2.0, centerX: 0, centerY: 0 };
          const fillW = (slotWorldW * (isDesktopLayout ? 0.78 : 0.88)) / bounds.w;
          const fillH = (slotWorldH * (isDesktopLayout ? 0.88 : 0.86)) / bounds.h;
          const minScale = isDesktopLayout ? 0.9 : 0.42;
          const maxScale = isDesktopLayout ? 1.42 : 1.15;
          const scale = THREE.MathUtils.clamp(Math.min(fillW, fillH), minScale, maxScale);

          slotTargets.push({
            x: worldX - bounds.centerX * scale,
            y: worldY - bounds.centerY * scale,
            scale,
            slotCenterX,
            slotDocCenterY,
          });
        } else {
          slotTargets.push(null);
        }
      }
    }
    this.lastMeasuredScrollHeight = scrollH;
    this.lastMeasuredMaxScroll = maxScroll;
    if (anchors.length === PORTFOLIO_CHAPTERS.length) {
      this.chapterAnchors = anchors;
      this.stationSlotTargets = slotTargets;
      this.anchorsDirty = false;
    } else {
      this.chapterAnchors = [];
      this.stationSlotTargets = [];
      this.anchorsDirty = false;
    }
  }

  private syncScrollTargetFromDom(fallbackProgress: number): void {
    if (this.anchorsDirty || this.chapterAnchors.length !== PORTFOLIO_CHAPTERS.length) {
      this.measureChapterAnchors();
    }
    if (this.chapterAnchors.length === PORTFOLIO_CHAPTERS.length) {
      this.targetScrollProgress = computeCalibratedStationProgress(window.scrollY, this.chapterAnchors);
    } else {
      this.targetScrollProgress = fallbackProgress;
    }
  }

  private handleViewportResize(): void {
    if (!this.renderer || !this.camera || this.destroyed) return;
    const shell = this.renderer.domElement.parentElement;
    const nextW = shell?.clientWidth || window.innerWidth;
    const nextH = shell?.clientHeight || window.innerHeight;
    const isTouch =
      window.matchMedia?.('(pointer: coarse)')?.matches ||
      (navigator.maxTouchPoints ?? 0) > 0 ||
      window.innerWidth < 768;

    if (!shouldResizeWebGLCanvas(this.lastViewportW, this.lastViewportH, nextW, nextH, isTouch)) {
      return;
    }

    this.lastViewportW = nextW;
    this.lastViewportH = nextH;
    const nextQuality = resolveStageQualityProfile(
      nextW,
      isTouch,
      window.devicePixelRatio || 1,
      navigator.hardwareConcurrency || 8
    );
    this.quality = nextQuality;
    this.currentPixelRatio = Math.min(this.currentPixelRatio, nextQuality.maxPixelRatio);
    this.renderer.setPixelRatio(this.currentPixelRatio);
    this.camera.fov = nextW < 768 ? 48 : 42;
    this.camera.aspect = nextW / nextH;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(nextW, nextH, false);
    this.measureChapterAnchors();
  }

  private applyThemePalette(themeOption: 'obsidian' | 'daylight'): void {
    if (!this.scene || !this.mats || !this.skyHandle || !this.runwayHandle) return;
    const pal = THEME_PALETTES[themeOption];
    const machinedTex = pal.isDark ? this.machinedTexDark! : this.machinedTexLight!;
    const gridTex = pal.isDark ? this.gridTexDark! : this.gridTexLight!;

    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.color.setHex(pal.fogHex);
    }
    (this.scene as THREE.Scene & { environmentIntensity?: number }).environmentIntensity = pal.isDark ? 0.65 : 0.62;
    if (this.hemiLight) {
      this.hemiLight.color.setHex(pal.isDark ? 0xe2e8f0 : 0xfff8eb);
      this.hemiLight.groundColor.setHex(pal.isDark ? 0x161925 : 0x8d8272);
      this.hemiLight.intensity = pal.isDark ? 1.2 : 1.05;
    }
    if (this.keyLight) {
      this.keyLight.color.setHex(pal.isDark ? 0xfff3db : 0xfff9f0);
      this.keyLight.intensity = pal.isDark ? 2.4 : 2.35;
    }
    if (this.fillLight) {
      this.fillLight.color.setHex(pal.isDark ? 0x93c5fd : 0xdbeafe);
      this.fillLight.intensity = pal.isDark ? 1.15 : 0.95;
    }
    if (this.rimLight) {
      this.rimLight.color.setHex(pal.accentHex);
      this.rimLight.intensity = pal.isDark ? 3.8 : 2.0;
    }

    this.skyHandle.updatePalette(pal);
    this.runwayHandle.applyPalette(pal, gridTex);
    syncSharedMaterialsPalette(this.mats, pal, machinedTex);
    for (const s of this.stations) {
      s.applyPalette(pal);
    }
  }

  private readonly clock = new THREE.Clock();
  private readonly camPosTmp = new THREE.Vector3();
  private readonly lookAtTmp = new THREE.Vector3();

  private animate = (): void => {
    if (this.paused || this.destroyed || !this.renderer || !this.scene || !this.camera) return;

    const now = performance.now();
    if (this.lastRafTs > 0) {
      const frameInterval = now - this.lastRafTs;
      if (frameInterval > 150) {
        this.perfSampleMs = 0;
        this.perfSampleCount = 0;
      } else {
        this.perfSampleMs += frameInterval;
        this.perfSampleCount++;
        if (this.perfSampleCount >= 24) {
          const avgMs = this.perfSampleMs / this.perfSampleCount;
          const minRatio = this.quality?.lowPower ? 0.85 : 1.0;
          if (avgMs > 40 && this.currentPixelRatio > minRatio) {
            this.currentPixelRatio = Math.max(minRatio, +(this.currentPixelRatio - 0.15).toFixed(2));
            this.renderer.setPixelRatio(this.currentPixelRatio);
          }
          this.perfSampleMs = 0;
          this.perfSampleCount = 0;
        }
      }
    }
    this.lastRafTs = now;

    const dt = Math.min(0.05, this.clock.getDelta() || 0.016);
    const elapsed = this.clock.elapsedTime;
    const scrollY = window.scrollY;

    // Live per-frame scroll sync + crisp framerate-independent damping (zero lag behind section scroll)
    if (!this.onHomeRoute) {
      const caseProgress = Math.min(1, Math.max(0, scrollY / this.lastMeasuredMaxScroll));
      this.bridge.setScrollProgress(caseProgress);
      this.smoothPointerX = THREE.MathUtils.lerp(this.smoothPointerX, this.pointerX, 0.08);
      this.smoothPointerY = THREE.MathUtils.lerp(this.smoothPointerY, this.pointerY, 0.08);

      const isMobile = this.lastViewportW < 768;
      const pose = computeSequentialCameraPose(0, isMobile, this.camPosTmp, this.lookAtTmp);
      const parallaxScale = this.reducedMotion ? 0 : isMobile ? 0.08 : 0.18;
      this.camera.position.set(
        pose.position.x + this.smoothPointerX * parallaxScale,
        pose.position.y - this.smoothPointerY * parallaxScale * 0.6,
        pose.position.z
      );
      this.camera.lookAt(pose.lookAt);
      this.camera.updateMatrixWorld();

      if (this.skyHandle) this.skyHandle.mesh.position.copy(this.camera.position);
      if (this.rimLight) {
        this.rimLight.position.set(pose.lookAt.x + 2, pose.lookAt.y + 3, pose.lookAt.z + 4);
      }

      for (const station of this.stations) {
        station.group.visible = false;
      }

      this.runwayHandle?.update(elapsed, this.reducedMotion);
      this.renderer.render(this.scene, this.camera);
      if (!this.paused && !this.destroyed) {
        this.rafId = requestAnimationFrame(this.animate);
      }
      return;
    }

    if (this.chapterAnchors.length === PORTFOLIO_CHAPTERS.length) {
      this.targetScrollProgress = computeCalibratedStationProgress(scrollY, this.chapterAnchors);
    }
    const damp = 1 - Math.exp(-22 * dt);
    this.smoothScrollProgress = THREE.MathUtils.lerp(
      this.smoothScrollProgress,
      this.targetScrollProgress,
      damp
    );
    this.bridge.setScrollProgress(this.smoothScrollProgress);
    this.scrollVelocity = THREE.MathUtils.lerp(this.scrollVelocity, 0, 0.08);
    this.smoothPointerX = THREE.MathUtils.lerp(this.smoothPointerX, this.pointerX, 0.08);
    this.smoothPointerY = THREE.MathUtils.lerp(this.smoothPointerY, this.pointerY, 0.08);

    const isMobile = this.lastViewportW < 768;
    const pose = computeSequentialCameraPose(
      this.smoothScrollProgress,
      isMobile,
      this.camPosTmp,
      this.lookAtTmp
    );

    // Gentle pointer parallax on the camera rail
    const parallaxScale = this.reducedMotion ? 0 : isMobile ? 0.1 : 0.22;
    this.camera.position.set(
      pose.position.x + this.smoothPointerX * parallaxScale,
      pose.position.y - this.smoothPointerY * parallaxScale * 0.6,
      pose.position.z
    );
    this.camera.lookAt(pose.lookAt);
    this.camera.updateMatrixWorld();

    if (this.skyHandle) {
      this.skyHandle.mesh.position.copy(this.camera.position);
    }
    if (this.rimLight) {
      this.rimLight.position.set(pose.lookAt.x + 2, pose.lookAt.y + 3, pose.lookAt.z + 4);
    }

    if (pose.activeChapterIndex !== this.lastReportedChapter) {
      this.lastReportedChapter = pose.activeChapterIndex;
      this.ngZone.run(() => this.bridge.setActiveChapter(pose.activeChapterIndex));
    }

    const interactionState = {
      time: elapsed,
      dt,
      scrollProgress: this.smoothScrollProgress,
      scrollVelocity: this.scrollVelocity,
      pointerX: this.smoothPointerX,
      pointerY: this.smoothPointerY,
      hoveredWhyIndex: this.bridge.hoveredWhyIndex(),
      activeSkillCategoryIndex: this.bridge.activeSkillCategoryIndex(),
      activeProjectIndex: this.bridge.activeProjectIndex(),
      contactPulseSeq: this.bridge.contactPulseSeq(),
      reducedMotion: this.reducedMotion,
    };

    for (let i = 0; i < this.stations.length; i++) {
      const station = this.stations[i];
      const delta = this.smoothScrollProgress - PORTFOLIO_CHAPTERS[i].stationT;
      const dist = Math.abs(delta);
      // Hard visibility boundary prevents upcoming/past shapes from ever casting silhouettes
      // Slight 0.02 plateau keeps the active sculpture rock-steady while reading its chapter
      const rawFocus = Math.max(0, Math.min(1, 1 - Math.max(0, dist - 0.02) / 0.12));
      const focusWeight = rawFocus * rawFocus * (3 - 2 * rawFocus);

      station.group.visible = focusWeight > 0.01;
      if (!station.group.visible) continue;

      // Smooth scale & subtle elevation settle as each station enters/exits;
      // on <1024px viewports track the visible slot DOM box natively as the tall page scrolls
      const slotTarget = this.stationSlotTargets[i];
      let baseX = slotTarget ? slotTarget.x : PORTFOLIO_CHAPTERS[i].stationPos[0];
      let baseY = slotTarget ? slotTarget.y : PORTFOLIO_CHAPTERS[i].stationPos[1];
      const baseScale = slotTarget ? slotTarget.scale : 1.0;

      const isNarrowViewport = this.lastViewportW < 1024;
      if (isNarrowViewport && slotTarget) {
        const vpW = Math.max(1, this.lastViewportW);
        const vpH = Math.max(1, this.lastViewportH);
        const slotScreenY = slotTarget.slotDocCenterY - scrollY;
        const ndcX = (slotTarget.slotCenterX / vpW) * 2 - 1;
        const ndcY = 1 - (slotScreenY / vpH) * 2;
        this.mobileRayTmp.set(ndcX, ndcY, 0.5).unproject(this.camera).sub(this.camera.position).normalize();
        if (Math.abs(this.mobileRayTmp.z) > 0.001) {
          const tPlane = (PORTFOLIO_CHAPTERS[i].stationPos[2] - this.camera.position.z) / this.mobileRayTmp.z;
          const bounds = this.stationMeshBounds[i] ?? { w: 2.5, h: 2.0, centerX: 0, centerY: 0 };
          baseX = this.camera.position.x + this.mobileRayTmp.x * tPlane - bounds.centerX * baseScale;
          baseY = this.camera.position.y + this.mobileRayTmp.y * tPlane - bounds.centerY * baseScale;
        }
      }

      const scale = baseScale * (isNarrowViewport ? 0.8 + 0.2 * focusWeight : 0.68 + 0.32 * focusWeight);
      station.group.scale.setScalar(scale);
      station.group.position.x = baseX;
      station.group.position.y = isNarrowViewport
        ? baseY
        : baseY + (1 - focusWeight) * (delta > 0 ? 0.28 : -0.28);

      station.update(interactionState, focusWeight);
    }

    this.runwayHandle?.update(elapsed, this.reducedMotion);
    this.renderer.render(this.scene, this.camera);
    if (!this.paused && !this.destroyed) {
      this.rafId = requestAnimationFrame(this.animate);
    }
  };

  ngOnDestroy(): void {
    this.destroyed = true;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    if (this.resizeObserverRafId) cancelAnimationFrame(this.resizeObserverRafId);
    if (this.resizeTimer) clearTimeout(this.resizeTimer);
    this.bodyResizeObserver?.disconnect();
    this.unsubScroll?.();
    this.unsubRouter?.unsubscribe();
    this.unsubThemePainter?.();

    if (this.isBrowser) {
      if (this.onPointerMoveBound) window.removeEventListener('pointermove', this.onPointerMoveBound);
      if (this.onWindowClickBound) window.removeEventListener('click', this.onWindowClickBound);
      if (this.onResizeBound) window.removeEventListener('resize', this.onResizeBound);
      if (this.onScrollBound) window.removeEventListener('scroll', this.onScrollBound);
      if (this.onVisBound) document.removeEventListener('visibilitychange', this.onVisBound);
    }

    this.scene?.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.geometry) mesh.geometry.dispose();
      if ((obj as THREE.InstancedMesh).isInstancedMesh) {
        (obj as THREE.InstancedMesh).dispose();
      }
      if (mesh.material) {
        const arr = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const m of arr) {
          const withMap = m as THREE.MeshStandardMaterial;
          if (withMap.map) withMap.map.dispose();
          if (withMap.bumpMap) withMap.bumpMap.dispose();
          if (withMap.emissiveMap) withMap.emissiveMap.dispose();
          m.dispose();
        }
      }
    });

    this.mats?.grainBumpTex.dispose();
    this.mats?.timberDarkTex.dispose();
    this.mats?.timberLightTex.dispose();
    this.mats?.fabricDarkTex.dispose();
    this.mats?.fabricLightTex.dispose();
    this.mats?.bookPagesTex.dispose();
    this.glowTex?.dispose();
    this.machinedTexDark?.dispose();
    this.machinedTexLight?.dispose();
    this.gridTexDark?.dispose();
    this.gridTexLight?.dispose();
    this.envRenderTarget?.dispose();
    this.renderer?.dispose();
  }
}
