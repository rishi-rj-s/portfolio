import * as THREE from 'three';
import { PORTFOLIO_CHAPTERS, clamp01 } from '../core/portfolio-stage.config';

export interface SequentialCameraPose {
  position: THREE.Vector3;
  lookAt: THREE.Vector3;
  activeChapterIndex: number;
  /** Proximity weight [0..1] to the nearest station */
  stationFocus: number;
}

const DESKTOP_CAM_POINTS = [
  new THREE.Vector3(0.55, 0.45, 7.2),
  new THREE.Vector3(-0.65, 0.55, -17.4),
  new THREE.Vector3(0.65, 0.55, -41.4),
  new THREE.Vector3(-0.65, 0.55, -65.4),
  new THREE.Vector3(0.65, 0.6, -89.2),
  new THREE.Vector3(-0.6, 0.5, -113.5),
];

const DESKTOP_LOOK_POINTS = [
  new THREE.Vector3(1.55, 0.15, 0.0),
  new THREE.Vector3(-1.65, 0.15, -24.0),
  new THREE.Vector3(1.65, 0.2, -48.0),
  new THREE.Vector3(-1.65, 0.15, -72.0),
  new THREE.Vector3(1.65, 0.2, -96.0),
  new THREE.Vector3(-1.55, 0.2, -120.0),
];

const MOBILE_CAM_POINTS = [
  new THREE.Vector3(1.6, 0.85, 8.6),
  new THREE.Vector3(-1.7, 0.85, -15.4),
  new THREE.Vector3(1.7, 0.9, -39.4),
  new THREE.Vector3(-1.7, 0.85, -63.4),
  new THREE.Vector3(1.7, 0.95, -87.4),
  new THREE.Vector3(-1.6, 0.85, -111.4),
];

const MOBILE_LOOK_POINTS = [
  new THREE.Vector3(2.35, -0.15, 0.0),
  new THREE.Vector3(-2.45, -0.15, -24.0),
  new THREE.Vector3(2.45, -0.1, -48.0),
  new THREE.Vector3(-2.45, -0.15, -72.0),
  new THREE.Vector3(2.45, -0.1, -96.0),
  new THREE.Vector3(-2.35, -0.1, -120.0),
];

const desktopCamCurve = new THREE.CatmullRomCurve3(DESKTOP_CAM_POINTS, false, 'catmullrom', 0.45);
const desktopLookCurve = new THREE.CatmullRomCurve3(DESKTOP_LOOK_POINTS, false, 'catmullrom', 0.45);
const mobileCamCurve = new THREE.CatmullRomCurve3(MOBILE_CAM_POINTS, false, 'catmullrom', 0.45);
const mobileLookCurve = new THREE.CatmullRomCurve3(MOBILE_LOOK_POINTS, false, 'catmullrom', 0.45);

/**
 * Maps current scrollY against measured chapter anchor Y offsets so each chapter's
 * 3D animatronic station locks cleanly into focus when that section is in view.
 */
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

  const stationFocus = Math.max(0, 1 - nearestDist / 0.12);

  return {
    position: outPos,
    lookAt: outLook,
    activeChapterIndex: nearestIdx,
    stationFocus,
  };
}
