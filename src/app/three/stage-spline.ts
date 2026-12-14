import * as THREE from 'three';
import { PORTFOLIO_CHAPTERS, clamp01 } from '../core/portfolio-stage.config';

export interface SequentialCameraPose {
  position: THREE.Vector3;
  lookAt: THREE.Vector3;
  activeChapterIndex: number;
  stationFocus: number;
}

// Gentle 14m station spacing keeps transitions deliberate and weighted when scrolling slowly
const DESKTOP_CAM_POINTS = [
  new THREE.Vector3(0.1, 0.4, 7.8),
  new THREE.Vector3(-0.2, 0.45, -6.0),
  new THREE.Vector3(0.0, 0.5, -19.8),
  new THREE.Vector3(-0.2, 0.45, -34.0),
  new THREE.Vector3(0.2, 0.45, -47.6),
  new THREE.Vector3(-0.2, 0.45, -62.0),
];

const DESKTOP_LOOK_POINTS = [
  new THREE.Vector3(0.45, 0.05, 0.0),
  new THREE.Vector3(-0.6, 0.05, -14.0),
  new THREE.Vector3(0.0, 0.05, -28.0),
  new THREE.Vector3(-0.6, 0.05, -42.0),
  new THREE.Vector3(0.55, 0.05, -56.0),
  new THREE.Vector3(-0.6, 0.05, -70.0),
];

const MOBILE_CAM_POINTS = [
  new THREE.Vector3(2.2, 0.85, 8.8),
  new THREE.Vector3(-2.3, 0.85, -5.0),
  new THREE.Vector3(0.0, 0.9, -18.8),
  new THREE.Vector3(-2.3, 0.85, -33.0),
  new THREE.Vector3(2.3, 0.9, -47.0),
  new THREE.Vector3(-2.3, 0.85, -61.0),
];

const MOBILE_LOOK_POINTS = [
  new THREE.Vector3(2.55, -0.15, 0.0),
  new THREE.Vector3(-2.65, -0.15, -14.0),
  new THREE.Vector3(0.0, -0.1, -28.0),
  new THREE.Vector3(-2.65, -0.15, -42.0),
  new THREE.Vector3(2.65, -0.1, -56.0),
  new THREE.Vector3(-2.65, -0.1, -70.0),
];

const desktopCamCurve = new THREE.CatmullRomCurve3(DESKTOP_CAM_POINTS, false, 'catmullrom', 0.4);
const desktopLookCurve = new THREE.CatmullRomCurve3(DESKTOP_LOOK_POINTS, false, 'catmullrom', 0.4);
const mobileCamCurve = new THREE.CatmullRomCurve3(MOBILE_CAM_POINTS, false, 'catmullrom', 0.4);
const mobileLookCurve = new THREE.CatmullRomCurve3(MOBILE_LOOK_POINTS, false, 'catmullrom', 0.4);

function smoothstep01(t: number): number {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

/**
 * Maps scrollY across chapter anchors with smoothstep dwell plateaus so each 3D sculpture
 * stays calmly in view while reading its section, then transitions smoothly between sections.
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
      const linearT = b > a ? (scrollY - a) / (b - a) : 0;
      const easedT = smoothstep01(linearT);
      const startStationT = PORTFOLIO_CHAPTERS[i].stationT;
      const endStationT = PORTFOLIO_CHAPTERS[i + 1].stationT;
      return clamp01(startStationT + easedT * (endStationT - startStationT));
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
