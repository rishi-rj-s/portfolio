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
