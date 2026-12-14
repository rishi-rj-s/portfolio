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
    bevelThickness: 0.025,
    bevelSize: 0.025,
    bevelSegments: 3,
    curveSegments: 8,
  });
  geo.center();
  return geo;
}

/**
 * Station 0: Luxury Tourbillon Chronometer / Precision Kinetic Gyroscope
 */
function createHeroGyroStation(mats: SharedStageMaterials, pal: ThemePalette): AnimatronicStation {
  const chapter = PORTFOLIO_CHAPTERS[0];
  const group = new THREE.Group();
  group.position.set(...chapter.stationPos);

  const orrery = new THREE.Group();
  group.add(orrery);

  // Sculpted crystal core inside machined cage
  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.56, 0), mats.glass);
  crystal.scale.set(0.82, 1.48, 0.82);
  const innerCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), mats.accent);
  innerCore.scale.set(0.75, 1.4, 0.75);
  orrery.add(crystal, innerCore);

  // Cage ribs around core
  const cageGroup = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.018, 10, 48), mats.metal);
    rib.rotation.y = (i / 4) * Math.PI;
    cageGroup.add(rib);
  }
  orrery.add(cageGroup);

  // 3 nested precision gimbal rings with bearing collars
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

  const ring1 = buildRing(1.12, 0.032, mats.metal, mats.accent, 4);
  const sat1 = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 16), mats.accent);
  sat1.position.set(1.12, 0, 0);
  ring1.add(sat1);

  const ring2 = buildRing(1.48, 0.026, mats.secondaryMetal, mats.glow, 4);
  const sat2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), mats.glow);
  sat2.position.set(-1.48, 0, 0);
  ring2.add(sat2);

  const ring3 = buildRing(1.84, 0.022, mats.accent, mats.metal, 12);

  orrery.add(ring1, ring2, ring3);

  // Stepped chamfered base plinth with 24 engraved degree ticks
  const baseOuter = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.68, 0.14, 48), mats.secondaryMetal);
  baseOuter.position.y = -1.96;
  const baseInner = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.26, 0.08, 48), mats.metal);
  baseInner.position.y = -1.86;
  const dialRing = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.014, 10, 72), mats.accent);
  dialRing.rotation.x = Math.PI / 2;
  dialRing.position.y = -1.85;
  group.add(baseOuter, baseInner, dialRing);

  const tickGeo = new THREE.BoxGeometry(0.024, 0.02, 0.09);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const tick = new THREE.Mesh(tickGeo, i % 6 === 0 ? mats.accent : mats.metal);
    tick.position.set(Math.sin(a) * 1.36, -1.84, Math.cos(a) * 1.36);
    tick.rotation.y = a;
    group.add(tick);
  }

  const halo = makeSpriteHalo(mats.glowSpriteTex, pal.accentHex, 4.2, pal.isDark ? 0.24 : 0.12);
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

      orrery.position.y = Math.sin(t * 1.35) * 0.1;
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
      halo.material.opacity = nextPal.isDark ? 0.24 : 0.12;
    },
  };
}

/**
 * Station 1: 4-Blade Precision Architectural Vault & Gyro-Reactor (Why Me)
 */
function createWhyEscapementStation(mats: SharedStageMaterials, pal: ThemePalette): AnimatronicStation {
  const chapter = PORTFOLIO_CHAPTERS[1];
  const group = new THREE.Group();
  group.position.set(...chapter.stationPos);

  // Central Gyro-Reactor + Stepped Base Pedestal
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.35, 0.14, 8), mats.secondaryMetal);
  plinth.position.y = -1.75;
  const plinthRing = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.018, 10, 48), mats.accent);
  plinthRing.rotation.x = Math.PI / 2;
  plinthRing.position.y = -1.67;
  group.add(plinth, plinthRing);

  const hubGroup = new THREE.Group();
  const reactorRingA = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.03, 14, 56), mats.accent);
  reactorRingA.rotation.x = Math.PI * 0.36;
  const reactorRingB = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.024, 14, 48), mats.metal);
  reactorRingB.rotation.y = Math.PI * 0.3;
  const hubCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), mats.glow);
  hubGroup.add(reactorRingA, reactorRingB, hubCore);
  group.add(hubGroup);

  const offsets: [number, number, number][] = [
    [-1.22, 0.88, 0.22],
    [1.22, 0.88, -0.18],
    [-1.22, -0.78, -0.18],
    [1.22, -0.78, 0.22],
  ];

  const bladeHousingGeo = createBeveledPanelGeometry(0.84, 0.96, 0.14, 0.1);
  const lensGeo = createBeveledPanelGeometry(0.66, 0.78, 0.06, 0.07);

  const pods: {
    pivot: THREE.Group;
    core: THREE.Mesh;
    collar: THREE.Mesh;
    basePos: THREE.Vector3;
  }[] = [];

  offsets.forEach(([ox, oy, oz], idx) => {
    const pivot = new THREE.Group();
    pivot.position.set(ox, oy, oz);
    pivot.userData['whyIndex'] = idx;

    const housing = new THREE.Mesh(bladeHousingGeo, mats.secondaryMetal);
    const lens = new THREE.Mesh(lensGeo, mats.glass);
    lens.position.z = 0.06;

    // Machined top & bottom clamp caps
    const capGeo = new THREE.BoxGeometry(0.56, 0.06, 0.2);
    const topCap = new THREE.Mesh(capGeo, mats.metal);
    topCap.position.y = 0.49;
    const botCap = new THREE.Mesh(capGeo, mats.metal);
    botCap.position.y = -0.49;

    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), mats.accent.clone());
    core.scale.set(0.85, 1.35, 0.85);
    core.position.z = 0.14;

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.016, 10, 36), mats.metal);
    collar.position.z = 0.12;

    pivot.add(housing, lens, topCap, botCap, core, collar);
    group.add(pivot);

    // Twin parallel precision conduit struts linking hub to each architectural blade
    const dir = new THREE.Vector3(ox, oy, oz);
    const len = dir.length() - 0.35;
    const norm = dir.clone().normalize();
    const sideVec = new THREE.Vector3(-norm.z, 0, norm.x).normalize().multiplyScalar(0.055);
    for (const sign of [-1, 1]) {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, len, 10), mats.metal);
      strut.position.copy(dir.clone().multiplyScalar(0.5)).addScaledVector(sideVec, sign);
      strut.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), norm);
      group.add(strut);
    }

    pods.push({ pivot, core, collar, basePos: new THREE.Vector3(ox, oy, oz) });
  });

  const halo = makeSpriteHalo(mats.glowSpriteTex, pal.glowHex, 3.8, pal.isDark ? 0.22 : 0.12);
  group.add(halo);

  return {
    index: 1,
    id: chapter.id,
    label: 'Architectural Vault · 4 Delivery Pillars',
    group,
    interactiveRoots: pods.map((p) => p.pivot),
    update: (state, focusWeight) => {
      if (focusWeight <= 0.02) return;
      const t = state.time * (state.reducedMotion ? 0.15 : 1);

      group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, state.pointerX * 0.22, 0.05);
      reactorRingA.rotation.z = t * 0.55;
      reactorRingB.rotation.x = t * 0.7;
      hubCore.rotation.y = -t * 0.85;

      pods.forEach((pod, idx) => {
        const isHighlighted = state.hoveredWhyIndex === idx;
        const targetScale = isHighlighted ? 1.18 : state.hoveredWhyIndex !== null ? 0.94 : 1.0;
        const s = THREE.MathUtils.lerp(pod.pivot.scale.x, targetScale, 0.12);
        pod.pivot.scale.setScalar(s);

        const floatY = Math.sin(t * 1.4 + idx * 1.3) * 0.07 + (isHighlighted ? 0.14 : 0);
        pod.pivot.position.y = THREE.MathUtils.lerp(pod.pivot.position.y, pod.basePos.y + floatY, 0.1);
        pod.pivot.rotation.y = THREE.MathUtils.lerp(pod.pivot.rotation.y, isHighlighted ? -Math.sign(pod.basePos.x) * 0.18 : 0, 0.1);

        pod.core.rotation.y = t * (isHighlighted ? 2.2 : 0.85) + idx;
        pod.collar.rotation.z = -t * 0.5 + idx;

        const coreMat = pod.core.material as THREE.MeshStandardMaterial;
        coreMat.emissiveIntensity = isHighlighted ? 1.1 : 0.32;
      });
    },
    applyPalette: (nextPal) => {
      pods.forEach((pod) => {
        const coreMat = pod.core.material as THREE.MeshStandardMaterial;
        coreMat.color.setHex(nextPal.accentHex);
        coreMat.emissive.setHex(nextPal.accentHex);
      });
      halo.material.color.setHex(nextPal.glowHex);
      halo.material.opacity = nextPal.isDark ? 0.22 : 0.12;
    },
  };
}

/**
 * Station 2: Ascending Spiral Atrium & Architectural Curved-Eave Torii Gate (Journey)
 */
function createChronoHelixStation(mats: SharedStageMaterials, pal: ThemePalette): AnimatronicStation {
  const chapter = PORTFOLIO_CHAPTERS[2];
  const group = new THREE.Group();
  group.position.set(...chapter.stationPos);

  const spire = new THREE.Group();
  group.add(spire);

  // Circular stepped plaza base
  const plazaLower = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.75, 0.14, 40), mats.secondaryMetal);
  plazaLower.position.y = -1.75;
  const plazaUpper = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.32, 0.12, 40), mats.metal);
  plazaUpper.position.y = -1.62;
  spire.add(plazaLower, plazaUpper);

  // Fluted central structural spire column
  const column = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 3.1, 16), mats.secondaryMetal);
  column.position.y = -0.08;
  spire.add(column);

  // Ascending helical staircase ribbon around column
  const helixPts: THREE.Vector3[] = [];
  for (let s = 0; s <= 40; s++) {
    const f = s / 40;
    const angle = f * Math.PI * 3.2;
    const r = 0.65 - f * 0.15;
    helixPts.push(new THREE.Vector3(Math.cos(angle) * r, -1.45 + f * 2.55, Math.sin(angle) * r));
  }
  const helixCurve = new THREE.CatmullRomCurve3(helixPts);
  const helixTube = new THREE.Mesh(new THREE.TubeGeometry(helixCurve, 72, 0.032, 10, false), mats.metal);
  spire.add(helixTube);

  // 4 detailed Milestone Rings & Beveled Plaques along the spiral
  const plaques: THREE.Group[] = [];
  const plaqueGeo = createBeveledPanelGeometry(0.62, 0.14, 0.34, 0.04);
  for (let i = 0; i < 4; i++) {
    const pGroup = new THREE.Group();
    const y = -1.15 + i * 0.68;
    pGroup.position.y = y;
    pGroup.rotation.y = i * 1.45;

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.76 - i * 0.06, 0.018, 10, 48), mats.secondaryMetal);
    ring.rotation.x = Math.PI / 2;

    const plaque = new THREE.Mesh(plaqueGeo, mats.metal);
    plaque.position.x = 0.68 - i * 0.05;

    const gem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.1, 0),
      i === 0 ? mats.accent : i === 3 ? mats.warm : mats.glow
    );
    gem.position.set(0.94 - i * 0.05, 0.14, 0);

    pGroup.add(ring, plaque, gem);
    spire.add(pGroup);
    plaques.push(pGroup);
  }

  // Sculpted Architectural Torii Gate crowning the spire
  const torii = new THREE.Group();
  torii.position.set(0, 1.38, 0);

  // Tapered Hashira Pillars + Kamebara pedestal bases
  for (const side of [-1, 1]) {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.14, 14), mats.secondaryMetal);
    base.position.set(side * 0.56, 0.07, 0);
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.078, 0.88, 16), mats.accent);
    pillar.position.set(side * 0.56, 0.52, 0);
    torii.add(base, pillar);
  }

  // Curved Kasagi top lintel (extruded arch)
  const kasagiShape = new THREE.Shape();
  kasagiShape.moveTo(-0.98, 0.09);
  kasagiShape.quadraticCurveTo(0, -0.02, 0.98, 0.09);
  kasagiShape.lineTo(0.9, 0.0);
  kasagiShape.quadraticCurveTo(0, -0.08, -0.9, 0.0);
  kasagiShape.closePath();
  const kasagiGeo = new THREE.ExtrudeGeometry(kasagiShape, {
    depth: 0.18,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    curveSegments: 16,
  });
  kasagiGeo.translate(0, 0, -0.09);
  const kasagi = new THREE.Mesh(kasagiGeo, mats.secondaryMetal);
  kasagi.position.y = 0.96;

  // Shimaki under-beam + Nuki tie-beam + Gakuzuka center plaque
  const shimaki = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.07, 0.13), mats.accent);
  shimaki.position.y = 0.9;
  const nuki = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.065, 0.1), mats.accent);
  nuki.position.y = 0.68;
  const gakuzuka = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.12), mats.warm);
  gakuzuka.position.y = 0.79;

  torii.add(kasagi, shimaki, nuki, gakuzuka);
  spire.add(torii);

  const halo = makeSpriteHalo(mats.glowSpriteTex, pal.warmHex, 3.8, pal.isDark ? 0.22 : 0.12);
  halo.position.y = 1.45;
  group.add(halo);

  return {
    index: 2,
    id: chapter.id,
    label: 'Spiral Atrium & Torii Crest',
    group,
    interactiveRoots: [spire],
    update: (state, focusWeight) => {
      if (focusWeight <= 0.02) return;
      const t = state.time * (state.reducedMotion ? 0.15 : 1);
      spire.rotation.y = t * 0.24 + state.pointerX * 0.3;
      spire.position.y = Math.sin(t * 1.1) * 0.06;

      plaques.forEach((p, idx) => {
        p.rotation.y = idx * 1.45 + Math.sin(t * 0.8 + idx) * 0.12;
      });
      torii.rotation.y = Math.sin(t * 0.75) * 0.16;
    },
    applyPalette: (nextPal) => {
      halo.material.color.setHex(nextPal.warmHex);
      halo.material.opacity = nextPal.isDark ? 0.22 : 0.12;
    },
  };
}

/**
 * Station 3: 5-Blade Precision Compute Core Carousel (Shipped Skills)
 */
const SKILL_CLUSTER_COLORS = [0x10b981, 0x8b5cf6, 0xf59e0b, 0xef4444, 0x3b82f6];

function createSkillTurretStation(mats: SharedStageMaterials, pal: ThemePalette): AnimatronicStation {
  const chapter = PORTFOLIO_CHAPTERS[3];
  const group = new THREE.Group();
  group.position.set(...chapter.stationPos);

  const carousel = new THREE.Group();
  group.add(carousel);

  // Central brushed-titanium server spine with heatsink rings
  const coreShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 2.55, 24), mats.secondaryMetal);
  carousel.add(coreShaft);

  for (let f = -4; f <= 4; f++) {
    const fin = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.035, 24), mats.metal);
    fin.position.y = f * 0.24;
    carousel.add(fin);
  }

  const topCollar = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.026, 12, 64), mats.metal);
  topCollar.rotation.x = Math.PI / 2;
  topCollar.position.y = 1.14;
  const botCollar = topCollar.clone();
  botCollar.position.y = -1.14;
  carousel.add(topCollar, botCollar);

  const bladeChassisGeo = createBeveledPanelGeometry(0.76, 1.32, 0.16, 0.08);
  const bladeGlassGeo = createBeveledPanelGeometry(0.58, 1.08, 0.05, 0.06);

  const blades: {
    group: THREE.Group;
    crystal: THREE.Mesh;
    barMat: THREE.MeshStandardMaterial;
  }[] = [];

  const radius = 1.18;
  SKILL_CLUSTER_COLORS.forEach((hex, idx) => {
    const angle = (idx / 5) * Math.PI * 2;
    const bladeGroup = new THREE.Group();
    bladeGroup.position.set(Math.sin(angle) * radius, 0, Math.cos(angle) * radius);
    bladeGroup.rotation.y = angle;
    bladeGroup.userData['skillIndex'] = idx;

    const chassis = new THREE.Mesh(bladeChassisGeo, mats.secondaryMetal);
    const glass = new THREE.Mesh(bladeGlassGeo, mats.glass);
    glass.position.z = 0.09;

    // 3 horizontal cooling louvers
    for (let l = -1; l <= 1; l++) {
      const louver = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.04, 0.04), mats.metal);
      louver.position.set(0, -0.32 + l * 0.11, 0.11);
      bladeGroup.add(louver);
    }

    const barMat = new THREE.MeshStandardMaterial({
      color: hex,
      emissive: hex,
      emissiveIntensity: 0.75,
      metalness: 0.35,
      roughness: 0.2,
    });
    const statusBar = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.07, 0.05), barMat);
    statusBar.position.set(0, 0.42, 0.11);

    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), barMat);
    crystal.position.set(0, 0.1, 0.18);

    // Structural mounting arms to central spine
    const armGeo = new THREE.BoxGeometry(0.1, 0.06, 0.9);
    const armTop = new THREE.Mesh(armGeo, mats.metal);
    armTop.position.set(0, 0.54, -0.45);
    const armBot = new THREE.Mesh(armGeo, mats.metal);
    armBot.position.set(0, -0.54, -0.45);

    bladeGroup.add(chassis, glass, statusBar, crystal, armTop, armBot);
    carousel.add(bladeGroup);
    blades.push({ group: bladeGroup, crystal, barMat });
  });

  const halo = makeSpriteHalo(mats.glowSpriteTex, pal.glowHex, 4.0, pal.isDark ? 0.22 : 0.12);
  group.add(halo);

  let currentYaw = 0;

  return {
    index: 3,
    id: chapter.id,
    label: '5-Blade Compute Core · Click blade to inspect',
    group,
    interactiveRoots: blades.map((b) => b.group),
    update: (state, focusWeight) => {
      if (focusWeight <= 0.02) return;
      const t = state.time * (state.reducedMotion ? 0.15 : 1);

      const targetYaw = -(state.activeSkillCategoryIndex / 5) * Math.PI * 2;
      currentYaw = THREE.MathUtils.lerp(currentYaw, targetYaw, 0.09);
      carousel.rotation.y = currentYaw + state.pointerX * 0.18;

      blades.forEach((blade, idx) => {
        const isActive = idx === state.activeSkillCategoryIndex;
        const targetS = isActive ? 1.18 : 0.92;
        const nextS = THREE.MathUtils.lerp(blade.group.scale.x, targetS, 0.12);
        blade.group.scale.setScalar(nextS);
        blade.group.position.y = THREE.MathUtils.lerp(
          blade.group.position.y,
          isActive ? 0.18 + Math.sin(t * 1.6) * 0.05 : -0.05,
          0.1
        );

        blade.crystal.rotation.y = t * (isActive ? 2.0 : 0.65) + idx;
        blade.crystal.rotation.x = t * 0.5;
        blade.barMat.emissiveIntensity = isActive ? 1.25 : 0.35;
      });
    },
    applyPalette: (nextPal) => {
      halo.material.color.setHex(nextPal.glowHex);
      halo.material.opacity = nextPal.isDark ? 0.22 : 0.12;
    },
  };
}

/**
 * Station 4: 4 Architectural Showcase Dioramas on a Machined Studio Turntable (Works)
 */
function createProjectsDioramaStation(mats: SharedStageMaterials, pal: ThemePalette): AnimatronicStation {
  const chapter = PORTFOLIO_CHAPTERS[4];
  const group = new THREE.Group();
  group.position.set(...chapter.stationPos);

  const stageTurntable = new THREE.Group();
  group.add(stageTurntable);

  // Machined multi-step turntable stage
  const stageBase = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.5, 0.16, 64), mats.secondaryMetal);
  stageBase.position.y = -1.02;
  const stageRim = new THREE.Mesh(new THREE.TorusGeometry(2.38, 0.025, 12, 72), mats.accent);
  stageRim.rotation.x = Math.PI / 2;
  stageRim.position.y = -0.94;
  stageTurntable.add(stageBase, stageRim);

  const dioramaRadius = 1.68;
  const totems: { root: THREE.Group; animatePart: THREE.Object3D }[] = [];

  const makePedestal = () => {
    const p = new THREE.Group();
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.64, 0.18, 28), mats.metal);
    disc.position.y = -0.85;
    const trim = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.015, 8, 36), mats.accent);
    trim.rotation.x = Math.PI / 2;
    trim.position.y = -0.76;
    p.add(disc, trim);
    return p;
  };

  // 0: Green Power India — Offshore Wind Turbine + Tilted Solar Array
  {
    const root = new THREE.Group();
    root.userData['projectIndex'] = 0;
    root.add(makePedestal());

    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.072, 1.38, 16), mats.metal);
    tower.position.y = -0.06;
    const nacelle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.34), mats.secondaryMetal);
    nacelle.position.set(0, 0.64, -0.04);

    const rotor = new THREE.Group();
    rotor.position.set(0, 0.64, 0.14);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.16, 14), mats.accent);
    nose.rotation.x = Math.PI / 2;
    nose.position.z = 0.05;
    rotor.add(nose);

    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(-0.035, 0);
    bladeShape.lineTo(0.035, 0);
    bladeShape.lineTo(0.012, 0.68);
    bladeShape.lineTo(-0.012, 0.68);
    bladeShape.closePath();
    const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, { depth: 0.018, bevelEnabled: false });

    for (let b = 0; b < 3; b++) {
      const wrap = new THREE.Group();
      wrap.rotation.z = (b / 3) * Math.PI * 2;
      const blade = new THREE.Mesh(bladeGeo, mats.metal);
      blade.rotation.y = 0.18;
      wrap.add(blade);
      rotor.add(wrap);
    }

    // Tilted photovoltaic solar panel on base
    const solarPanel = new THREE.Group();
    solarPanel.position.set(0.32, -0.58, 0.24);
    solarPanel.rotation.set(-0.55, -0.35, 0);
    const panelFrame = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.32, 0.03), mats.metal);
    const panelCells = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.036), mats.glow);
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
    uiAssembly.position.y = 0.08;

    const frame = new THREE.Mesh(createBeveledPanelGeometry(1.06, 0.76, 0.04, 0.06), mats.secondaryMetal);
    const glass = new THREE.Mesh(createBeveledPanelGeometry(0.98, 0.68, 0.03, 0.04), mats.glass);
    glass.position.z = 0.03;

    // Header chrome bar + 3 dots
    const headerBar = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.09, 0.04), mats.metal);
    headerBar.position.set(0, 0.26, 0.05);
    uiAssembly.add(frame, glass, headerBar);

    for (let d = 0; d < 3; d++) {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 10), d === 0 ? mats.accent : mats.glow);
      dot.position.set(-0.38 + d * 0.06, 0.26, 0.078);
      uiAssembly.add(dot);
    }

    // Highlighted DOM card target + 3D pin
    const targetCard = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.28, 0.04), mats.metal);
    targetCard.position.set(0.16, -0.05, 0.06);
    const pin = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.26, 16), mats.accent);
    pin.rotation.x = Math.PI;
    pin.position.set(0.18, 0.14, 0.18);
    const pinHead = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 14), mats.accent);
    pinHead.position.set(0.18, 0.28, 0.18);

    const rlsRing = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.024, 12, 48), mats.glow);
    rlsRing.position.z = -0.02;

    uiAssembly.add(targetCard, pin, pinHead, rlsRing);
    root.add(uiAssembly);

    const ang = Math.PI * 0.5;
    root.position.set(Math.sin(ang) * dioramaRadius, 0, Math.cos(ang) * dioramaRadius);
    stageTurntable.add(root);
    totems.push({ root, animatePart: uiAssembly });
  }

  // 2: Fashion Studio — Commerce Display Vitrine & Payment Verification Seal
  {
    const root = new THREE.Group();
    root.userData['projectIndex'] = 2;
    root.add(makePedestal());

    const vault = new THREE.Group();
    vault.position.y = 0.04;

    const glassVitrine = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.72, 0.68), mats.glass);
    const capTop = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.07, 0.76), mats.secondaryMetal);
    capTop.position.y = 0.38;
    const capBot = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.07, 0.76), mats.secondaryMetal);
    capBot.position.y = -0.38;

    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), mats.warm);
    gem.scale.set(0.9, 1.35, 0.9);

    const sealRing = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.028, 12, 48), mats.accent);
    sealRing.rotation.x = Math.PI * 0.36;

    vault.add(glassVitrine, capTop, capBot, gem, sealRing);
    root.add(vault);

    const ang = Math.PI;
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
    matrix.position.y = 0.08;
    const subGeo = new THREE.BoxGeometry(0.16, 0.16, 0.16);
    for (let x = -1; x <= 1; x++) {
      for (let y = -1; y <= 1; y++) {
        for (let z = -1; z <= 1; z++) {
          // Leave alternating checkerboard voids for intricate architectural silhouette
          if ((Math.abs(x) + Math.abs(y) + Math.abs(z)) % 2 === 1) continue;
          const isCenter = x === 0 && y === 0 && z === 0;
          const cube = new THREE.Mesh(
            subGeo,
            isCenter ? mats.accent : (x + y + z) % 2 === 0 ? mats.metal : mats.glow
          );
          cube.position.set(x * 0.22, y * 0.22, z * 0.22);
          matrix.add(cube);
        }
      }
    }

    const outerCage = new THREE.Mesh(
      new THREE.BoxGeometry(0.84, 0.84, 0.84),
      new THREE.MeshBasicMaterial({ color: pal.accentHex, wireframe: true, transparent: true, opacity: 0.32 })
    );
    matrix.add(outerCage);

    root.add(matrix);
    const ang = Math.PI * 1.5;
    root.position.set(Math.sin(ang) * dioramaRadius, 0, Math.cos(ang) * dioramaRadius);
    stageTurntable.add(root);
    totems.push({ root, animatePart: matrix });
  }

  const halo = makeSpriteHalo(mats.glowSpriteTex, pal.accentHex, 4.4, pal.isDark ? 0.22 : 0.12);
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

      const targetYaw = -(state.activeProjectIndex * Math.PI * 0.5);
      currentTurnYaw = THREE.MathUtils.lerp(currentTurnYaw, targetYaw, 0.085);
      stageTurntable.rotation.y = currentTurnYaw + state.pointerX * 0.14;

      totems.forEach((totem, idx) => {
        const isActive = idx === state.activeProjectIndex;
        const targetScale = isActive ? 1.24 : 0.84;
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
      halo.material.opacity = nextPal.isDark ? 0.22 : 0.12;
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

  // Stepped circular tracking base
  const baseLower = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.28, 0.18, 36), mats.secondaryMetal);
  baseLower.position.y = -1.32;
  const baseUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.86, 0.16, 32), mats.metal);
  baseUpper.position.y = -1.16;
  const baseTrim = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.018, 10, 48), mats.accent);
  baseTrim.rotation.x = Math.PI / 2;
  baseTrim.position.y = -1.16;
  group.add(baseLower, baseUpper, baseTrim);

  // Twin Yoke Gimbal Support
  const armPivot = new THREE.Group();
  armPivot.position.y = -1.05;
  group.add(armPivot);

  const turretBase = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.34, 24), mats.secondaryMetal);
  turretBase.position.y = 0.17;
  armPivot.add(turretBase);

  for (const side of [-1, 1]) {
    const yokeArm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.15, 0.18), mats.metal);
    yokeArm.position.set(side * 0.48, 0.78, 0);
    yokeArm.rotation.z = -side * 0.14;
    armPivot.add(yokeArm);
  }

  // Elevation Gimbal Dish Assembly
  const dishPivot = new THREE.Group();
  dishPivot.position.y = 1.24;
  armPivot.add(dishPivot);

  const dish = new THREE.Mesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.02, 0.0),
        new THREE.Vector2(0.34, 0.08),
        new THREE.Vector2(0.72, 0.28),
        new THREE.Vector2(0.98, 0.52),
        new THREE.Vector2(1.04, 0.56),
      ],
      40
    ),
    mats.metal
  );
  dish.rotation.x = Math.PI * 0.34;
  dish.material.side = THREE.DoubleSide;

  const dishRim = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.028, 12, 56), mats.secondaryMetal);
  dishRim.position.set(0, 0.48, 0.26);
  dishRim.rotation.x = -Math.PI * 0.16;

  // Rear counterweight housing
  const counterweight = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.38, 18), mats.secondaryMetal);
  counterweight.rotation.x = Math.PI * 0.34;
  counterweight.position.set(0, -0.14, -0.2);

  // 3 Tripod feed-horn struts holding central crystal emitter
  const feedPos = new THREE.Vector3(0, 0.65, 0.48);
  for (let s = 0; s < 3; s++) {
    const a = (s / 3) * Math.PI * 2;
    const anchor = new THREE.Vector3(Math.cos(a) * 0.76, 0.46 + Math.sin(a) * 0.25, 0.18 + Math.sin(a) * 0.18);
    const delta = feedPos.clone().sub(anchor);
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, delta.length(), 8), mats.secondaryMetal);
    strut.position.copy(anchor).addScaledVector(delta, 0.5);
    strut.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize());
    dishPivot.add(strut);
  }

  const emitterTip = new THREE.Mesh(new THREE.OctahedronGeometry(0.15, 0), mats.accent);
  emitterTip.position.copy(feedPos);
  dishPivot.add(dish, dishRim, counterweight, emitterTip);

  // Expanding telemetry pulse rings
  const waveRings: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const r = new THREE.Mesh(
      new THREE.TorusGeometry(0.48, 0.016, 10, 48),
      new THREE.MeshBasicMaterial({ color: pal.accentHex, transparent: true, opacity: 0.6 })
    );
    r.position.set(0, 0.68, 0.6);
    dishPivot.add(r);
    waveRings.push(r);
  }

  const halo = makeSpriteHalo(mats.glowSpriteTex, pal.accentHex, 4.0, pal.isDark ? 0.24 : 0.12);
  halo.position.y = 0.55;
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

      armPivot.rotation.y = THREE.MathUtils.lerp(armPivot.rotation.y, state.pointerX * 0.5, 0.06);
      dishPivot.rotation.x = THREE.MathUtils.lerp(dishPivot.rotation.x, -state.pointerY * 0.28, 0.06);
      emitterTip.rotation.y = t * (1.8 + burst * 4);

      waveRings.forEach((ring, idx) => {
        const phase = (t * (0.62 + burst * 1.1) + idx * 0.33) % 1;
        const s = 0.55 + phase * (1.75 + burst * 1.3);
        ring.scale.setScalar(s);
        ring.position.z = 0.62 + phase * 0.95;
        ring.position.y = 0.68 + phase * 0.32;
        (ring.material as THREE.MeshBasicMaterial).opacity = (1 - phase) * (0.55 + burst * 0.4);
      });
    },
    applyPalette: (nextPal) => {
      waveRings.forEach((r) => {
        (r.material as THREE.MeshBasicMaterial).color.setHex(nextPal.accentHex);
      });
      halo.material.color.setHex(nextPal.accentHex);
      halo.material.opacity = nextPal.isDark ? 0.24 : 0.12;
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
  gridTex: THREE.Texture
): RunwayAtmosphereHandle {
  const group = new THREE.Group();

  const floorGeo = new THREE.PlaneGeometry(52, 180);
  const floorMat = new THREE.MeshBasicMaterial({
    map: gridTex,
    transparent: true,
    opacity: pal.isDark ? 0.45 : 0.4,
    depthWrite: false,
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, -2.35, -60);
  group.add(floor);

  const shardCount = 72;
  const shardGeo = new THREE.OctahedronGeometry(0.065, 0);
  const shardMat = new THREE.MeshBasicMaterial({
    color: pal.particleHex,
    transparent: true,
    opacity: pal.isDark ? 0.42 : 0.38,
  });
  const shards = new THREE.InstancedMesh(shardGeo, shardMat, shardCount);

  const basePositions: { x: number; y: number; z: number; phase: number }[] = [];
  const dummy = new THREE.Object3D();

  for (let i = 0; i < shardCount; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    const x = side * (3.8 + ((i * 1.73) % 6.2));
    const y = -1.1 + ((i * 0.91) % 4.2);
    const z = 6 - i * 1.85;
    basePositions.push({ x, y, z, phase: i * 0.67 });

    dummy.position.set(x, y, z);
    dummy.scale.setScalar(0.6 + (i % 3) * 0.3);
    dummy.updateMatrix();
    shards.setMatrixAt(i, dummy.matrix);
  }
  shards.instanceMatrix.needsUpdate = true;
  group.add(shards);

  return {
    group,
    update: (time, reducedMotion) => {
      if (reducedMotion) return;
      for (let i = 0; i < shardCount; i++) {
        const bp = basePositions[i];
        dummy.position.set(bp.x, bp.y + Math.sin(time * 0.8 + bp.phase) * 0.22, bp.z);
        dummy.rotation.set(time * 0.35 + bp.phase, time * 0.5, 0);
        dummy.scale.setScalar(0.6 + (i % 3) * 0.28);
        dummy.updateMatrix();
        shards.setMatrixAt(i, dummy.matrix);
      }
      shards.instanceMatrix.needsUpdate = true;
    },
    applyPalette: (nextPal, nextGridTex) => {
      floorMat.map = nextGridTex;
      floorMat.opacity = nextPal.isDark ? 0.45 : 0.4;
      floorMat.needsUpdate = true;
      shardMat.color.setHex(nextPal.particleHex);
      shardMat.opacity = nextPal.isDark ? 0.42 : 0.38;
    },
  };
}

export function buildAllAnimatronicStations(
  mats: SharedStageMaterials,
  pal: ThemePalette
): AnimatronicStation[] {
  const stationList = [
    createHeroGyroStation(mats, pal),
    createWhyEscapementStation(mats, pal),
    createChronoHelixStation(mats, pal),
    createSkillTurretStation(mats, pal),
    createProjectsDioramaStation(mats, pal),
    createSignalBeaconStation(mats, pal),
  ];
  stationList[1].group.scale.setScalar(1.06);
  stationList[3].group.scale.setScalar(1.1);
  stationList[4].group.scale.setScalar(1.08);
  stationList[5].group.scale.setScalar(1.12);
  return stationList;
}
