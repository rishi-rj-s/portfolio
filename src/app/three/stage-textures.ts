import * as THREE from 'three';
import type { ThemePalette } from '../core/portfolio-stage.config';

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D | null] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return [canvas, canvas.getContext('2d')];
}

/**
 * Soft additive glow sprite for beacons, orbital nodes, and ambient light halos.
 */
export function createGlowSpriteTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 128);
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
    grad.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
    grad.addColorStop(0.28, 'rgba(255, 255, 255, 0.55)');
    grad.addColorStop(0.65, 'rgba(255, 255, 255, 0.14)');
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
 * Procedural micro-machined surface grain (anodized carbon weave / warm ceramic speckle).
 */
export function createMachinedSurfaceTexture(isDark: boolean): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 128);
  if (ctx) {
    ctx.fillStyle = isDark ? '#1a1e29' : '#f4ede2';
    ctx.fillRect(0, 0, 128, 128);

    // Subtle precision micro-hatch
    ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.045)' : 'rgba(24,24,27,0.035)';
    ctx.lineWidth = 1;
    for (let i = -128; i < 256; i += 8) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 128, 128);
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
 * Architectural runway floor grid texture with clean hairline precision.
 */
export function createRunwayGridTexture(isDark: boolean): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  if (ctx) {
    ctx.clearRect(0, 0, 256, 256);
    ctx.strokeStyle = isDark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(87, 83, 78, 0.12)';
    ctx.lineWidth = 1;

    for (let i = 0; i <= 256; i += 32) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 256);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(256, i);
      ctx.stroke();
    }

    // Center accent line
    ctx.strokeStyle = isDark ? 'rgba(210, 255, 0, 0.22)' : 'rgba(234, 76, 56, 0.18)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(128, 0);
    ctx.lineTo(128, 256);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 36);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export interface SkyDomeHandle {
  mesh: THREE.Mesh;
  updatePalette: (palette: ThemePalette) => void;
}

/**
 * Lightweight gradient sky dome with live vertex-color morphing between Obsidian and Daylight.
 */
export function createSkyDome(palette: ThemePalette): SkyDomeHandle {
  const geo = new THREE.SphereGeometry(140, 24, 14);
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
      const t = THREE.MathUtils.clamp((y + 50) / 160, 0, 1);
      tmpColor.copy(bottomColor).lerp(topColor, t);
      colAttr.setXYZ(i, tmpColor.r, tmpColor.g, tmpColor.b);
    }
    colAttr.needsUpdate = true;
  };

  updatePalette(palette);
  return { mesh, updatePalette };
}
