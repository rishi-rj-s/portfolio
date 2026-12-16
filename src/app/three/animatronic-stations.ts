import * as THREE from 'three';
import { PORTFOLIO_CHAPTERS, type ThemePalette } from '../core/portfolio-stage.config';
import {
  createBentoCrestTexture,
  createBiogasTankTexture,
  createBookCoverTexture,
  createBookPagesTexture,
  createBrassPlaqueTexture,
  createCeramicGlazeTexture,
  createContainerCrateTexture,
  createDeskMatTexture,
  createDispatchEnvelopeTexture,
  createEspressoCremaTexture,
  createFabricWeaveTexture,
  createKanjiPlaqueTexture,
  createKeycapTexture,
  createLaptopCodeScreenTexture,
  createMicroGrainBumpTexture,
  createNoriTexture,
  createOnigiriRiceTexture,
  createQuiltedMattressTexture,
  createRotaryDialTexture,
  createServerRackTexture,
  createShojiLanternTexture,
  createSignpostBladeTexture,
  createSpeakerGrilleTexture,
  createTagticsPreviewTexture,
  createTimberGrainTexture,
  createTurntableDeckTexture,
  createWaferBiscuitTexture,
  createWaxSealTexture,
} from './stage-textures';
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

export interface StageBuildOptions {
  lowPower?: boolean;
}

export interface SharedStageMaterials {
  lowPower: boolean;
  metal: THREE.MeshStandardMaterial;
  secondaryMetal: THREE.MeshStandardMaterial;
  timber: THREE.MeshStandardMaterial;
  fabric: THREE.MeshStandardMaterial;
  accent: THREE.MeshStandardMaterial;
  glow: THREE.MeshStandardMaterial;
  warm: THREE.MeshStandardMaterial;
  glass: THREE.MeshStandardMaterial;
  bookPages: THREE.MeshStandardMaterial;
  glowSpriteTex: THREE.Texture;
  grainBumpTex: THREE.Texture;
  timberDarkTex: THREE.Texture;
  timberLightTex: THREE.Texture;
  fabricDarkTex: THREE.Texture;
  fabricLightTex: THREE.Texture;
  bookPagesTex: THREE.Texture;
}

export function createSharedStageMaterials(
  pal: ThemePalette,
  machinedTex: THREE.Texture,
  glowSpriteTex: THREE.Texture,
  options?: StageBuildOptions
): SharedStageMaterials {
  const lowPower = Boolean(options?.lowPower);
  const grainBumpTex = createMicroGrainBumpTexture();
  const timberDarkTex = createTimberGrainTexture(true);
  const timberLightTex = createTimberGrainTexture(false);
  const fabricDarkTex = createFabricWeaveTexture(true);
  const fabricLightTex = createFabricWeaveTexture(false);
  const bookPagesTex = createBookPagesTexture();

  return {
    lowPower,
    metal: new THREE.MeshStandardMaterial({
      color: pal.metalHex,
      map: machinedTex,
      bumpMap: lowPower ? null : grainBumpTex,
      bumpScale: 0.012,
      metalness: pal.isDark ? 0.62 : 0.36,
      roughness: pal.isDark ? 0.32 : 0.36,
    }),
    secondaryMetal: new THREE.MeshStandardMaterial({
      color: pal.secondaryMetalHex,
      bumpMap: lowPower ? null : grainBumpTex,
      bumpScale: 0.01,
      metalness: pal.isDark ? 0.45 : 0.28,
      roughness: pal.isDark ? 0.48 : 0.42,
    }),
    timber: new THREE.MeshStandardMaterial({
      color: pal.isDark ? 0x8f8a82 : 0xb89c7c,
      map: pal.isDark ? timberDarkTex : timberLightTex,
      bumpMap: lowPower ? null : pal.isDark ? timberDarkTex : timberLightTex,
      bumpScale: 0.022,
      metalness: 0.06,
      roughness: 0.72,
    }),
    fabric: new THREE.MeshStandardMaterial({
      color: pal.isDark ? 0xb4b8c4 : 0x6b7280,
      map: pal.isDark ? fabricDarkTex : fabricLightTex,
      bumpMap: lowPower ? null : pal.isDark ? fabricDarkTex : fabricLightTex,
      bumpScale: 0.018,
      metalness: 0.04,
      roughness: 0.86,
    }),
    accent: new THREE.MeshStandardMaterial({
      color: pal.accentHex,
      emissive: pal.accentHex,
      emissiveIntensity: pal.isDark ? 0.3 : 0.14,
      metalness: pal.isDark ? 0.68 : 0.32,
      roughness: 0.24,
    }),
    glow: new THREE.MeshStandardMaterial({
      color: pal.glowHex,
      emissive: pal.glowHex,
      emissiveIntensity: pal.isDark ? 0.38 : 0.16,
      metalness: 0.38,
      roughness: 0.26,
    }),
    warm: new THREE.MeshStandardMaterial({
      color: pal.warmHex,
      emissive: pal.warmHex,
      emissiveIntensity: pal.isDark ? 0.32 : 0.16,
      metalness: 0.48,
      roughness: 0.28,
    }),
    glass: lowPower
      ? new THREE.MeshStandardMaterial({
          color: pal.isDark ? 0xe4e4e7 : 0x334155,
          transparent: true,
          opacity: pal.isDark ? 0.28 : 0.4,
          roughness: 0.14,
          metalness: 0.12,
        })
      : new THREE.MeshPhysicalMaterial({
          color: pal.isDark ? 0xe4e4e7 : 0x334155,
          transparent: true,
          opacity: pal.isDark ? 0.28 : 0.4,
          roughness: 0.14,
          metalness: 0.08,
          clearcoat: 1.0,
          clearcoatRoughness: 0.12,
        }),
    bookPages: new THREE.MeshStandardMaterial({
      color: 0xf4efe4,
      map: bookPagesTex,
      roughness: 0.85,
      metalness: 0.02,
    }),
    glowSpriteTex,
    grainBumpTex,
    timberDarkTex,
    timberLightTex,
    fabricDarkTex,
    fabricLightTex,
    bookPagesTex,
  };
}

export function syncSharedMaterialsPalette(
  mats: SharedStageMaterials,
  pal: ThemePalette,
  machinedTex: THREE.Texture
): void {
  mats.metal.color.setHex(pal.metalHex);
  mats.metal.map = machinedTex;
  mats.metal.metalness = pal.isDark ? 0.62 : 0.36;
  mats.metal.roughness = pal.isDark ? 0.32 : 0.36;
  mats.metal.needsUpdate = true;

  mats.secondaryMetal.color.setHex(pal.secondaryMetalHex);
  mats.secondaryMetal.metalness = pal.isDark ? 0.45 : 0.28;
  mats.secondaryMetal.roughness = pal.isDark ? 0.48 : 0.42;

  mats.timber.color.setHex(pal.isDark ? 0x8f8a82 : 0xb89c7c);
  mats.timber.map = pal.isDark ? mats.timberDarkTex : mats.timberLightTex;
  mats.timber.bumpMap = mats.lowPower ? null : pal.isDark ? mats.timberDarkTex : mats.timberLightTex;
  mats.timber.needsUpdate = true;

  mats.fabric.color.setHex(pal.isDark ? 0xb4b8c4 : 0x6b7280);
  mats.fabric.map = pal.isDark ? mats.fabricDarkTex : mats.fabricLightTex;
  mats.fabric.bumpMap = mats.lowPower ? null : pal.isDark ? mats.fabricDarkTex : mats.fabricLightTex;
  mats.fabric.needsUpdate = true;

  mats.accent.color.setHex(pal.accentHex);
  mats.accent.emissive.setHex(pal.accentHex);
  mats.accent.emissiveIntensity = pal.isDark ? 0.3 : 0.14;
  mats.accent.metalness = pal.isDark ? 0.68 : 0.32;

  mats.glow.color.setHex(pal.glowHex);
  mats.glow.emissive.setHex(pal.glowHex);
  mats.glow.emissiveIntensity = pal.isDark ? 0.38 : 0.16;

  mats.warm.color.setHex(pal.warmHex);
  mats.warm.emissive.setHex(pal.warmHex);
  mats.warm.emissiveIntensity = pal.isDark ? 0.32 : 0.16;

  mats.glass.color.setHex(pal.isDark ? 0xe4e4e7 : 0x334155);
  mats.glass.opacity = pal.isDark ? 0.28 : 0.4;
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

function createArrowPlankGeometry(w: number, h: number, depth: number, dir: 1 | -1): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  const tip = 0.11;
  if (dir === 1) {
    shape.moveTo(-hw, -hh);
    shape.lineTo(hw - tip, -hh);
    shape.lineTo(hw, 0);
    shape.lineTo(hw - tip, hh);
    shape.lineTo(-hw, hh);
  } else {
    shape.moveTo(-hw + tip, -hh);
    shape.lineTo(hw, -hh);
    shape.lineTo(hw, hh);
    shape.lineTo(-hw + tip, hh);
    shape.lineTo(-hw, 0);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.014,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

function createSculptedBook(
  mats: SharedStageMaterials,
  w: number,
  h: number,
  d: number,
  coverMat: THREE.Material,
  withRibbon = false,
  topCoverTex?: THREE.Texture
): THREE.Group {
  const book = new THREE.Group();
  const pageBlock = new THREE.Mesh(new THREE.BoxGeometry(w - 0.03, Math.max(0.01, h - 0.028), d - 0.03), mats.bookPages);
  pageBlock.position.x = 0.012;

  const topCover = new THREE.Mesh(new THREE.BoxGeometry(w, 0.014, d), coverMat);
  topCover.position.y = h * 0.5 - 0.006;
  const botCover = new THREE.Mesh(new THREE.BoxGeometry(w, 0.014, d), coverMat);
  botCover.position.y = -h * 0.5 + 0.006;
  const spine = new THREE.Mesh(new THREE.CylinderGeometry(h * 0.5, h * 0.5, d, 10, 1, false, 0, Math.PI), coverMat);
  spine.rotation.x = Math.PI / 2;
  spine.rotation.z = Math.PI;
  spine.position.x = -w * 0.5 + 0.004;

  const spineBand = new THREE.Mesh(new THREE.BoxGeometry(0.012, h * 0.55, d * 0.16), mats.accent);
  spineBand.position.set(-w * 0.5 - 0.008, 0, 0);

  book.add(pageBlock, topCover, botCover, spine, spineBand);

  if (topCoverTex) {
    const coverPlate = new THREE.Mesh(
      new THREE.PlaneGeometry(w * 0.88, d * 0.88),
      new THREE.MeshBasicMaterial({ map: topCoverTex })
    );
    coverPlate.rotation.x = -Math.PI / 2;
    coverPlate.position.set(0.01, h * 0.5 + 0.005, 0);
    book.add(coverPlate);
  }

  if (withRibbon) {
    const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.006, 0.14), mats.accent);
    ribbon.position.set(0.06, -h * 0.1, d * 0.5 + 0.04);
    ribbon.rotation.y = 0.25;
    book.add(ribbon);
  }
  return book;
}

function createRoundedBandGeometry(w: number, h: number, d: number, r = 0.05): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const hw = w / 2;
  const hd = d / 2;
  shape.moveTo(-hw + r, -hd);
  shape.lineTo(hw - r, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + r);
  shape.lineTo(hw, hd - r);
  shape.quadraticCurveTo(hw, hd, hw - r, hd);
  shape.lineTo(-hw + r, hd);
  shape.quadraticCurveTo(-hw, hd, -hw, hd - r);
  shape.lineTo(-hw, -hd + r);
  shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: h,
    bevelEnabled: false,
    curveSegments: 8,
  });
  geo.rotateX(Math.PI / 2);
  geo.center();
  return geo;
}

/**
 * Subtle kigumi-style notched timber & slate plinth shared across stations.
 */
function createNotchedPlinth(
  mats: SharedStageMaterials,
  width: number,
  depth: number,
  height = 0.13
): THREE.Group {
  const plinth = new THREE.Group();
  const body = new THREE.Mesh(createBeveledPanelGeometry(width, height, depth, 0.05), mats.timber);
  const underBevel = new THREE.Mesh(
    createRoundedBandGeometry(width * 0.94, 0.026, depth * 0.94, 0.045),
    mats.secondaryMetal
  );
  underBevel.position.y = -(height * 0.5 + 0.028);
  const trim = new THREE.Mesh(
    createRoundedBandGeometry(width + 0.052, 0.012, depth + 0.052, 0.06),
    mats.accent
  );
  trim.position.y = height * 0.5 + 0.008;
  plinth.add(body, underBevel, trim);
  return plinth;
}

/**
 * Station 0: Detailed Pitch-Black Coding Desk — Laptop, Mouse, Books & Motorbike Key (Home)
 */
function createHeroLaptopStation(mats: SharedStageMaterials, pal: ThemePalette): AnimatronicStation {
  const chapter = PORTFOLIO_CHAPTERS[0];
  const group = new THREE.Group();
  group.position.set(...chapter.stationPos);

  const deskRig = new THREE.Group();
  deskRig.position.y = 0.08;
  deskRig.rotation.set(0.11, -0.26, 0);
  group.add(deskRig);

  // Textured charred-timber desk slab + brass cable grommet
  const deskPlinth = createNotchedPlinth(mats, 2.78, 1.88, 0.13);
  deskPlinth.position.y = -0.78;
  const grommet = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.014, 10, 24), mats.accent);
  grommet.rotation.x = Math.PI / 2;
  grommet.position.set(-0.98, -0.705, -0.58);
  deskRig.add(deskPlinth, grommet);

  // Stitched desk mat under laptop & mouse
  const deskMatTexDark = createDeskMatTexture(true);
  const deskMatTexLight = createDeskMatTexture(false);
  const deskMatSurfaceMat = new THREE.MeshStandardMaterial({
    map: pal.isDark ? deskMatTexDark : deskMatTexLight,
    roughness: 0.85,
    metalness: 0.05,
  });
  const deskMat = new THREE.Mesh(createBeveledPanelGeometry(2.38, 0.012, 1.48, 0.04), mats.fabric);
  deskMat.position.set(-0.04, -0.688, 0.06);
  const deskMatTop = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.4), deskMatSurfaceMat);
  deskMatTop.rotation.x = -Math.PI / 2;
  deskMatTop.position.set(-0.04, -0.656, 0.06);
  deskRig.add(deskMat, deskMatTop);

  // Laptop assembly centered slightly left to leave room for mouse & books
  const laptop = new THREE.Group();
  laptop.position.set(-0.14, -0.60, 0.04);
  deskRig.add(laptop);

  // Anodized unibody deck + hinge barrel + side ports + recessed trackpad
  const baseBody = new THREE.Mesh(createBeveledPanelGeometry(1.94, 0.072, 1.36, 0.06), mats.secondaryMetal);
  const palmRest = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.008, 0.52), mats.metal);
  palmRest.position.set(0, 0.059, 0.38);
  const trackpad = new THREE.Mesh(createBeveledPanelGeometry(0.64, 0.012, 0.38, 0.025), mats.secondaryMetal);
  trackpad.position.set(0, 0.052, 0.4);
  const keyWell = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.008, 0.62), mats.secondaryMetal);
  keyWell.position.set(0, 0.059, -0.18);
  const hingeBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 1.48, 16), mats.metal);
  hingeBarrel.rotation.z = Math.PI / 2;
  hingeBarrel.position.set(0, 0.052, -0.66);

  // Side USB-C port slots
  const portGeo = new THREE.BoxGeometry(0.012, 0.018, 0.07);
  for (const pz of [-0.32, -0.18]) {
    const port = new THREE.Mesh(portGeo, mats.accent);
    port.position.set(-0.985, 0, pz);
    laptop.add(port);
  }
  laptop.add(baseBody, palmRest, trackpad, keyWell, hingeBarrel);

  // Instanced keycaps with PBT keycap shading + twin speaker grilles
  const keyMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: createKeycapTexture(),
    metalness: 0.18,
    roughness: 0.55,
  });
  const speakerGrilleMat = new THREE.MeshStandardMaterial({
    map: createSpeakerGrilleTexture(),
    roughness: 0.65,
    metalness: 0.2,
  });
  const speakerGeo = new THREE.PlaneGeometry(0.08, 0.52);
  for (const sx of [-0.88, 0.88]) {
    const spk = new THREE.Mesh(speakerGeo, speakerGrilleMat);
    spk.rotation.x = -Math.PI / 2;
    spk.position.set(sx, 0.062, -0.18);
    laptop.add(spk);
  }
  const stdKeyGeo = new THREE.BoxGeometry(0.11, 0.022, 0.1);
  const spaceKeyGeo = new THREE.BoxGeometry(0.48, 0.022, 0.1);
  const stdKeyMatrices: THREE.Matrix4[] = [];
  const accentKeyMatrices: THREE.Matrix4[] = [];
  const keyMatrixTmp = new THREE.Matrix4();

  for (let r = 0; r < 4; r++) {
    const rowCols = r === 3 ? 6 : 11;
    for (let c = 0; c < rowCols; c++) {
      const isSpace = r === 3 && c === 2;
      const isAccentKey = (r === 0 && c === 0) || (r === 2 && c === rowCols - 1);
      const xSpan = r === 3 ? 1.38 : 1.48;
      const x = -xSpan / 2 + (c / Math.max(1, rowCols - 1)) * xSpan;
      const z = -0.39 + r * 0.135;

      if (isSpace) {
        const spaceMesh = new THREE.Mesh(spaceKeyGeo, keyMat);
        spaceMesh.position.set(x, 0.072, z);
        laptop.add(spaceMesh);
        continue;
      }

      keyMatrixTmp.makeTranslation(x, 0.072, z);
      if (isAccentKey) {
        accentKeyMatrices.push(keyMatrixTmp.clone());
      } else {
        stdKeyMatrices.push(keyMatrixTmp.clone());
      }
    }
  }

  if (stdKeyMatrices.length > 0) {
    const stdKeys = new THREE.InstancedMesh(stdKeyGeo, keyMat, stdKeyMatrices.length);
    stdKeyMatrices.forEach((m, idx) => stdKeys.setMatrixAt(idx, m));
    stdKeys.instanceMatrix.needsUpdate = true;
    stdKeys.computeBoundingBox();
    stdKeys.computeBoundingSphere();
    laptop.add(stdKeys);
  }
  if (accentKeyMatrices.length > 0) {
    const accentKeys = new THREE.InstancedMesh(stdKeyGeo, mats.accent, accentKeyMatrices.length);
    accentKeyMatrices.forEach((m, idx) => accentKeys.setMatrixAt(idx, m));
    accentKeys.instanceMatrix.needsUpdate = true;
    accentKeys.computeBoundingBox();
    accentKeys.computeBoundingSphere();
    laptop.add(accentKeys);
  }
  const thumbNotch = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.012, 0.024), mats.accent);
  thumbNotch.position.set(0, 0.035, 0.685);
  laptop.add(thumbNotch);

  // Hinged display lid with bezel trim, webcam dot, and live IDE texture
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.04, -0.66);
  lidPivot.rotation.x = -0.25;
  laptop.add(lidPivot);

  const lidShell = new THREE.Mesh(createBeveledPanelGeometry(1.94, 1.26, 0.048, 0.06), mats.secondaryMetal);
  lidShell.position.set(0, 0.65, -0.024);
  const screenBezel = new THREE.Mesh(new THREE.BoxGeometry(1.84, 1.16, 0.01), keyMat);
  screenBezel.position.set(0, 0.65, 0.023);
  const webcamDot = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.012, 12), mats.accent);
  webcamDot.rotation.x = Math.PI / 2;
  webcamDot.position.set(0, 1.205, 0.028);
  const lidBackTrim = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.032, 0.012), mats.accent);
  lidBackTrim.position.set(0, 0.68, -0.066);

  const screenTex = createLaptopCodeScreenTexture();
  const screenMat = new THREE.MeshBasicMaterial({ map: screenTex });
  const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.78, 1.1), screenMat);
  screenMesh.position.set(0, 0.645, 0.032);

  const cursorBar = new THREE.Mesh(
    new THREE.PlaneGeometry(0.028, 0.06),
    new THREE.MeshBasicMaterial({ color: pal.accentHex, transparent: true, opacity: 0.9 })
  );
  cursorBar.position.set(0.3, 0.53, 0.036);
  lidPivot.add(lidShell, screenBezel, webcamDot, lidBackTrim, screenMesh, cursorBar);

  // Sculpted ergonomic wireless mouse + center split seam + DPI LED + brushed stylus pen
  const mouse = new THREE.Group();
  mouse.position.set(1.0, -0.655, 0.34);
  mouse.rotation.y = -0.15;
  const mouseShell = new THREE.Mesh(new THREE.SphereGeometry(0.11, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), mats.metal);
  mouseShell.scale.set(0.82, 0.52, 1.35);
  const scrollWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.02, 12), mats.accent);
  scrollWheel.rotation.z = Math.PI / 2;
  scrollWheel.position.set(0, 0.048, -0.055);
  const mouseSeam = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.01, 0.11), mats.secondaryMetal);
  mouseSeam.position.set(0, 0.055, -0.04);
  const mouseLed = new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 8), mats.accent);
  mouseLed.position.set(0, 0.058, 0.01);
  mouse.add(mouseShell, scrollWheel, mouseSeam, mouseLed);

  const penGroup = new THREE.Group();
  penGroup.position.set(1.03, -0.64, 0.06);
  penGroup.rotation.set(0, 0.28, Math.PI / 2);
  const penShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.34, 12), mats.secondaryMetal);
  const penTip = new THREE.Mesh(new THREE.ConeGeometry(0.013, 0.045, 10), mats.accent);
  penTip.position.y = 0.19;
  const penClip = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.08, 0.008), mats.accent);
  penClip.position.set(0.014, -0.08, 0);
  penGroup.add(penShaft, penTip, penClip);
  deskRig.add(mouse, penGroup);

  // Sculpted hardcover book stack with embossed cover plates, page striations & bookmark ribbon
  const bookStack = new THREE.Group();
  bookStack.position.set(1.04, -0.618, -0.34);
  bookStack.rotation.y = -0.24;
  const bookCovers = [
    createBookCoverTexture('#181b22', '#e5c158', 'SYSTEMS'),
    createBookCoverTexture('#3b2814', '#f4e2a1', 'DESIGN'),
    createBookCoverTexture('#121318', '#e5c158', 'CRAFT'),
  ];
  for (let b = 0; b < 3; b++) {
    const book = createSculptedBook(
      mats,
      0.4 - b * 0.02,
      0.072,
      0.54 - b * 0.02,
      b === 1 ? mats.accent : mats.fabric,
      b === 2,
      bookCovers[b]
    );
    book.position.y = b * 0.076;
    book.rotation.y = (b - 1) * 0.11;
    bookStack.add(book);
  }
  deskRig.add(bookStack);

  // Sculpted motorbike key fob with embossed crest rivet + notched steel key blade
  const keyFob = new THREE.Group();
  keyFob.position.set(-1.12, -0.622, 0.54);
  keyFob.rotation.y = 0.52;
  const fobRing = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.012, 10, 24), mats.accent);
  fobRing.rotation.x = Math.PI / 2;
  const fobBody = new THREE.Mesh(createBeveledPanelGeometry(0.11, 0.024, 0.2, 0.03), mats.secondaryMetal);
  fobBody.position.z = 0.16;
  const fobEmblem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.008, 16), mats.accent);
  fobEmblem.position.set(0, 0.032, 0.16);
  const keyBlade = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.01, 0.18), mats.metal);
  keyBlade.position.set(0.04, 0, -0.14);
  const keyTeeth = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.01, 0.09), mats.accent);
  keyTeeth.position.set(0.055, 0, -0.18);
  keyFob.add(fobRing, fobBody, fobEmblem, keyBlade, keyTeeth);
  deskRig.add(keyFob);

  const halo = makeSpriteHalo(mats.glowSpriteTex, pal.accentHex, 4.0, pal.isDark ? 0.16 : 0.08);
  halo.position.set(0, 0.15, 0);
  deskRig.add(halo);

  let codePulse = 0;

  return {
    index: 0,
    id: chapter.id,
    label: 'Coding Desk · Click to pulse',
    group,
    interactiveRoots: [laptop, lidPivot, bookStack, mouse],
    triggerAction: () => {
      codePulse = 1.0;
    },
    update: (state, focusWeight) => {
      if (focusWeight <= 0.02) return;
      const motionScale = state.reducedMotion ? 0.15 : 1;
      const t = state.time * motionScale;
      codePulse = Math.max(0, codePulse - state.dt * 1.4);

      deskRig.position.y = 0.08 + Math.sin(t * 1.15) * 0.03;
      deskRig.rotation.y = THREE.MathUtils.lerp(deskRig.rotation.y, -0.26 + state.pointerX * 0.22, 0.07);
      deskRig.rotation.x = THREE.MathUtils.lerp(deskRig.rotation.x, 0.11 - state.pointerY * 0.12, 0.07);

      lidPivot.rotation.x = -0.25 - codePulse * 0.12 + Math.sin(t * 0.9) * 0.015;
      const blink = Math.sin(state.time * (5.5 + codePulse * 8)) > 0 ? 0.92 : 0.18;
      (cursorBar.material as THREE.MeshBasicMaterial).opacity = blink;
    },
    applyPalette: (nextPal) => {
      deskMatSurfaceMat.map = nextPal.isDark ? deskMatTexDark : deskMatTexLight;
      deskMatSurfaceMat.needsUpdate = true;
      (cursorBar.material as THREE.MeshBasicMaterial).color.setHex(nextPal.accentHex);
      halo.material.color.setHex(nextPal.accentHex);
      halo.material.opacity = nextPal.isDark ? 0.16 : 0.08;
    },
  };
}

/**
 * Station 1: Quiet Room Setup — Textured Platform Bed, Multi-Ring Fan, Lathe Ceramic Mug & Snack Plate
 */
function createPersonalRoomStation(mats: SharedStageMaterials, pal: ThemePalette): AnimatronicStation {
  const chapter = PORTFOLIO_CHAPTERS[1];
  const group = new THREE.Group();
  group.position.set(...chapter.stationPos);

  const room = new THREE.Group();
  room.position.y = 0.34;
  room.rotation.set(0.26, 0.34, 0);
  group.add(room);

  // Textured timber & slate platform base
  const floorPlinth = createNotchedPlinth(mats, 2.54, 2.34, 0.12);
  floorPlinth.position.y = -0.95;
  room.add(floorPlinth);

  // Beside-bed timber nightstand supporting coffee & light snacks at natural tabletop height
  const nightstand = new THREE.Group();
  nightstand.position.set(0.65, -0.485, 0.42);
  const standTop = new THREE.Mesh(createBeveledPanelGeometry(0.94, 0.05, 0.64, 0.03), mats.timber);
  const standShelf = new THREE.Mesh(createBeveledPanelGeometry(0.84, 0.025, 0.54, 0.02), mats.secondaryMetal);
  standShelf.position.y = -0.22;
  const standLegGeo = new THREE.CylinderGeometry(0.022, 0.016, 0.36, 10);
  for (const lx of [-0.41, 0.41]) {
    for (const lz of [-0.26, 0.26]) {
      const leg = new THREE.Mesh(standLegGeo, mats.secondaryMetal);
      leg.position.set(lx, -0.205, lz);
      nightstand.add(leg);
    }
  }
  const standDrawerApron = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.11, 0.56), mats.secondaryMetal);
  standDrawerApron.position.set(0, -0.08, 0);
  const standDrawerSeam = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.012, 0.016), mats.metal);
  standDrawerSeam.position.set(0, -0.08, 0.286);
  const standKnob = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 12), mats.accent);
  standKnob.position.set(0, -0.08, 0.305);
  nightstand.add(standTop, standShelf, standDrawerApron, standDrawerSeam, standKnob);
  room.add(nightstand);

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

  const mattressTexDark = createQuiltedMattressTexture(true);
  const mattressTexLight = createQuiltedMattressTexture(false);
  const mattressMat = new THREE.MeshStandardMaterial({
    map: pal.isDark ? mattressTexDark : mattressTexLight,
    roughness: 0.78,
    metalness: 0.04,
  });
  const ceramicTexDark = createCeramicGlazeTexture(true);
  const ceramicTexLight = createCeramicGlazeTexture(false);
  const ceramicMat = new THREE.MeshStandardMaterial({
    map: pal.isDark ? ceramicTexDark : ceramicTexLight,
    roughness: 0.28,
    metalness: 0.08,
  });

  // 0: Full-Proportion Timber Platform Bed + Quilted Mattress + Woven Linen Blanket + Pillow + Paperback
  {
    const bed = new THREE.Group();
    const basePos = new THREE.Vector3(-0.52, -0.74, -0.06);
    bed.position.copy(basePos);
    bed.userData['whyIndex'] = 0;

    const frame = new THREE.Mesh(createBeveledPanelGeometry(1.22, 0.12, 1.84, 0.04), mats.timber);
    const legGeo = new THREE.CylinderGeometry(0.034, 0.024, 0.08, 10);
    for (const lx of [-0.52, 0.52]) {
      for (const lz of [-0.82, 0.82]) {
        const leg = new THREE.Mesh(legGeo, mats.secondaryMetal);
        leg.position.set(lx, -0.09, lz);
        bed.add(leg);
      }
    }
    const mattress = new THREE.Mesh(createBeveledPanelGeometry(1.1, 0.16, 1.7, 0.05), mattressMat);
    mattress.position.y = 0.14;
    const blanket = new THREE.Mesh(createBeveledPanelGeometry(1.14, 0.08, 1.2, 0.045), mats.fabric);
    blanket.position.set(0, 0.23, 0.275);
    const blanketFold = new THREE.Mesh(createBeveledPanelGeometry(1.16, 0.042, 0.14, 0.02), mats.secondaryMetal);
    blanketFold.position.set(0, 0.282, -0.315);

    const led = makeItemLed();
    const headboard = new THREE.Mesh(createBeveledPanelGeometry(1.24, 0.58, 0.06, 0.03), mats.timber);
    headboard.position.set(0, 0.39, -0.93);
    const headboardStrip = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.028, 0.018), led);
    headboardStrip.position.set(0, 0.56, -0.872);

    const slatGeo = new THREE.BoxGeometry(0.032, 0.28, 0.014);
    const slatInstances = new THREE.InstancedMesh(slatGeo, mats.secondaryMetal, 5);
    const mTmp = new THREE.Matrix4();
    for (let s = -2; s <= 2; s++) {
      mTmp.makeTranslation(s * 0.19, 0.34, -0.872);
      slatInstances.setMatrixAt(s + 2, mTmp);
    }
    slatInstances.instanceMatrix.needsUpdate = true;
    slatInstances.computeBoundingBox();
    slatInstances.computeBoundingSphere();
    bed.add(slatInstances);

    const stitchGeo = new THREE.BoxGeometry(1.1, 0.008, 0.016);
    const stitchZ = [0.02, 0.34, 0.66];
    const stitchInstances = new THREE.InstancedMesh(stitchGeo, mats.secondaryMetal, stitchZ.length);
    stitchZ.forEach((sz, idx) => {
      mTmp.makeTranslation(0, 0.296, sz);
      stitchInstances.setMatrixAt(idx, mTmp);
    });
    stitchInstances.instanceMatrix.needsUpdate = true;
    stitchInstances.computeBoundingBox();
    stitchInstances.computeBoundingSphere();
    bed.add(stitchInstances);

    const pillow = new THREE.Mesh(new THREE.SphereGeometry(0.28, 18, 12), mattressMat);
    pillow.scale.set(1.38, 0.26, 0.58);
    pillow.position.set(0, 0.295, -0.60);
    const bolster = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.68, 16), mats.secondaryMetal);
    bolster.rotation.z = Math.PI / 2;
    bolster.position.set(0, 0.305, -0.78);

    // Small closed paperback / manga volume scaled naturally on the bed corner
    const mangaCoverTex = createBookCoverTexture('#1a1c24', '#e5c158', 'VOL.04');
    const bedsideBook = createSculptedBook(mats, 0.19, 0.034, 0.25, mats.accent, false, mangaCoverTex);
    bedsideBook.position.set(0.24, 0.312, 0.48);
    bedsideBook.rotation.y = -0.32;

    bed.add(frame, mattress, blanket, blanketFold, headboard, headboardStrip, pillow, bolster, bedsideBook);
    room.add(bed);
    itemLedMats.push(led);
    itemRoots.push({ root: bed, basePos });
  }

  // 1: Multi-Ring Pedestal Fan standing beside bed headboard
  const fanHeadPivot = new THREE.Group();
  const fanRotor = new THREE.Group();
  {
    const fan = new THREE.Group();
    const basePos = new THREE.Vector3(0.68, -0.87, -0.58);
    fan.position.copy(basePos);
    fan.userData['whyIndex'] = 1;

    const foot = new THREE.Mesh(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(0.0, 0.0),
          new THREE.Vector2(0.26, 0.0),
          new THREE.Vector2(0.24, 0.035),
          new THREE.Vector2(0.13, 0.07),
          new THREE.Vector2(0.06, 0.08),
        ],
        28
      ),
      mats.secondaryMetal
    );
    // 3 tactile speed buttons on fan foot
    const btnGeo = new THREE.BoxGeometry(0.03, 0.02, 0.04);
    for (let b = -1; b <= 1; b++) {
      const btn = new THREE.Mesh(btnGeo, b === 0 ? mats.accent : mats.metal);
      btn.position.set(b * 0.048, 0.045, 0.16);
      fan.add(btn);
    }

    const lowerPole = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 0.52, 16), mats.secondaryMetal);
    lowerPole.position.y = 0.32;
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.055, 16), mats.accent);
    collar.position.y = 0.58;
    const upperPole = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.034, 0.44, 16), mats.metal);
    upperPole.position.y = 0.8;

    fanHeadPivot.position.set(0, 1.04, 0);
    const motorHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.11, 0.22, 18), mats.secondaryMetal);
    motorHousing.rotation.x = Math.PI / 2;
    motorHousing.position.z = -0.06;

    const led = makeItemLed();
    const cageFront = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.015, 10, 40), mats.metal);
    cageFront.position.z = 0.09;
    const cageBack = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.012, 8, 36), mats.secondaryMetal);
    cageBack.position.z = 0.02;
    const cageMid = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.01, 8, 32), led);
    cageMid.position.z = 0.105;
    const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.016, 18), mats.secondaryMetal);
    badge.rotation.x = Math.PI / 2;
    badge.position.z = 0.115;

    // 8 instanced radial cage wire spokes + rear oscillation clutch knob
    const spokeGeo = new THREE.CylinderGeometry(0.0045, 0.0045, 0.68, 6);
    const spokeInstances = new THREE.InstancedMesh(spokeGeo, mats.metal, 8);
    const spokeMat = new THREE.Matrix4();
    const spokeQuat = new THREE.Quaternion();
    const spokePos = new THREE.Vector3(0, 0, 0.1);
    const spokeScale = new THREE.Vector3(1, 1, 1);
    const zAxis = new THREE.Vector3(0, 0, 1);
    for (let s = 0; s < 8; s++) {
      spokeQuat.setFromAxisAngle(zAxis, (s / 8) * Math.PI);
      spokeMat.compose(spokePos, spokeQuat, spokeScale);
      spokeInstances.setMatrixAt(s, spokeMat);
    }
    spokeInstances.instanceMatrix.needsUpdate = true;
    spokeInstances.computeBoundingBox();
    spokeInstances.computeBoundingSphere();
    fanHeadPivot.add(spokeInstances);

    const oscKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.036, 10), mats.accent);
    oscKnob.position.set(0, 0.11, -0.11);
    fanHeadPivot.add(oscKnob);

    fanRotor.position.z = 0.065;
    const hub = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 14), mats.accent);
    fanRotor.add(hub);
    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(0, 0.035);
    bladeShape.quadraticCurveTo(0.088, 0.14, 0.048, 0.27);
    bladeShape.quadraticCurveTo(0, 0.295, -0.044, 0.25);
    bladeShape.quadraticCurveTo(-0.062, 0.12, 0, 0.035);
    const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, { depth: 0.01, bevelEnabled: false });
    for (let b = 0; b < 3; b++) {
      const wrap = new THREE.Group();
      wrap.rotation.z = (b / 3) * Math.PI * 2;
      const blade = new THREE.Mesh(bladeGeo, mats.glow);
      blade.rotation.y = 0.32;
      wrap.add(blade);
      fanRotor.add(wrap);
    }

    fanHeadPivot.add(motorHousing, cageFront, cageBack, cageMid, badge, fanRotor);
    fan.add(foot, lowerPole, collar, upperPole, fanHeadPivot);
    room.add(fan);
    itemLedMats.push(led);
    itemRoots.push({ root: fan, basePos });
  }

  // 2: Tabletop-Scaled Ceramic Coffee Mug with Glossy Espresso & Steam (resting on nightstand)
  const steamRings: THREE.Mesh[] = [];
  {
    const coffee = new THREE.Group();
    const basePos = new THREE.Vector3(0.42, -0.44, 0.42);
    coffee.position.copy(basePos);
    coffee.userData['whyIndex'] = 2;

    const saucer = new THREE.Mesh(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(0.0, 0.0),
          new THREE.Vector2(0.1, 0.0),
          new THREE.Vector2(0.175, 0.026),
          new THREE.Vector2(0.165, 0.03),
          new THREE.Vector2(0.08, 0.014),
          new THREE.Vector2(0.0, 0.014),
        ],
        24
      ),
      ceramicMat
    );

    const cupBody = new THREE.Mesh(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(0.0, 0.014),
          new THREE.Vector2(0.078, 0.014),
          new THREE.Vector2(0.108, 0.095),
          new THREE.Vector2(0.116, 0.175),
          new THREE.Vector2(0.102, 0.175),
          new THREE.Vector2(0.092, 0.085),
          new THREE.Vector2(0.0, 0.028),
        ],
        24
      ),
      ceramicMat
    );
    cupBody.position.y = 0.004;
    const led = makeItemLed();
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.008, 10, 28), led);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.176;

    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.054, 0.012, 8, 18, Math.PI), ceramicMat);
    handle.rotation.z = -Math.PI / 2;
    handle.position.set(0.108, 0.098, 0);

    const cremaTex = createEspressoCremaTexture();
    const espressoMat = mats.lowPower
      ? new THREE.MeshStandardMaterial({
          map: cremaTex,
          roughness: 0.16,
          metalness: 0.06,
        })
      : new THREE.MeshPhysicalMaterial({
          map: cremaTex,
          roughness: 0.16,
          clearcoat: 0.9,
        });
    const brew = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.098, 0.014, 20), espressoMat);
    brew.position.y = 0.155;

    for (let s = 0; s < 3; s++) {
      const wisp = new THREE.Mesh(
        new THREE.TorusGeometry(0.038 + s * 0.011, 0.005, 8, 18),
        new THREE.MeshBasicMaterial({ color: pal.glowHex, transparent: true, opacity: 0.45 })
      );
      wisp.rotation.x = Math.PI / 2;
      wisp.position.y = 0.21 + s * 0.08;
      coffee.add(wisp);
      steamRings.push(wisp);
    }

    const spoonStem = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.095, 0.014), mats.accent);
    spoonStem.position.set(0.04, 0.175, -0.02);
    spoonStem.rotation.set(0.22, 0, -0.52);

    coffee.add(saucer, cupBody, rim, handle, brew, spoonStem);
    room.add(coffee);
    itemLedMats.push(led);
    itemRoots.push({ root: coffee, basePos });
  }

  // 3: Tabletop-Scaled Snack Plate with Layered Wafer Biscuits & Savory Onigiri (resting on nightstand)
  {
    const snack = new THREE.Group();
    const basePos = new THREE.Vector3(0.84, -0.44, 0.42);
    snack.position.copy(basePos);
    snack.userData['whyIndex'] = 3;

    const plate = new THREE.Mesh(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(0.0, 0.0),
          new THREE.Vector2(0.14, 0.0),
          new THREE.Vector2(0.21, 0.028),
          new THREE.Vector2(0.198, 0.033),
          new THREE.Vector2(0.128, 0.014),
          new THREE.Vector2(0.0, 0.014),
        ],
        24
      ),
      ceramicMat
    );
    const led = makeItemLed();
    const plateRim = new THREE.Mesh(new THREE.TorusGeometry(0.202, 0.008, 8, 28), led);
    plateRim.rotation.x = Math.PI / 2;
    plateRim.position.y = 0.029;

    const waferMat = new THREE.MeshStandardMaterial({
      map: createWaferBiscuitTexture(),
      roughness: 0.72,
      metalness: 0.04,
    });
    const crispA = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.022, 16), waferMat);
    crispA.position.set(-0.058, 0.028, 0.032);
    const crispB = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.054, 0.022, 16), waferMat);
    crispB.position.set(0.064, 0.028, 0.042);

    // Triangular steamed rice onigiri + toasted nori wrap
    const riceMat = new THREE.MeshStandardMaterial({
      map: createOnigiriRiceTexture(),
      roughness: 0.85,
      metalness: 0.02,
    });
    const noriMat = new THREE.MeshStandardMaterial({
      map: createNoriTexture(),
      roughness: 0.9,
      metalness: 0.02,
    });
    const onigiri = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.072, 0.05, 3), riceMat);
    onigiri.position.set(0.006, 0.043, -0.058);
    onigiri.rotation.y = 0.4;
    const nori = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.052, 0.032), noriMat);
    nori.position.set(0.006, 0.044, -0.046);
    nori.rotation.y = 0.4;

    snack.add(plate, plateRim, crispA, crispB, onigiri, nori);
    room.add(snack);
    itemLedMats.push(led);
    itemRoots.push({ root: snack, basePos });
  }

  const halo = makeSpriteHalo(mats.glowSpriteTex, pal.accentHex, 3.6, pal.isDark ? 0.14 : 0.08);
  room.add(halo);

  let fanBoost = 0;

  return {
    index: 1,
    id: chapter.id,
    label: 'Quiet Room Setup · Bed, Fan, Coffee & Snack',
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
        ring.position.y = 0.21 + phase * 0.22;
        ring.scale.setScalar(0.85 + phase * 0.55);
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
      mattressMat.map = nextPal.isDark ? mattressTexDark : mattressTexLight;
      mattressMat.needsUpdate = true;
      ceramicMat.map = nextPal.isDark ? ceramicTexDark : ceramicTexLight;
      ceramicMat.needsUpdate = true;
      itemLedMats.forEach((m) => {
        m.color.setHex(nextPal.accentHex);
        m.emissive.setHex(nextPal.accentHex);
      });
      steamRings.forEach((r) => {
        (r.material as THREE.MeshBasicMaterial).color.setHex(nextPal.glowHex);
      });
      halo.material.color.setHex(nextPal.accentHex);
      halo.material.opacity = nextPal.isDark ? 0.14 : 0.08;
    },
  };
}

/**
 * Station 2: Sculpted Book Foundation & Arrow-Tip Japanese Milestone Signpost (Michishirube)
 */
function createJourneyPathStation(mats: SharedStageMaterials, pal: ThemePalette): AnimatronicStation {
  const chapter = PORTFOLIO_CHAPTERS[2];
  const group = new THREE.Group();
  group.position.set(...chapter.stationPos);

  const monument = new THREE.Group();
  monument.position.y = 0.04;
  group.add(monument);

  const basePlinth = createNotchedPlinth(mats, 1.58, 1.06, 0.12);
  basePlinth.position.y = -1.14;
  monument.add(basePlinth);

  // Foundation: 4 detailed hardcover volumes with spine bands, foil cover plates & ribbon
  const books = new THREE.Group();
  books.position.set(-0.34, -1.03, 0.12);
  const journeyCovers = [
    createBookCoverTexture('#181920', '#e5c158', 'CS · BSc'),
    createBookCoverTexture('#162028', '#e5c158', 'SYSTEMS'),
    createBookCoverTexture('#3b2814', '#f4e2a1', 'JLPT'),
    createBookCoverTexture('#14151a', '#e5c158', 'ERP'),
  ];
  for (let i = 0; i < 4; i++) {
    const book = createSculptedBook(
      mats,
      0.46 - i * 0.025,
      0.068,
      0.62 - i * 0.025,
      i === 2 ? mats.accent : mats.fabric,
      i === 3,
      journeyCovers[i]
    );
    book.position.y = i * 0.072;
    book.rotation.y = (i - 1.5) * 0.1;
    books.add(book);
  }
  monument.add(books);

  // Chamfered timber signpost mast + cast-metal foot collar
  const postPivot = new THREE.Group();
  postPivot.position.set(0.08, -1.08, -0.04);
  monument.add(postPivot);

  const postFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.15, 16), mats.secondaryMetal);
  postFoot.position.y = 0.075;
  const postBeam = new THREE.Mesh(createBeveledPanelGeometry(0.14, 2.08, 0.14, 0.025), mats.timber);
  postBeam.position.y = 1.08;
  postPivot.add(postFoot, postBeam);

  // Top Japanese Andon lantern finial with shoji washi paper & kumiko lattice
  const shojiTex = createShojiLanternTexture(`#${pal.accentHex.toString(16).padStart(6, '0')}`);
  const lanternCoreMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: shojiTex,
    emissive: pal.accentHex,
    emissiveMap: shojiTex,
    emissiveIntensity: 0.95,
    metalness: 0.12,
    roughness: 0.35,
  });
  const lanternFrame = new THREE.Mesh(new THREE.BoxGeometry(0.244, 0.25, 0.244), mats.timber);
  lanternFrame.position.y = 2.22;
  const lanternGlow = new THREE.Mesh(new THREE.BoxGeometry(0.254, 0.19, 0.254), lanternCoreMat);
  lanternGlow.position.y = 2.22;
  const lanternBar = new THREE.Mesh(new THREE.BoxGeometry(0.268, 0.018, 0.268), mats.secondaryMetal);
  lanternBar.position.y = 2.22;
  const lanternRoof = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.13, 4), mats.accent);
  lanternRoof.rotation.y = Math.PI / 4;
  lanternRoof.position.y = 2.41;
  postPivot.add(lanternFrame, lanternGlow, lanternBar, lanternRoof);

  // 4 arrow-tipped directional milestone blades clamped cleanly with instanced bolts
  const milestones = [
    { y: 0.56, dir: 1 as const, year: '2020', label: 'B.Sc. CS · KERALA', highlight: false },
    { y: 0.96, dir: -1 as const, year: '2023', label: 'FREELANCE & OSS', highlight: false },
    { y: 1.36, dir: 1 as const, year: '2025', label: '日本語 · JLPT TRACK', highlight: false },
    { y: 1.76, dir: -1 as const, year: '2026', label: 'AXOLON ERP · NOW', highlight: true },
  ];

  const bladeGroups: THREE.Group[] = [];
  const bracketGeo = new THREE.BoxGeometry(0.18, 0.055, 0.18);
  const boltGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.195, 6);
  const boltInstances = new THREE.InstancedMesh(boltGeo, mats.accent, milestones.length);
  const boltQuat = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2);
  const boltMat = new THREE.Matrix4();
  const boltScale = new THREE.Vector3(1, 1, 1);
  milestones.forEach((m, idx) => {
    const bracket = new THREE.Mesh(bracketGeo, mats.metal);
    bracket.position.set(0, m.y, 0);
    postPivot.add(bracket);
    boltMat.compose(new THREE.Vector3(0, m.y, 0), boltQuat, boltScale);
    boltInstances.setMatrixAt(idx, boltMat);

    const bladeWrap = new THREE.Group();
    bladeWrap.position.set(m.dir * 0.48, m.y, 0.12);
    bladeWrap.rotation.y = -m.dir * 0.1;

    const backing = new THREE.Mesh(
      createArrowPlankGeometry(1.02, 0.26, 0.042, m.dir),
      m.highlight ? mats.accent : mats.secondaryMetal
    );
    const faceTex = createSignpostBladeTexture(m.year, m.label, m.highlight);
    const faceMat = new THREE.MeshBasicMaterial({ map: faceTex });
    const facePlate = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.21), faceMat);
    facePlate.position.set(-m.dir * 0.03, 0, 0.039);

    bladeWrap.add(backing, facePlate);
    postPivot.add(bladeWrap);
    bladeGroups.push(bladeWrap);
  });
  boltInstances.instanceMatrix.needsUpdate = true;
  boltInstances.computeBoundingBox();
  boltInstances.computeBoundingSphere();
  postPivot.add(boltInstances);

  const halo = makeSpriteHalo(mats.glowSpriteTex, pal.accentHex, 3.2, pal.isDark ? 0.16 : 0.08);
  halo.position.y = 0.35;
  group.add(halo);

  let lanternPulse = 0;

  return {
    index: 2,
    id: chapter.id,
    label: 'Milestone Signpost & Foundations · Click to illuminate',
    group,
    interactiveRoots: [monument],
    triggerAction: () => {
      lanternPulse = 1.0;
    },
    update: (state, focusWeight) => {
      if (focusWeight <= 0.02) return;
      const motionScale = state.reducedMotion ? 0.15 : 1;
      const t = state.time * motionScale;
      lanternPulse = THREE.MathUtils.lerp(lanternPulse, 0, 0.05);

      monument.rotation.y = THREE.MathUtils.lerp(monument.rotation.y, state.pointerX * 0.22, 0.07);
      lanternCoreMat.emissiveIntensity = 0.85 + Math.sin(t * 2.1) * 0.15 + lanternPulse * 1.4;
      bladeGroups.forEach((bg, idx) => {
        bg.rotation.z =
          Math.sin(t * 1.2 + idx * 0.7) * 0.016 + lanternPulse * 0.04 * (idx % 2 === 0 ? 1 : -1);
      });
    },
    applyPalette: (nextPal) => {
      lanternCoreMat.color.setHex(nextPal.accentHex);
      lanternCoreMat.emissive.setHex(nextPal.accentHex);
      halo.material.color.setHex(nextPal.accentHex);
      halo.material.opacity = nextPal.isDark ? 0.16 : 0.08;
    },
  };
}

/**
 * Station 3: Detailed Interactive 5-Compartment Shokado Lacquer Bento Box (Skills)
 */
function createBentoBoxStation(mats: SharedStageMaterials, pal: ThemePalette): AnimatronicStation {
  const chapter = PORTFOLIO_CHAPTERS[3];
  const group = new THREE.Group();
  group.position.set(...chapter.stationPos);

  const bentoRig = new THREE.Group();
  bentoRig.position.y = -0.1;
  bentoRig.rotation.set(0.52, 0.38, -0.06);
  group.add(bentoRig);

  // Outer sleek lacquer box with carved foot (koudai) & gold rim inlay
  const boxFoot = new THREE.Mesh(createBeveledPanelGeometry(1.88, 0.07, 1.4, 0.06), mats.metal);
  boxFoot.position.y = -0.32;
  const outerBox = new THREE.Mesh(createBeveledPanelGeometry(2.14, 0.3, 1.64, 0.08), mats.secondaryMetal);
  outerBox.position.y = -0.13;
  const goldTrimFrame = new THREE.Mesh(
    createRoundedBandGeometry(2.2, 0.022, 1.7, 0.09),
    mats.accent
  );
  goldTrimFrame.position.y = 0.036;

  const dividerV = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.24, 1.48), mats.timber);
  dividerV.position.set(-0.22, 0.02, 0);
  const dividerH = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.24, 0.045), mats.timber);
  dividerH.position.set(0.38, 0.02, 0);
  const dividerV2 = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.24, 0.74), mats.timber);
  dividerV2.position.set(0.38, 0.02, 0.38);
  const cornerPinGeo = new THREE.BoxGeometry(0.06, 0.30, 0.06);
  const cornerPinInstances = new THREE.InstancedMesh(cornerPinGeo, mats.accent, 4);
  const pinMat = new THREE.Matrix4();
  let pinIdx = 0;
  for (const cx of [-1.05, 1.05]) {
    for (const cz of [-0.8, 0.8]) {
      pinMat.makeTranslation(cx, -0.13, cz);
      cornerPinInstances.setMatrixAt(pinIdx++, pinMat);
    }
  }
  cornerPinInstances.instanceMatrix.needsUpdate = true;
  cornerPinInstances.computeBoundingBox();
  cornerPinInstances.computeBoundingSphere();
  bentoRig.add(boxFoot, outerBox, goldTrimFrame, dividerV, dividerH, dividerV2, cornerPinInstances);

  // Floating beveled lacquer lid with urushi maki-e crest inlay
  const lidGroup = new THREE.Group();
  lidGroup.position.set(0, 0.72, -0.82);
  lidGroup.rotation.x = -0.58;
  const lidPanel = new THREE.Mesh(createBeveledPanelGeometry(2.16, 0.08, 1.66, 0.08), mats.secondaryMetal);
  const lidInlay = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.016, 1.28), mats.accent);
  lidInlay.position.y = 0.064;
  const lidTopPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(1.72, 1.22),
    new THREE.MeshStandardMaterial({
      map: createBentoCrestTexture(`#${pal.accentHex.toString(16).padStart(6, '0')}`),
      roughness: 0.25,
      metalness: 0.2,
    })
  );
  lidTopPlate.rotation.x = -Math.PI / 2;
  lidTopPlate.position.y = 0.076;
  const lidCrest = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.02, 24), mats.metal);
  lidCrest.position.y = 0.084;
  lidGroup.add(lidPanel, lidInlay, lidTopPlate, lidCrest);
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
    animPart.position.y = 0.12;

    if (idx === 0) {
      // Backend: Layered server tiers with rack front bezel textures, status LEDs & handle loops
      const rackMat = new THREE.MeshStandardMaterial({
        map: createServerRackTexture('#10b981'),
        roughness: 0.42,
        metalness: 0.35,
      });
      const bezelGeo = new THREE.PlaneGeometry(0.4, 0.07);
      for (let t = 0; t < 3; t++) {
        const brick = new THREE.Mesh(
          createBeveledPanelGeometry(0.46, 0.085, 0.24, 0.03),
          t === 1 ? accentMat : mats.glow
        );
        brick.position.set(0, t * 0.128, (t - 1) * 0.055);
        const bezel = new THREE.Mesh(bezelGeo, rackMat);
        bezel.position.set(0, t * 0.128, (t - 1) * 0.055 + 0.146);
        const led = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 10), accentMat);
        led.position.set(0.18, t * 0.128, (t - 1) * 0.055 + 0.152);
        const pull = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.018, 0.024), mats.secondaryMetal);
        pull.position.set(-0.12, t * 0.128, (t - 1) * 0.055 + 0.15);
        animPart.add(brick, bezel, led, pull);
      }
    } else if (idx === 1) {
      // Database: 4 concentric locked Maki vault cylinders
      const ringGeo = new THREE.TorusGeometry(0.082, 0.008, 8, 20);
      for (let m = 0; m < 4; m++) {
        const mx = m % 2 === 0 ? -0.14 : 0.14;
        const mz = m < 2 ? -0.14 : 0.14;
        const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.16, 18), mats.secondaryMetal);
        roll.position.set(mx, 0.06, mz);
        const core = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.18, 14), accentMat);
        core.position.set(mx, 0.06, mz);
        const platterRing = new THREE.Mesh(ringGeo, mats.glow);
        platterRing.rotation.x = Math.PI / 2;
        platterRing.position.set(mx, 0.145, mz);
        animPart.add(roll, core, platterRing);
      }
    } else if (idx === 2) {
      // DevOps: Container skewer + corrugated steel shipping crates
      const crateMat = new THREE.MeshStandardMaterial({
        map: createContainerCrateTexture('#f59e0b'),
        roughness: 0.48,
        metalness: 0.38,
      });
      const skewer = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.88, 8), mats.glow);
      skewer.rotation.z = Math.PI / 2;
      skewer.position.y = 0.12;
      animPart.add(skewer);
      for (let k = -1; k <= 1; k++) {
        const cube = new THREE.Mesh(
          createBeveledPanelGeometry(0.2, 0.18, 0.2, 0.03),
          k === 0 ? accentMat : crateMat
        );
        cube.position.set(k * 0.26, 0.12, 0);
        cube.rotation.x = k * 0.35;
        animPart.add(cube);
      }
    } else if (idx === 3) {
      // Realtime: Lathe-turned signal bowl, ripple rings & brass-tipped chopsticks
      const bowl = new THREE.Mesh(
        new THREE.LatheGeometry(
          [
            new THREE.Vector2(0.0, 0.0),
            new THREE.Vector2(0.11, 0.0),
            new THREE.Vector2(0.19, 0.13),
            new THREE.Vector2(0.17, 0.14),
            new THREE.Vector2(0.09, 0.04),
            new THREE.Vector2(0.0, 0.04),
          ],
          24
        ),
        mats.secondaryMetal
      );
      const ringA = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.013, 8, 28), accentMat);
      ringA.rotation.x = Math.PI / 2;
      ringA.position.y = 0.15;
      const ringB = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.011, 8, 24), mats.glow);
      ringB.rotation.x = Math.PI / 2;
      ringB.position.y = 0.17;
      for (const zOff of [-0.024, 0.024]) {
        const hashi = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.011, 0.42, 8), mats.accent);
        hashi.rotation.set(0, 0.3, Math.PI / 2);
        hashi.position.set(0, 0.145, 0.12 + zOff);
        animPart.add(hashi);
      }
      animPart.add(bowl, ringA, ringB);
    } else {
      // Frontend: Folded UI rice prisms with textured nori band & instanced toasted sesame seeds
      const seedGeo = new THREE.SphereGeometry(0.011, 6, 6);
      const noriBandMat = new THREE.MeshStandardMaterial({
        map: createNoriTexture(),
        roughness: 0.9,
      });
      const riceWedgeMat = new THREE.MeshStandardMaterial({
        map: createOnigiriRiceTexture(),
        roughness: 0.82,
      });
      const seedMatrices: THREE.Matrix4[] = [];
      const seedTmp = new THREE.Matrix4();
      for (let p = -1; p <= 1; p += 2) {
        const wedge = new THREE.Mesh(
          new THREE.CylinderGeometry(0.16, 0.18, 0.12, 3),
          p < 0 ? riceWedgeMat : accentMat
        );
        wedge.position.set(p * 0.12, 0.08, p * 0.06);
        wedge.rotation.y = p * 0.5;
        const nori = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.13, 0.08), noriBandMat);
        nori.position.set(p * 0.12, 0.05, p * 0.06);
        animPart.add(wedge, nori);
        for (let s = 0; s < 5; s++) {
          const sx = p * 0.12 + Math.cos(s * 1.4 + p) * 0.055;
          const sz = p * 0.06 + Math.sin(s * 1.4 + p) * 0.055;
          seedTmp.makeTranslation(sx, 0.15, sz);
          seedMatrices.push(seedTmp.clone());
        }
      }
      const seeds = new THREE.InstancedMesh(seedGeo, mats.warm, seedMatrices.length);
      seedMatrices.forEach((m, i) => seeds.setMatrixAt(i, m));
      seeds.instanceMatrix.needsUpdate = true;
      seeds.computeBoundingBox();
      seeds.computeBoundingSphere();
      animPart.add(seeds);
    }

    comp.add(animPart);
    bentoRig.add(comp);
    compartments.push({ group: comp, animPart, accentMat, baseY: spec.pos[1] });
  });

  const halo = makeSpriteHalo(mats.glowSpriteTex, pal.accentHex, 3.6, pal.isDark ? 0.15 : 0.08);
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
      halo.material.opacity = nextPal.isDark ? 0.15 : 0.08;
    },
  };
}

/**
 * Station 4: 5 Sculpted Project Dioramas on Turntable (Projects)
 */
function createProjectsDioramaStation(mats: SharedStageMaterials, pal: ThemePalette): AnimatronicStation {
  const chapter = PORTFOLIO_CHAPTERS[4];
  const group = new THREE.Group();
  group.position.set(...chapter.stationPos);

  const stageTurntable = new THREE.Group();
  stageTurntable.position.y = 0.24;
  group.add(stageTurntable);

  const deckTexDark = createTurntableDeckTexture(true, '#e5c158');
  const deckTexLight = createTurntableDeckTexture(false, '#e04f33');
  const deckTopMat = new THREE.MeshStandardMaterial({
    map: pal.isDark ? deckTexDark : deckTexLight,
    roughness: 0.38,
    metalness: 0.45,
  });
  const stageBase = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.22, 0.15, 64), mats.secondaryMetal);
  stageBase.position.y = -1.02;
  const stageDeckSurface = new THREE.Mesh(new THREE.CircleGeometry(2.03, 56), deckTopMat);
  stageDeckSurface.rotation.x = -Math.PI / 2;
  stageDeckSurface.position.y = -0.94;
  const stageRim = new THREE.Mesh(new THREE.TorusGeometry(2.08, 0.022, 12, 72), mats.accent);
  stageRim.rotation.x = Math.PI / 2;
  stageRim.position.y = -0.94;
  const centerHub = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.05, 24), mats.accent);
  centerHub.position.y = -0.935;
  const spokeTrackGeo = new THREE.BoxGeometry(0.028, 0.015, 1.38);
  const spokeInlays = new THREE.InstancedMesh(spokeTrackGeo, mats.accent, 5);
  const inlayMat = new THREE.Matrix4();
  const inlayQuat = new THREE.Quaternion();
  const inlayPos = new THREE.Vector3();
  const inlayScale = new THREE.Vector3(1, 1, 1);
  const yAxis = new THREE.Vector3(0, 1, 0);
  for (let s = 0; s < 5; s++) {
    const a = (s / 5) * Math.PI * 2;
    inlayPos.set(Math.sin(a) * 0.72, -0.94, Math.cos(a) * 0.72);
    inlayQuat.setFromAxisAngle(yAxis, a);
    inlayMat.compose(inlayPos, inlayQuat, inlayScale);
    spokeInlays.setMatrixAt(s, inlayMat);
  }
  spokeInlays.instanceMatrix.needsUpdate = true;
  spokeInlays.computeBoundingBox();
  spokeInlays.computeBoundingSphere();
  stageTurntable.add(stageBase, stageDeckSurface, stageRim, centerHub, spokeInlays);

  const dioramaRadius = 1.48;
  const projectCount = 5;
  const angleStep = (Math.PI * 2) / projectCount;
  const totems: { root: THREE.Group; animatePart: THREE.Object3D }[] = [];

  const pedGeoA = new THREE.CylinderGeometry(0.5, 0.56, 0.16, 28);
  const pedGeoB = new THREE.TorusGeometry(0.52, 0.015, 8, 36);
  const makePedestal = () => {
    const p = new THREE.Group();
    const disc = new THREE.Mesh(pedGeoA, mats.metal);
    disc.position.y = -0.85;
    const trim = new THREE.Mesh(pedGeoB, mats.accent);
    trim.rotation.x = Math.PI / 2;
    trim.position.y = -0.77;
    p.add(disc, trim);
    return p;
  };

  // 0: Green Power India — Ribbed Anaerobic Biogas Digester & Flanged Piping
  {
    const root = new THREE.Group();
    root.userData['projectIndex'] = 0;
    root.add(makePedestal());

    const plant = new THREE.Group();
    plant.position.y = -0.22;

    const tankMat = new THREE.MeshStandardMaterial({
      map: createBiogasTankTexture(pal.isDark, `#${pal.accentHex.toString(16).padStart(6, '0')}`),
      roughness: 0.42,
      metalness: 0.48,
    });
    const tankWall = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 0.44, 28), tankMat);
    tankWall.position.y = -0.28;
    const domeCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.36, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.5),
      mats.metal
    );
    domeCap.position.y = -0.06;
    const domeRing = new THREE.Mesh(new THREE.TorusGeometry(0.365, 0.018, 10, 36), mats.accent);
    domeRing.rotation.x = Math.PI / 2;
    domeRing.position.y = -0.06;

    // Vertical structural ribs across dome
    const ribGeo = new THREE.TorusGeometry(0.364, 0.008, 6, 24, Math.PI);
    for (let r = 0; r < 3; r++) {
      const rib = new THREE.Mesh(ribGeo, mats.secondaryMetal);
      rib.position.y = -0.06;
      rib.rotation.y = (r / 3) * Math.PI;
      plant.add(rib);
    }

    // Twin intake hoppers + flanged elbow pipes + pressure gauge
    for (const hx of [-0.36, 0.36]) {
      const hopper = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.06, 0.34, 16), mats.metal);
      hopper.position.set(hx, -0.32, 0.24);
      const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.025, 16), mats.accent);
      flange.position.set(hx, -0.15, 0.24);
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.26, 10), mats.accent);
      pipe.rotation.z = Math.PI / 2;
      pipe.position.set(hx * 0.65, -0.36, 0.12);
      plant.add(hopper, flange, pipe);
    }

    const flareStack = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.055, 0.78, 14), mats.metal);
    flareStack.position.set(0.24, 0.05, -0.26);
    const flareCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.04, 14), mats.accent);
    flareCollar.position.set(0.24, 0.34, -0.26);
    const flareTip = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), mats.warm);
    flareTip.position.set(0.24, 0.5, -0.26);
    const gasRing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.014, 10, 32), mats.accent);
    gasRing.rotation.x = Math.PI / 2;
    gasRing.position.y = 0.4;

    plant.add(tankWall, domeCap, domeRing, flareStack, flareCollar, flareTip, gasRing);
    root.add(plant);
    root.position.set(0, 0, dioramaRadius);
    stageTurntable.add(root);
    totems.push({ root, animatePart: plant });
  }

  // 1: Tagtics — Procedural UI Browser Texture + Sculpted DOM Reticle Pin + RLS Ring
  {
    const root = new THREE.Group();
    root.userData['projectIndex'] = 1;
    root.add(makePedestal());

    const uiAssembly = new THREE.Group();
    uiAssembly.position.y = 0.06;

    const frame = new THREE.Mesh(createBeveledPanelGeometry(0.98, 0.72, 0.04, 0.05), mats.metal);
    const uiTex = createTagticsPreviewTexture();
    const uiMat = new THREE.MeshBasicMaterial({ map: uiTex });
    const uiScreenFront = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.6), uiMat);
    uiScreenFront.position.z = 0.046;
    const uiScreenBack = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.6), uiMat);
    uiScreenBack.position.z = -0.046;
    uiScreenBack.rotation.y = Math.PI;

    uiAssembly.add(frame, uiScreenFront, uiScreenBack);

    for (let d = 0; d < 3; d++) {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 10), d === 0 ? mats.accent : mats.glow);
      dot.position.set(-0.34 + d * 0.05, 0.25, 0.054);
      uiAssembly.add(dot);
    }

    const pin = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.22, 16), mats.accent);
    pin.rotation.x = Math.PI;
    pin.position.set(0.18, 0.11, 0.16);
    const pinHead = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 14), mats.accent);
    pinHead.position.set(0.18, 0.23, 0.16);

    const rlsRing = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.02, 12, 48), mats.accent);
    rlsRing.position.z = -0.02;
    rlsRing.rotation.x = 0.28;

    uiAssembly.add(pin, pinHead, rlsRing);
    root.add(uiAssembly);

    const ang = angleStep * 1;
    root.position.set(Math.sin(ang) * dioramaRadius, 0, Math.cos(ang) * dioramaRadius);
    root.rotation.y = ang;
    stageTurntable.add(root);
    totems.push({ root, animatePart: uiAssembly });
  }

  // 2: Fashion Studio — Faceted Display Vitrine & Verified Payment Seal
  {
    const root = new THREE.Group();
    root.userData['projectIndex'] = 2;
    root.add(makePedestal());

    const vault = new THREE.Group();
    vault.position.y = 0.04;

    const glassVitrine = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.66, 0.62), mats.glass);
    const capTop = new THREE.Mesh(createBeveledPanelGeometry(0.7, 0.06, 0.7, 0.04), mats.secondaryMetal);
    capTop.position.y = 0.382;
    const capBot = new THREE.Mesh(createBeveledPanelGeometry(0.7, 0.06, 0.7, 0.04), mats.secondaryMetal);
    capBot.position.y = -0.382;

    // Instanced corner brass struts on glass vitrine
    const strutGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.66, 8);
    const strutInstances = new THREE.InstancedMesh(strutGeo, mats.accent, 4);
    const strutMat = new THREE.Matrix4();
    let stIdx = 0;
    for (const sx of [-0.3, 0.3]) {
      for (const sz of [-0.3, 0.3]) {
        strutMat.makeTranslation(sx, 0, sz);
        strutInstances.setMatrixAt(stIdx++, strutMat);
      }
    }
    strutInstances.instanceMatrix.needsUpdate = true;
    strutInstances.computeBoundingBox();
    strutInstances.computeBoundingSphere();
    vault.add(strutInstances);

    const corePrism = new THREE.Mesh(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(0.0, -0.2),
          new THREE.Vector2(0.13, -0.2),
          new THREE.Vector2(0.04, -0.05),
          new THREE.Vector2(0.14, 0.02),
          new THREE.Vector2(0.1, 0.12),
          new THREE.Vector2(0.15, 0.21),
          new THREE.Vector2(0.055, 0.24),
          new THREE.Vector2(0.0, 0.24),
        ],
        20
      ),
      mats.warm
    );
    const sealRing = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.024, 12, 48), mats.accent);
    sealRing.rotation.x = Math.PI * 0.36;

    vault.add(glassVitrine, capTop, capBot, corePrism, sealRing);
    root.add(vault);

    const ang = angleStep * 2;
    root.position.set(Math.sin(ang) * dioramaRadius, 0, Math.cos(ang) * dioramaRadius);
    stageTurntable.add(root);
    totems.push({ root, animatePart: vault });
  }

  // 3: Ever-Gauzy — 3x3x3 Modular Nx ERP Cube Lattice with Struts
  {
    const root = new THREE.Group();
    root.userData['projectIndex'] = 3;
    root.add(makePedestal());

    const matrix = new THREE.Group();
    matrix.position.y = 0.06;
    const subGeo = new THREE.BoxGeometry(0.135, 0.135, 0.135);
    const metalCubeMatrices: THREE.Matrix4[] = [];
    const glowCubeMatrices: THREE.Matrix4[] = [];
    const cubeMatTmp = new THREE.Matrix4();
    for (let x = -1; x <= 1; x++) {
      for (let y = -1; y <= 1; y++) {
        for (let z = -1; z <= 1; z++) {
          if ((Math.abs(x) + Math.abs(y) + Math.abs(z)) % 2 === 1) continue;
          const isCenter = x === 0 && y === 0 && z === 0;
          if (isCenter) {
            const centerCube = new THREE.Mesh(subGeo, mats.accent);
            matrix.add(centerCube);
            continue;
          }
          cubeMatTmp.makeTranslation(x * 0.2, y * 0.2, z * 0.2);
          if ((x + y + z) % 2 === 0) {
            metalCubeMatrices.push(cubeMatTmp.clone());
          } else {
            glowCubeMatrices.push(cubeMatTmp.clone());
          }
        }
      }
    }
    if (metalCubeMatrices.length > 0) {
      const metalCubes = new THREE.InstancedMesh(subGeo, mats.metal, metalCubeMatrices.length);
      metalCubeMatrices.forEach((m, idx) => metalCubes.setMatrixAt(idx, m));
      metalCubes.instanceMatrix.needsUpdate = true;
      metalCubes.computeBoundingBox();
      metalCubes.computeBoundingSphere();
      matrix.add(metalCubes);
    }
    if (glowCubeMatrices.length > 0) {
      const glowCubes = new THREE.InstancedMesh(subGeo, mats.glow, glowCubeMatrices.length);
      glowCubeMatrices.forEach((m, idx) => glowCubes.setMatrixAt(idx, m));
      glowCubes.instanceMatrix.needsUpdate = true;
      glowCubes.computeBoundingBox();
      glowCubes.computeBoundingSphere();
      matrix.add(glowCubes);
    }

    const axisGeo = new THREE.CylinderGeometry(0.01, 0.01, 0.62, 6);
    const axY = new THREE.Mesh(axisGeo, mats.accent);
    const axX = new THREE.Mesh(axisGeo, mats.accent);
    axX.rotation.z = Math.PI / 2;
    const axZ = new THREE.Mesh(axisGeo, mats.accent);
    axZ.rotation.x = Math.PI / 2;

    const outerCage = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.76, 0.76),
      new THREE.MeshBasicMaterial({ color: pal.accentHex, wireframe: true, transparent: true, opacity: 0.32 })
    );
    matrix.add(axY, axX, axZ, outerCage);

    root.add(matrix);
    const ang = angleStep * 3;
    root.position.set(Math.sin(ang) * dioramaRadius, 0, Math.cos(ang) * dioramaRadius);
    stageTurntable.add(root);
    totems.push({ root, animatePart: matrix });
  }

  // 4: KanjiQuest N4 & N5 — Curved Kasagi Torii Gate, Kanji Plaque & Neural Crystal
  {
    const root = new THREE.Group();
    root.userData['projectIndex'] = 4;
    root.add(makePedestal());

    const shrine = new THREE.Group();
    shrine.position.y = -0.1;

    for (const px of [-0.34, 0.34]) {
      const shoe = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.14, 16), mats.secondaryMetal);
      shoe.position.set(px, -0.58, 0);
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.056, 1.12, 16), mats.accent);
      pillar.position.set(px * 0.96, 0.0, 0);
      pillar.rotation.z = px < 0 ? -0.035 : 0.035;
      const wedge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.045, 0.095), mats.secondaryMetal);
      wedge.position.set(px * 0.94, 0.34, 0);
      shrine.add(shoe, pillar, wedge);
    }
    const dropBellGeo = new THREE.CylinderGeometry(0.024, 0.036, 0.08, 12);
    for (const bx of [-0.18, 0.18]) {
      const charm = new THREE.Mesh(dropBellGeo, mats.warm);
      charm.position.set(bx, 0.26, 0);
      shrine.add(charm);
    }

    const tieBeam = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.06, 0.072), mats.secondaryMetal);
    tieBeam.position.set(0, 0.34, 0);

    // Swept curved Torii lintel (Kasagi)
    const kasagiShape = new THREE.Shape();
    kasagiShape.moveTo(-0.64, 0.04);
    kasagiShape.quadraticCurveTo(0, -0.025, 0.64, 0.04);
    kasagiShape.lineTo(0.68, 0.13);
    kasagiShape.quadraticCurveTo(0, 0.055, -0.68, 0.13);
    kasagiShape.closePath();
    const kasagiGeo = new THREE.ExtrudeGeometry(kasagiShape, {
      depth: 0.12,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.014,
      bevelSegments: 2,
    });
    kasagiGeo.center();
    const topLintel = new THREE.Mesh(kasagiGeo, mats.metal);
    topLintel.position.set(0, 0.57, 0);

    const kanjiTex = createKanjiPlaqueTexture();
    const centerPlaque = new THREE.Mesh(
      new THREE.BoxGeometry(0.17, 0.21, 0.085),
      new THREE.MeshBasicMaterial({ map: kanjiTex })
    );
    centerPlaque.position.set(0, 0.45, 0);

    const kanjiCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), mats.glow);
    kanjiCore.position.set(0, -0.02, 0);
    const haloRingA = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.014, 10, 40), mats.accent);
    haloRingA.position.set(0, -0.02, 0);
    haloRingA.rotation.x = Math.PI * 0.38;
    const haloRingB = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.012, 10, 36), mats.glow);
    haloRingB.position.set(0, -0.02, 0);
    haloRingB.rotation.y = Math.PI * 0.35;

    shrine.add(tieBeam, topLintel, centerPlaque, kanjiCore, haloRingA, haloRingB);
    root.add(shrine);

    const ang = angleStep * 4;
    root.position.set(Math.sin(ang) * dioramaRadius, 0, Math.cos(ang) * dioramaRadius);
    root.rotation.y = ang;
    stageTurntable.add(root);
    totems.push({ root, animatePart: shrine });
  }

  const halo = makeSpriteHalo(mats.glowSpriteTex, pal.accentHex, 4.0, pal.isDark ? 0.16 : 0.08);
  group.add(halo);

  let currentTurnYaw = 0;

  return {
    index: 4,
    id: chapter.id,
    label: 'Projects Diorama · Click model to switch',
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

        totem.animatePart.rotation.y =
          idx === 1 || idx === 4
            ? Math.sin(t * (isActive ? 0.9 : 0.45) + idx * 0.5) * 0.28
            : t * (isActive ? 0.72 : 0.28) + idx * 0.6;
      });
    },
    applyPalette: (nextPal) => {
      deckTopMat.map = nextPal.isDark ? deckTexDark : deckTexLight;
      deckTopMat.needsUpdate = true;
      halo.material.color.setHex(nextPal.accentHex);
      halo.material.opacity = nextPal.isDark ? 0.16 : 0.08;
    },
  };
}

/**
 * Station 5: Sculpted Direct-Line Desk Telephone, Wax-Sealed Dispatch Envelope & Transceiver Beacon (Contact)
 */
function createContactDispatchStation(mats: SharedStageMaterials, pal: ThemePalette): AnimatronicStation {
  const chapter = PORTFOLIO_CHAPTERS[5];
  const group = new THREE.Group();
  group.position.set(...chapter.stationPos);

  const sceneRig = new THREE.Group();
  sceneRig.position.y = 0.02;
  sceneRig.rotation.y = 0.24;
  group.add(sceneRig);

  // Kigumi timber console plinth + dark woven desk mat
  const plinth = createNotchedPlinth(mats, 2.28, 1.58, 0.13);
  plinth.position.y = -0.92;
  const deskMat = new THREE.Mesh(createBeveledPanelGeometry(1.98, 0.012, 1.32, 0.04), mats.fabric);
  deskMat.position.y = -0.808;
  sceneRig.add(plinth, deskMat);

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
    emissiveIntensity: 0.45,
    metalness: 0.3,
    roughness: 0.2,
  });

  // 0: Sculpted Direct-Line Desk Telephone (Left Front)
  const phoneGroup = new THREE.Group();
  phoneGroup.position.set(-0.46, -0.782, 0.14);
  sceneRig.add(phoneGroup);

  const chassisBase = new THREE.Mesh(createBeveledPanelGeometry(0.76, 0.16, 0.72, 0.05), mats.metal);
  chassisBase.position.y = 0.08;
  const slopeConsole = new THREE.Mesh(createBeveledPanelGeometry(0.66, 0.12, 0.56, 0.04), mats.secondaryMetal);
  slopeConsole.position.set(0, 0.16, 0.03);
  slopeConsole.rotation.x = 0.24;
  phoneGroup.add(chassisBase, slopeConsole);

  // Brass rotary / tactile dial dish tilted cleanly toward the user
  const dialGroup = new THREE.Group();
  dialGroup.position.set(0, 0.23, 0.08);
  dialGroup.rotation.x = 0.24;
  const dialTexDark = createRotaryDialTexture(true, '#e5c158');
  const dialTexLight = createRotaryDialTexture(false, '#e04f33');
  const dialFaceMat = new THREE.MeshStandardMaterial({
    map: pal.isDark ? dialTexDark : dialTexLight,
    roughness: 0.35,
    metalness: 0.22,
  });
  const dialBezel = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.195, 0.026, 28), mats.accent);
  const dialFace = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.03, 28), dialFaceMat);
  dialFace.position.y = 0.004;
  const dialCenter = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.034, 20), mats.glow);
  dialCenter.position.y = 0.011;
  dialGroup.add(dialBezel, dialFace, dialCenter);

  const dialDotGeo = new THREE.TorusGeometry(0.016, 0.0035, 6, 16);
  dialDotGeo.rotateX(Math.PI / 2);
  const dialHoles = new THREE.InstancedMesh(dialDotGeo, mats.accent, 10);
  const holeMat = new THREE.Matrix4();
  for (let d = 0; d < 10; d++) {
    const angle = (d / 10) * Math.PI * 1.7 + 0.35;
    holeMat.makeTranslation(Math.sin(angle) * 0.1075, 0.022, Math.cos(angle) * 0.1075);
    dialHoles.setMatrixAt(d, holeMat);
  }
  dialHoles.instanceMatrix.needsUpdate = true;
  dialHoles.computeBoundingBox();
  dialHoles.computeBoundingSphere();
  dialGroup.add(dialHoles);

  // Brass rotary stop-hook & engraved front brass nameplate strip
  const stopHook = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.008, 8, 12, Math.PI), mats.accent);
  stopHook.position.set(0.115, 0.022, 0.115);
  stopHook.rotation.set(Math.PI / 2, 0, -Math.PI * 0.25);
  dialGroup.add(stopHook);
  phoneGroup.add(dialGroup);

  const plaqueMat = new THREE.MeshStandardMaterial({
    map: createBrassPlaqueTexture('RISHIRAJ · 01'),
    roughness: 0.28,
    metalness: 0.55,
  });
  const namePlaque = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.028, 0.018), plaqueMat);
  namePlaque.position.set(-0.08, 0.09, 0.365);
  phoneGroup.add(namePlaque);

  // Live "Available" indicator pill on front edge
  const statusLed = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.018, 16), lampMatA);
  statusLed.position.set(0.24, 0.165, 0.28);
  phoneGroup.add(statusLed);

  // Twin brass Y-cradle forks at back of phone body
  const cradleGeo = new THREE.CylinderGeometry(0.018, 0.022, 0.16, 10);
  for (const cx of [-0.21, 0.21]) {
    const fork = new THREE.Mesh(cradleGeo, mats.accent);
    fork.position.set(cx, 0.26, -0.2);
    phoneGroup.add(fork);
  }

  // Instanced coiled receiver cord curls along left edge
  const coilGeo = new THREE.TorusGeometry(0.034, 0.009, 8, 16);
  const coilInstances = new THREE.InstancedMesh(coilGeo, mats.secondaryMetal, 6);
  const coilQuat = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI * 0.35);
  const coilMat = new THREE.Matrix4();
  const coilPos = new THREE.Vector3();
  const coilScale = new THREE.Vector3(1, 1, 1);
  for (let c = 0; c < 6; c++) {
    coilPos.set(-0.37 - Math.sin(c * 0.5) * 0.02, 0.1 + c * 0.038, -0.02 - c * 0.035);
    coilMat.compose(coilPos, coilQuat, coilScale);
    coilInstances.setMatrixAt(c, coilMat);
  }
  coilInstances.instanceMatrix.needsUpdate = true;
  coilInstances.computeBoundingBox();
  coilInstances.computeBoundingSphere();
  phoneGroup.add(coilInstances);

  // Articulated Handset with perforated acoustic speaker grille caps
  const handsetPivot = new THREE.Group();
  const handsetBaseY = 0.36;
  handsetPivot.position.set(0, handsetBaseY, -0.2);
  const bridge = new THREE.Mesh(createBeveledPanelGeometry(0.68, 0.068, 0.095, 0.03), mats.metal);
  bridge.position.y = 0.04;
  handsetPivot.add(bridge);

  const phoneSpeakerMat = new THREE.MeshStandardMaterial({
    map: createSpeakerGrilleTexture(),
    roughness: 0.55,
    metalness: 0.25,
  });
  for (const [ex, tilt] of [[-0.27, 0.22], [0.27, -0.22]] as const) {
    const cupGroup = new THREE.Group();
    cupGroup.position.set(ex, -0.02, 0);
    cupGroup.rotation.z = tilt;
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.056, 0.09, 20), mats.secondaryMetal);
    const speakerRing = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.011, 8, 24), mats.accent);
    speakerRing.rotation.x = Math.PI / 2;
    speakerRing.position.y = -0.042;
    const speakerCap = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.012, 18), phoneSpeakerMat);
    speakerCap.position.y = -0.045;
    cupGroup.add(cup, speakerRing, speakerCap);
    handsetPivot.add(cupGroup);
  }
  phoneGroup.add(handsetPivot);

  // 1: Wax-Sealed Dispatch Envelope on Brass Easel Stand (Right Front)
  const envelopeGroup = new THREE.Group();
  envelopeGroup.position.set(0.48, -0.8, 0.18);
  sceneRig.add(envelopeGroup);

  const standBase = new THREE.Mesh(createBeveledPanelGeometry(0.74, 0.036, 0.28, 0.02), mats.secondaryMetal);
  standBase.position.y = 0.02;
  const easelStopGeo = new THREE.BoxGeometry(0.055, 0.095, 0.04);
  for (const ex of [-0.22, 0.22]) {
    const hook = new THREE.Mesh(easelStopGeo, mats.accent);
    hook.position.set(ex, 0.06, 0.06);
    envelopeGroup.add(hook);
  }
  envelopeGroup.add(standBase);

  const envelopeCard = new THREE.Group();
  envelopeCard.position.set(0, 0.34, 0);
  envelopeCard.rotation.x = -0.2;
  envelopeCard.rotation.y = -0.18;

  const envBody = new THREE.Mesh(createBeveledPanelGeometry(0.86, 0.54, 0.045, 0.025), mats.glow);
  const envTex = createDispatchEnvelopeTexture();
  const envFrontFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.8, 0.49),
    new THREE.MeshBasicMaterial({ map: envTex })
  );
  envFrontFace.position.z = 0.048;

  // Rear envelope V-flap lines & embossed brass wax seal
  for (const [fx, fzRot] of [[-0.19, -0.52], [0.19, 0.52]] as const) {
    const seam = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.01, 0.012), mats.secondaryMetal);
    seam.position.set(fx, 0.11, -0.045);
    seam.rotation.z = fzRot;
    envelopeCard.add(seam);
  }
  const waxSealMat = new THREE.MeshStandardMaterial({
    map: createWaxSealTexture(`#${pal.accentHex.toString(16).padStart(6, '0')}`),
    roughness: 0.35,
    metalness: 0.15,
  });
  const waxSeal = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.09, 0.018, 22), waxSealMat);
  waxSeal.rotation.x = Math.PI / 2;
  waxSeal.position.set(0, 0.0, -0.048);
  const waxInner = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.008, 8, 20), mats.warm);
  waxInner.position.set(0, 0.0, -0.058);

  // Peeking brass-trimmed letter card sliding gently out of the envelope top seam
  const letterSlip = new THREE.Mesh(createBeveledPanelGeometry(0.66, 0.16, 0.012, 0.015), mats.accent);
  letterSlip.position.set(0, 0.27, 0);

  envelopeCard.add(envBody, envFrontFace, waxSeal, waxInner, letterSlip);
  envelopeGroup.add(envelopeCard);

  // 2: Compact Architectural Transceiver Beacon & Gimbal Emitter (Rear Center)
  const beaconGroup = new THREE.Group();
  beaconGroup.position.set(0.04, -0.8, -0.44);
  sceneRig.add(beaconGroup);

  const beaconPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.1, 20), mats.secondaryMetal);
  beaconPedestal.position.y = 0.05;
  beaconGroup.add(beaconPedestal);

  const pylonGeo = new THREE.CylinderGeometry(0.024, 0.032, 0.92, 12);
  for (const px of [-0.14, 0.14]) {
    const pylon = new THREE.Mesh(pylonGeo, mats.metal);
    pylon.position.set(px, 0.52, 0);
    beaconGroup.add(pylon);
  }
  const barTop = new THREE.Mesh(createBeveledPanelGeometry(0.42, 0.042, 0.06, 0.015), mats.accent);
  barTop.position.y = 0.96;
  const barMid = new THREE.Mesh(createBeveledPanelGeometry(0.32, 0.028, 0.048, 0.012), mats.secondaryMetal);
  barMid.position.y = 0.72;
  beaconGroup.add(barTop, barMid);

  const emitterHead = new THREE.Group();
  emitterHead.position.y = 1.14;
  const emitterCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), lampMatB);
  const antennaSpire = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.012, 0.22, 8), mats.accent);
  antennaSpire.position.y = 0.16;
  const gimbalA = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.011, 8, 32), mats.accent);
  gimbalA.rotation.x = 0.45;
  const gimbalB = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.009, 8, 28), mats.glow);
  gimbalB.rotation.y = 0.85;
  emitterHead.add(emitterCore, antennaSpire, gimbalA, gimbalB);
  beaconGroup.add(emitterHead);

  // Expanding dispatch ripple rings centered neatly above the emitter crown
  const waveRings: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const r = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.01, 8, 36),
      new THREE.MeshBasicMaterial({ color: pal.accentHex, transparent: true, opacity: 0.45 })
    );
    r.position.set(0.04, 0.34, -0.44);
    sceneRig.add(r);
    waveRings.push(r);
  }

  const halo = makeSpriteHalo(mats.glowSpriteTex, pal.accentHex, 3.6, pal.isDark ? 0.16 : 0.08);
  halo.position.y = 0.12;
  group.add(halo);

  let lastPulseSeq = 0;
  let burst = 0;

  return {
    index: 5,
    id: chapter.id,
    label: 'Direct Line Telephone & Dispatch Envelope · Click to transmit',
    group,
    interactiveRoots: [phoneGroup, envelopeGroup, beaconGroup],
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
      burst = Math.max(0, burst - state.dt * 0.72);

      sceneRig.rotation.y = THREE.MathUtils.lerp(sceneRig.rotation.y, 0.24 + state.pointerX * 0.36, 0.06);

      // Gentle breathing / burst lift of handset off cradle
      const targetLift = handsetBaseY + Math.max(0, Math.sin(t * 1.4)) * 0.016 + burst * 0.14;
      handsetPivot.position.y = THREE.MathUtils.lerp(handsetPivot.position.y, targetLift, 0.12);
      handsetPivot.rotation.z = THREE.MathUtils.lerp(handsetPivot.rotation.z, burst * 0.12, 0.12);

      // Envelope gentle float + letter slip peek when transmitting
      envelopeCard.position.y = 0.34 + Math.sin(t * 1.2) * 0.025 + burst * 0.05;
      letterSlip.position.y = THREE.MathUtils.lerp(letterSlip.position.y, 0.27 + burst * 0.08, 0.12);

      // Emitter gimbals & beacon pulse
      gimbalA.rotation.y = t * (0.9 + burst * 2.4);
      gimbalB.rotation.x = t * (1.2 + burst * 2.8);
      emitterCore.rotation.y = -t * 1.1;

      const pulsePhase = Math.sin(state.time * (burst > 0.1 ? 8.5 : 2.8));
      lampMatA.emissiveIntensity = pulsePhase >= 0 ? 1.4 + burst : 0.35;
      lampMatB.emissiveIntensity = 0.75 + Math.max(0, pulsePhase) * 0.75 + burst;

      waveRings.forEach((ring, idx) => {
        const phase = (t * (0.48 + burst * 1.05) + idx * 0.33) % 1;
        const s = 0.55 + phase * (1.15 + burst * 0.75);
        ring.scale.setScalar(s);
        ring.position.z = -0.44 + phase * 0.42;
        (ring.material as THREE.MeshBasicMaterial).opacity = (1 - phase) * (0.34 + burst * 0.5);
      });
    },
    applyPalette: (nextPal) => {
      dialFaceMat.map = nextPal.isDark ? dialTexDark : dialTexLight;
      dialFaceMat.needsUpdate = true;
      lampMatA.color.setHex(nextPal.accentHex);
      lampMatA.emissive.setHex(nextPal.accentHex);
      lampMatB.color.setHex(nextPal.warmHex);
      lampMatB.emissive.setHex(nextPal.warmHex);
      waveRings.forEach((r) => {
        (r.material as THREE.MeshBasicMaterial).color.setHex(nextPal.accentHex);
      });
      halo.material.color.setHex(nextPal.accentHex);
      halo.material.opacity = nextPal.isDark ? 0.16 : 0.08;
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
  glowTex?: THREE.Texture,
  options?: StageBuildOptions
): RunwayAtmosphereHandle {
  const lowPower = Boolean(options?.lowPower);
  const group = new THREE.Group();
  const visit = getVisitAtmosphere();
  let activePal = pal;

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

  const baseCount = lowPower ? 32 : 90;
  const moteCount = Math.round(baseCount * visit.fireflyDensity);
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
      const speed = visit.driftSpeed;
      if (lowPower) {
        // GPU-friendly group drift on mobile without per-frame vertex buffer uploads
        motes.position.set(
          Math.sin(time * speed) * 0.22,
          Math.sin(time * (speed * 1.35)) * 0.16,
          Math.cos(time * (speed * 0.7)) * 0.16
        );
      } else {
        const posAttr = moteGeo.attributes['position'] as THREE.BufferAttribute;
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
      }
      moteMat.opacity = (activePal.isDark ? 0.34 : 0.24) + Math.sin(time * 1.1) * 0.08;
    },
    applyPalette: (nextPal, nextGridTex) => {
      activePal = nextPal;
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
    createContactDispatchStation(mats, pal),
  ];
}
