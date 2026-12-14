import * as THREE from 'three';
import { PORTFOLIO_CHAPTERS, type ThemePalette } from '../core/portfolio-stage.config';

export interface StationInteractionState {
  time: number;
  dt: number;
  scrollProgress: number;
  scrollVelocity: number;
  pointerX: number;
  pointerY: number;
  hoveredWhyIndex: number | null;
  activeSkillCategoryIndex: number;
  activeProjectIndex: number;
  contactPulseSeq: number;
  reducedMotion: boolean;
}

export interface AnimatronicStation {
  index: number;
  id: string;
  label: string;
  group: THREE.Group;
  interactiveRoots: THREE.Object3D[];
  triggerAction?: (hitObject?: THREE.Object3D) => void;
  update: (state: StationInteractionState, focusWeight: number) => void;
  applyPalette: (pal: ThemePalette) => void;
}

export interface SharedStageMaterials {
  metal: THREE.MeshStandardMaterial;
  secondaryMetal: THREE.MeshStandardMaterial;
  accent: THREE.MeshStandardMaterial;
  glow: THREE.MeshStandardMaterial;
  warm: THREE.MeshStandardMaterial;
  glass: THREE.MeshPhysicalMaterial;
  glowSpriteTex: THREE.Texture;
}

export function createSharedStageMaterials(
  pal: ThemePalette,
  machinedTex: THREE.Texture,
  glowSpriteTex: THREE.Texture
): SharedStageMaterials {
  return {
    metal: new THREE.MeshStandardMaterial({
      color: pal.metalHex,
      map: machinedTex,
      metalness: pal.isDark ? 0.82 : 0.25,
      roughness: pal.isDark ? 0.26 : 0.38,
    }),
    secondaryMetal: new THREE.MeshStandardMaterial({
      color: pal.secondaryMetalHex,
      metalness: pal.isDark ? 0.68 : 0.18,
      roughness: pal.isDark ? 0.34 : 0.48,
    }),
    accent: new THREE.MeshStandardMaterial({
      color: pal.accentHex,
      emissive: pal.accentHex,
      emissiveIntensity: pal.isDark ? 0.65 : 0.22,
      metalness: 0.45,
      roughness: 0.25,
    }),
    glow: new THREE.MeshStandardMaterial({
      color: pal.glowHex,
      emissive: pal.glowHex,
      emissiveIntensity: pal.isDark ? 0.75 : 0.25,
      metalness: 0.35,
      roughness: 0.22,
    }),
    warm: new THREE.MeshStandardMaterial({
      color: pal.warmHex,
      emissive: pal.warmHex,
      emissiveIntensity: pal.isDark ? 0.45 : 0.18,
      metalness: 0.4,
      roughness: 0.3,
    }),
    glass: new THREE.MeshPhysicalMaterial({
      color: pal.isDark ? 0xdbeafe : 0xffffff,
      transparent: true,
      opacity: pal.isDark ? 0.28 : 0.5,
      roughness: 0.12,
      metalness: 0.1,
      transmission: 0.25,
    }),
    glowSpriteTex,
  };
}

export function syncSharedMaterialsPalette(
  mats: SharedStageMaterials,
  pal: ThemePalette,
  machinedTex: THREE.Texture
): void {
  mats.metal.color.setHex(pal.metalHex);
  mats.metal.map = machinedTex;
  mats.metal.metalness = pal.isDark ? 0.82 : 0.25;
  mats.metal.roughness = pal.isDark ? 0.26 : 0.38;
  mats.metal.needsUpdate = true;

  mats.secondaryMetal.color.setHex(pal.secondaryMetalHex);
  mats.secondaryMetal.metalness = pal.isDark ? 0.68 : 0.18;
  mats.secondaryMetal.roughness = pal.isDark ? 0.34 : 0.48;

  mats.accent.color.setHex(pal.accentHex);
  mats.accent.emissive.setHex(pal.accentHex);
  mats.accent.emissiveIntensity = pal.isDark ? 0.65 : 0.22;

  mats.glow.color.setHex(pal.glowHex);
  mats.glow.emissive.setHex(pal.glowHex);
  mats.glow.emissiveIntensity = pal.isDark ? 0.75 : 0.25;

  mats.warm.color.setHex(pal.warmHex);
  mats.warm.emissive.setHex(pal.warmHex);
  mats.warm.emissiveIntensity = pal.isDark ? 0.45 : 0.18;

  mats.glass.color.setHex(pal.isDark ? 0xdbeafe : 0xffffff);
  mats.glass.opacity = pal.isDark ? 0.28 : 0.5;
}

function makeSpriteHalo(tex: THREE.Texture, hex: number, scale: number, opacity: number): THREE.Sprite {
  const mat = new THREE.SpriteMaterial({
    map: tex,
    color: hex,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(scale, scale, 1);
  return sprite;
}

/**
 * Station 0: Kinetic Gyro-Monolith Orrery (Hero Arrival)
 */
function createHeroGyroStation(mats: SharedStageMaterials, pal: ThemePalette): AnimatronicStation {
  const chapter = PORTFOLIO_CHAPTERS[0];
  const group = new THREE.Group();
  group.position.set(...chapter.stationPos);

  const orrery = new THREE.Group();
  group.add(orrery);

  // Central faceted monolith core
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.68, 0), mats.metal);
  core.scale.set(0.85, 1.38, 0.85);
  orrery.add(core);

  const coreWire = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.76, 0),
    new THREE.MeshBasicMaterial({ color: pal.accentHex, wireframe: true, transparent: true, opacity: 0.42 })
  );
  coreWire.scale.set(0.85, 1.38, 0.85);
  orrery.add(coreWire);

  // 3 nested precision gimbal rings
  const ring1 = new THREE.Group();
  ring1.add(new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.036, 12, 64), mats.secondaryMetal));
  const node1 = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 14), mats.accent);
  node1.position.set(1.25, 0, 0);
  ring1.add(node1);
  orrery.add(ring1);

  const ring2 = new THREE.Group();
  ring2.add(new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.028, 12, 72), mats.metal));
  const node2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.14), mats.glow);
  node2.position.set(-1.62, 0, 0);
  ring2.add(node2);
  orrery.add(ring2);

  const ring3 = new THREE.Group();
  ring3.add(new THREE.Mesh(new THREE.TorusGeometry(1.98, 0.02, 10, 80), mats.accent));
  // 8 precision tick blocks on outer ring
  const tickGeo = new THREE.BoxGeometry(0.05, 0.14, 0.05);
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const tick = new THREE.Mesh(tickGeo, i % 2 === 0 ? mats.accent : mats.secondaryMetal);
    tick.position.set(Math.cos(angle) * 1.98, Math.sin(angle) * 1.98, 0);
    tick.rotation.z = angle;
    ring3.add(tick);
  }
  orrery.add(ring3);

  // Base pedestal disc
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.65, 0.1, 36), mats.metal);
  plinth.position.y = -1.95;
  const plinthTrim = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.018, 8, 64), mats.accent);
  plinthTrim.rotation.x = Math.PI / 2;
  plinthTrim.position.y = -1.89;
  group.add(plinth, plinthTrim);

  const halo = makeSpriteHalo(mats.glowSpriteTex, pal.accentHex, 4.6, pal.isDark ? 0.34 : 0.18);
  orrery.add(halo);

  let spinBurst = 0;

  return {
    index: 0,
    id: chapter.id,
    label: 'Kinetic Gyro-Core · Click to impulse',
    group,
    interactiveRoots: [core, orrery],
    triggerAction: () => {
      spinBurst = 5.5;
    },
    update: (state, focusWeight) => {
      if (focusWeight <= 0.02) return;
      const motionScale = state.reducedMotion ? 0.15 : 1;
      spinBurst = Math.max(0, spinBurst - state.dt * 3.8);

      const velBoost = Math.min(2.5, Math.abs(state.scrollVelocity) * 0.45);
      const t = state.time * motionScale;

      orrery.position.y = Math.sin(t * 1.4) * 0.12;
      orrery.rotation.y = THREE.MathUtils.lerp(orrery.rotation.y, state.pointerX * 0.38, 0.06);
      orrery.rotation.x = THREE.MathUtils.lerp(orrery.rotation.x, -state.pointerY * 0.22, 0.06);

      core.rotation.y += state.dt * (0.45 + velBoost + spinBurst) * motionScale;
      coreWire.rotation.y = core.rotation.y * 1.05;

      ring1.rotation.x = 0.65 + Math.sin(t * 0.7) * 0.2;
      ring1.rotation.y += state.dt * (0.65 + spinBurst * 0.9) * motionScale;

      ring2.rotation.y = 0.4 + Math.cos(t * 0.55) * 0.25;
      ring2.rotation.z += state.dt * (-0.42 - velBoost * 0.5 - spinBurst * 0.6) * motionScale;

      ring3.rotation.x = 1.15;
      ring3.rotation.z += state.dt * (0.28 + velBoost * 0.35) * motionScale;
    },
    applyPalette: (nextPal) => {
      (coreWire.material as THREE.MeshBasicMaterial).color.setHex(nextPal.accentHex);
      halo.material.color.setHex(nextPal.accentHex);
      halo.material.opacity = nextPal.isDark ? 0.34 : 0.18;
    },
  };
}

/**
 * Station 1: 4-Node Precision Escapement Matrix (Why Me)
 */
function createWhyEscapementStation(mats: SharedStageMaterials, pal: ThemePalette): AnimatronicStation {
  const chapter = PORTFOLIO_CHAPTERS[1];
  const group = new THREE.Group();
  group.position.set(...chapter.stationPos);

  const balanceWheel = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.045, 12, 48), mats.accent);
  balanceWheel.rotation.x = Math.PI * 0.35;
  group.add(balanceWheel);

  const hubCore = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32, 0), mats.glow);
  group.add(hubCore);

  const offsets: [number, number, number][] = [
    [-1.25, 0.95, 0.25],
    [1.25, 0.95, -0.2],
    [-1.25, -0.85, -0.2],
    [1.25, -0.85, 0.25],
  ];

  const pods: {
    pivot: THREE.Group;
    gem: THREE.Mesh;
    ring: THREE.Mesh;
    basePos: THREE.Vector3;
  }[] = [];

  offsets.forEach(([ox, oy, oz], idx) => {
    const pivot = new THREE.Group();
    pivot.position.set(ox, oy, oz);
    pivot.userData['whyIndex'] = idx;

    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.72, 0.16), mats.metal);
    const glassPane = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.54, 0.2), mats.glass);
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), mats.accent.clone());
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.018, 8, 32), mats.secondaryMetal.clone());

    pivot.add(frame, glassPane, gem, ring);
    group.add(pivot);

    // Connecting spoke from center to node
    const len = Math.hypot(ox, oy, oz);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, len, 8), mats.secondaryMetal);
    rod.position.set(ox / 2, oy / 2, oz / 2);
    rod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(ox, oy, oz).normalize());
    group.add(rod);

    pods.push({ pivot, gem, ring, basePos: new THREE.Vector3(ox, oy, oz) });
  });

  const halo = makeSpriteHalo(mats.glowSpriteTex, pal.glowHex, 4.2, pal.isDark ? 0.28 : 0.14);
  group.add(halo);

  return {
    index: 1,
    id: chapter.id,
    label: 'Engineering Pillars · 4-Node Escapement',
    group,
    interactiveRoots: pods.map((p) => p.pivot),
    update: (state, focusWeight) => {
      if (focusWeight <= 0.02) return;
      const t = state.time * (state.reducedMotion ? 0.15 : 1);

      group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, state.pointerX * 0.25, 0.05);
      balanceWheel.rotation.z = Math.sin(t * 1.1) * 0.65;
      hubCore.rotation.y = t * 0.6;

      pods.forEach((pod, idx) => {
        const isHighlighted = state.hoveredWhyIndex === idx;
        const targetScale = isHighlighted ? 1.24 : state.hoveredWhyIndex !== null ? 0.92 : 1.0;
        const s = THREE.MathUtils.lerp(pod.pivot.scale.x, targetScale, 0.12);
        pod.pivot.scale.setScalar(s);

        const floatY = Math.sin(t * 1.5 + idx * 1.4) * 0.09 + (isHighlighted ? 0.18 : 0);
        pod.pivot.position.y = THREE.MathUtils.lerp(pod.pivot.position.y, pod.basePos.y + floatY, 0.1);

        pod.gem.rotation.y = t * (isHighlighted ? 2.1 : 0.8) + idx;
        pod.gem.rotation.x = t * 0.5;
        pod.ring.rotation.y = -t * 0.7 + idx;

        const gemMat = pod.gem.material as THREE.MeshStandardMaterial;
        gemMat.emissiveIntensity = isHighlighted ? 1.35 : 0.45;
      });
    },
    applyPalette: (nextPal) => {
      pods.forEach((pod) => {
        const gemMat = pod.gem.material as THREE.MeshStandardMaterial;
        gemMat.color.setHex(nextPal.accentHex);
        gemMat.emissive.setHex(nextPal.accentHex);
        (pod.ring.material as THREE.MeshStandardMaterial).color.setHex(nextPal.secondaryMetalHex);
      });
      halo.material.color.setHex(nextPal.glowHex);
      halo.material.opacity = nextPal.isDark ? 0.28 : 0.14;
    },
  };
}

/**
 * Station 2: Chrono-Helix & Origami Torii Crest (Experience & Education)
 */
function createChronoHelixStation(mats: SharedStageMaterials, pal: ThemePalette): AnimatronicStation {
  const chapter = PORTFOLIO_CHAPTERS[2];
  const group = new THREE.Group();
  group.position.set(...chapter.stationPos);

  const spine = new THREE.Group();
  group.add(spine);

  // Central helical column
  const column = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.6, 12), mats.secondaryMetal);
  spine.add(column);

  // 4 ascending milestone plates (Axolon, Freelance, BSc CS, Japanese Cert)
  const plates: THREE.Group[] = [];
  for (let i = 0; i < 4; i++) {
    const pGroup = new THREE.Group();
    const y = -1.25 + i * 0.72;
    const angle = i * 1.15;
    pGroup.position.set(0, y, 0);
    pGroup.rotation.y = angle;

    const slab = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.14, 0.42), mats.metal);
    slab.position.x = 0.52;
    const badge = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.16, 16),
      i === 0 ? mats.accent : i === 3 ? mats.warm : mats.glow
    );
    badge.position.x = 1.02;

    const orbitRing = new THREE.Mesh(new THREE.TorusGeometry(0.78 - i * 0.08, 0.015, 8, 40), mats.secondaryMetal);
    orbitRing.rotation.x = Math.PI / 2;

    pGroup.add(slab, badge, orbitRing);
    spine.add(pGroup);
    plates.push(pGroup);
  }

  // Geometric Origami Torii / Winged Crest crowning the timeline
  const crest = new THREE.Group();
  crest.position.set(0, 1.55, 0);
  const kasagi = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.09, 0.14), mats.accent);
  kasagi.position.y = 0.34;
  const nuki = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.06, 0.1), mats.warm);
  nuki.position.y = 0.15;
  const pillarL = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.72, 10), mats.metal);
  pillarL.position.set(-0.44, 0, 0);
  const pillarR = pillarL.clone();
  pillarR.position.x = 0.44;
  crest.add(kasagi, nuki, pillarL, pillarR);
  spine.add(crest);

  const halo = makeSpriteHalo(mats.glowSpriteTex, pal.warmHex, 3.8, pal.isDark ? 0.25 : 0.14);
  halo.position.y = 0.9;
  group.add(halo);

  return {
    index: 2,
    id: chapter.id,
    label: 'Career Chrono-Helix & Japanese Crest',
    group,
    interactiveRoots: [spine],
    update: (state, focusWeight) => {
      if (focusWeight <= 0.02) return;
      const t = state.time * (state.reducedMotion ? 0.15 : 1);
      spine.rotation.y = t * 0.28 + state.pointerX * 0.35;
      spine.position.y = Math.sin(t * 1.1) * 0.08;

      plates.forEach((p, idx) => {
        p.rotation.y = idx * 1.15 + Math.sin(t * 0.9 + idx) * 0.14;
      });
      crest.rotation.y = Math.sin(t * 0.8) * 0.22;
    },
    applyPalette: (nextPal) => {
      halo.material.color.setHex(nextPal.warmHex);
      halo.material.opacity = nextPal.isDark ? 0.25 : 0.14;
    },
  };
}

/**
 * Station 3: 5-Domain Orbital Stack Turret (Shipped Skills)
 */
const SKILL_CLUSTER_COLORS = [0x10b981, 0x8b5cf6, 0xf59e0b, 0xef4444, 0x3b82f6];

function createSkillTurretStation(mats: SharedStageMaterials, pal: ThemePalette): AnimatronicStation {
  const chapter = PORTFOLIO_CHAPTERS[3];
  const group = new THREE.Group();
  group.position.set(...chapter.stationPos);

  const carousel = new THREE.Group();
  group.add(carousel);

  // Central shaft & top/bottom collars
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 2.5, 16), mats.metal);
  const topCap = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.022, 8, 48), mats.secondaryMetal);
  topCap.rotation.x = Math.PI / 2;
  topCap.position.y = 1.05;
  const botCap = topCap.clone();
  botCap.position.y = -1.05;
  carousel.add(shaft, topCap, botCap);

  const radius = 1.32;
  const pods: {
    group: THREE.Group;
    beacon: THREE.Mesh;
    subNodes: THREE.Mesh[];
  }[] = [];

  SKILL_CLUSTER_COLORS.forEach((hex, idx) => {
    const angle = (idx / 5) * Math.PI * 2;
    const podGroup = new THREE.Group();
    podGroup.position.set(Math.sin(angle) * radius, (idx - 2) * 0.24, Math.cos(angle) * radius);
    podGroup.userData['skillIndex'] = idx;

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.032, 10, 32),
      new THREE.MeshStandardMaterial({
        color: hex,
        emissive: hex,
        emissiveIntensity: 0.45,
        metalness: 0.45,
        roughness: 0.25,
      })
    );

    const beacon = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.22, 0),
      new THREE.MeshStandardMaterial({
        color: hex,
        emissive: hex,
        emissiveIntensity: 0.7,
        metalness: 0.3,
        roughness: 0.2,
      })
    );

    const subNodes: THREE.Mesh[] = [];
    for (let s = 0; s < 3; s++) {
      const sub = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), mats.metal);
      const sa = (s / 3) * Math.PI * 2;
      sub.position.set(Math.cos(sa) * 0.42, Math.sin(sa) * 0.42, 0);
      podGroup.add(sub);
      subNodes.push(sub);
    }

    podGroup.add(ring, beacon);
    carousel.add(podGroup);
    pods.push({ group: podGroup, beacon, subNodes });
  });

  const halo = makeSpriteHalo(mats.glowSpriteTex, pal.glowHex, 4.2, pal.isDark ? 0.28 : 0.14);
  group.add(halo);

  let currentYaw = 0;

  return {
    index: 3,
    id: chapter.id,
    label: '5-Domain Orbital Stack Turret',
    group,
    interactiveRoots: pods.map((p) => p.group),
    update: (state, focusWeight) => {
      if (focusWeight <= 0.02) return;
      const t = state.time * (state.reducedMotion ? 0.15 : 1);

      const targetYaw = -(state.activeSkillCategoryIndex / 5) * Math.PI * 2;
      currentYaw = THREE.MathUtils.lerp(currentYaw, targetYaw, 0.08);
      carousel.rotation.y = currentYaw + state.pointerX * 0.2;

      pods.forEach((pod, idx) => {
        const isActive = idx === state.activeSkillCategoryIndex;
        const targetS = isActive ? 1.28 : 0.88;
        const nextS = THREE.MathUtils.lerp(pod.group.scale.x, targetS, 0.1);
        pod.group.scale.setScalar(nextS);

        pod.beacon.rotation.y = t * (isActive ? 1.8 : 0.6) + idx;
        pod.beacon.rotation.x = t * 0.7;

        const mat = pod.beacon.material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = isActive ? 1.2 : 0.35;
      });
    },
    applyPalette: (nextPal) => {
      halo.material.color.setHex(nextPal.glowHex);
      halo.material.opacity = nextPal.isDark ? 0.28 : 0.14;
    },
  };
}

/**
 * Station 4: 4 Interactive Project Diorama Totems (Selected Works)
 */
function createProjectsDioramaStation(mats: SharedStageMaterials, pal: ThemePalette): AnimatronicStation {
  const chapter = PORTFOLIO_CHAPTERS[4];
  const group = new THREE.Group();
  group.position.set(...chapter.stationPos);

  const stageTurntable = new THREE.Group();
  group.add(stageTurntable);

  // Sleek circular carousel track
  const track = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.03, 10, 64), mats.secondaryMetal);
  track.rotation.x = Math.PI / 2;
  track.position.y = -0.85;
  stageTurntable.add(track);

  const dioramaRadius = 1.75;
  const totems: { root: THREE.Group; animatePart: THREE.Object3D }[] = [];

  // 0: Green Power India — Clean energy turbine + emerald prism
  {
    const root = new THREE.Group();
    root.userData['projectIndex'] = 0;
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 0.18, 20), mats.metal);
    pedestal.position.y = -0.75;
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 1.15, 12), mats.secondaryMetal);
    mast.position.y = -0.15;

    const rotor = new THREE.Group();
    rotor.position.set(0, 0.42, 0.08);
    const hub = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 12), mats.accent);
    rotor.add(hub);
    const bladeGeo = new THREE.BoxGeometry(0.08, 0.56, 0.025);
    for (let b = 0; b < 3; b++) {
      const bladeWrap = new THREE.Group();
      bladeWrap.rotation.z = (b / 3) * Math.PI * 2;
      const blade = new THREE.Mesh(bladeGeo, mats.glow);
      blade.position.y = 0.28;
      bladeWrap.add(blade);
      rotor.add(bladeWrap);
    }

    root.add(pedestal, mast, rotor);
    root.position.set(Math.sin(0) * dioramaRadius, 0, Math.cos(0) * dioramaRadius);
    stageTurntable.add(root);
    totems.push({ root, animatePart: rotor });
  }

  // 1: Tagtics — Floating DOM UI pane + glowing reticle pin + RLS shield ring
  {
    const root = new THREE.Group();
    root.userData['projectIndex'] = 1;
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 0.18, 20), mats.metal);
    pedestal.position.y = -0.75;

    const uiCore = new THREE.Group();
    const pane = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.62, 0.05), mats.glass);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.67, 0.03), mats.metal);
    frame.position.z = -0.02;
    const pin = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.28, 12), mats.accent);
    pin.rotation.x = Math.PI;
    pin.position.set(0.18, 0.12, 0.14);
    const rlsRing = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.022, 8, 32), mats.glow);
    uiCore.add(pane, frame, pin, rlsRing);

    root.add(pedestal, uiCore);
    const ang = Math.PI * 0.5;
    root.position.set(Math.sin(ang) * dioramaRadius, 0, Math.cos(ang) * dioramaRadius);
    stageTurntable.add(root);
    totems.push({ root, animatePart: uiCore });
  }

  // 2: Fashion Studio — Faceted Commerce Vault & Verified Payment Ring
  {
    const root = new THREE.Group();
    root.userData['projectIndex'] = 2;
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 0.18, 20), mats.metal);
    pedestal.position.y = -0.75;

    const vault = new THREE.Group();
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.54, 0.54), mats.metal);
    const jewel = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), mats.warm);
    jewel.position.y = 0.44;
    const payRing = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.025, 10, 36), mats.accent);
    payRing.rotation.x = Math.PI * 0.36;
    vault.add(box, jewel, payRing);

    root.add(pedestal, vault);
    const ang = Math.PI;
    root.position.set(Math.sin(ang) * dioramaRadius, 0, Math.cos(ang) * dioramaRadius);
    stageTurntable.add(root);
    totems.push({ root, animatePart: vault });
  }

  // 3: Ever-Gauzy — Nx Modular ERP Cube Matrix
  {
    const root = new THREE.Group();
    root.userData['projectIndex'] = 3;
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 0.18, 20), mats.metal);
    pedestal.position.y = -0.75;

    const matrix = new THREE.Group();
    const subGeo = new THREE.BoxGeometry(0.18, 0.18, 0.18);
    for (let x = -1; x <= 1; x += 2) {
      for (let y = -1; y <= 1; y += 2) {
        for (let z = -1; z <= 1; z += 2) {
          const cube = new THREE.Mesh(subGeo, (x + y + z) > 0 ? mats.glow : mats.metal);
          cube.position.set(x * 0.16, y * 0.16, z * 0.16);
          matrix.add(cube);
        }
      }
    }

    root.add(pedestal, matrix);
    const ang = Math.PI * 1.5;
    root.position.set(Math.sin(ang) * dioramaRadius, 0, Math.cos(ang) * dioramaRadius);
    stageTurntable.add(root);
    totems.push({ root, animatePart: matrix });
  }

  const halo = makeSpriteHalo(mats.glowSpriteTex, pal.accentHex, 4.6, pal.isDark ? 0.28 : 0.15);
  group.add(halo);

  let currentTurnYaw = 0;

  return {
    index: 4,
    id: chapter.id,
    label: 'Selected Works Diorama · Click totem to inspect',
    group,
    interactiveRoots: totems.map((t) => t.root),
    update: (state, focusWeight) => {
      if (focusWeight <= 0.02) return;
      const t = state.time * (state.reducedMotion ? 0.15 : 1);

      const targetYaw = -(state.activeProjectIndex * Math.PI * 0.5);
      currentTurnYaw = THREE.MathUtils.lerp(currentTurnYaw, targetYaw, 0.08);
      stageTurntable.rotation.y = currentTurnYaw + state.pointerX * 0.16;

      totems.forEach((totem, idx) => {
        const isActive = idx === state.activeProjectIndex;
        const targetScale = isActive ? 1.24 : 0.85;
        totem.root.scale.setScalar(THREE.MathUtils.lerp(totem.root.scale.x, targetScale, 0.1));
        totem.root.position.y = THREE.MathUtils.lerp(
          totem.root.position.y,
          isActive ? 0.15 + Math.sin(t * 1.6) * 0.06 : 0,
          0.1
        );

        if (idx === 0) {
          totem.animatePart.rotation.z -= state.dt * (isActive ? 2.4 : 0.8);
        } else {
          totem.animatePart.rotation.y = t * (isActive ? 0.9 : 0.35) + idx;
        }
      });
    },
    applyPalette: (nextPal) => {
      halo.material.color.setHex(nextPal.accentHex);
      halo.material.opacity = nextPal.isDark ? 0.28 : 0.15;
    },
  };
}

/**
 * Station 5: Articulated Signal Beacon (Contact)
 */
function createSignalBeaconStation(mats: SharedStageMaterials, pal: ThemePalette): AnimatronicStation {
  const chapter = PORTFOLIO_CHAPTERS[5];
  const group = new THREE.Group();
  group.position.set(...chapter.stationPos);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.15, 0.22, 28), mats.metal);
  base.position.y = -1.2;
  group.add(base);

  const armPivot = new THREE.Group();
  armPivot.position.y = -0.95;
  group.add(armPivot);

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 1.35, 14), mats.secondaryMetal);
  mast.position.y = 0.65;
  armPivot.add(mast);

  const dishPivot = new THREE.Group();
  dishPivot.position.y = 1.35;
  armPivot.add(dishPivot);

  const dish = new THREE.Mesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.02, 0.0),
        new THREE.Vector2(0.42, 0.12),
        new THREE.Vector2(0.75, 0.36),
        new THREE.Vector2(0.84, 0.44),
      ],
      28
    ),
    mats.metal
  );
  dish.rotation.x = Math.PI * 0.32;

  const emitterTip = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), mats.accent);
  emitterTip.position.set(0, 0.22, 0.48);
  dishPivot.add(dish, emitterTip);

  // Expanding signal rings
  const waveRings: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const r = new THREE.Mesh(
      new THREE.TorusGeometry(0.45, 0.016, 8, 36),
      new THREE.MeshBasicMaterial({ color: pal.accentHex, transparent: true, opacity: 0.65 })
    );
    r.position.set(0, 0.28, 0.6);
    dishPivot.add(r);
    waveRings.push(r);
  }

  const halo = makeSpriteHalo(mats.glowSpriteTex, pal.accentHex, 4.0, pal.isDark ? 0.3 : 0.16);
  halo.position.y = 0.5;
  group.add(halo);

  let lastPulseSeq = 0;
  let burst = 0;

  return {
    index: 5,
    id: chapter.id,
    label: 'Signal Transmitter · Ready for transmission',
    group,
    interactiveRoots: [dishPivot, base],
    triggerAction: () => {
      burst = 1.0;
    },
    update: (state, focusWeight) => {
      if (state.contactPulseSeq !== lastPulseSeq) {
        lastPulseSeq = state.contactPulseSeq;
        burst = 1.0;
      }
      if (focusWeight <= 0.02) return;
      const t = state.time * (state.reducedMotion ? 0.15 : 1);
      burst = Math.max(0, burst - state.dt * 0.9);

      armPivot.rotation.y = THREE.MathUtils.lerp(armPivot.rotation.y, state.pointerX * 0.55, 0.06);
      dishPivot.rotation.x = THREE.MathUtils.lerp(dishPivot.rotation.x, -state.pointerY * 0.32, 0.06);
      emitterTip.rotation.y = t * (1.8 + burst * 4);

      waveRings.forEach((ring, idx) => {
        const phase = ((t * (0.65 + burst * 1.1) + idx * 0.33) % 1);
        const s = 0.6 + phase * (1.8 + burst * 1.4);
        ring.scale.setScalar(s);
        ring.position.z = 0.55 + phase * 0.95;
        (ring.material as THREE.MeshBasicMaterial).opacity = (1 - phase) * (0.65 + burst * 0.35);
      });
    },
    applyPalette: (nextPal) => {
      waveRings.forEach((r) => {
        (r.material as THREE.MeshBasicMaterial).color.setHex(nextPal.accentHex);
      });
      halo.material.color.setHex(nextPal.accentHex);
      halo.material.opacity = nextPal.isDark ? 0.3 : 0.16;
    },
  };
}

export interface RunwayAtmosphereHandle {
  group: THREE.Group;
  update: (time: number, reducedMotion: boolean) => void;
  applyPalette: (pal: ThemePalette, gridTex: THREE.Texture) => void;
}

/**
 * Architectural runway floor + instanced floating telemetry shards along the 90m sequential path.
 */
export function createRunwayAtmosphere(
  pal: ThemePalette,
  gridTex: THREE.Texture
): RunwayAtmosphereHandle {
  const group = new THREE.Group();

  const floorGeo = new THREE.PlaneGeometry(48, 175);
  const floorMat = new THREE.MeshBasicMaterial({
    map: gridTex,
    transparent: true,
    opacity: pal.isDark ? 0.55 : 0.45,
    depthWrite: false,
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, -2.35, -60);
  group.add(floor);

  // Instanced ambient telemetry shards (zero extra draw calls)
  const shardCount = 84;
  const shardGeo = new THREE.OctahedronGeometry(0.08, 0);
  const shardMat = new THREE.MeshBasicMaterial({
    color: pal.particleHex,
    transparent: true,
    opacity: pal.isDark ? 0.55 : 0.45,
  });
  const shards = new THREE.InstancedMesh(shardGeo, shardMat, shardCount);

  const basePositions: { x: number; y: number; z: number; phase: number }[] = [];
  const dummy = new THREE.Object3D();

  for (let i = 0; i < shardCount; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    const x = side * (3.4 + ((i * 1.73) % 5.8));
    const y = -1.1 + ((i * 0.91) % 4.2);
    const z = 6 - i * 1.6;
    basePositions.push({ x, y, z, phase: i * 0.67 });

    dummy.position.set(x, y, z);
    dummy.scale.setScalar(0.6 + (i % 3) * 0.35);
    dummy.updateMatrix();
    shards.setMatrixAt(i, dummy.matrix);
  }
  shards.instanceMatrix.needsUpdate = true;
  group.add(shards);

  return {
    group,
    update: (time, reducedMotion) => {
      if (reducedMotion) return;
      for (let i = 0; i < shardCount; i++) {
        const bp = basePositions[i];
        dummy.position.set(bp.x, bp.y + Math.sin(time * 0.85 + bp.phase) * 0.25, bp.z);
        dummy.rotation.set(time * 0.4 + bp.phase, time * 0.6, 0);
        dummy.scale.setScalar(0.65 + (i % 3) * 0.3);
        dummy.updateMatrix();
        shards.setMatrixAt(i, dummy.matrix);
      }
      shards.instanceMatrix.needsUpdate = true;
    },
    applyPalette: (nextPal, nextGridTex) => {
      floorMat.map = nextGridTex;
      floorMat.opacity = nextPal.isDark ? 0.55 : 0.45;
      floorMat.needsUpdate = true;
      shardMat.color.setHex(nextPal.particleHex);
      shardMat.opacity = nextPal.isDark ? 0.55 : 0.45;
    },
  };
}

export function buildAllAnimatronicStations(
  mats: SharedStageMaterials,
  pal: ThemePalette
): AnimatronicStation[] {
  const stationList = [
    createHeroGyroStation(mats, pal),
    createWhyEscapementStation(mats, pal),
    createChronoHelixStation(mats, pal),
    createSkillTurretStation(mats, pal),
    createProjectsDioramaStation(mats, pal),
    createSignalBeaconStation(mats, pal),
  ];
  // Scale hero & diorama stations slightly larger for bold editorial presence
  stationList[1].group.scale.setScalar(1.08);
  stationList[3].group.scale.setScalar(1.12);
  stationList[4].group.scale.setScalar(1.1);
  stationList[5].group.scale.setScalar(1.18);
  return stationList;
}
