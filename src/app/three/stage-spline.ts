import * as THREE from 'three';
import { PORTFOLIO_CHAPTERS, clamp01 } from '../core/portfolio-stage.config';

export interface SequentialCameraPose {
  position: THREE.Vector3;
  lookAt: THREE.Vector3;
  activeChapterIndex: number;
  stationFocus: number;
}

/**
 * Parallel-axis desktop framing:
 * Camera and lookAt shift to opposite side of the sculpture center so left-side stations
 * project strictly inside the left 44% of the viewport and right-side stations strictly
 * inside the right 44%, preventing angled bleed behind copy.
 */
const DESKTOP_CAM_POINTS = [
  new THREE.Vector3(0.1, 0.4, 7.8),
  new THREE.Vector3(-0.2, 0.45, -28.0),
  new THREE.Vector3(0.0, 0.5, -63.8),
  new THREE.Vector3(-0.2, 0.45, -99.8),
  new THREE.Vector3(0.2, 0.45, -135.6),
  new THREE.Vector3(-0.2, 0.45, -172.0),
];

const DESKTOP_LOOK_POINTS = [
  new THREE.Vector3(0.45, 0.05, 0.0),
  new THREE.Vector3(-0.6, 0.05, -36.0),
  new THREE.Vector3(0.0, 0.05, -72.0),
  new THREE.Vector3(-0.6, 0.05, -108.0),
  new THREE.Vector3(0.55, 0.05, -144.0),
  new THREE.Vector3(-0.6, 0.05, -180.0),
];

const MOBILE_CAM_POINTS = [
  new THREE.Vector3(2.2, 0.85, 8.8),
  new THREE.Vector3(-2.3, 0.85, -27.0),
  new THREE.Vector3(0.0, 0.9, -62.8),
  new THREE.Vector3(-2.3, 0.85, -99.0),
  new THREE.Vector3(2.3, 0.9, -135.0),
  new THREE.Vector3(-2.3, 0.85, -171.0),
];

const MOBILE_LOOK_POINTS = [
  new THREE.Vector3(2.55, -0.15, 0.0),
  new THREE.Vector3(-2.65, -0.15, -36.0),
  new THREE.Vector3(0.0, -0.1, -72.0),
  new THREE.Vector3(-2.65, -0.15, -108.0),
  new THREE.Vector3(2.65, -0.1, -144.0),
  new THREE.Vector3(-2.65, -0.1, -180.0),
];

const desktopCamCurve = new THREE.CatmullRomCurve3(DESKTOP_CAM_POINTS, false, 'catmullrom', 0.4);
const desktopLookCurve = new THREE.CatmullRomCurve3(DESKTOP_LOOK_POINTS, false, 'catmullrom', 0.4);
const mobileCamCurve = new THREE.CatmullRomCurve3(MOBILE_CAM_POINTS, false, 'catmullrom', 0.4);
const mobileLookCurve = new THREE.CatmullRomCurve3(MOBILE_LOOK_POINTS, false, 'catmullrom', 0.4);

export function computeCalibratedStationProgress(
  scrollY: number,
  chapterScrollAnchors: readonly number[]
): number {
  const count = chapterScrollAnchors.length;
  if (count < 2) return 0;
  if (scrollY <= chapterScrollAnchors[0]) return 0;
  if (scrollY >= chapterScrollAnchors[count - 1]) return 1;

  for (let i = 0; i < count - 1; i++) {
    const a = chapterScrollAnchors[i];
    const b = chapterScrollAnchors[i + 1];
    if (scrollY >= a && scrollY <= b) {
      const localT = b > a ? (scrollY - a) / (b - a) : 0;
      const startStationT = PORTFOLIO_CHAPTERS[i].stationT;
      const endStationT = PORTFOLIO_CHAPTERS[i + 1].stationT;
      return clamp01(startStationT + localT * (endStationT - startStationT));
    }
  }
  return 1;
}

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

  const stationFocus = Math.max(0, 1 - nearestDist / 0.12);

  return {
    position: outPos,
    lookAt: outLook,
    activeChapterIndex: nearestIdx,
    stationFocus,
  };
}
