import * as THREE from 'three';

export type ThemeOption = 'obsidian' | 'daylight';

export interface ThemePalette {
  id: ThemeOption;
  label: string;
  tagline: string;
  isDark: boolean;
  // CSS tokens
  background: string;
  surface: string;
  surfaceElevated: string;
  border: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primaryInk: string;
  secondary: string;
  // Three.js scene hex tokens
  skyTopHex: number;
  skyBottomHex: number;
  fogHex: number;
  metalHex: number;
  secondaryMetalHex: number;
  accentHex: number;
  glowHex: number;
  warmHex: number;
  particleHex: number;
  gridHex: number;
}

export const THEME_PALETTES: Record<ThemeOption, ThemePalette> = {
  obsidian: {
    id: 'obsidian',
    label: 'Obsidian',
    tagline: 'Carbon precision',
    isDark: true,
    background: '#050507',
    surface: 'rgba(12, 13, 18, 0.78)',
    surfaceElevated: '#0f1016',
    border: 'rgba(255, 255, 255, 0.10)',
    text: '#f5f5f7',
    textSecondary: '#cbd5e1',
    textMuted: '#94a3b8',
    primary: '#d2ff00',
    primaryInk: '#050507',
    secondary: '#38bdf8',
    skyTopHex: 0x050507,
    skyBottomHex: 0x0d111c,
    fogHex: 0x06070b,
    metalHex: 0x161923,
    secondaryMetalHex: 0x262c3d,
    accentHex: 0xd2ff00,
    glowHex: 0x38bdf8,
    warmHex: 0xf59e0b,
    particleHex: 0xd2ff00,
    gridHex: 0x1e293b,
  },
  daylight: {
    id: 'daylight',
    label: 'Daylight',
    tagline: 'Comfy studio',
    isDark: false,
    background: '#faf6ee',
    surface: 'rgba(255, 253, 248, 0.84)',
    surfaceElevated: '#f2eadc',
    border: 'rgba(24, 24, 27, 0.10)',
    text: '#18181b',
    textSecondary: '#3f3f46',
    textMuted: '#57534e',
    primary: '#ea4c38',
    primaryInk: '#fffdf8',
    secondary: '#0d9488',
    skyTopHex: 0xfef9ef,
    skyBottomHex: 0xe9dfd0,
    fogHex: 0xf6efe3,
    metalHex: 0xfffcf5,
    secondaryMetalHex: 0xe6dac6,
    accentHex: 0xea4c38,
    glowHex: 0x14b8a6,
    warmHex: 0xf59e0b,
    particleHex: 0xea4c38,
    gridHex: 0xd6cbb8,
  },
};

export interface ChapterSpec {
  id: 'hero' | 'why-me' | 'experience' | 'skills' | 'projects' | 'contact';
  code: string;
  label: string;
  anchor: string;
  /** Normalized scroll anchor in [0, 1] */
  stationT: number;
  /** Station world center in 3D space */
  stationPos: readonly [number, number, number];
}

export const PORTFOLIO_CHAPTERS: readonly ChapterSpec[] = [
  {
    id: 'hero',
    code: '00',
    label: 'Arrival',
    anchor: '#hero',
    stationT: 0.0,
    stationPos: [2.2, 0.2, 0],
  },
  {
    id: 'why-me',
    code: '01',
    label: 'Ethos',
    anchor: '#why-me',
    stationT: 0.2,
    stationPos: [-2.4, 0.1, -18],
  },
  {
    id: 'experience',
    code: '02',
    label: 'Journey',
    anchor: '#experience',
    stationT: 0.4,
    stationPos: [2.5, 0.2, -36],
  },
  {
    id: 'skills',
    code: '03',
    label: 'Arsenal',
    anchor: '#skills',
    stationT: 0.6,
    stationPos: [-2.5, 0.15, -54],
  },
  {
    id: 'projects',
    code: '04',
    label: 'Works',
    anchor: '#projects',
    stationT: 0.8,
    stationPos: [2.3, 0.25, -72],
  },
  {
    id: 'contact',
    code: '05',
    label: 'Signal',
    anchor: '#contact',
    stationT: 1.0,
    stationPos: [-2.1, 0.2, -90],
  },
] as const;

export interface SequentialCameraPose {
  position: THREE.Vector3;
  lookAt: THREE.Vector3;
  activeChapterIndex: number;
  /** Proximity weight [0..1] to the nearest station */
  stationFocus: number;
}

const DESKTOP_CAM_POINTS = [
  new THREE.Vector3(0.4, 0.6, 8.6),
  new THREE.Vector3(1.1, 0.7, -9.2),
  new THREE.Vector3(-1.2, 0.8, -27.2),
  new THREE.Vector3(1.2, 0.75, -45.2),
  new THREE.Vector3(-1.0, 0.85, -63.0),
  new THREE.Vector3(1.1, 0.75, -81.2),
];

const DESKTOP_LOOK_POINTS = [
  new THREE.Vector3(2.0, 0.2, 0.0),
  new THREE.Vector3(-2.1, 0.1, -18.0),
  new THREE.Vector3(2.2, 0.2, -36.0),
  new THREE.Vector3(-2.2, 0.15, -54.0),
  new THREE.Vector3(2.1, 0.25, -72.0),
  new THREE.Vector3(-1.8, 0.2, -90.0),
];

const MOBILE_CAM_POINTS = [
  new THREE.Vector3(0.0, 0.9, 10.6),
  new THREE.Vector3(0.0, 0.9, -7.4),
  new THREE.Vector3(0.0, 0.95, -25.4),
  new THREE.Vector3(0.0, 0.9, -43.4),
  new THREE.Vector3(0.0, 1.0, -61.4),
  new THREE.Vector3(0.0, 0.95, -79.4),
];

const MOBILE_LOOK_POINTS = [
  new THREE.Vector3(0.8, -0.1, 0.0),
  new THREE.Vector3(-0.9, -0.1, -18.0),
  new THREE.Vector3(0.9, -0.1, -36.0),
  new THREE.Vector3(-0.9, -0.1, -54.0),
  new THREE.Vector3(0.8, -0.05, -72.0),
  new THREE.Vector3(-0.8, -0.1, -90.0),
];

const desktopCamCurve = new THREE.CatmullRomCurve3(DESKTOP_CAM_POINTS, false, 'catmullrom', 0.45);
const desktopLookCurve = new THREE.CatmullRomCurve3(DESKTOP_LOOK_POINTS, false, 'catmullrom', 0.45);
const mobileCamCurve = new THREE.CatmullRomCurve3(MOBILE_CAM_POINTS, false, 'catmullrom', 0.45);
const mobileLookCurve = new THREE.CatmullRomCurve3(MOBILE_LOOK_POINTS, false, 'catmullrom', 0.45);

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

/**
 * Evaluates the sequential 3D camera rail pose for a normalized scroll progress in [0, 1].
 */
export function computeSequentialCameraPose(
  progress: number,
  isMobile: boolean,
  outPos = new THREE.Vector3(),
  outLook = new THREE.Vector3()
): SequentialCameraPose {
  const t = clamp01(progress);
  const camCurve = isMobile ? mobileCamCurve : desktopCamCurve;
  const lookCurve = isMobile ? mobileLookCurve : desktopLookCurve;

  camCurve.getPoint(t, outPos);
  lookCurve.getPoint(t, outLook);

  let nearestIdx = 0;
  let nearestDist = Infinity;
  for (let i = 0; i < PORTFOLIO_CHAPTERS.length; i++) {
    const d = Math.abs(t - PORTFOLIO_CHAPTERS[i].stationT);
    if (d < nearestDist) {
      nearestDist = d;
      nearestIdx = i;
    }
  }

  // Smooth bell curve around each station (width ~0.10)
  const stationFocus = Math.max(0, 1 - nearestDist / 0.12);

  return {
    position: outPos,
    lookAt: outLook,
    activeChapterIndex: nearestIdx,
    stationFocus,
  };
}

/**
 * Guards WebGL renderer resizing against mobile browser URL-bar collapse/expand (~56-120px height deltas)
 * while still honoring real width changes, desktop resizes, and orientation flips.
 */
export function shouldResizeWebGLCanvas(
  prevWidth: number,
  prevHeight: number,
  nextWidth: number,
  nextHeight: number,
  isTouchViewport: boolean,
  mobileHeightThreshold = 140
): boolean {
  if (nextWidth <= 0 || nextHeight <= 0) return false;
  if (prevWidth <= 0 || prevHeight <= 0) return true;
  if (nextWidth !== prevWidth) return true;
  const heightDelta = Math.abs(nextHeight - prevHeight);
  if (!isTouchViewport) {
    return heightDelta > 0;
  }
  return heightDelta > mobileHeightThreshold;
}

/**
 * Normalizes legacy stored theme keys ('dark', 'light', 'ocean', etc.) to the 2 curated themes.
 */
export function normalizeThemeOption(raw: string | null | undefined): ThemeOption {
  if (raw === 'daylight' || raw === 'light') return 'daylight';
  return 'obsidian';
}
