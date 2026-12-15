import * as THREE from 'three';
import type { ThemePalette } from '../core/portfolio-stage.config';

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D | null] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return [canvas, canvas.getContext('2d')];
}

export function createGlowSpriteTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 128);
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
    grad.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
    grad.addColorStop(0.28, 'rgba(255, 255, 255, 0.48)');
    grad.addColorStop(0.65, 'rgba(255, 255, 255, 0.12)');
    grad.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Fine matte grain inspired by charred cedar / brushed obsidian slate in dark mode
 * and warm natural paper/timber in daylight mode.
 */
export function createMachinedSurfaceTexture(isDark: boolean): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 128);
  if (ctx) {
    ctx.fillStyle = isDark ? '#14151a' : '#f2ebe0';
    ctx.fillRect(0, 0, 128, 128);

    ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.032)' : 'rgba(24, 24, 27, 0.035)';
    ctx.lineWidth = 1;
    for (let y = 2; y < 128; y += 5) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(42, y + ((y % 3) - 1), 86, y - ((y % 3) - 1), 128, y);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Organic topographic elevation contours (evoking terraced hillsides & quiet valleys)
 * replacing the retro sci-fi floor grid.
 */
export function createRunwayGridTexture(isDark: boolean): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  if (ctx) {
    ctx.clearRect(0, 0, 512, 512);
    const primaryStroke = isDark ? 'rgba(229, 193, 88, 0.075)' : 'rgba(24, 24, 27, 0.065)';
    const subtleStroke = isDark ? 'rgba(250, 250, 250, 0.035)' : 'rgba(15, 118, 110, 0.045)';

    // Seamless periodic topographic contour ribbons along Y
    const contourCount = 14;
    for (let i = 0; i < contourCount; i++) {
      const baseX = (i / contourCount) * 512;
      ctx.strokeStyle = i % 3 === 0 ? primaryStroke : subtleStroke;
      ctx.lineWidth = i % 3 === 0 ? 1.4 : 0.9;
      ctx.beginPath();
      for (let y = 0; y <= 512; y += 8) {
        const theta = (y / 512) * Math.PI * 2;
        const wave =
          Math.sin(theta * 2 + i * 0.7) * 16 +
          Math.cos(theta * 3 - i * 0.45) * 9 +
          Math.sin(theta + i * 1.2) * 12;
        const x = (baseX + wave + 512) % 512;
        if (y === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // Subtle elevation elevation ticks on major contours
    ctx.fillStyle = isDark ? 'rgba(229, 193, 88, 0.14)' : 'rgba(24, 24, 27, 0.12)';
    for (let k = 0; k < 6; k++) {
      const rx = 64 + ((k * 89) % 384);
      const ry = 48 + ((k * 137) % 416);
      ctx.fillRect(rx, ry, 3, 3);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 9);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Sleek pitch-black IDE screen texture with strictly 4 restrained colors:
 * Pitch Black (#050507), Ivory (#fafafa), Champagne Gold (#e5c158), Muted Slate (#71717a).
 */
export function createLaptopCodeScreenTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 320);
  if (ctx) {
    // Pitch black IDE background
    ctx.fillStyle = '#050507';
    ctx.fillRect(0, 0, 512, 320);

    // Top minimal window bar
    ctx.fillStyle = '#0c0c10';
    ctx.fillRect(0, 0, 512, 24);
    ctx.fillStyle = '#27272a';
    ctx.fillRect(0, 24, 512, 1);

    // 3 monochrome/gold window dots
    const dotColors = ['#e5c158', '#71717a', '#3f3f46'];
    dotColors.forEach((c, idx) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(16 + idx * 14, 12, 3.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // Tab label
    ctx.fillStyle = '#fafafa';
    ctx.font = '600 10px monospace';
    ctx.fillText('tenant-rls.service.ts', 74, 15);

    // Left file explorer sidebar
    ctx.fillStyle = '#09090c';
    ctx.fillRect(0, 25, 108, 273);
    ctx.fillStyle = '#27272a';
    ctx.fillRect(108, 25, 1, 273);

    const files = [
      { name: 'src/', gold: true },
      { name: '  auth.guard.ts', gold: false },
      { name: '  tenant-rls.ts', gold: true },
      { name: '  bento.repo.ts', gold: false },
      { name: '  erp.module.ts', gold: false },
      { name: '  signal.ws.ts', gold: false },
      { name: 'infra/', gold: true },
      { name: '  docker.yml', gold: false },
    ];
    ctx.font = '10px monospace';
    files.forEach((f, idx) => {
      ctx.fillStyle = f.gold ? '#e5c158' : '#71717a';
      ctx.fillText(f.name, 10, 48 + idx * 20);
    });

    // Code lines (strictly Ivory, Champagne Gold, Muted Slate)
    const lines: { segments: [string, string][] }[] = [
      { segments: [['@Injectable', '#e5c158'], ['()', '#71717a']] },
      { segments: [['export class ', '#71717a'], ['TenantRlsService', '#fafafa'], [' {', '#71717a']] },
      { segments: [['  async ', '#71717a'], ['resolveScope', '#e5c158'], ['(orgId: ', '#71717a'], ['string', '#fafafa'], [') {', '#71717a']] },
      { segments: [['    await ', '#71717a'], ['this.db.query(', '#fafafa'], ['`SET LOCAL`', '#e5c158'], [');', '#71717a']] },
      { segments: [['    return ', '#71717a'], ['this.repo.findOwned(orgId);', '#fafafa']] },
      { segments: [['  }', '#71717a']] },
      { segments: [['', '#71717a']] },
      { segments: [['  // zero cross-tenant bleed', '#71717a']] },
      { segments: [['  streamEvents(channel: ', '#71717a'], ['SignalChannel', '#e5c158'], [') {', '#71717a']] },
      { segments: [['    return ', '#71717a'], ['this.bus.subscribe(channel);', '#fafafa']] },
      { segments: [['  }', '#71717a']] },
      { segments: [['}', '#71717a']] },
    ];

    ctx.font = '11px monospace';
    lines.forEach((line, rowIdx) => {
      const y = 52 + rowIdx * 20;
      ctx.fillStyle = '#3f3f46';
      ctx.fillText(String(rowIdx + 1).padStart(2, '0'), 118, y);

      let x = 144;
      for (const [txt, col] of line.segments) {
        ctx.fillStyle = col;
        ctx.fillText(txt, x, y);
        x += ctx.measureText(txt).width;
      }
      if (rowIdx === 9) {
        ctx.fillStyle = '#e5c158';
        ctx.fillRect(x + 4, y - 10, 6, 13);
      }
    });

    // Bottom status bar
    ctx.fillStyle = '#0c0c10';
    ctx.fillRect(0, 298, 512, 22);
    ctx.fillStyle = '#27272a';
    ctx.fillRect(0, 298, 512, 1);
    ctx.fillStyle = '#e5c158';
    ctx.font = '600 9px monospace';
    ctx.fillText('MAIN *   TS 5.9   POSTGRES RLS   OK', 12, 312);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Crisp typography plate for the 4 directional milestone blades on Station 2 (Journey).
 */
export function createSignpostBladeTexture(
  year: string,
  label: string,
  highlight = false
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(384, 96);
  if (ctx) {
    ctx.fillStyle = highlight ? '#16140c' : '#0b0c10';
    ctx.fillRect(0, 0, 384, 96);

    ctx.strokeStyle = highlight ? '#e5c158' : 'rgba(229, 193, 88, 0.45)';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 376, 88);

    // Year pill
    ctx.fillStyle = highlight ? '#e5c158' : '#27272a';
    ctx.fillRect(16, 22, 92, 52);
    ctx.fillStyle = highlight ? '#09090b' : '#e5c158';
    ctx.font = '700 22px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(year, 62, 49);

    // Milestone label
    ctx.fillStyle = '#fafafa';
    ctx.font = '700 24px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(label, 126, 49);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export interface SkyDomeHandle {
  mesh: THREE.Mesh;
  updatePalette: (palette: ThemePalette) => void;
}

export function createSkyDome(palette: ThemePalette): SkyDomeHandle {
  const geo = new THREE.SphereGeometry(220, 24, 14);
  const posAttr = geo.attributes['position'];
  const colors = new Float32Array(posAttr.count * 3);
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.MeshBasicMaterial({
    vertexColors: true,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });

  const mesh = new THREE.Mesh(geo, mat);

  const topColor = new THREE.Color();
  const bottomColor = new THREE.Color();
  const tmpColor = new THREE.Color();

  const updatePalette = (pal: ThemePalette) => {
    topColor.setHex(pal.skyTopHex);
    bottomColor.setHex(pal.skyBottomHex);
    const colAttr = geo.attributes['color'] as THREE.BufferAttribute;
    for (let i = 0; i < posAttr.count; i++) {
      const y = posAttr.getY(i);
      const t = THREE.MathUtils.clamp((y + 60) / 200, 0, 1);
      tmpColor.copy(bottomColor).lerp(topColor, t);
      colAttr.setXYZ(i, tmpColor.r, tmpColor.g, tmpColor.b);
    }
    colAttr.needsUpdate = true;
  };

  updatePalette(palette);
  return { mesh, updatePalette };
}
