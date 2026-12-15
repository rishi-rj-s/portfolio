import * as THREE from 'three';
import { PORTFOLIO_CHAPTERS, type ThemePalette } from '../core/portfolio-stage.config';
import { createLaptopCodeScreenTexture } from './stage-textures';
import { getVisitAtmosphere } from '../utils/inaka-easter-egg';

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
      metalness: pal.isDark ? 0.62 : 0.18,
      roughness: pal.isDark ? 0.34 : 0.42,
    }),
    secondaryMetal: new THREE.MeshStandardMaterial({
      color: pal.secondaryMetalHex,
      metalness: pal.isDark ? 0.45 : 0.14,
      roughness: pal.isDark ? 0.52 : 0.56,
    }),
    accent: new THREE.MeshStandardMaterial({
      color: pal.accentHex,
      emissive: pal.accentHex,
      emissiveIntensity: pal.isDark ? 0.3 : 0.12,
      metalness: pal.isDark ? 0.68 : 0.28,
      roughness: 0.24,
    }),
    glow: new THREE.MeshStandardMaterial({
      color: pal.glowHex,
      emissive: pal.glowHex,
      emissiveIntensity: pal.isDark ? 0.38 : 0.14,
      metalness: 0.38,
      roughness: 0.24,
    }),
    warm: new THREE.MeshStandardMaterial({
      color: pal.warmHex,
      emissive: pal.warmHex,
      emissiveIntensity: pal.isDark ? 0.32 : 0.14,
      metalness: 0.48,
      roughness: 0.28,
    }),
    glass: new THREE.MeshPhysicalMaterial({
      color: pal.isDark ? 0xe4e4e7 : 0xffffff,
      transparent: true,
      opacity: pal.isDark ? 0.28 : 0.52,
      roughness: 0.12,
      metalness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12,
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
  mats.metal.metalness = pal.isDark ? 0.62 : 0.18;
  mats.metal.roughness = pal.isDark ? 0.34 : 0.42;
  mats.metal.needsUpdate = true;

  mats.secondaryMetal.color.setHex(pal.secondaryMetalHex);
  mats.secondaryMetal.metalness = pal.isDark ? 0.45 : 0.14;
  mats.secondaryMetal.roughness = pal.isDark ? 0.52 : 0.56;

  mats.accent.color.setHex(pal.accentHex);
  mats.accent.emissive.setHex(pal.accentHex);
  mats.accent.emissiveIntensity = pal.isDark ? 0.3 : 0.12;
  mats.accent.metalness = pal.isDark ? 0.68 : 0.28;

  mats.glow.color.setHex(pal.glowHex);
  mats.glow.emissive.setHex(pal.glowHex);
  mats.glow.emissiveIntensity = pal.isDark ? 0.38 : 0.14;

  mats.warm.color.setHex(pal.warmHex);
  mats.warm.emissive.setHex(pal.warmHex);
  mats.warm.emissiveIntensity = pal.isDark ? 0.32 : 0.14;

  mats.glass.color.setHex(pal.isDark ? 0xe4e4e7 : 0xffffff);
  mats.glass.opacity = pal.isDark ? 0.28 : 0.52;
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
 * Subtle kigumi-style notched slate & timber plinth shared across stations.
 */
function createNotchedPlinth(
  mats: SharedStageMaterials,
  width: number,
  depth: number,
  height = 0.14
): THREE.Group {
  const plinth = new THREE.Group();
  const body = new THREE.Mesh(createBeveledPanelGeometry(width, height, depth, 0.05), mats.secondaryMetal);
  const trim = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.94, 0.02, depth * 0.94),
    mats.accent
  );
  trim.position.y = height * 0.52;
  plinth.add(body, trim);
  return plinth;
}

/**
 * Station 0: Open Pitch-Black Coding Laptop & Personal Desk Relics (Arrival)
 */
function createHeroLaptopStation(mats: SharedStageMaterials, pal: ThemePalette): AnimatronicStation {
  const chapter = PORTFOLIO_CHAPTERS[0];
  const group = new THREE.Group();
  group.position.set(...chapter.stationPos);

  const deskRig = new THREE.Group();
  deskRig.position.y = 0.16;
  deskRig.rotation.set(0.14, -0.34, 0);
  group.add(deskRig);

  // Dark slate & charred-timber desk slab
  const deskPlinth = createNotchedPlinth(mats, 3.1, 2.1, 0.14);
  deskPlinth.position.y = -0.82;
  deskRig.add(deskPlinth);

  // Laptop assembly centered on desk
  const laptop = new THREE.Group();
  laptop.position.set(-0.08, -0.68, 0.06);
  deskRig.add(laptop);

  // Matte pitch-black unibody base deck
  const baseBody = new THREE.Mesh(createBeveledPanelGeometry(2.05, 0.075, 1.42, 0.06), mats.secondaryMetal);
  const trackpad = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.015, 0.42), mats.metal);
  trackpad.position.set(0, 0.044, 0.42);
  const deckGlowRim = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.014, 0.64), mats.accent);
  deckGlowRim.position.set(0, 0.039, -0.18);
  laptop.add(baseBody, trackpad, deckGlowRim);

  // Minimalist key rows on deck
  const keyMat = new THREE.MeshStandardMaterial({
    color: 0x09090c,
    metalness: 0.2,
    roughness: 0.65,
  });
  for (let r = 0; r < 4; r++) {
    const rowCols = r === 3 ? 6 : 11;
    for (let c = 0; c < rowCols; c++) {
      const kw = r === 3 && c === 2 ? 0.52 : 0.12;
      const key = new THREE.Mesh(new THREE.BoxGeometry(kw, 0.022, 0.11), keyMat);
      const xSpan = r === 3 ? 1.45 : 1.56;
      const x = -xSpan / 2 + (c / Math.max(1, rowCols - 1)) * xSpan;
      key.position.set(x, 0.052, -0.4 + r * 0.14);
      laptop.add(key);
    }
  }

  // Hinged open display lid with pitch-black IDE screen texture
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.04, -0.69);
  lidPivot.rotation.x = -0.26;
  laptop.add(lidPivot);

  const lidShell = new THREE.Mesh(createBeveledPanelGeometry(2.05, 1.32, 0.05, 0.06), mats.secondaryMetal);
  lidShell.position.set(0, 0.68, -0.025);
  const lidBackTrim = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.035, 0.012), mats.accent);
  lidBackTrim.position.set(0, 0.72, -0.062);

  const screenTex = createLaptopCodeScreenTexture();
  const screenMat = new THREE.MeshBasicMaterial({ map: screenTex });
  const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.18), screenMat);
  screenMesh.position.set(0, 0.68, 0.022);

  const cursorBar = new THREE.Mesh(
    new THREE.PlaneGeometry(0.028, 0.06),
    new THREE.MeshBasicMaterial({ color: pal.accentHex, transparent: true, opacity: 0.9 })
  );
  cursorBar.position.set(0.32, 0.56, 0.026);
  lidPivot.add(lidShell, lidBackTrim, screenMesh, cursorBar);

  // Personal relic 1: Small stacked nostalgic books / comics beside the laptop
  const bookStack = new THREE.Group();
  bookStack.position.set(1.22, -0.71, 0.34);
  bookStack.rotation.y = -0.22;
  for (let b = 0; b < 3; b++) {
    const cover = new THREE.Mesh(
      new THREE.BoxGeometry(0.42 - b * 0.02, 0.075, 0.58 - b * 0.03),
      b === 1 ? mats.accent : mats.metal
    );
    cover.position.y = b * 0.082;
    cover.rotation.y = b * 0.11;
    const pages = new THREE.Mesh(
      new THREE.BoxGeometry(0.38 - b * 0.02, 0.058, 0.54 - b * 0.03),
      mats.glow
    );
    pages.position.set(0.012, b * 0.082, 0);
    pages.rotation.y = cover.rotation.y;
    bookStack.add(cover, pages);
  }
  deskRig.add(bookStack);

  // Personal relic 2: Sleek matte-black motorbike key & brass ring on left corner
  const keyFob = new THREE.Group();
  keyFob.position.set(-1.26, -0.71, 0.58);
  keyFob.rotation.y = 0.55;
  const fobRing = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.013, 10, 24), mats.accent);
  fobRing.rotation.x = Math.PI / 2;
  const fobTag = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.028, 0.22), mats.metal);
  fobTag.position.z = 0.16;
  const keyBlade = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.012, 0.18), mats.glow);
  keyBlade.position.set(0.04, 0, -0.14);
  keyFob.add(fobRing, fobTag, keyBlade);
  deskRig.add(keyFob);

  const halo = makeSpriteHalo(mats.glowSpriteTex, pal.accentHex, 4.2, pal.isDark ? 0.18 : 0.1);
  halo.position.set(0, 0.15, 0);
  deskRig.add(halo);

  let codePulse = 0;

  return {
    index: 0,
    id: chapter.id,
    label: 'Pitch-Black Coding Desk · Click to pulse',
    group,
    interactiveRoots: [laptop, lidPivot, bookStack],
    triggerAction: () => {
      codePulse = 1.0;
    },
    update: (state, focusWeight) => {
      if (focusWeight <= 0.02) return;
      const motionScale = state.reducedMotion ? 0.15 : 1;
      const t = state.time * motionScale;
      codePulse = Math.max(0, codePulse - state.dt * 1.4);

      deskRig.position.y = 0.16 + Math.sin(t * 1.15) * 0.04;
      deskRig.rotation.y = THREE.MathUtils.lerp(deskRig.rotation.y, -0.34 + state.pointerX * 0.26, 0.07);
      deskRig.rotation.x = THREE.MathUtils.lerp(deskRig.rotation.x, 0.14 - state.pointerY * 0.14, 0.07);

      lidPivot.rotation.x = -0.26 - codePulse * 0.12 + Math.sin(t * 0.9) * 0.015;
      const blink = Math.sin(state.time * (5.5 + codePulse * 8)) > 0 ? 0.92 : 0.18;
      (cursorBar.material as THREE.MeshBasicMaterial).opacity = blink;
    },
    applyPalette: (nextPal) => {
      (cursorBar.material as THREE.MeshBasicMaterial).color.setHex(nextPal.accentHex);
      halo.material.color.setHex(nextPal.accentHex);
      halo.material.opacity = nextPal.isDark ? 0.18 : 0.1;
    },
  };
}

/**
 * Station 1: Off-Duty Recharge Setup — Bed, Oscillating Pedestal Fan, Coffee Cup & Light Snack (Why Me)
 * Compact 2x2 room layout (< 2.1m wide) mapped directly to whyIndex 0..3.
 */
function createPersonalRoomStation(mats: SharedStageMaterials, pal: ThemePalette): AnimatronicStation {
  const chapter = PORTFOLIO_CHAPTERS[1];
  const group = new THREE.Group();
  group.position.set(...chapter.stationPos);

  const room = new THREE.Group();
  room.position.y = 0.34;
  room.rotation.set(0.26, 0.34, 0);
  group.add(room);

  // Compact tatami/timber platform base
  const floorPlinth = createNotchedPlinth(mats, 2.1, 2.0, 0.12);
  floorPlinth.position.y = -0.95;
  room.add(floorPlinth);

  const makeItemLed = () =>
    new THREE.MeshStandardMaterial({
      color: pal.accentHex,
      emissive: pal.accentHex,
      emissiveIntensity: 0.28,
      metalness: 0.45,
      roughness: 0.25,
    });

  const itemLedMats: THREE.MeshStandardMaterial[] = [];
  const itemRoots: { root: THREE.Group; basePos: THREE.Vector3 }[] = [];

  // 0: Minimalist Platform Bed + Manhwa/Book on blanket
  {
    const bed = new THREE.Group();
    const basePos = new THREE.Vector3(-0.48, -0.78, -0.38);
    bed.position.copy(basePos);
    bed.userData['whyIndex'] = 0;

    const frame = new THREE.Mesh(createBeveledPanelGeometry(0.96, 0.14, 1.18, 0.04), mats.secondaryMetal);
    const mattress = new THREE.Mesh(createBeveledPanelGeometry(0.86, 0.15, 1.06, 0.05), mats.metal);
    mattress.position.y = 0.12;
    const blanket = new THREE.Mesh(createBeveledPanelGeometry(0.88, 0.08, 0.72, 0.04), mats.secondaryMetal);
    blanket.position.set(0, 0.19, 0.15);
    const led = makeItemLed();
    const headboard = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.34, 0.06), mats.metal);
    headboard.position.set(0, 0.24, -0.54);
    const headboardStrip = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.028, 0.07), led);
    headboardStrip.position.set(0, 0.34, -0.54);
    const pillow = new THREE.Mesh(createBeveledPanelGeometry(0.46, 0.1, 0.24, 0.04), mats.glow);
    pillow.position.set(0, 0.23, -0.36);

    bed.add(frame, mattress, blanket, headboard, headboardStrip, pillow);
    room.add(bed);
    itemLedMats.push(led);
    itemRoots.push({ root: bed, basePos });
  }

  // 1: Oscillating Pedestal Fan
  const fanHeadPivot = new THREE.Group();
  const fanRotor = new THREE.Group();
  {
    const fan = new THREE.Group();
    const basePos = new THREE.Vector3(0.56, -0.84, -0.44);
    fan.position.copy(basePos);
    fan.userData['whyIndex'] = 1;

    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.06, 24), mats.secondaryMetal);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.046, 1.15, 14), mats.metal);
    pole.position.y = 0.58;

    fanHeadPivot.position.set(0, 1.18, 0);
    const motorHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.24, 16), mats.secondaryMetal);
    motorHousing.rotation.x = Math.PI / 2;
    motorHousing.position.z = -0.06;

    const led = makeItemLed();
    const cageOuter = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.02, 10, 36), mats.metal);
    cageOuter.position.z = 0.08;
    const cageInner = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.012, 8, 28), led);
    cageInner.position.z = 0.11;

    fanRotor.position.z = 0.09;
    const hub = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 14), mats.accent);
    fanRotor.add(hub);
    for (let b = 0; b < 3; b++) {
      const wrap = new THREE.Group();
      wrap.rotation.z = (b / 3) * Math.PI * 2;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.016), mats.glow);
      blade.position.y = 0.17;
      blade.rotation.y = 0.28;
      wrap.add(blade);
      fanRotor.add(wrap);
    }

    fanHeadPivot.add(motorHousing, cageOuter, cageInner, fanRotor);
    fan.add(foot, pole, fanHeadPivot);
    room.add(fan);
    itemLedMats.push(led);
    itemRoots.push({ root: fan, basePos });
  }

  // 2: Coffee in a Ceramic Cup + Rising Steam Rings
  const steamRings: THREE.Mesh[] = [];
  {
    const coffee = new THREE.Group();
    const basePos = new THREE.Vector3(-0.46, -0.82, 0.52);
    coffee.position.copy(basePos);
    coffee.userData['whyIndex'] = 2;

    const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.04, 28), mats.metal);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.28, 28), mats.secondaryMetal);
    cup.position.y = 0.16;
    const led = makeItemLed();
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.015, 10, 32), led);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.3;

    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.022, 10, 20, Math.PI), mats.metal);
    handle.rotation.z = -Math.PI / 2;
    handle.position.set(0.2, 0.16, 0);

    const brew = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.02, 24), mats.warm);
    brew.position.y = 0.27;

    for (let s = 0; s < 3; s++) {
      const wisp = new THREE.Mesh(
        new THREE.TorusGeometry(0.07 + s * 0.02, 0.008, 8, 20),
        new THREE.MeshBasicMaterial({ color: pal.glowHex, transparent: true, opacity: 0.45 })
      );
      wisp.rotation.x = Math.PI / 2;
      wisp.position.y = 0.38 + s * 0.14;
      coffee.add(wisp);
      steamRings.push(wisp);
    }

    coffee.add(saucer, cup, rim, handle, brew);
    room.add(coffee);
    itemLedMats.push(led);
    itemRoots.push({ root: coffee, basePos });
  }

  // 3: Light Snack on Slate Plate
  {
    const snack = new THREE.Group();
    const basePos = new THREE.Vector3(0.54, -0.82, 0.48);
    snack.position.copy(basePos);
    snack.userData['whyIndex'] = 3;

    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.3, 0.045, 28), mats.secondaryMetal);
    const led = makeItemLed();
    const plateRim = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.012, 8, 32), led);
    plateRim.rotation.x = Math.PI / 2;
    plateRim.position.y = 0.024;

    // 3 geometric savory snacks (layered biscuits / onigiri-like triangles)
    const crispA = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 18), mats.warm);
    crispA.position.set(-0.1, 0.055, 0.05);
    const crispB = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.04, 18), mats.accent);
    crispB.position.set(0.11, 0.055, 0.07);
    const crispC = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.09, 3), mats.glow);
    crispC.position.set(0.01, 0.08, -0.1);
    crispC.rotation.y = 0.4;

    snack.add(plate, plateRim, crispA, crispB, crispC);
    room.add(snack);
    itemLedMats.push(led);
    itemRoots.push({ root: snack, basePos });
  }

  const halo = makeSpriteHalo(mats.glowSpriteTex, pal.accentHex, 3.6, pal.isDark ? 0.16 : 0.09);
  room.add(halo);

  let fanBoost = 0;

  return {
    index: 1,
    id: chapter.id,
    label: 'Recharge Corner · Bed, Fan, Coffee & Snack',
    group,
    interactiveRoots: itemRoots.map((i) => i.root),
    triggerAction: () => {
      fanBoost = 1.0;
    },
    update: (state, focusWeight) => {
      if (focusWeight <= 0.02) return;
      const motionScale = state.reducedMotion ? 0.15 : 1;
      const t = state.time * motionScale;
      fanBoost = Math.max(0, fanBoost - state.dt * 0.9);

      room.rotation.y = THREE.MathUtils.lerp(room.rotation.y, 0.34 + state.pointerX * 0.24, 0.06);

      const fanActive = state.hoveredWhyIndex === 1;
      fanHeadPivot.rotation.y = Math.sin(t * 1.1) * 0.42;
      fanRotor.rotation.z -= state.dt * (6.5 + (fanActive ? 6.0 : 0) + fanBoost * 8.0) * motionScale;

      steamRings.forEach((ring, idx) => {
        const phase = (t * 0.55 + idx * 0.33) % 1;
        ring.position.y = 0.36 + phase * 0.36;
        ring.scale.setScalar(0.85 + phase * 0.65);
        (ring.material as THREE.MeshBasicMaterial).opacity = (1 - phase) * (state.hoveredWhyIndex === 2 ? 0.72 : 0.38);
      });

      itemRoots.forEach((item, idx) => {
        const isHighlighted = state.hoveredWhyIndex === idx;
        const targetY = item.basePos.y + (isHighlighted ? 0.16 : 0);
        const targetS = isHighlighted ? 1.12 : state.hoveredWhyIndex !== null ? 0.95 : 1.0;
        item.root.position.y = THREE.MathUtils.lerp(item.root.position.y, targetY, 0.14);
        item.root.scale.setScalar(THREE.MathUtils.lerp(item.root.scale.x, targetS, 0.12));
        itemLedMats[idx].emissiveIntensity = isHighlighted ? 1.5 : 0.28;
      });
    },
    applyPalette: (nextPal) => {
      itemLedMats.forEach((m) => {
        m.color.setHex(nextPal.accentHex);
        m.emissive.setHex(nextPal.accentHex);
      });
      steamRings.forEach((r) => {
        (r.material as THREE.MeshBasicMaterial).color.setHex(nextPal.glowHex);
      });
      halo.material.color.setHex(nextPal.accentHex);
      halo.material.opacity = nextPal.isDark ? 0.16 : 0.09;
    },
  };
}

/**
 * Station 2: Winding Terraced Journey — Backwater Start, Book Stacks, Solo Two-Wheeler & ERP Summit
 */
function createJourneyPathStation(mats: SharedStageMaterials, pal: ThemePalette): AnimatronicStation {
  const chapter = PORTFOLIO_CHAPTERS[2];
  const group = new THREE.Group();
  group.position.set(...chapter.stationPos);

  const monument = new THREE.Group();
  monument.position.y = 0.12;
  monument.scale.setScalar(0.92);
  monument.rotation.x = 0.14;
  group.add(monument);

  // Three stepped terraces: Backwater College -> Long Self-Study/Freelance Plateau -> Axolon ERP Summit
  const lowerTerrace = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.24, 0.14, 40), mats.secondaryMetal);
  lowerTerrace.position.y = -1.35;
  const waterRipple = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.014, 8, 56), mats.glow);
  waterRipple.rotation.x = Math.PI / 2;
  waterRipple.position.y = -1.27;

  const midTerrace = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.94, 0.14, 36), mats.metal);
  midTerrace.position.y = -0.58;
  const midTrim = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.014, 8, 48), mats.accent);
  midTrim.rotation.x = Math.PI / 2;
  midTrim.position.y = -0.5;

  const topTerrace = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.62, 0.14, 32), mats.secondaryMetal);
  topTerrace.position.y = 0.24;

  // Center structural mast
  const spineMast = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.11, 1.85, 18), mats.secondaryMetal);
  spineMast.position.y = -0.46;
  monument.add(lowerTerrace, waterRipple, midTerrace, midTrim, topTerrace, spineMast);

  // Stepping stone slabs spiraling gently from bottom to mid plateau
  for (let s = 0; s < 5; s++) {
    const a = -0.8 + s * 0.55;
    const step = new THREE.Mesh(createBeveledPanelGeometry(0.32, 0.055, 0.2, 0.02), mats.metal);
    step.position.set(Math.cos(a) * 0.78, -1.16 + s * 0.14, Math.sin(a) * 0.78);
    step.rotation.y = -a;
    monument.add(step);
  }

  // Stacked comics / Goosebumps / programming volumes on the middle plateau
  const volumes = new THREE.Group();
  volumes.position.set(-0.46, -0.44, 0.26);
  for (let i = 0; i < 4; i++) {
    const book = new THREE.Mesh(
      new THREE.BoxGeometry(0.34 - i * 0.02, 0.065, 0.44 - i * 0.02),
      i === 2 ? mats.accent : mats.secondaryMetal
    );
    book.position.y = i * 0.072;
    book.rotation.y = i * 0.18;
    volumes.add(book);
  }
  monument.add(volumes);

  // Solo two-wheeler spoked wheel (childhood cycle -> solo motorbike) mounted along the mid road
  const wheelPivot = new THREE.Group();
  wheelPivot.position.set(0.52, -0.22, 0.28);
  wheelPivot.rotation.y = 0.42;
  const tire = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.036, 12, 36), mats.secondaryMetal);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.012, 8, 32), mats.accent);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.08, 12), mats.accent);
  hub.rotation.x = Math.PI / 2;
  wheelPivot.add(tire, rim, hub);
  for (let sp = 0; sp < 6; sp++) {
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.46, 0.012), mats.glow);
    spoke.rotation.z = (sp / 6) * Math.PI;
    wheelPivot.add(spoke);
  }
  monument.add(wheelPivot);

  // Summit Axolon ERP architectural prism & warm milestone lantern
  const summitTower = new THREE.Mesh(createBeveledPanelGeometry(0.34, 0.58, 0.34, 0.04), mats.metal);
  summitTower.position.y = 0.6;
  const summitCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), mats.accent);
  summitCore.position.y = 1.05;
  const summitRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.015, 10, 40), mats.glow);
  summitRing.position.y = 0.72;
  summitRing.rotation.x = Math.PI * 0.4;

  // Hanging Japanese credential plaque (ema) beside the upper terrace
  const emaBoard = new THREE.Group();
  emaBoard.position.set(-0.56, 0.08, 0.26);
  emaBoard.rotation.y = 0.35;
  const emaBody = new THREE.Mesh(createBeveledPanelGeometry(0.28, 0.24, 0.04, 0.02), mats.metal);
  const emaRoof = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.09, 4), mats.accent);
  emaRoof.rotation.y = Math.PI / 4;
  emaRoof.position.y = 0.16;
  const emaSeal = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.05), mats.accent);
  emaBoard.add(emaBody, emaRoof, emaSeal);

  monument.add(summitTower, summitCore, summitRing, emaBoard);

  const halo = makeSpriteHalo(mats.glowSpriteTex, pal.accentHex, 3.2, pal.isDark ? 0.16 : 0.09);
  halo.position.y = -0.25;
  group.add(halo);

  let rideImpulse = 0;

  return {
    index: 2,
    id: chapter.id,
    label: 'Stepped Path, Books & Two-Wheeler · Click to ride',
    group,
    interactiveRoots: [monument],
    triggerAction: () => {
      rideImpulse = 1.0;
    },
    update: (state, focusWeight) => {
      if (focusWeight <= 0.02) return;
      const motionScale = state.reducedMotion ? 0.15 : 1;
      const t = state.time * motionScale;
      rideImpulse = THREE.MathUtils.lerp(rideImpulse, 0, 0.04);

      monument.rotation.y = THREE.MathUtils.lerp(monument.rotation.y, state.pointerX * 0.3, 0.06);
      wheelPivot.rotation.z -= state.dt * (0.95 + rideImpulse * 6.5) * motionScale;
      summitCore.rotation.y = t * (0.8 + rideImpulse * 2.5);
      summitCore.position.y = 1.05 + Math.sin(t * 1.6) * 0.04;
      summitRing.rotation.z = t * 0.45;
    },
    applyPalette: (nextPal) => {
      halo.material.color.setHex(nextPal.accentHex);
      halo.material.opacity = nextPal.isDark ? 0.16 : 0.09;
    },
  };
}

/**
 * Station 3: Interactive Animated 5-Compartment Lacquer Bento Box (Shipped Stack)
 * Mapped cleanly to activeSkillCategoryIndex 0..4.
 */
function createBentoBoxStation(mats: SharedStageMaterials, pal: ThemePalette): AnimatronicStation {
  const chapter = PORTFOLIO_CHAPTERS[3];
  const group = new THREE.Group();
  group.position.set(...chapter.stationPos);

  const bentoRig = new THREE.Group();
  bentoRig.position.y = -0.1;
  bentoRig.rotation.set(0.52, 0.38, -0.06);
  group.add(bentoRig);

  // Outer sleek pitch-black lacquer box shell
  const outerBox = new THREE.Mesh(createBeveledPanelGeometry(2.12, 0.32, 1.62, 0.08), mats.secondaryMetal);
  outerBox.position.y = -0.14;
  const goldTrimFrame = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.03, 1.66), mats.accent);
  goldTrimFrame.position.y = 0.03;
  // Inner Shokado cross dividers
  const dividerV = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.24, 1.48), mats.metal);
  dividerV.position.set(-0.22, 0.02, 0);
  const dividerH = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.24, 0.04), mats.metal);
  dividerH.position.set(0.38, 0.02, 0);
  const dividerV2 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.24, 0.74), mats.metal);
  dividerV2.position.set(0.38, 0.02, 0.38);
  bentoRig.add(outerBox, goldTrimFrame, dividerV, dividerH, dividerV2);

  // Floating/hinged lacquer lid hovering above & behind the box
  const lidGroup = new THREE.Group();
  lidGroup.position.set(0, 0.72, -0.82);
  lidGroup.rotation.x = -0.58;
  const lidPanel = new THREE.Mesh(createBeveledPanelGeometry(2.14, 0.08, 1.64, 0.08), mats.secondaryMetal);
  const lidInlay = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.02, 1.26), mats.accent);
  lidInlay.position.y = 0.045;
  lidGroup.add(lidPanel, lidInlay);
  bentoRig.add(lidGroup);

  const SKILL_DOMAIN_COLORS = [0x10b981, 0x8b5cf6, 0xf59e0b, 0xef4444, 0x3b82f6] as const;

  const compartmentSpecs = [
    { pos: [-0.62, 0.06, -0.36], size: [0.68, 0.66] }, // 0: Backend & Architecture
    { pos: [-0.62, 0.06, 0.38], size: [0.68, 0.66] },  // 1: Database & Security
    { pos: [0.38, 0.06, -0.36], size: [1.1, 0.66] },   // 2: DevOps & Cloud
    { pos: [0.08, 0.06, 0.38], size: [0.5, 0.66] },    // 3: Realtime (shipped)
    { pos: [0.7, 0.06, 0.38], size: [0.54, 0.66] },    // 4: Frontend Engineering
  ] as const;

  const compartments: {
    group: THREE.Group;
    animPart: THREE.Object3D;
    accentMat: THREE.MeshStandardMaterial;
    baseY: number;
  }[] = [];

  compartmentSpecs.forEach((spec, idx) => {
    const comp = new THREE.Group();
    comp.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
    comp.userData['skillIndex'] = idx;

    const domainHex = SKILL_DOMAIN_COLORS[idx] ?? pal.accentHex;
    const accentMat = new THREE.MeshStandardMaterial({
      color: domainHex,
      emissive: domainHex,
      emissiveIntensity: 0.42,
      metalness: 0.45,
      roughness: 0.22,
    });

    const tray = new THREE.Mesh(
      createBeveledPanelGeometry(spec.size[0], 0.07, spec.size[1], 0.04),
      mats.metal
    );
    comp.add(tray);

    const animPart = new THREE.Group();
    animPart.position.y = 0.09;

    if (idx === 0) {
      // Backend: 3 stacked Tamagoyaki-like architectural tiers
      for (let t = 0; t < 3; t++) {
        const brick = new THREE.Mesh(
          createBeveledPanelGeometry(0.46, 0.09, 0.24, 0.03),
          t === 1 ? accentMat : mats.glow
        );
        brick.position.set(0, t * 0.1, (t - 1) * 0.06);
        animPart.add(brick);
      }
    } else if (idx === 1) {
      // Database: 4 precision Maki-style locked vault rolls
      for (let m = 0; m < 4; m++) {
        const mx = m % 2 === 0 ? -0.14 : 0.14;
        const mz = m < 2 ? -0.14 : 0.14;
        const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.16, 18), mats.secondaryMetal);
        roll.position.set(mx, 0.06, mz);
        const core = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.18, 14), accentMat);
        core.position.set(mx, 0.06, mz);
        animPart.add(roll, core);
      }
    } else if (idx === 2) {
      // DevOps: Skewered container cubes hovering neatly
      const skewer = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.86, 8), mats.glow);
      skewer.rotation.z = Math.PI / 2;
      skewer.position.y = 0.12;
      animPart.add(skewer);
      for (let k = -1; k <= 1; k++) {
        const cube = new THREE.Mesh(
          createBeveledPanelGeometry(0.2, 0.18, 0.2, 0.03),
          k === 0 ? accentMat : mats.metal
        );
        cube.position.set(k * 0.26, 0.12, 0);
        cube.rotation.x = k * 0.35;
        animPart.add(cube);
      }
    } else if (idx === 3) {
      // Realtime: Rippling broth/signal bowl with concentric pulse rings
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.14, 0.16, 24), mats.secondaryMetal);
      bowl.position.y = 0.06;
      const ringA = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.014, 8, 28), accentMat);
      ringA.rotation.x = Math.PI / 2;
      ringA.position.y = 0.16;
      const ringB = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.012, 8, 24), mats.glow);
      ringB.rotation.x = Math.PI / 2;
      ringB.position.y = 0.18;
      animPart.add(bowl, ringA, ringB);
    } else {
      // Frontend: Precision triangular UI prisms (onigiri wedges)
      for (let p = -1; p <= 1; p += 2) {
        const wedge = new THREE.Mesh(
          new THREE.CylinderGeometry(0.16, 0.18, 0.12, 3),
          p < 0 ? mats.glow : accentMat
        );
        wedge.position.set(p * 0.12, 0.08, p * 0.06);
        wedge.rotation.y = p * 0.5;
        const nori = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.13, 0.08), mats.secondaryMetal);
        nori.position.set(p * 0.12, 0.05, p * 0.06);
        animPart.add(wedge, nori);
      }
    }

    comp.add(animPart);
    bentoRig.add(comp);
    compartments.push({ group: comp, animPart, accentMat, baseY: spec.pos[1] });
  });

  const halo = makeSpriteHalo(mats.glowSpriteTex, pal.accentHex, 3.6, pal.isDark ? 0.16 : 0.09);
  group.add(halo);

  let lidTucked = false;

  return {
    index: 3,
    id: chapter.id,
    label: 'Interactive Shokado Bento · Click compartment or lid',
    group,
    interactiveRoots: [...compartments.map((c) => c.group), lidGroup],
    triggerAction: (hitObj) => {
      if (hitObj) {
        let cur: THREE.Object3D | null = hitObj;
        while (cur) {
          if (cur === lidGroup) {
            lidTucked = !lidTucked;
            break;
          }
          cur = cur.parent;
        }
      }
    },
    update: (state, focusWeight) => {
      if (focusWeight <= 0.02) return;
      const motionScale = state.reducedMotion ? 0.15 : 1;
      const t = state.time * motionScale;

      bentoRig.rotation.y = THREE.MathUtils.lerp(bentoRig.rotation.y, 0.38 + state.pointerX * 0.24, 0.06);
      bentoRig.rotation.x = THREE.MathUtils.lerp(bentoRig.rotation.x, 0.52 - state.pointerY * 0.14, 0.06);

      const targetLidY = lidTucked ? 0.96 : 0.68 + Math.sin(t * 1.1) * 0.04;
      const targetLidRot = lidTucked ? -0.95 : -0.55;
      lidGroup.position.y = THREE.MathUtils.lerp(lidGroup.position.y, targetLidY, 0.1);
      lidGroup.rotation.x = THREE.MathUtils.lerp(lidGroup.rotation.x, targetLidRot, 0.1);

      compartments.forEach((c, idx) => {
        const isActive = idx === state.activeSkillCategoryIndex;
        const targetY = c.baseY + (isActive ? 0.22 + Math.sin(t * 2.2) * 0.025 : 0);
        const targetS = isActive ? 1.14 : 0.96;

        c.group.position.y = THREE.MathUtils.lerp(c.group.position.y, targetY, 0.14);
        c.group.scale.setScalar(THREE.MathUtils.lerp(c.group.scale.x, targetS, 0.12));
        c.animPart.rotation.y = isActive ? Math.sin(t * 1.4) * 0.32 : 0;
        c.accentMat.emissiveIntensity = isActive ? 1.4 : 0.32;
      });
    },
    applyPalette: (nextPal) => {
      halo.material.color.setHex(nextPal.accentHex);
      halo.material.opacity = nextPal.isDark ? 0.16 : 0.09;
    },
  };
}

/**
 * Station 4: 5 Project Dioramas on Matte Obsidian & Gold Turntable (Works)
 * 0: Green Power India (Bio-waste & Biogas Digester Plant)
 * 1: Tagtics (DOM Reticle Pin & RLS Seal)
 * 2: Fashion Studio (Commerce Vitrine & Webhook Seal)
 * 3: Ever-Gauzy (3x3x3 Nx ERP Cube Lattice)
 * 4: KanjiQuest N4 & N5 (AI-Era Niwa Gate & Kanji Crystal)
 */
function createProjectsDioramaStation(mats: SharedStageMaterials, pal: ThemePalette): AnimatronicStation {
  const chapter = PORTFOLIO_CHAPTERS[4];
  const group = new THREE.Group();
  group.position.set(...chapter.stationPos);

  const stageTurntable = new THREE.Group();
  stageTurntable.position.y = 0.24;
  group.add(stageTurntable);

  const stageBase = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.2, 0.15, 64), mats.secondaryMetal);
  stageBase.position.y = -1.02;
  const stageRim = new THREE.Mesh(new THREE.TorusGeometry(2.08, 0.022, 12, 72), mats.accent);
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

  // 0: Green Power India — Biogas Digester Dome & Bio-Waste Processing Manifold
  {
    const root = new THREE.Group();
    root.userData['projectIndex'] = 0;
    root.add(makePedestal());

    const plant = new THREE.Group();
    plant.position.y = -0.22;

    // Cylindrical anaerobic digester tank + ribbed gasometer dome
    const tankWall = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 0.44, 28), mats.secondaryMetal);
    tankWall.position.y = -0.28;
    const domeCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.36, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.5),
      mats.metal
    );
    domeCap.position.y = -0.06;
    const domeRing = new THREE.Mesh(new THREE.TorusGeometry(0.365, 0.018, 10, 36), mats.accent);
    domeRing.rotation.x = Math.PI / 2;
    domeRing.position.y = -0.06;

    // Twin waste intake hoppers & manifold pipe
    for (const hx of [-0.36, 0.36]) {
      const hopper = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.06, 0.34, 16), mats.metal);
      hopper.position.set(hx, -0.32, 0.24);
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.26, 10), mats.accent);
      pipe.rotation.z = Math.PI / 2;
      pipe.position.set(hx * 0.65, -0.36, 0.12);
      plant.add(hopper, pipe);
    }

    // Energy recovery flare stack + glowing biogas pulse ring
    const flareStack = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.055, 0.78, 14), mats.metal);
    flareStack.position.set(0.24, 0.05, -0.26);
    const flareTip = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), mats.warm);
    flareTip.position.set(0.24, 0.5, -0.26);
    const gasRing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.014, 10, 32), mats.accent);
    gasRing.rotation.x = Math.PI / 2;
    gasRing.position.y = 0.4;

    plant.add(tankWall, domeCap, domeRing, flareStack, flareTip, gasRing);
    root.add(plant);
    root.position.set(0, 0, dioramaRadius);
    stageTurntable.add(root);
    totems.push({ root, animatePart: plant });
  }

  // 1: Tagtics — Frosted Browser Window + DOM Reticle Pin + RLS Ring
  {
    const root = new THREE.Group();
    root.userData['projectIndex'] = 1;
    root.add(makePedestal());

    const uiAssembly = new THREE.Group();
    uiAssembly.position.y = 0.06;

    const frame = new THREE.Mesh(createBeveledPanelGeometry(0.96, 0.7, 0.04, 0.05), mats.metal);
    const glass = new THREE.Mesh(createBeveledPanelGeometry(0.88, 0.62, 0.03, 0.04), mats.glass);
    glass.position.z = 0.03;

    const headerBar = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.08, 0.045), mats.secondaryMetal);
    headerBar.position.set(0, 0.24, 0.05);
    uiAssembly.add(frame, glass, headerBar);

    for (let d = 0; d < 3; d++) {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 10), d === 0 ? mats.accent : mats.glow);
      dot.position.set(-0.34 + d * 0.055, 0.24, 0.078);
      uiAssembly.add(dot);
    }

    const targetCard = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.25, 0.045), mats.secondaryMetal);
    targetCard.position.set(0.14, -0.05, 0.06);
    const pin = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.24, 16), mats.accent);
    pin.rotation.x = Math.PI;
    pin.position.set(0.16, 0.13, 0.17);
    const pinHead = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 14), mats.accent);
    pinHead.position.set(0.16, 0.26, 0.17);

    const rlsRing = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.02, 12, 48), mats.accent);
    rlsRing.position.z = -0.02;
    rlsRing.rotation.x = 0.28;

    uiAssembly.add(targetCard, pin, pinHead, rlsRing);
    root.add(uiAssembly);

    const ang = angleStep * 1;
    root.position.set(Math.sin(ang) * dioramaRadius, 0, Math.cos(ang) * dioramaRadius);
    stageTurntable.add(root);
    totems.push({ root, animatePart: uiAssembly });
  }

  // 2: Fashion Studio — Commerce Vitrine & Payment Seal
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

  // 4: KanjiQuest N4 & N5 — Niwa Shrine Gate & AI-Era Neural Kanji Crystal
  {
    const root = new THREE.Group();
    root.userData['projectIndex'] = 4;
    root.add(makePedestal());

    const shrine = new THREE.Group();
    shrine.position.y = -0.1;

    for (const px of [-0.34, 0.34]) {
      const shoe = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.078, 0.14, 16), mats.secondaryMetal);
      shoe.position.set(px, -0.58, 0);
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.056, 1.12, 16), mats.accent);
      pillar.position.set(px, 0.0, 0);
      shrine.add(shoe, pillar);
    }

    const tieBeam = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.065, 0.075), mats.secondaryMetal);
    tieBeam.position.set(0, 0.34, 0);
    const topLintel = new THREE.Mesh(createBeveledPanelGeometry(1.18, 0.1, 0.13, 0.03), mats.metal);
    topLintel.position.set(0, 0.56, 0);
    const crestCap = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.045, 0.15), mats.accent);
    crestCap.position.set(0, 0.62, 0);
    const centerPlaque = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, 0.085), mats.warm);
    centerPlaque.position.set(0, 0.45, 0);

    const kanjiCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), mats.glow);
    kanjiCore.position.set(0, -0.02, 0);
    const haloRingA = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.014, 10, 40), mats.accent);
    haloRingA.position.set(0, -0.02, 0);
    haloRingA.rotation.x = Math.PI * 0.38;
    const haloRingB = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.012, 10, 36), mats.glow);
    haloRingB.position.set(0, -0.02, 0);
    haloRingB.rotation.y = Math.PI * 0.35;

    shrine.add(tieBeam, topLintel, crestCap, centerPlaque, kanjiCore, haloRingA, haloRingB);
    root.add(shrine);

    const ang = angleStep * 4;
    root.position.set(Math.sin(ang) * dioramaRadius, 0, Math.cos(ang) * dioramaRadius);
    stageTurntable.add(root);
    totems.push({ root, animatePart: shrine });
  }

  const halo = makeSpriteHalo(mats.glowSpriteTex, pal.accentHex, 4.0, pal.isDark ? 0.18 : 0.1);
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

        totem.animatePart.rotation.y = t * (isActive ? 0.72 : 0.28) + idx * 0.6;
      });
    },
    applyPalette: (nextPal) => {
      halo.material.color.setHex(nextPal.accentHex);
      halo.material.opacity = nextPal.isDark ? 0.18 : 0.1;
    },
  };
}

/**
 * Station 5: Miniature Rural Japanese Train Signal & Crossing Post (Fumikiri / Udegishiki)
 */
function createRuralTrainSignalStation(mats: SharedStageMaterials, pal: ThemePalette): AnimatronicStation {
  const chapter = PORTFOLIO_CHAPTERS[5];
  const group = new THREE.Group();
  group.position.set(...chapter.stationPos);

  const sceneRig = new THREE.Group();
  sceneRig.position.y = 0.04;
  sceneRig.rotation.y = 0.28;
  group.add(sceneRig);

  // Slate ballast embankment plinth
  const ballast = createNotchedPlinth(mats, 2.2, 1.55, 0.14);
  ballast.position.y = -1.25;
  sceneRig.add(ballast);

  // Wooden railway sleepers (makuragi) & twin miniature steel rails
  for (let i = -3; i <= 3; i++) {
    const sleeper = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.045, 0.78), mats.secondaryMetal);
    sleeper.position.set(i * 0.28, -1.14, 0.2);
    sceneRig.add(sleeper);
  }
  for (const rz of [-0.04, 0.44]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.045, 0.045), mats.glow);
    rail.position.set(0, -1.1, rz);
    sceneRig.add(rail);
  }

  // Signal post mast behind the track
  const mast = new THREE.Group();
  mast.position.set(-0.36, -1.16, -0.32);
  sceneRig.add(mast);

  const mastBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.2, 20), mats.secondaryMetal);
  mastBase.position.y = 0.1;
  const mastPole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.072, 2.35, 16), mats.metal);
  mastPole.position.y = 1.25;
  const mastFinial = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.16, 14), mats.accent);
  mastFinial.position.y = 2.48;
  mast.add(mastBase, mastPole, mastFinial);

  // Mechanical semaphore blade (Udegishiki arm)
  const semaphorePivot = new THREE.Group();
  semaphorePivot.position.set(0, 2.18, 0.06);
  const armBlade = new THREE.Mesh(createBeveledPanelGeometry(0.88, 0.14, 0.035, 0.025), mats.accent);
  armBlade.position.x = 0.34;
  const armBand = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.15, 0.044), mats.glow);
  armBand.position.x = 0.58;
  const counterweight = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.05, 16), mats.secondaryMetal);
  counterweight.rotation.x = Math.PI / 2;
  counterweight.position.x = -0.14;
  semaphorePivot.add(armBlade, armBand, counterweight);
  mast.add(semaphorePivot);

  // Twin alternating crossing lights (Fumikiri bar)
  const crossBar = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.065, 0.065), mats.secondaryMetal);
  crossBar.position.set(0, 1.48, 0.07);
  mast.add(crossBar);

  const lampMatA = new THREE.MeshStandardMaterial({
    color: pal.accentHex,
    emissive: pal.accentHex,
    emissiveIntensity: 0.9,
    metalness: 0.3,
    roughness: 0.2,
  });
  const lampMatB = new THREE.MeshStandardMaterial({
    color: pal.warmHex,
    emissive: pal.warmHex,
    emissiveIntensity: 0.25,
    metalness: 0.3,
    roughness: 0.2,
  });

  const lampA = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 16), lampMatA);
  lampA.position.set(-0.28, 1.48, 0.12);
  const lampB = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 16), lampMatB);
  lampB.position.set(0.28, 1.48, 0.12);
  mast.add(lampA, lampB);

  // Miniature rural station wooden postbox / lantern beside the mast
  const postbox = new THREE.Group();
  postbox.position.set(0.56, -1.16, -0.28);
  const postLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.62, 12), mats.secondaryMetal);
  postLeg.position.y = 0.31;
  const boxBody = new THREE.Mesh(createBeveledPanelGeometry(0.32, 0.42, 0.26, 0.03), mats.metal);
  boxBody.position.y = 0.78;
  const boxRoof = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.14, 4), mats.accent);
  boxRoof.rotation.y = Math.PI / 4;
  boxRoof.position.y = 1.05;
  const mailSlot = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.03, 0.03), mats.glow);
  mailSlot.position.set(0, 0.86, 0.14);
  postbox.add(postLeg, boxBody, boxRoof, mailSlot);
  sceneRig.add(postbox);

  // Subtle acoustic bell/lantern rings emitted on signal trigger
  const waveRings: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const r = new THREE.Mesh(
      new THREE.TorusGeometry(0.38, 0.012, 10, 48),
      new THREE.MeshBasicMaterial({ color: pal.accentHex, transparent: true, opacity: 0.45 })
    );
    r.position.set(-0.36, 0.32, -0.2);
    sceneRig.add(r);
    waveRings.push(r);
  }

  const halo = makeSpriteHalo(mats.glowSpriteTex, pal.accentHex, 3.6, pal.isDark ? 0.18 : 0.1);
  halo.position.y = 0.35;
  group.add(halo);

  let lastPulseSeq = 0;
  let burst = 0;

  return {
    index: 5,
    id: chapter.id,
    label: 'Rural Train Crossing Signal · Click to chime',
    group,
    interactiveRoots: [mast, postbox, ballast],
    triggerAction: () => {
      burst = 1.0;
    },
    update: (state, focusWeight) => {
      if (state.contactPulseSeq !== lastPulseSeq) {
        lastPulseSeq = state.contactPulseSeq;
        burst = 1.0;
      }
      if (focusWeight <= 0.02) return;
      const motionScale = state.reducedMotion ? 0.15 : 1;
      const t = state.time * motionScale;
      burst = Math.max(0, burst - state.dt * 0.75);

      sceneRig.rotation.y = THREE.MathUtils.lerp(sceneRig.rotation.y, 0.28 + state.pointerX * 0.36, 0.06);

      // Semaphore raises smoothly when triggered or hovered, otherwise rests slightly angled
      const targetArmAngle = burst > 0.08 ? 0.62 : -0.22 + Math.sin(t * 0.8) * 0.04;
      semaphorePivot.rotation.z = THREE.MathUtils.lerp(semaphorePivot.rotation.z, targetArmAngle, 0.1);

      // Alternating twin crossing lamps
      const pulsePhase = Math.sin(state.time * (burst > 0.1 ? 8.5 : 2.6));
      lampMatA.emissiveIntensity = pulsePhase >= 0 ? 1.5 + burst : 0.18;
      lampMatB.emissiveIntensity = pulsePhase < 0 ? 1.5 + burst : 0.18;

      waveRings.forEach((ring, idx) => {
        const phase = (t * (0.48 + burst * 1.05) + idx * 0.33) % 1;
        const s = 0.55 + phase * (1.55 + burst * 1.15);
        ring.scale.setScalar(s);
        ring.position.z = -0.2 + phase * 0.72;
        (ring.material as THREE.MeshBasicMaterial).opacity = (1 - phase) * (0.32 + burst * 0.52);
      });
    },
    applyPalette: (nextPal) => {
      lampMatA.color.setHex(nextPal.accentHex);
      lampMatA.emissive.setHex(nextPal.accentHex);
      lampMatB.color.setHex(nextPal.warmHex);
      lampMatB.emissive.setHex(nextPal.warmHex);
      waveRings.forEach((r) => {
        (r.material as THREE.MeshBasicMaterial).color.setHex(nextPal.accentHex);
      });
      halo.material.color.setHex(nextPal.accentHex);
      halo.material.opacity = nextPal.isDark ? 0.18 : 0.1;
    },
  };
}

export interface RunwayAtmosphereHandle {
  group: THREE.Group;
  update: (time: number, reducedMotion: boolean) => void;
  applyPalette: (pal: ThemePalette, gridTex: THREE.Texture) => void;
}

/**
 * Contoured hillside terrain + drifting fireflies (hotaru) with subtle per-visit density & drift.
 */
export function createRunwayAtmosphere(
  pal: ThemePalette,
  gridTex: THREE.Texture,
  glowTex?: THREE.Texture
): RunwayAtmosphereHandle {
  const group = new THREE.Group();
  const visit = getVisitAtmosphere();

  const floorGeo = new THREE.PlaneGeometry(76, 134);
  const floorMat = new THREE.MeshBasicMaterial({
    map: gridTex,
    transparent: true,
    opacity: pal.isDark ? 0.58 : 0.65,
    depthWrite: false,
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, -2.35, -35);
  group.add(floor);

  const moteCount = Math.round(90 * visit.fireflyDensity);
  const positions = new Float32Array(moteCount * 3);
  const basePositions = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    const x = side * (1.25 + ((i * 2.31) % 8.5));
    const y = -1.35 + ((i * 0.97) % 4.8);
    const z = 8 - (i / moteCount) * 86;
    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;
    basePositions[i * 3] = x;
    basePositions[i * 3 + 1] = y;
    basePositions[i * 3 + 2] = z;
  }

  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const moteMat = new THREE.PointsMaterial({
    color: pal.particleHex,
    map: glowTex ?? null,
    size: 0.16,
    transparent: true,
    opacity: pal.isDark ? 0.42 : 0.26,
    depthWrite: false,
    blending: pal.isDark ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
  const motes = new THREE.Points(moteGeo, moteMat);
  group.add(motes);

  return {
    group,
    update: (time, reducedMotion) => {
      if (reducedMotion) return;
      const posAttr = moteGeo.attributes['position'] as THREE.BufferAttribute;
      const speed = visit.driftSpeed;
      for (let i = 0; i < moteCount; i++) {
        const bx = basePositions[i * 3];
        const by = basePositions[i * 3 + 1];
        const bz = basePositions[i * 3 + 2];
        posAttr.setXYZ(
          i,
          bx + Math.sin(time * speed + i * 0.8) * 0.24,
          by + Math.sin(time * (speed * 1.35) + i * 1.3) * 0.18,
          bz + Math.cos(time * (speed * 0.7) + i * 0.5) * 0.18
        );
      }
      posAttr.needsUpdate = true;
      moteMat.opacity = (pal.isDark ? 0.34 : 0.24) + Math.sin(time * 1.1) * 0.08;
    },
    applyPalette: (nextPal, nextGridTex) => {
      floorMat.map = nextGridTex;
      floorMat.opacity = nextPal.isDark ? 0.58 : 0.65;
      floorMat.needsUpdate = true;
      moteMat.color.setHex(nextPal.particleHex);
      moteMat.opacity = nextPal.isDark ? 0.42 : 0.26;
      moteMat.blending = nextPal.isDark ? THREE.AdditiveBlending : THREE.NormalBlending;
    },
  };
}

export function buildAllAnimatronicStations(
  mats: SharedStageMaterials,
  pal: ThemePalette
): AnimatronicStation[] {
  return [
    createHeroLaptopStation(mats, pal),
    createPersonalRoomStation(mats, pal),
    createJourneyPathStation(mats, pal),
    createBentoBoxStation(mats, pal),
    createProjectsDioramaStation(mats, pal),
    createRuralTrainSignalStation(mats, pal),
  ];
}
