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
    secondary: '#7dd3fc',
    skyTopHex: 0x070709,
    skyBottomHex: 0x131621,
    fogHex: 0x09090d,
    metalHex: 0x9aa3b2,
    secondaryMetalHex: 0x3b4254,
    accentHex: 0xe5c158,
    glowHex: 0x7dd3fc,
    warmHex: 0xf59e0b,
    particleHex: 0xe5c158,
    gridHex: 0x272a36,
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
    skyBottomHex: 0xe8ddcc,
    fogHex: 0xf6efe3,
    metalHex: 0xf4efe6,
    secondaryMetalHex: 0xc8bca8,
    accentHex: 0xe04f33,
    glowHex: 0x0f766e,
    warmHex: 0xd97706,
    particleHex: 0xe04f33,
    gridHex: 0xd4c8b4,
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
    label: 'Arrival',
    anchor: '#hero',
    stationT: 0.0,
    stationPos: [2.55, 0.05, 0],
  },
  {
    id: 'why-me',
    code: '01',
    label: 'Ethos',
    anchor: '#why-me',
    stationT: 0.2,
    stationPos: [-2.65, 0.05, -36],
  },
  {
    id: 'experience',
    code: '02',
    label: 'Journey',
    anchor: '#experience',
    stationT: 0.4,
    stationPos: [0.0, 0.0, -72],
  },
  {
    id: 'skills',
    code: '03',
    label: 'Arsenal',
    anchor: '#skills',
    stationT: 0.6,
    stationPos: [-2.65, 0.05, -108],
  },
  {
    id: 'projects',
    code: '04',
    label: 'Works',
    anchor: '#projects',
    stationT: 0.8,
    stationPos: [2.65, 0.05, -144],
  },
  {
    id: 'contact',
    code: '05',
    label: 'Signal',
    anchor: '#contact',
    stationT: 1.0,
    stationPos: [-2.65, 0.05, -180],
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

export function normalizeThemeOption(raw: string | null | undefined): ThemeOption {
  if (raw === 'daylight' || raw === 'light') return 'daylight';
  return 'obsidian';
}
