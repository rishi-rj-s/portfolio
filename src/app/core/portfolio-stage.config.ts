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
    stationPos: [2.35, 0.15, 0],
  },
  {
    id: 'why-me',
    code: '01',
    label: 'Ethos',
    anchor: '#why-me',
    stationT: 0.2,
    stationPos: [-2.45, 0.15, -24],
  },
  {
    id: 'experience',
    code: '02',
    label: 'Journey',
    anchor: '#experience',
    stationT: 0.4,
    stationPos: [2.45, 0.2, -48],
  },
  {
    id: 'skills',
    code: '03',
    label: 'Arsenal',
    anchor: '#skills',
    stationT: 0.6,
    stationPos: [-2.45, 0.15, -72],
  },
  {
    id: 'projects',
    code: '04',
    label: 'Works',
    anchor: '#projects',
    stationT: 0.8,
    stationPos: [2.45, 0.2, -96],
  },
  {
    id: 'contact',
    code: '05',
    label: 'Signal',
    anchor: '#contact',
    stationT: 1.0,
    stationPos: [-2.35, 0.2, -120],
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
