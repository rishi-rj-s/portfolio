export type ThemeOption = 'obsidian' | 'daylight';

export interface ThemePalette {
  id: ThemeOption;
  label: string;
  tagline: string;
  isDark: boolean;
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
    tagline: 'Architectural luxury',
    isDark: true,
    background: '#09090b',
    surface: 'rgba(14, 15, 20, 0.72)',
    surfaceElevated: '#13151c',
    border: 'rgba(255, 255, 255, 0.12)',
    text: '#fafafa',
    textSecondary: '#e4e4e7',
    textMuted: '#a1a1aa',
    primary: '#e5c158',
    primaryInk: '#09090b',
    secondary: '#d4d4d8',
    skyTopHex: 0x030305,
    skyBottomHex: 0x07070a,
    fogHex: 0x07070a,
    metalHex: 0x1e2028,
    secondaryMetalHex: 0x111216,
    accentHex: 0xe5c158,
    glowHex: 0xf4e2a1,
    warmHex: 0xd97706,
    particleHex: 0xe5c158,
    gridHex: 0x22232b,
  },
  daylight: {
    id: 'daylight',
    label: 'Daylight',
    tagline: 'Comfy studio',
    isDark: false,
    background: '#faf6ee',
    surface: 'rgba(255, 253, 248, 0.84)',
    surfaceElevated: '#f2eadc',
    border: 'rgba(24, 24, 27, 0.12)',
    text: '#18181b',
    textSecondary: '#27272a',
    textMuted: '#52525b',
    primary: '#e04f33',
    primaryInk: '#fffdf8',
    secondary: '#0f766e',
    skyTopHex: 0xfefaf2,
    skyBottomHex: 0xf0e8da,
    fogHex: 0xf0e8da,
    metalHex: 0x525763,
    secondaryMetalHex: 0x23252c,
    accentHex: 0xe04f33,
    glowHex: 0x0f766e,
    warmHex: 0xd97706,
    particleHex: 0xe04f33,
    gridHex: 0xc2b59f,
  },
};

export interface ChapterSpec {
  id: 'hero' | 'why-me' | 'experience' | 'skills' | 'projects' | 'contact';
  code: string;
  label: string;
  anchor: string;
  stationT: number;
  stationPos: readonly [number, number, number];
}

export const PORTFOLIO_CHAPTERS: readonly ChapterSpec[] = [
  {
    id: 'hero',
    code: '00',
    label: 'Home',
    anchor: '#hero',
    stationT: 0.0,
    stationPos: [2.55, 0.05, 0],
  },
  {
    id: 'why-me',
    code: '01',
    label: 'About',
    anchor: '#why-me',
    stationT: 0.2,
    stationPos: [-2.65, 0.05, -14],
  },
  {
    id: 'experience',
    code: '02',
    label: 'Experience',
    anchor: '#experience',
    stationT: 0.4,
    stationPos: [0.0, 0.0, -28],
  },
  {
    id: 'skills',
    code: '03',
    label: 'Skills',
    anchor: '#skills',
    stationT: 0.6,
    stationPos: [-2.65, 0.05, -42],
  },
  {
    id: 'projects',
    code: '04',
    label: 'Projects',
    anchor: '#projects',
    stationT: 0.8,
    stationPos: [2.65, 0.05, -56],
  },
  {
    id: 'contact',
    code: '05',
    label: 'Contact',
    anchor: '#contact',
    stationT: 1.0,
    stationPos: [-2.65, 0.05, -70],
  },
] as const;

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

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

export interface StageQualityProfile {
  lowPower: boolean;
  antialias: boolean;
  maxPixelRatio: number;
  enableEnvironment: boolean;
  enableBumpMaps: boolean;
}

export function resolveStageQualityProfile(
  viewportWidth: number,
  isTouch: boolean,
  devicePixelRatio = 1,
  hardwareConcurrency = 8
): StageQualityProfile {
  const isSmallViewport = viewportWidth > 0 && viewportWidth < 768;
  const isLowCore = hardwareConcurrency > 0 && hardwareConcurrency <= 4;
  const lowPower = isTouch || isSmallViewport || isLowCore;

  if (!lowPower) {
    return {
      lowPower: false,
      antialias: true,
      maxPixelRatio: Math.min(Math.max(1, devicePixelRatio), 1.5),
      enableEnvironment: true,
      enableBumpMaps: true,
    };
  }

  // Mobile/small-viewport GPUs (TBDR on Android/iOS) stall under 4x MSAA + high DPR + bump derivatives
  const cappedDpr = isLowCore ? 1 : devicePixelRatio >= 2 ? 1.2 : Math.min(Math.max(1, devicePixelRatio), 1.15);
  return {
    lowPower: true,
    antialias: false,
    maxPixelRatio: cappedDpr,
    enableEnvironment: true,
    enableBumpMaps: false,
  };
}

export function normalizeThemeOption(raw: string | null | undefined): ThemeOption {
  if (raw === 'daylight' || raw === 'light') return 'daylight';
  return 'obsidian';
}
