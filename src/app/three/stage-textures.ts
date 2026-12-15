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
 * Fine micro-grain bump texture so flat metallic/lacquer surfaces catch crisp studio speculars.
 */
export function createMicroGrainBumpTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 128);
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y++) {
      const shade = 118 + ((y * 37) % 20);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(0, y, 128, 1);
      for (let x = (y * 13) % 7; x < 128; x += 9) {
        const dot = 110 + ((x * 19 + y * 23) % 36);
        ctx.fillStyle = `rgb(${dot},${dot},${dot})`;
        ctx.fillRect(x, y, 2, 1);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Natural charred-cedar (yakisugi) or warm walnut/hinoki timber grain texture.
 */
export function createTimberGrainTexture(isDark: boolean): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  if (ctx) {
    ctx.fillStyle = isDark ? '#15161b' : '#4a433b';
    ctx.fillRect(0, 0, 256, 256);

    for (let y = 0; y < 256; y += 3) {
      const alpha = isDark ? 0.06 + ((y % 7) * 0.01) : 0.08 + ((y % 5) * 0.015);
      ctx.strokeStyle = isDark
        ? `rgba(255, 255, 255, ${alpha})`
        : `rgba(24, 20, 16, ${alpha})`;
      ctx.lineWidth = (y % 9 === 0) ? 1.8 : 0.9;
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 32; x <= 256; x += 32) {
        const dy = Math.sin(x * 0.04 + y * 0.15) * 2.2;
        ctx.lineTo(x, y + dy);
      }
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Subtle woven linen textile texture for bedding and cloth book covers.
 */
export function createFabricWeaveTexture(isDark: boolean): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 128);
  if (ctx) {
    ctx.fillStyle = isDark ? '#1a1c24' : '#3a3f4a';
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = isDark ? 'rgba(255,255,255,0.045)' : 'rgba(255,255,255,0.07)';
    for (let i = 0; i < 128; i += 4) {
      ctx.fillRect(i, 0, 1, 128);
      ctx.fillRect(0, i, 128, 1);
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
 * Crisp miniature browser UI wireframe texture for the Tagtics project diorama.
 */
export function createTagticsPreviewTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 176);
  if (ctx) {
    ctx.fillStyle = '#09090d';
    ctx.fillRect(0, 0, 256, 176);
    ctx.fillStyle = '#18181f';
    ctx.fillRect(0, 0, 256, 24);
    ctx.fillStyle = '#e5c158';
    ctx.fillRect(14, 40, 108, 46);
    ctx.fillStyle = '#27272f';
    ctx.fillRect(134, 40, 108, 46);
    ctx.fillRect(14, 98, 228, 56);
    ctx.strokeStyle = '#e5c158';
    ctx.lineWidth = 3;
    ctx.strokeRect(134, 40, 108, 46);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Subtle engraved Kanji plaque texture for KanjiQuest's shrine gate.
 */
export function createKanjiPlaqueTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 160);
  if (ctx) {
    ctx.fillStyle = '#121318';
    ctx.fillRect(0, 0, 128, 160);
    ctx.strokeStyle = '#e5c158';
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, 112, 144);
    ctx.fillStyle = '#e5c158';
    ctx.font = '700 64px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('漢', 64, 84);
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
    ctx.fillStyle = isDark ? '#14151a' : '#d6d2ca';
    ctx.fillRect(0, 0, 128, 128);

    ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.032)' : 'rgba(24, 24, 27, 0.065)';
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
    const primaryStroke = isDark ? 'rgba(229, 193, 88, 0.075)' : 'rgba(24, 24, 27, 0.095)';
    const subtleStroke = isDark ? 'rgba(250, 250, 250, 0.035)' : 'rgba(15, 118, 110, 0.07)';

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
  const [canvas, ctx] = makeCanvas(512, 128);
  if (ctx) {
    ctx.fillStyle = highlight ? '#16140c' : '#0b0c10';
    ctx.fillRect(0, 0, 512, 128);

    ctx.strokeStyle = highlight ? '#e5c158' : 'rgba(229, 193, 88, 0.45)';
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 5, 502, 118);

    // Year pill
    ctx.fillStyle = highlight ? '#e5c158' : '#27272a';
    ctx.fillRect(20, 28, 118, 72);
    ctx.fillStyle = highlight ? '#09090b' : '#e5c158';
    ctx.font = '700 28px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(year, 79, 65);

    // Milestone label
    ctx.fillStyle = '#fafafa';
    ctx.font = '700 30px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(label, 158, 65);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createDispatchEnvelopeTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 320);
  if (ctx) {
    // Warm architectural ivory envelope paper
    ctx.fillStyle = '#f2ece0';
    ctx.fillRect(0, 0, 512, 320);

    // Subtle paper grain rules
    ctx.strokeStyle = 'rgba(24, 24, 27, 0.04)';
    ctx.lineWidth = 1;
    for (let y = 16; y < 320; y += 14) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }

    // Precision outer inset frame
    ctx.strokeStyle = '#c9a643';
    ctx.lineWidth = 3;
    ctx.strokeRect(18, 18, 476, 284);
    ctx.strokeStyle = 'rgba(24, 24, 27, 0.16)';
    ctx.lineWidth = 1;
    ctx.strokeRect(24, 24, 464, 272);

    // Top-right postage stamp with subtle postal emblem
    ctx.fillStyle = '#18181b';
    ctx.fillRect(396, 38, 76, 88);
    ctx.strokeStyle = '#e5c158';
    ctx.lineWidth = 2;
    ctx.strokeRect(402, 44, 64, 76);
    ctx.fillStyle = '#e5c158';
    ctx.font = '700 28px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('〒', 434, 88);
    ctx.fillStyle = '#a1a1aa';
    ctx.font = '600 10px ui-monospace, monospace';
    ctx.fillText('48H REPLY', 434, 110);

    // Circular postal cancellation seal overlapping stamp edge
    ctx.strokeStyle = 'rgba(201, 166, 67, 0.72)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(386, 84, 30, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(386, 84, 22, 0, Math.PI * 2);
    ctx.stroke();

    // Subtle return corner tag
    ctx.textAlign = 'left';
    ctx.fillStyle = '#71717a';
    ctx.font = '600 12px ui-monospace, monospace';
    ctx.fillText('FROM: HIRING / COLLAB', 44, 58);

    // Bold recipient header
    ctx.fillStyle = '#09090b';
    ctx.font = '800 26px system-ui, sans-serif';
    ctx.fillText('TO: RISHIRAJ SAJEEV', 44, 148);

    // Crisp handwritten-style ruled address lines
    ctx.fillStyle = '#52525b';
    ctx.font = '600 14px ui-monospace, monospace';
    ctx.fillText('FULL-STACK · ANGULAR & NESTJS', 44, 180);

    ctx.strokeStyle = 'rgba(24, 24, 27, 0.18)';
    ctx.lineWidth = 1.5;
    for (const ly of [194, 222]) {
      ctx.beginPath();
      ctx.moveTo(44, ly);
      ctx.lineTo(356, ly);
      ctx.stroke();
    }

    // Status pill at bottom-left matching Hero availability badge
    ctx.fillStyle = '#09090b';
    ctx.fillRect(44, 244, 214, 30);
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.arc(62, 259, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fafafa';
    ctx.font = '700 12px ui-monospace, monospace';
    ctx.fillText('DIRECT LINE · OPEN', 76, 263);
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
