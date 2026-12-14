import * as THREE from 'three';
import { PORTFOLIO_CHAPTERS, type ThemePalette } from '../core/portfolio-stage.config';

export interface StationInteractionState {
  time: number;
  dt: number;
  scrollProgress: number;
  scrollVelocity: number;
  pointerX: number;
  pointerY: number;
  hoveredWhyIndex: number | null;
  activeSkillCategoryIndex: number;
  activeProjectIndex: number;
  contactPulseSeq: number;
  reducedMotion: boolean;
}

export interface AnimatronicStation {
  index: number;
  id: string;
  label: string;
  group: THREE.Group;
  interactiveRoots: THREE.Object3D[];
  triggerAction?: (hitObject?: THREE.Object3D) => void;
  update: (state: StationInteractionState, focusWeight: number) => void;
  applyPalette: (pal: ThemePalette) => void;
}

export interface SharedStageMaterials {
  metal: THREE.MeshStandardMaterial;
  secondaryMetal: THREE.MeshStandardMaterial;
  accent: THREE.MeshStandardMaterial;
  glow: THREE.MeshStandardMaterial;
  warm: THREE.MeshStandardMaterial;
  glass: THREE.MeshPhysicalMaterial;
  glowSpriteTex: THREE.Texture;
}

export function createSharedStageMaterials(
  pal: ThemePalette,
  machinedTex: THREE.Texture,
  glowSpriteTex: THREE.Texture
): SharedStageMaterials {
  return {
    metal: new THREE.MeshStandardMaterial({
      color: pal.metalHex,
      map: machinedTex,
      metalness: pal.isDark ? 0.88 : 0.22,
      roughness: pal.isDark ? 0.22 : 0.34,
    }),
    secondaryMetal: new THREE.MeshStandardMaterial({
      color: pal.secondaryMetalHex,
      metalness: pal.isDark ? 0.78 : 0.18,
      roughness: pal.isDark ? 0.32 : 0.45,
    }),
    accent: new THREE.MeshStandardMaterial({
      color: pal.accentHex,
      emissive: pal.accentHex,
      emissiveIntensity: pal.isDark ? 0.35 : 0.12,
      metalness: pal.isDark ? 0.72 : 0.3,
      roughness: 0.22,
    }),
    glow: new THREE.MeshStandardMaterial({
      color: pal.glowHex,
      emissive: pal.glowHex,
      emissiveIntensity: pal.isDark ? 0.48 : 0.16,
      metalness: 0.45,
      roughness: 0.2,
    }),
    warm: new THREE.MeshStandardMaterial({
      color: pal.warmHex,
      emissive: pal.warmHex,
      emissiveIntensity: pal.isDark ? 0.32 : 0.14,
      metalness: 0.55,
      roughness: 0.25,
    }),
    glass: new THREE.MeshPhysicalMaterial({
      color: pal.isDark ? 0xe2e8f0 : 0xffffff,
      transparent: true,
      opacity: pal.isDark ? 0.34 : 0.58,
      roughness: 0.1,
      metalness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
    }),
    glowSpriteTex,
  };
}

export function syncSharedMaterialsPalette(
  mats: SharedStageMaterials,
  pal: ThemePalette,
  machinedTex: THREE.Texture
): void {
  mats.metal.color.setHex(pal.metalHex);
  mats.metal.map = machinedTex;
  mats.metal.metalness = pal.isDark ? 0.88 : 0.22;
  mats.metal.roughness = pal.isDark ? 0.22 : 0.34;
  mats.metal.needsUpdate = true;

  mats.secondaryMetal.color.setHex(pal.secondaryMetalHex);
  mats.secondaryMetal.metalness = pal.isDark ? 0.78 : 0.18;
  mats.secondaryMetal.roughness = pal.isDark ? 0.32 : 0.45;

  mats.accent.color.setHex(pal.accentHex);
  mats.accent.emissive.setHex(pal.accentHex);
  mats.accent.emissiveIntensity = pal.isDark ? 0.35 : 0.12;
  mats.accent.metalness = pal.isDark ? 0.72 : 0.3;

  mats.glow.color.setHex(pal.glowHex);
  mats.glow.emissive.setHex(pal.glowHex);
  mats.glow.emissiveIntensity = pal.isDark ? 0.48 : 0.16;

  mats.warm.color.setHex(pal.warmHex);
  mats.warm.emissive.setHex(pal.warmHex);
  mats.warm.emissiveIntensity = pal.isDark ? 0.32 : 0.14;

  mats.glass.color.setHex(pal.isDark ? 0xe2e8f0 : 0xffffff);
  mats.glass.opacity = pal.isDark ? 0.34 : 0.58;
}

function makeSpriteHalo(tex: THREE.Texture, hex: number, scale: number, opacity: number): THREE.Sprite {
  const mat = new THREE.SpriteMaterial({
    map: tex,
    color: hex,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(scale, scale, 1);
  return sprite;
}

function createBeveledPanelGeometry(w: number, h: number, depth: number, r = 0.08): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 3,
    curveSegments: 8,
  });
  geo.center();
  return geo;
}

/**
 * Station 0: Precision Horology Tourbillon & Optical Core (Arrival)
 */
function createHeroGyroStation(mats: SharedStageMaterials, pal: ThemePalette): AnimatronicStation {
  const chapter = PORTFOLIO_CHAPTERS[0];
  const group = new THREE.Group();
  group.position.set(...chapter.stationPos);

  const orrery = new THREE.Group();
  group.add(orrery);

  // Machined optical glass core + metallic turbine spindle
  const crystal = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 1.05, 24), mats.glass);
  const innerCore = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.18, 16), mats.accent);
  const lensTop = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), mats.metal);
  lensTop.position.y = 0.52;
  const lensBot = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 14, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), mats.metal);
  lensBot.position.y = -0.52;
  orrery.add(crystal, innerCore, lensTop, lensBot);

  const cageGroup = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.018, 10, 48), mats.metal);
    rib.rotation.y = (i / 4) * Math.PI;
    cageGroup.add(rib);
  }
  orrery.add(cageGroup);

  const buildRing = (radius: number, tube: number, ringMat: THREE.Material, collarMat: THREE.Material, collarCount: number) => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 16, 88), ringMat));
    const collarGeo = new THREE.CylinderGeometry(tube * 1.9, tube * 1.9, tube * 3.2, 12);
    for (let i = 0; i < collarCount; i++) {
      const a = (i / collarCount) * Math.PI * 2;
      const c = new THREE.Mesh(collarGeo, collarMat);
      c.position.set(Math.cos(a) * radius, Math.sin(a) * radius, 0);
      c.rotation.z = a;
      g.add(c);
    }
    return g;
  };

  const ring1 = buildRing(1.08, 0.032, mats.metal, mats.accent, 4);
  const sat1 = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 16), mats.accent);
  sat1.position.set(1.08, 0, 0);
  ring1.add(sat1);

  const ring2 = buildRing(1.42, 0.026, mats.secondaryMetal, mats.glow, 4);
  const sat2 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.14, 12), mats.glow);
  sat2.position.set(-1.42, 0, 0);
  ring2.add(sat2);

  const ring3 = buildRing(1.76, 0.022, mats.accent, mats.metal, 12);

  orrery.add(ring1, ring2, ring3);

  // Stepped chamfered base plinth with 24 degree ticks
  const baseOuter = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.62, 0.14, 48), mats.secondaryMetal);
  baseOuter.position.y = -1.94;
  const baseInner = new THREE.Mesh(new THREE.CylinderGeometry(1.14, 1.22, 0.08, 48), mats.metal);
  baseInner.position.y = -1.84;
  const dialRing = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.014, 10, 72), mats.accent);
  dialRing.rotation.x = Math.PI / 2;
  dialRing.position.y = -1.83;
  group.add(baseOuter, baseInner, dialRing);

  const tickGeo = new THREE.BoxGeometry(0.024, 0.02, 0.09);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const tick = new THREE.Mesh(tickGeo, i % 6 === 0 ? mats.accent : mats.metal);
    tick.position.set(Math.sin(a) * 1.32, -1.82, Math.cos(a) * 1.32);
    tick.rotation.y = a;
    group.add(tick);
  }

  const halo = makeSpriteHalo(mats.glowSpriteTex, pal.accentHex, 4.0, pal.isDark ? 0.22 : 0.12);
  orrery.add(halo);

  let spinBurst = 0;

  return {
    index: 0,
    id: chapter.id,
    label: 'Tourbillon Chronometer · Click to impulse',
    group,
    interactiveRoots: [crystal, orrery],
    triggerAction: () => {
      spinBurst = 5.5;
    },
    update: (state, focusWeight) => {
      if (focusWeight <= 0.02) return;
      const motionScale = state.reducedMotion ? 0.15 : 1;
      spinBurst = Math.max(0, spinBurst - state.dt * 3.8);

      const velBoost = Math.min(2.2, Math.abs(state.scrollVelocity) * 0.4);
      const t = state.time * motionScale;

      orrery.position.y = Math.sin(t * 1.35) * 0.08;
      orrery.rotation.y = THREE.MathUtils.lerp(orrery.rotation.y, state.pointerX * 0.34, 0.06);
      orrery.rotation.x = THREE.MathUtils.lerp(orrery.rotation.x, -state.pointerY * 0.2, 0.06);

      crystal.rotation.y += state.dt * (0.45 + velBoost + spinBurst) * motionScale;
      innerCore.rotation.y = -crystal.rotation.y * 1.25;
      cageGroup.rotation.y = crystal.rotation.y * 0.5;

      ring1.rotation.x = 0.62 + Math.sin(t * 0.65) * 0.18;
      ring1.rotation.y += state.dt * (0.58 + spinBurst * 0.9) * motionScale;

      ring2.rotation.y = 0.42 + Math.cos(t * 0.52) * 0.22;
      ring2.rotation.z += state.dt * (-0.38 - velBoost * 0.45 - spinBurst * 0.6) * motionScale;

      ring3.rotation.x = 1.12;
      ring3.rotation.z += state.dt * (0.24 + velBoost * 0.3) * motionScale;
    },
    applyPalette: (nextPal) => {
      halo.material.color.setHex(nextPal.accentHex);
      halo.material.opacity = nextPal.isDark ? 0.22 : 0.12;
    },
  };
}

/**
 * Station 1: 4-Core Cantilevered Architecture Bridge (Why Me)
 * Compact width (<1.9m) so it stays cleanly in the left 45% window.
 */
function createWhyEscapementStation(mats: SharedStageMaterials, pal: ThemePalette): AnimatronicStation {
  const chapter = PORTFOLIO_CHAPTERS[1];
  const group = new THREE.Group();
  group.position.set(...chapter.stationPos);

  const rig = new THREE.Group();
  rig.rotation.y = 0.36;
  group.add(rig);

  // Heavy machined base & twin vertical precision rails
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.08, 0.16, 40), mats.secondaryMetal);
  base.position.y = -1.62;
  const baseTrim = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.016, 10, 48), mats.accent);
  baseTrim.rotation.x = Math.PI / 2;
  baseTrim.position.y = -1.53;
  rig.add(base, baseTrim);

  for (const sx of [-0.36, 0.36]) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.056, 3.05, 16), mats.metal);
    rail.position.set(sx, -0.08, -0.3);
    rig.add(rail);
  }
  const topCap = new THREE.Mesh(createBeveledPanelGeometry(1.05, 0.12, 0.42, 0.04), mats.secondaryMetal);
  topCap.position.set(0, 1.46, -0.22);
  rig.add(topCap);

  // 4 horizontal cantilevered glass-and-titanium architectural modules (Pillars 01-04)
  const moduleBodyGeo = createBeveledPanelGeometry(1.48, 0.34, 0.72, 0.06);
  const moduleGlassGeo = createBeveledPanelGeometry(1.34, 0.18, 0.76, 0.04);

  const modules: {
    group: THREE.Group;
    ledMat: THREE.MeshStandardMaterial;
    baseY: number;
  }[] = [];

  for (let i = 0; i < 4; i++) {
    const y = 0.96 - i * 0.64;
    const mod = new THREE.Group();
    mod.position.set(0, y, 0.08);
    mod.userData['whyIndex'] = i;

    const chassis = new THREE.Mesh(moduleBodyGeo, mats.secondaryMetal);
    const lens = new THREE.Mesh(moduleGlassGeo, mats.glass);

    const ledMat = new THREE.MeshStandardMaterial({
      color: pal.accentHex,
      emissive: pal.accentHex,
      emissiveIntensity: 0.42,
      metalness: 0.4,
      roughness: 0.2,
    });
    const lightBar = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.045, 0.05), ledMat);
    lightBar.position.set(0, 0, 0.41);

    // Side actuator clamp brackets
    for (const bx of [-0.62, 0.62]) {
      const clamp = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.4, 0.22), mats.metal);
      clamp.position.set(bx, 0, -0.22);
      mod.add(clamp);
    }

    mod.add(chassis, lens, lightBar);
    rig.add(mod);
    modules.push({ group: mod, ledMat, baseY: y });
  }

  const halo = makeSpriteHalo(mats.glowSpriteTex, pal.glowHex, 3.6, pal.isDark ? 0.2 : 0.1);
  group.add(halo);

  return {
    index: 1,
    id: chapter.id,
    label: '4-Core Cantilever Bridge · Delivery Pillars',
    group,
    interactiveRoots: modules.map((m) => m.group),
    update: (state, focusWeight) => {
      if (focusWeight <= 0.02) return;
      const t = state.time * (state.reducedMotion ? 0.15 : 1);

      rig.rotation.y = THREE.MathUtils.lerp(rig.rotation.y, 0.36 + state.pointerX * 0.22, 0.06);

      modules.forEach((mod, idx) => {
        const isHighlighted = state.hoveredWhyIndex === idx;
        const targetZ = isHighlighted ? 0.42 : 0.08 + Math.sin(t * 1.4 + idx * 0.9) * 0.035;
        const targetScale = isHighlighted ? 1.08 : state.hoveredWhyIndex !== null ? 0.96 : 1.0;

        mod.group.position.z = THREE.MathUtils.lerp(mod.group.position.z, targetZ, 0.14);
        mod.group.scale.setScalar(THREE.MathUtils.lerp(mod.group.scale.x, targetScale, 0.12));
        mod.ledMat.emissiveIntensity = isHighlighted ? 1.55 : 0.38;
      });
    },
    applyPalette: (nextPal) => {
      modules.forEach((mod) => {
        mod.ledMat.color.setHex(nextPal.accentHex);
        mod.ledMat.emissive.setHex(nextPal.accentHex);
      });
      halo.material.color.setHex(nextPal.glowHex);
      halo.material.opacity = nextPal.isDark ? 0.2 : 0.1;
    },
  };
}

/**
 * Builds an extruded precision spur gear with trapezoidal involute-style teeth and central bore.
 */
function createSpurGearGeometry(
  teeth: number,
  outerR: number,
  rootR: number,
  boreR: number,
  depth: number
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;

  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.18;
    const a2 = a0 + step * 0.34;
    const a3 = a0 + step * 0.56;
    const a4 = a0 + step * 0.72;

    const p0x = Math.cos(a0) * rootR;
    const p0y = Math.sin(a0) * rootR;
    if (i === 0) shape.moveTo(p0x, p0y);
    else shape.lineTo(p0x, p0y);

    shape.lineTo(Math.cos(a1) * rootR, Math.sin(a1) * rootR);
    shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    shape.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
    shape.lineTo(Math.cos(a4) * rootR, Math.sin(a4) * rootR);
  }
  shape.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, 0, boreR, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.008,
    bevelThickness: 0.008,
  });
  geo.center();
  return geo;
}

/**
 * Station 2: Skeleton Tourbillon Chronometer (Journey & Foundations — Career Timepiece)
 * Interlocking counter-rotating spur gears, sapphire bezel, 12 hour indices & open-heart escapement.
 */
function createChronoHelixStation(mats: SharedStageMaterials, pal: ThemePalette): AnimatronicStation {
  const chapter = PORTFOLIO_CHAPTERS[2];
  const group = new THREE.Group();
  group.position.set(...chapter.stationPos);

  const chronometer = new THREE.Group();
  group.add(chronometer);

  // Compact watchmaker pedestal + twin cradle stanchions (keeps head strictly below subtitle)
  const plinthA = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.06, 0.14, 48), mats.secondaryMetal);
  plinthA.position.y = -1.62;
  const plinthB = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.76, 0.11, 48), mats.metal);
  plinthB.position.y = -1.5;
  const plinthTrim = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.016, 10, 64), mats.accent);
  plinthTrim.rotation.x = Math.PI / 2;
  plinthTrim.position.y = -1.48;
  chronometer.add(plinthA, plinthB, plinthTrim);

  const pedestalNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 0.42, 20), mats.metal);
  pedestalNeck.position.y = -1.28;
  chronometer.add(pedestalNeck);

  // Caliper cradle holding the timepiece vertically at y = -0.34
  const watchMount = new THREE.Group();
  watchMount.position.y = -0.34;
  chronometer.add(watchMount);

  const cradleYoke = new THREE.Mesh(
    new THREE.TorusGeometry(1.04, 0.036, 12, 48, Math.PI * 0.72),
    mats.secondaryMetal
  );
  cradleYoke.rotation.z = Math.PI * 1.14;
  watchMount.add(cradleYoke);

  for (const ang of [Math.PI * 0.14, Math.PI * 0.86]) {
    const pivotPin = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.16, 16), mats.accent);
    pivotPin.rotation.z = ang - Math.PI / 2;
    pivotPin.position.set(Math.cos(ang) * 0.99, -Math.sin(ang) * 0.99, 0);
    watchMount.add(pivotPin);
  }

  // Stepped sapphire watch bezel + inner chapter ring + winding crown
  const outerBezel = new THREE.Mesh(new THREE.TorusGeometry(0.94, 0.085, 20, 64), mats.metal);
  const innerRim = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.025, 12, 64), mats.accent);
  innerRim.position.z = 0.05;
  const caseBackRing = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.038, 12, 64), mats.secondaryMetal);
  caseBackRing.position.z = -0.09;
  const sapphireDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.84, 0.024, 48), mats.glass);
  sapphireDisc.rotation.x = Math.PI / 2;
  sapphireDisc.position.z = 0.14;

  // Knurled 2 o'clock winding crown + 4 o'clock chrono pusher
  const crownKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.18, 16), mats.accent);
  crownKnob.rotation.z = Math.PI / 2 - 0.35;
  crownKnob.position.set(Math.cos(0.35) * 1.06, Math.sin(0.35) * 1.06, 0);
  const pusherKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.14, 12), mats.secondaryMetal);
  pusherKnob.rotation.z = Math.PI / 2 + 0.45;
  pusherKnob.position.set(Math.cos(-0.45) * 1.04, Math.sin(-0.45) * 1.04, 0);
  watchMount.add(outerBezel, innerRim, caseBackRing, sapphireDisc, crownKnob, pusherKnob);

  // 12 precision dial hour baton markers around the chapter ring
  for (let h = 0; h < 12; h++) {
    const a = (h / 12) * Math.PI * 2;
    const isCardinal = h % 3 === 0;
    const baton = new THREE.Mesh(
      new THREE.BoxGeometry(isCardinal ? 0.052 : 0.026, isCardinal ? 0.15 : 0.095, 0.045),
      isCardinal ? mats.accent : mats.secondaryMetal
    );
    const r = isCardinal ? 0.74 : 0.77;
    baton.position.set(Math.sin(a) * r, Math.cos(a) * r, 0.04);
    baton.rotation.z = -a;
    watchMount.add(baton);
  }

  // Exposed skeleton bridge plates supporting the movement
  const upperBridge = new THREE.Mesh(createBeveledPanelGeometry(1.42, 0.1, 0.045, 0.03), mats.secondaryMetal);
  upperBridge.position.set(0, 0.28, -0.08);
  const lowerVBridgeL = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.065, 0.045), mats.secondaryMetal);
  lowerVBridgeL.position.set(-0.24, -0.26, -0.07);
  lowerVBridgeL.rotation.z = 0.62;
  const lowerVBridgeR = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.065, 0.045), mats.secondaryMetal);
  lowerVBridgeR.position.set(0.24, -0.26, -0.07);
  lowerVBridgeR.rotation.z = -0.62;
  watchMount.add(upperBridge, lowerVBridgeL, lowerVBridgeR);

  // Precision interlocking gears inside the movement
  const barrelGear = new THREE.Mesh(createSpurGearGeometry(20, 0.42, 0.34, 0.14, 0.045), mats.accent);
  barrelGear.position.set(-0.18, 0.14, -0.02);

  const drivePinion = new THREE.Mesh(createSpurGearGeometry(12, 0.27, 0.21, 0.07, 0.045), mats.metal);
  drivePinion.position.set(0.28, 0.02, -0.02);

  const minorWheel = new THREE.Mesh(createSpurGearGeometry(14, 0.24, 0.18, 0.06, 0.04), mats.secondaryMetal);
  minorWheel.position.set(0.0, -0.36, -0.02);

  watchMount.add(barrelGear, drivePinion, minorWheel);

  // Open-heart oscillating Tourbillon balance wheel at 6 o'clock
  const tourbillon = new THREE.Group();
  tourbillon.position.set(0, -0.38, 0.055);
  const balanceRim = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.018, 10, 36), mats.glow);
  const balanceBar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.022, 0.02), mats.accent);
  const jewelPivot = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.045, 16), mats.warm);
  jewelPivot.rotation.x = Math.PI / 2;
  tourbillon.add(balanceRim, balanceBar, jewelPivot);
  watchMount.add(tourbillon);

  // Central sweeping watch hands (hour, minute, second + cap)
  const hourHandPivot = new THREE.Group();
  hourHandPivot.position.z = 0.085;
  const hourBlade = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.44, 0.022), mats.metal);
  hourBlade.position.y = 0.16;
  hourHandPivot.add(hourBlade);

  const minuteHandPivot = new THREE.Group();
  minuteHandPivot.position.z = 0.105;
  const minuteBlade = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.68, 0.018), mats.accent);
  minuteBlade.position.y = 0.26;
  minuteHandPivot.add(minuteBlade);

  const secondHandPivot = new THREE.Group();
  secondHandPivot.position.z = 0.122;
  const secondBlade = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.78, 0.012), mats.glow);
  secondBlade.position.y = 0.25;
  secondHandPivot.add(secondBlade);

  const centerArbor = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.18, 20), mats.accent);
  centerArbor.rotation.x = Math.PI / 2;
  centerArbor.position.z = 0.06;

  watchMount.add(hourHandPivot, minuteHandPivot, secondHandPivot, centerArbor);

  const halo = makeSpriteHalo(mats.glowSpriteTex, pal.accentHex, 3.2, pal.isDark ? 0.18 : 0.09);
  halo.position.y = -0.34;
  group.add(halo);

  let windImpulse = 0;

  return {
    index: 2,
    id: chapter.id,
    label: 'Skeleton Tourbillon Chronometer',
    group,
    interactiveRoots: [watchMount],
    triggerAction: () => {
      windImpulse = 1.0;
    },
    update: (state, focusWeight) => {
      if (focusWeight <= 0.02) return;
      const t = state.time * (state.reducedMotion ? 0.15 : 1);
      windImpulse = THREE.MathUtils.lerp(windImpulse, 0, 0.04);

      chronometer.rotation.y = THREE.MathUtils.lerp(chronometer.rotation.y, state.pointerX * 0.28, 0.07);
      watchMount.rotation.x = THREE.MathUtils.lerp(watchMount.rotation.x, -state.pointerY * 0.14, 0.07);

      const gearSpeed = (0.55 + windImpulse * 4.5) * (state.reducedMotion ? 0.2 : 1);
      barrelGear.rotation.z = t * gearSpeed;
      drivePinion.rotation.z = -t * gearSpeed * (20 / 12);
      minorWheel.rotation.z = t * gearSpeed * (20 / 14);

      tourbillon.rotation.z = Math.sin(t * (3.8 + windImpulse * 5)) * 1.15;
      secondHandPivot.rotation.z = -(t * (0.45 + windImpulse * 2.2));
      minuteHandPivot.rotation.z = -(0.52 + t * 0.06);
      hourHandPivot.rotation.z = -(1.45 + t * 0.008);
    },
    applyPalette: (nextPal) => {
      halo.material.color.setHex(nextPal.accentHex);
      halo.material.opacity = nextPal.isDark ? 0.18 : 0.09;
    },
  };
}

/**
 * Station 3: 5-Layer Isometric Silicon & Stack Architecture (Shipped Skills)
 * Compact footprint (<2.1m) cleanly framed in left 45% window.
 */
const SKILL_CLUSTER_COLORS = [0x10b981, 0x8b5cf6, 0xf59e0b, 0xef4444, 0x3b82f6];

function createSkillTurretStation(mats: SharedStageMaterials, pal: ThemePalette): AnimatronicStation {
  const chapter = PORTFOLIO_CHAPTERS[3];
  const group = new THREE.Group();
  group.position.set(...chapter.stationPos);

  const stackGroup = new THREE.Group();
  stackGroup.rotation.set(0.24, 0.55, 0);
  group.add(stackGroup);

  // Machined base dock + 4 vertical corner alignment rods
  const dock = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.32, 0.14, 40), mats.secondaryMetal);
  dock.position.y = -1.48;
  stackGroup.add(dock);

  for (const sx of [-0.74, 0.74]) {
    for (const sz of [-0.74, 0.74]) {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 2.75, 10), mats.metal);
      rod.position.set(sx, -0.1, sz);
      stackGroup.add(rod);
    }
  }

  // 5 Horizontal Silicon / Stack Layers (Backend, Database, DevOps, Realtime, Frontend)
  const waferGeo = createBeveledPanelGeometry(1.42, 0.08, 1.42, 0.1);
  const rimFrameGeo = new THREE.BoxGeometry(1.48, 0.04, 0.04);

  const layers: {
    group: THREE.Group;
    barMat: THREE.MeshStandardMaterial;
    baseY: number;
  }[] = [];

  SKILL_CLUSTER_COLORS.forEach((hex, idx) => {
    const baseY = 0.96 - idx * 0.52;
    const layer = new THREE.Group();
    layer.position.y = baseY;
    layer.userData['skillIndex'] = idx;

    const wafer = new THREE.Mesh(waferGeo, mats.glass);
    const barMat = new THREE.MeshStandardMaterial({
      color: hex,
      emissive: hex,
      emissiveIntensity: 0.55,
      metalness: 0.45,
      roughness: 0.2,
    });

    // Edge bus strip + glowing micro-traces on each layer
    const frontStrip = new THREE.Mesh(rimFrameGeo, barMat);
    frontStrip.position.set(0, 0, 0.74);
    const sideStrip = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 1.48), barMat);
    sideStrip.position.set(0.74, 0, 0);

    // 3 metallic data bus bars embedded on wafer top
    for (let b = -1; b <= 1; b++) {
      const trace = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.025, 0.06), mats.metal);
      trace.position.set(0, 0.045, b * 0.26);
      layer.add(trace);
    }

    // Domain core node at center of wafer
    const node = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.11, 20), barMat);
    layer.add(wafer, frontStrip, sideStrip, node);

    stackGroup.add(layer);
    layers.push({ group: layer, barMat, baseY });
  });

  const halo = makeSpriteHalo(mats.glowSpriteTex, pal.glowHex, 3.6, pal.isDark ? 0.2 : 0.1);
  group.add(halo);

  return {
    index: 3,
    id: chapter.id,
    label: '5-Layer Stack Architecture · Click layer',
    group,
    interactiveRoots: layers.map((l) => l.group),
    update: (state, focusWeight) => {
      if (focusWeight <= 0.02) return;
      const t = state.time * (state.reducedMotion ? 0.15 : 1);

      stackGroup.rotation.y = THREE.MathUtils.lerp(stackGroup.rotation.y, 0.55 + state.pointerX * 0.26, 0.06);
      stackGroup.rotation.x = THREE.MathUtils.lerp(stackGroup.rotation.x, 0.24 - state.pointerY * 0.12, 0.06);

      layers.forEach((layer, idx) => {
        const isActive = idx === state.activeSkillCategoryIndex;
        const offset = isActive ? 0.18 : idx < state.activeSkillCategoryIndex ? 0.12 : -0.12;
        const targetY = layer.baseY + offset + Math.sin(t * 1.3 + idx * 0.8) * 0.025;
        const targetS = isActive ? 1.1 : 0.96;

        layer.group.position.y = THREE.MathUtils.lerp(layer.group.position.y, targetY, 0.14);
        layer.group.scale.setScalar(THREE.MathUtils.lerp(layer.group.scale.x, targetS, 0.12));
        layer.barMat.emissiveIntensity = isActive ? 1.45 : 0.35;
      });
    },
    applyPalette: (nextPal) => {
      halo.material.color.setHex(nextPal.glowHex);
      halo.material.opacity = nextPal.isDark ? 0.2 : 0.1;
    },
  };
}

/**
 * Station 4: 4 Architectural Product Dioramas on Machined Studio Turntable (Works)
 */
function createProjectsDioramaStation(mats: SharedStageMaterials, pal: ThemePalette): AnimatronicStation {
  const chapter = PORTFOLIO_CHAPTERS[4];
  const group = new THREE.Group();
  group.position.set(...chapter.stationPos);

  const stageTurntable = new THREE.Group();
  group.add(stageTurntable);

  const stageBase = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.2, 0.15, 64), mats.secondaryMetal);
  stageBase.position.y = -1.02;
  const stageRim = new THREE.Mesh(new THREE.TorusGeometry(2.08, 0.024, 12, 72), mats.accent);
  stageRim.rotation.x = Math.PI / 2;
  stageRim.position.y = -0.94;
  stageTurntable.add(stageBase, stageRim);

  const dioramaRadius = 1.48;
  const projectCount = 5;
  const angleStep = (Math.PI * 2) / projectCount;
  const totems: { root: THREE.Group; animatePart: THREE.Object3D }[] = [];

  const makePedestal = () => {
    const p = new THREE.Group();
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.56, 0.16, 28), mats.metal);
    disc.position.y = -0.85;
    const trim = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.015, 8, 36), mats.accent);
    trim.rotation.x = Math.PI / 2;
    trim.position.y = -0.77;
    p.add(disc, trim);
    return p;
  };

  // 0: Green Power India — Offshore Wind Turbine + Tilted Solar Array
  {
    const root = new THREE.Group();
    root.userData['projectIndex'] = 0;
    root.add(makePedestal());

    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.068, 1.32, 16), mats.metal);
    tower.position.y = -0.09;
    const nacelle = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.13, 0.32), mats.secondaryMetal);
    nacelle.position.set(0, 0.58, -0.04);

    const rotor = new THREE.Group();
    rotor.position.set(0, 0.58, 0.13);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.15, 14), mats.accent);
    nose.rotation.x = Math.PI / 2;
    nose.position.z = 0.04;
    rotor.add(nose);

    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(-0.032, 0);
    bladeShape.lineTo(0.032, 0);
    bladeShape.lineTo(0.011, 0.62);
    bladeShape.lineTo(-0.011, 0.62);
    bladeShape.closePath();
    const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, { depth: 0.016, bevelEnabled: false });

    for (let b = 0; b < 3; b++) {
      const wrap = new THREE.Group();
      wrap.rotation.z = (b / 3) * Math.PI * 2;
      const blade = new THREE.Mesh(bladeGeo, mats.metal);
      blade.rotation.y = 0.18;
      wrap.add(blade);
      rotor.add(wrap);
    }

    const solarPanel = new THREE.Group();
    solarPanel.position.set(0.28, -0.58, 0.22);
    solarPanel.rotation.set(-0.55, -0.35, 0);
    const panelFrame = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.3, 0.03), mats.metal);
    const panelCells = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.26, 0.036), mats.glow);
    solarPanel.add(panelFrame, panelCells);

    root.add(tower, nacelle, rotor, solarPanel);
    root.position.set(0, 0, dioramaRadius);
    stageTurntable.add(root);
    totems.push({ root, animatePart: rotor });
  }

  // 1: Tagtics — Frosted Browser Window + DOM Reticle Pin + RLS Armored Ring
  {
    const root = new THREE.Group();
    root.userData['projectIndex'] = 1;
    root.add(makePedestal());

    const uiAssembly = new THREE.Group();
    uiAssembly.position.y = 0.06;

    const frame = new THREE.Mesh(createBeveledPanelGeometry(0.96, 0.7, 0.04, 0.05), mats.secondaryMetal);
    const glass = new THREE.Mesh(createBeveledPanelGeometry(0.88, 0.62, 0.03, 0.04), mats.glass);
    glass.position.z = 0.03;

    const headerBar = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.08, 0.04), mats.metal);
    headerBar.position.set(0, 0.24, 0.05);
    uiAssembly.add(frame, glass, headerBar);

    for (let d = 0; d < 3; d++) {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 10), d === 0 ? mats.accent : mats.glow);
      dot.position.set(-0.34 + d * 0.055, 0.24, 0.075);
      uiAssembly.add(dot);
    }

    const targetCard = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.25, 0.04), mats.metal);
    targetCard.position.set(0.14, -0.05, 0.06);
    const pin = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.24, 16), mats.accent);
    pin.rotation.x = Math.PI;
    pin.position.set(0.16, 0.13, 0.17);
    const pinHead = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 14), mats.accent);
    pinHead.position.set(0.16, 0.26, 0.17);

    const rlsRing = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.022, 12, 48), mats.glow);
    rlsRing.position.z = -0.02;

    uiAssembly.add(targetCard, pin, pinHead, rlsRing);
    root.add(uiAssembly);

    const ang = angleStep * 1;
    root.position.set(Math.sin(ang) * dioramaRadius, 0, Math.cos(ang) * dioramaRadius);
    stageTurntable.add(root);
    totems.push({ root, animatePart: uiAssembly });
  }

  // 2: Fashion Studio — Commerce Display Vitrine & Payment Security Seal
  {
    const root = new THREE.Group();
    root.userData['projectIndex'] = 2;
    root.add(makePedestal());

    const vault = new THREE.Group();
    vault.position.y = 0.04;

    const glassVitrine = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.66, 0.62), mats.glass);
    const capTop = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.065, 0.7), mats.secondaryMetal);
    capTop.position.y = 0.35;
    const capBot = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.065, 0.7), mats.secondaryMetal);
    capBot.position.y = -0.35;

    const corePrism = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.38, 8), mats.warm);
    const sealRing = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.025, 12, 48), mats.accent);
    sealRing.rotation.x = Math.PI * 0.36;

    vault.add(glassVitrine, capTop, capBot, corePrism, sealRing);
    root.add(vault);

    const ang = angleStep * 2;
    root.position.set(Math.sin(ang) * dioramaRadius, 0, Math.cos(ang) * dioramaRadius);
    stageTurntable.add(root);
    totems.push({ root, animatePart: vault });
  }

  // 3: Ever-Gauzy — 3x3x3 Modular Nx ERP Cube Lattice
  {
    const root = new THREE.Group();
    root.userData['projectIndex'] = 3;
    root.add(makePedestal());

    const matrix = new THREE.Group();
    matrix.position.y = 0.06;
    const subGeo = new THREE.BoxGeometry(0.14, 0.14, 0.14);
    for (let x = -1; x <= 1; x++) {
      for (let y = -1; y <= 1; y++) {
        for (let z = -1; z <= 1; z++) {
          if ((Math.abs(x) + Math.abs(y) + Math.abs(z)) % 2 === 1) continue;
          const isCenter = x === 0 && y === 0 && z === 0;
          const cube = new THREE.Mesh(
            subGeo,
            isCenter ? mats.accent : (x + y + z) % 2 === 0 ? mats.metal : mats.glow
          );
          cube.position.set(x * 0.2, y * 0.2, z * 0.2);
          matrix.add(cube);
        }
      }
    }

    const outerCage = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.76, 0.76),
      new THREE.MeshBasicMaterial({ color: pal.accentHex, wireframe: true, transparent: true, opacity: 0.32 })
    );
    matrix.add(outerCage);

    root.add(matrix);
    const ang = angleStep * 3;
    root.position.set(Math.sin(ang) * dioramaRadius, 0, Math.cos(ang) * dioramaRadius);
    stageTurntable.add(root);
    totems.push({ root, animatePart: matrix });
  }

  // 4: KanjiQuest N4 & N5 — 3D Niwa Shrine Gate & Levitating Kanji Prism
  {
    const root = new THREE.Group();
    root.userData['projectIndex'] = 4;
    root.add(makePedestal());

    const shrine = new THREE.Group();
    shrine.position.y = -0.1;

    // Twin tapered pillars + plinth shoes
    for (const px of [-0.34, 0.34]) {
      const shoe = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.078, 0.14, 16), mats.secondaryMetal);
      shoe.position.set(px, -0.58, 0);
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.056, 1.12, 16), mats.accent);
      pillar.position.set(px, 0.0, 0);
      shrine.add(shoe, pillar);
    }

    // Lower tie beam (Nuki) & curved top lintel (Kasagi)
    const tieBeam = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.065, 0.075), mats.secondaryMetal);
    tieBeam.position.set(0, 0.34, 0);
    const topLintel = new THREE.Mesh(createBeveledPanelGeometry(1.18, 0.1, 0.13, 0.03), mats.metal);
    topLintel.position.set(0, 0.56, 0);
    const crestCap = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.045, 0.15), mats.accent);
    crestCap.position.set(0, 0.62, 0);
    const centerPlaque = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, 0.085), mats.warm);
    centerPlaque.position.set(0, 0.45, 0);

    // Levitating Kanji study crystal inside the gate
    const kanjiCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), mats.glow);
    kanjiCore.position.set(0, -0.02, 0);
    const haloRing = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.016, 10, 40), mats.accent);
    haloRing.position.set(0, -0.02, 0);
    haloRing.rotation.x = Math.PI * 0.38;

    shrine.add(tieBeam, topLintel, crestCap, centerPlaque, kanjiCore, haloRing);
    root.add(shrine);

    const ang = angleStep * 4;
    root.position.set(Math.sin(ang) * dioramaRadius, 0, Math.cos(ang) * dioramaRadius);
    stageTurntable.add(root);
    totems.push({ root, animatePart: shrine });
  }

  const halo = makeSpriteHalo(mats.glowSpriteTex, pal.accentHex, 4.0, pal.isDark ? 0.2 : 0.1);
  group.add(halo);

  let currentTurnYaw = 0;

  return {
    index: 4,
    id: chapter.id,
    label: 'Selected Works Diorama · Click model to switch',
    group,
    interactiveRoots: totems.map((t) => t.root),
    update: (state, focusWeight) => {
      if (focusWeight <= 0.02) return;
      const t = state.time * (state.reducedMotion ? 0.15 : 1);

      const desiredMod = -(state.activeProjectIndex * angleStep);
      const shortestDelta = Math.atan2(
        Math.sin(desiredMod - currentTurnYaw),
        Math.cos(desiredMod - currentTurnYaw)
      );
      currentTurnYaw += shortestDelta * 0.12;
      stageTurntable.rotation.y = currentTurnYaw + state.pointerX * 0.14;

      totems.forEach((totem, idx) => {
        const isActive = idx === state.activeProjectIndex;
        const targetScale = isActive ? 1.22 : 0.84;
        totem.root.scale.setScalar(THREE.MathUtils.lerp(totem.root.scale.x, targetScale, 0.1));
        totem.root.position.y = THREE.MathUtils.lerp(
          totem.root.position.y,
          isActive ? 0.12 + Math.sin(t * 1.5) * 0.05 : 0,
          0.1
        );

        if (idx === 0) {
          totem.animatePart.rotation.z -= state.dt * (isActive ? 2.6 : 0.85);
        } else {
          totem.animatePart.rotation.y = t * (isActive ? 0.72 : 0.28) + idx * 0.6;
        }
      });
    },
    applyPalette: (nextPal) => {
      halo.material.color.setHex(nextPal.accentHex);
      halo.material.opacity = nextPal.isDark ? 0.2 : 0.1;
    },
  };
}

/**
 * Station 5: Articulated Aerospace Telemetry Dish & Gimbal Array (Contact)
 */
function createSignalBeaconStation(mats: SharedStageMaterials, pal: ThemePalette): AnimatronicStation {
  const chapter = PORTFOLIO_CHAPTERS[5];
  const group = new THREE.Group();
  group.position.set(...chapter.stationPos);

  const baseLower = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.16, 0.16, 36), mats.secondaryMetal);
  baseLower.position.y = -1.32;
  const baseUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.78, 0.14, 32), mats.metal);
  baseUpper.position.y = -1.17;
  const baseTrim = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.018, 10, 48), mats.accent);
  baseTrim.rotation.x = Math.PI / 2;
  baseTrim.position.y = -1.17;
  group.add(baseLower, baseUpper, baseTrim);

  const armPivot = new THREE.Group();
  armPivot.position.y = -1.06;
  group.add(armPivot);

  const turretBase = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.35, 0.32, 24), mats.secondaryMetal);
  turretBase.position.y = 0.16;
  armPivot.add(turretBase);

  for (const side of [-1, 1]) {
    const yokeArm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.08, 0.16), mats.metal);
    yokeArm.position.set(side * 0.44, 0.74, 0);
    yokeArm.rotation.z = -side * 0.14;
    armPivot.add(yokeArm);
  }

  const dishPivot = new THREE.Group();
  dishPivot.position.y = 1.18;
  armPivot.add(dishPivot);

  const dish = new THREE.Mesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.02, 0.0),
        new THREE.Vector2(0.32, 0.08),
        new THREE.Vector2(0.66, 0.26),
        new THREE.Vector2(0.9, 0.48),
        new THREE.Vector2(0.96, 0.52),
      ],
      40
    ),
    mats.metal
  );
  dish.rotation.x = Math.PI * 0.34;
  dish.material.side = THREE.DoubleSide;

  const dishRim = new THREE.Mesh(new THREE.TorusGeometry(0.94, 0.026, 12, 56), mats.secondaryMetal);
  dishRim.position.set(0, 0.44, 0.24);
  dishRim.rotation.x = -Math.PI * 0.16;

  const counterweight = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.34, 18), mats.secondaryMetal);
  counterweight.rotation.x = Math.PI * 0.34;
  counterweight.position.set(0, -0.14, -0.18);

  const feedPos = new THREE.Vector3(0, 0.6, 0.44);
  for (let s = 0; s < 3; s++) {
    const a = (s / 3) * Math.PI * 2;
    const anchor = new THREE.Vector3(Math.cos(a) * 0.7, 0.42 + Math.sin(a) * 0.22, 0.16 + Math.sin(a) * 0.16);
    const delta = feedPos.clone().sub(anchor);
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, delta.length(), 8), mats.secondaryMetal);
    strut.position.copy(anchor).addScaledVector(delta, 0.5);
    strut.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize());
    dishPivot.add(strut);
  }

  const emitterTip = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), mats.accent);
  emitterTip.position.copy(feedPos);
  dishPivot.add(dish, dishRim, counterweight, emitterTip);

  const waveRings: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const r = new THREE.Mesh(
      new THREE.TorusGeometry(0.44, 0.015, 10, 48),
      new THREE.MeshBasicMaterial({ color: pal.accentHex, transparent: true, opacity: 0.6 })
    );
    r.position.set(0, 0.62, 0.56);
    dishPivot.add(r);
    waveRings.push(r);
  }

  const halo = makeSpriteHalo(mats.glowSpriteTex, pal.accentHex, 3.8, pal.isDark ? 0.22 : 0.11);
  halo.position.y = 0.52;
  group.add(halo);

  let lastPulseSeq = 0;
  let burst = 0;

  return {
    index: 5,
    id: chapter.id,
    label: 'Aerospace Signal Array · Ready',
    group,
    interactiveRoots: [dishPivot, baseLower],
    triggerAction: () => {
      burst = 1.0;
    },
    update: (state, focusWeight) => {
      if (state.contactPulseSeq !== lastPulseSeq) {
        lastPulseSeq = state.contactPulseSeq;
        burst = 1.0;
      }
      if (focusWeight <= 0.02) return;
      const t = state.time * (state.reducedMotion ? 0.15 : 1);
      burst = Math.max(0, burst - state.dt * 0.9);

      armPivot.rotation.y = THREE.MathUtils.lerp(armPivot.rotation.y, 0.25 + state.pointerX * 0.45, 0.06);
      dishPivot.rotation.x = THREE.MathUtils.lerp(dishPivot.rotation.x, -state.pointerY * 0.24, 0.06);

      waveRings.forEach((ring, idx) => {
        const phase = (t * (0.62 + burst * 1.1) + idx * 0.33) % 1;
        const s = 0.55 + phase * (1.65 + burst * 1.2);
        ring.scale.setScalar(s);
        ring.position.z = 0.56 + phase * 0.9;
        ring.position.y = 0.62 + phase * 0.3;
        (ring.material as THREE.MeshBasicMaterial).opacity = (1 - phase) * (0.55 + burst * 0.4);
      });
    },
    applyPalette: (nextPal) => {
      waveRings.forEach((r) => {
        (r.material as THREE.MeshBasicMaterial).color.setHex(nextPal.accentHex);
      });
      halo.material.color.setHex(nextPal.accentHex);
      halo.material.opacity = nextPal.isDark ? 0.22 : 0.11;
    },
  };
}

export interface RunwayAtmosphereHandle {
  group: THREE.Group;
  update: (time: number, reducedMotion: boolean) => void;
  applyPalette: (pal: ThemePalette, gridTex: THREE.Texture) => void;
}

export function createRunwayAtmosphere(
  pal: ThemePalette,
  gridTex: THREE.Texture,
  glowTex?: THREE.Texture
): RunwayAtmosphereHandle {
  const group = new THREE.Group();

  const floorGeo = new THREE.PlaneGeometry(70, 130);
  const floorMat = new THREE.MeshBasicMaterial({
    map: gridTex,
    transparent: true,
    opacity: pal.isDark ? 0.65 : 0.7,
    depthWrite: false,
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, -2.35, -35);
  group.add(floor);

  const moteCount = 90;
  const positions = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    positions[i * 3] = side * (1.2 + ((i * 2.17) % 8.5));
    positions[i * 3 + 1] = -1.2 + ((i * 0.93) % 5.2);
    positions[i * 3 + 2] = 8 - i * 0.95;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const moteMat = new THREE.PointsMaterial({
    color: pal.particleHex,
    map: glowTex ?? null,
    size: 0.14,
    transparent: true,
    opacity: pal.isDark ? 0.32 : 0.28,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const motes = new THREE.Points(moteGeo, moteMat);
  group.add(motes);

  return {
    group,
    update: (time, reducedMotion) => {
      if (reducedMotion) return;
      motes.position.y = Math.sin(time * 0.45) * 0.14;
    },
    applyPalette: (nextPal, nextGridTex) => {
      floorMat.map = nextGridTex;
      floorMat.opacity = nextPal.isDark ? 0.65 : 0.7;
      floorMat.needsUpdate = true;
      moteMat.color.setHex(nextPal.particleHex);
      moteMat.opacity = nextPal.isDark ? 0.32 : 0.28;
      moteMat.blending = nextPal.isDark ? THREE.AdditiveBlending : THREE.NormalBlending;
    },
  };
}

export function buildAllAnimatronicStations(
  mats: SharedStageMaterials,
  pal: ThemePalette
): AnimatronicStation[] {
  return [
    createHeroGyroStation(mats, pal),
    createWhyEscapementStation(mats, pal),
    createChronoHelixStation(mats, pal),
    createSkillTurretStation(mats, pal),
    createProjectsDioramaStation(mats, pal),
    createSignalBeaconStation(mats, pal),
  ];
}
