import { describe, expect, it } from 'vitest';
import {
  PORTFOLIO_CHAPTERS,
  THEME_PALETTES,
  clamp01,
  normalizeThemeOption,
  resolveStageQualityProfile,
  shouldResizeWebGLCanvas,
} from '../../src/app/core/portfolio-stage.config';
import {
  computeCalibratedStationProgress,
  computeSequentialCameraPose,
} from '../../src/app/three/stage-spline';

describe('Portfolio Stage Config & 2-Theme Palette', () => {
  it('provides exactly 2 distinct themes: obsidian (dark) and daylight (light)', () => {
    expect(Object.keys(THEME_PALETTES)).toEqual(['obsidian', 'daylight']);
    expect(THEME_PALETTES.obsidian.isDark).toBe(true);
    expect(THEME_PALETTES.daylight.isDark).toBe(false);
    expect(THEME_PALETTES.obsidian.background).toBe('#09090b');
    expect(THEME_PALETTES.daylight.background).toBe('#faf6ee');
  });

  it('normalizes legacy theme values safely to the 2-theme model', () => {
    expect(normalizeThemeOption('light')).toBe('daylight');
    expect(normalizeThemeOption('daylight')).toBe('daylight');
    expect(normalizeThemeOption('dark')).toBe('obsidian');
    expect(normalizeThemeOption('cyberpunk')).toBe('obsidian');
    expect(normalizeThemeOption(null)).toBe('obsidian');
    expect(normalizeThemeOption(undefined)).toBe('obsidian');
  });

  it('defines 6 sequential chapters in ascending stationT order from 0 to 1', () => {
    expect(PORTFOLIO_CHAPTERS).toHaveLength(6);
    expect(PORTFOLIO_CHAPTERS[0].stationT).toBe(0);
    expect(PORTFOLIO_CHAPTERS[5].stationT).toBe(1);
    for (let i = 1; i < PORTFOLIO_CHAPTERS.length; i++) {
      expect(PORTFOLIO_CHAPTERS[i].stationT).toBeGreaterThan(PORTFOLIO_CHAPTERS[i - 1].stationT);
      expect(PORTFOLIO_CHAPTERS[i].stationPos[2]).toBeLessThan(PORTFOLIO_CHAPTERS[i - 1].stationPos[2]);
    }
  });

  it('computes smooth sequential camera poses along the spline without NaNs', () => {
    const startPose = computeSequentialCameraPose(0, false);
    const midPose = computeSequentialCameraPose(0.5, false);
    const endPose = computeSequentialCameraPose(1, false);

    expect(startPose.activeChapterIndex).toBe(0);
    expect(startPose.stationFocus).toBeCloseTo(1, 2);
    expect(endPose.activeChapterIndex).toBe(5);
    expect(endPose.stationFocus).toBeCloseTo(1, 2);

    // Camera advances monotonically deeper into -Z along the sequential rail
    expect(midPose.position.z).toBeLessThan(startPose.position.z);
    expect(endPose.position.z).toBeLessThan(midPose.position.z);

    // Mobile framing pulls camera further back for full sculpture visibility
    const mobileStart = computeSequentialCameraPose(0, true);
    expect(mobileStart.position.z).toBeGreaterThan(startPose.position.z);
  });

  it('calibrates DOM section scroll offsets accurately to sequential stationT anchors', () => {
    const anchors = [0, 900, 1800, 2700, 3600, 4500];
    expect(computeCalibratedStationProgress(0, anchors)).toBe(0);
    expect(computeCalibratedStationProgress(900, anchors)).toBeCloseTo(0.2, 4);
    expect(computeCalibratedStationProgress(2250, anchors)).toBeCloseTo(0.5, 4);
    expect(computeCalibratedStationProgress(4500, anchors)).toBe(1);
    expect(computeCalibratedStationProgress(9999, anchors)).toBe(1);
  });

  it('clamps out-of-bounds or invalid scroll progress safely', () => {
    expect(clamp01(-0.5)).toBe(0);
    expect(clamp01(1.8)).toBe(1);
    expect(clamp01(Number.NaN)).toBe(0);
  });

  it('ignores mobile URL-bar collapse/expand height deltas on touch viewports', () => {
    // Mobile browser hides URL bar (+88px height) with same width -> skip resize!
    expect(shouldResizeWebGLCanvas(390, 740, 390, 828, true)).toBe(false);
    // Mobile browser shows URL bar (-88px height) with same width -> skip resize!
    expect(shouldResizeWebGLCanvas(390, 828, 390, 740, true)).toBe(false);
    // Orientation change (width & height flip) -> resize!
    expect(shouldResizeWebGLCanvas(390, 844, 844, 390, true)).toBe(true);
    // Large height jump (>140px) -> resize!
    expect(shouldResizeWebGLCanvas(390, 600, 390, 844, true)).toBe(true);
    // Desktop window resize -> always resize!
    expect(shouldResizeWebGLCanvas(1440, 900, 1440, 860, false)).toBe(true);
  });

  it('selects lightweight WebGL quality profile for mobile/small viewports and full quality for desktop', () => {
    const mobileProfile = resolveStageQualityProfile(390, true, 3, 6);
    expect(mobileProfile.lowPower).toBe(true);
    expect(mobileProfile.antialias).toBe(false);
    expect(mobileProfile.enableBumpMaps).toBe(false);
    expect(mobileProfile.maxPixelRatio).toBeLessThanOrEqual(1.2);

    const narrowViewportProfile = resolveStageQualityProfile(480, false, 2, 8);
    expect(narrowViewportProfile.lowPower).toBe(true);
    expect(narrowViewportProfile.antialias).toBe(false);

    const desktopProfile = resolveStageQualityProfile(1440, false, 2, 8);
    expect(desktopProfile.lowPower).toBe(false);
    expect(desktopProfile.antialias).toBe(true);
    expect(desktopProfile.enableBumpMaps).toBe(true);
    expect(desktopProfile.maxPixelRatio).toBe(1.5);
  });
});
