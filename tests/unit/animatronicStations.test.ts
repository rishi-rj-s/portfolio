import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { PORTFOLIO_CHAPTERS, THEME_PALETTES } from '../../src/app/core/portfolio-stage.config';
import {
  buildAllAnimatronicStations,
  createRunwayAtmosphere,
  createSharedStageMaterials,
  syncSharedMaterialsPalette,
} from '../../src/app/three/animatronic-stations';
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
  createGlowSpriteTexture,
  createKanjiPlaqueTexture,
  createKeycapTexture,
  createLaptopCodeScreenTexture,
  createMachinedSurfaceTexture,
  createMicroGrainBumpTexture,
  createNoriTexture,
  createOnigiriRiceTexture,
  createQuiltedMattressTexture,
  createRotaryDialTexture,
  createRunwayGridTexture,
  createServerRackTexture,
  createShojiLanternTexture,
  createSignpostBladeTexture,
  createSkyDome,
  createSpeakerGrilleTexture,
  createTagticsPreviewTexture,
  createTimberGrainTexture,
  createTurntableDeckTexture,
  createWaferBiscuitTexture,
  createWaxSealTexture,
} from '../../src/app/three/stage-textures';
import { getVisitAtmosphere } from '../../src/app/utils/inaka-easter-egg';

describe('Procedural 3D Animatronic Stations & Stage Textures', () => {
  it('builds procedural textures and sky dome cleanly without 2D canvas dependency crashes', () => {
    const glow = createGlowSpriteTexture();
    const laptopScreen = createLaptopCodeScreenTexture();
    const signpostBlade = createSignpostBladeTexture('2026', 'AXOLON ERP', true);
    const machined = createMachinedSurfaceTexture(true);
    const microBump = createMicroGrainBumpTexture();
    const timberDark = createTimberGrainTexture(true);
    const fabricLight = createFabricWeaveTexture(false);
    const tagticsPreview = createTagticsPreviewTexture();
    const kanjiPlaque = createKanjiPlaqueTexture();
    const dispatchEnvelope = createDispatchEnvelopeTexture();
    const grid = createRunwayGridTexture(false);
    const sky = createSkyDome(THEME_PALETTES.obsidian);
    const detailTextures = [
      createKeycapTexture(),
      createDeskMatTexture(true),
      createBookPagesTexture(),
      createBookCoverTexture('#181b22', '#e5c158', 'SYSTEMS'),
      createQuiltedMattressTexture(true),
      createCeramicGlazeTexture(false),
      createEspressoCremaTexture(),
      createWaferBiscuitTexture(),
      createOnigiriRiceTexture(),
      createNoriTexture(),
      createShojiLanternTexture('#e5c158'),
      createBentoCrestTexture('#e5c158'),
      createServerRackTexture('#10b981'),
      createContainerCrateTexture('#f59e0b'),
      createTurntableDeckTexture(true, '#e5c158'),
      createBiogasTankTexture(true, '#e5c158'),
      createRotaryDialTexture(true, '#e5c158'),
      createBrassPlaqueTexture('RISHIRAJ · 01'),
      createSpeakerGrilleTexture(),
      createWaxSealTexture('#e5c158'),
    ];
    for (const tex of detailTextures) {
      expect(tex).toBeInstanceOf(THREE.CanvasTexture);
      tex.dispose();
    }

    expect(glow).toBeInstanceOf(THREE.CanvasTexture);
    expect(laptopScreen).toBeInstanceOf(THREE.CanvasTexture);
    expect(signpostBlade).toBeInstanceOf(THREE.CanvasTexture);
    expect(machined).toBeInstanceOf(THREE.CanvasTexture);
    expect(microBump).toBeInstanceOf(THREE.CanvasTexture);
    expect(timberDark).toBeInstanceOf(THREE.CanvasTexture);
    expect(fabricLight).toBeInstanceOf(THREE.CanvasTexture);
    expect(tagticsPreview).toBeInstanceOf(THREE.CanvasTexture);
    expect(kanjiPlaque).toBeInstanceOf(THREE.CanvasTexture);
    expect(dispatchEnvelope).toBeInstanceOf(THREE.CanvasTexture);
    expect(grid).toBeInstanceOf(THREE.CanvasTexture);
    expect(sky.mesh.geometry.attributes['color']).toBeDefined();

    // Live theme switch updates sky vertex colors without throwing
    sky.updatePalette(THEME_PALETTES.daylight);
    const colAttr = sky.mesh.geometry.attributes['color'] as THREE.BufferAttribute;
    expect(colAttr.count).toBeGreaterThan(0);

    glow.dispose();
    laptopScreen.dispose();
    signpostBlade.dispose();
    machined.dispose();
    microBump.dispose();
    timberDark.dispose();
    fabricLight.dispose();
    tagticsPreview.dispose();
    kanjiPlaque.dispose();
    dispatchEnvelope.dispose();
    grid.dispose();
    sky.mesh.geometry.dispose();
  });

  it('builds 6 sequential animatronic stations matching chapter coordinates and responds to interactions', () => {
    const pal = THEME_PALETTES.obsidian;
    const glow = createGlowSpriteTexture();
    const machinedDark = createMachinedSurfaceTexture(true);
    const machinedLight = createMachinedSurfaceTexture(false);
    const grid = createRunwayGridTexture(true);

    const mats = createSharedStageMaterials(pal, machinedDark, glow);
    const stations = buildAllAnimatronicStations(mats, pal);
    const runway = createRunwayAtmosphere(pal, grid);

    expect(stations).toHaveLength(6);
    stations.forEach((station, idx) => {
      expect(station.id).toBe(PORTFOLIO_CHAPTERS[idx].id);
      expect(station.group.position.z).toBe(PORTFOLIO_CHAPTERS[idx].stationPos[2]);
      expect(station.interactiveRoots.length).toBeGreaterThan(0);
    });
    expect(stations[1].interactiveRoots).toHaveLength(4);
    expect(stations[3].interactiveRoots).toHaveLength(6);
    expect(stations[4].interactiveRoots).toHaveLength(5);

    const visit = getVisitAtmosphere();
    expect(visit.code.length).toBeGreaterThan(3);
    expect(visit.note.length).toBeGreaterThan(10);

    // Simulate interactive frame updates across all stations
    const baseState = {
      time: 2.5,
      dt: 0.016,
      scrollProgress: 0.4,
      scrollVelocity: 1.2,
      pointerX: 0.3,
      pointerY: -0.2,
      hoveredWhyIndex: 1,
      activeSkillCategoryIndex: 3,
      activeProjectIndex: 2,
      contactPulseSeq: 1,
      reducedMotion: false,
    };

    for (const s of stations) {
      s.triggerAction?.();
      expect(() => s.update(baseState, 1)).not.toThrow();
    }
    expect(() => runway.update(2.5, false)).not.toThrow();

    // Switch live palette from Obsidian -> Daylight
    syncSharedMaterialsPalette(mats, THEME_PALETTES.daylight, machinedLight);
    for (const s of stations) {
      expect(() => s.applyPalette(THEME_PALETTES.daylight)).not.toThrow();
    }
    expect(() => runway.applyPalette(THEME_PALETTES.daylight, grid)).not.toThrow();
    expect(mats.accent.color.getHex()).toBe(THEME_PALETTES.daylight.accentHex);
    expect(mats.timber.map).toBe(mats.timberLightTex);
    expect(mats.fabric.map).toBe(mats.fabricLightTex);

    mats.grainBumpTex.dispose();
    mats.timberDarkTex.dispose();
    mats.timberLightTex.dispose();
    mats.fabricDarkTex.dispose();
    mats.fabricLightTex.dispose();
    mats.bookPagesTex.dispose();
    glow.dispose();
    machinedDark.dispose();
    machinedLight.dispose();
    grid.dispose();
  });

  it('builds lowPower materials and runway without bump maps or clearcoat overhead', () => {
    const pal = THEME_PALETTES.obsidian;
    const glow = createGlowSpriteTexture();
    const machinedDark = createMachinedSurfaceTexture(true);
    const grid = createRunwayGridTexture(true);

    const lowMats = createSharedStageMaterials(pal, machinedDark, glow, { lowPower: true });
    expect(lowMats.lowPower).toBe(true);
    expect(lowMats.metal.bumpMap).toBeNull();
    expect(lowMats.timber.bumpMap).toBeNull();
    expect(lowMats.glass.type).toBe('MeshStandardMaterial');

    const lowRunway = createRunwayAtmosphere(pal, grid, glow, { lowPower: true });
    expect(() => lowRunway.update(1.2, false)).not.toThrow();

    syncSharedMaterialsPalette(lowMats, THEME_PALETTES.daylight, machinedDark);
    expect(lowMats.timber.bumpMap).toBeNull();
    expect(lowMats.fabric.bumpMap).toBeNull();

    lowMats.grainBumpTex.dispose();
    lowMats.timberDarkTex.dispose();
    lowMats.timberLightTex.dispose();
    lowMats.fabricDarkTex.dispose();
    lowMats.fabricLightTex.dispose();
    lowMats.bookPagesTex.dispose();
    glow.dispose();
    machinedDark.dispose();
    grid.dispose();
  });
});
