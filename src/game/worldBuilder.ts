import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { GameMaterialLibrary } from './materials';

export const LANE_X = [-2.55, 0, 2.55] as const;
export const CHUNK_LEN = 30;
export const NUM_CHUNKS = 7;

export type ObstacleKind =
  | 'low_barrier'
  | 'laser_gate'
  | 'hover_train'
  | 'moving_train'
  | 'ramp'
  | 'drone'
  | 'rail_gap'
  | 'saw_blade'
  | 'spike_pit'
  | 'shock_pylon';

export type TrainVariant =
  | 'metro_classic'
  | 'galvan_bullet'
  | 'plumber_cargo'
  | 'rust_tanker';

export const TRAIN_VARIANTS: readonly TrainVariant[] = [
  'metro_classic',
  'galvan_bullet',
  'plumber_cargo',
  'rust_tanker',
] as const;

export interface ActiveObstacle {
  id: number;
  kind: ObstacleKind;
  trainVariant?: TrainVariant;
  lane: number;
  x: number;
  y: number;
  z: number;
  prevZ: number;
  halfW: number;
  minY: number;
  maxY: number;
  halfZ: number;
  speedOffset: number;
  mesh: THREE.Group;
  rotorA?: THREE.Object3D;
  rotorB?: THREE.Object3D;
  beamMesh?: THREE.Mesh;
  headlightBeam?: THREE.Mesh;
  sawDisc?: THREE.Object3D;
  sawCarriage?: THREE.Group;
  spikeArray?: THREE.Group;
  pylonArcs?: THREE.Mesh[];
  smashed: boolean;
  nearMissAwarded?: boolean;
  warningFired?: boolean;
}

export type CollectibleKind =
  | 'orb'
  | 'core'
  | 'jetpack'
  | 'magnet'
  | 'multiplier'
  | 'shield'
  | 'jump_shoes'
  | 'time_slow'
  | 'hoverboard'
  | 'laser_blaster'
  | 'speed_pad'
  | 'mystery_box';

export interface ActiveCollectible {
  id: number;
  kind: CollectibleKind;
  lane: number;
  x: number;
  y: number;
  z: number;
  mesh: THREE.Group;
  collected: boolean;
}

export interface TrackChunk {
  group: THREE.Group;
  z: number;
}

export interface ParticleBurstPool {
  update: (dt: number) => void;
  spawn: (
    x: number,
    y: number,
    z: number,
    colorHex: number,
    count?: number,
    speed?: number,
    gravityMult?: number
  ) => void;
  setQualityScale: (scale: number) => void;
  dispose: () => void;
}

export function createSubwayStationLobby(mats: GameMaterialLibrary): {
  group: THREE.Group;
  update: (elapsed: number) => void;
  dispose: () => void;
} {
  const geos: THREE.BufferGeometry[] = [];
  const localMats: THREE.Material[] = [];
  const localTextures: THREE.Texture[] = [];
  const regGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };
  const regMat = <T extends THREE.Material>(m: T): T => {
    localMats.push(m);
    return m;
  };

  const benchWoodMat = regMat(
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55, metalness: 0.4 })
  );
  const ceilingLightMat = regMat(
    new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0xbae6fd,
      emissiveIntensity: 1.5,
      roughness: 0.2,
      metalness: 0.1,
    })
  );
  const flickerLightMatA = regMat(
    new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0xbae6fd,
      emissiveIntensity: 1.5,
      roughness: 0.2,
      metalness: 0.1,
    })
  );
  const flickerLightMatB = regMat(
    new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0x7dd3fc,
      emissiveIntensity: 1.4,
      roughness: 0.2,
      metalness: 0.1,
    })
  );
  const tunnelWallMat = regMat(
    new THREE.MeshStandardMaterial({ color: 0x111a24, roughness: 0.85, metalness: 0.2 })
  );

  // Scrolling LED departure board CanvasTexture (updated at <= 2 Hz)
  const boardCanvas = document.createElement('canvas');
  boardCanvas.width = 512;
  boardCanvas.height = 96;
  const boardCtx = boardCanvas.getContext('2d')!;
  const boardTex = new THREE.CanvasTexture(boardCanvas);
  boardTex.colorSpace = THREE.SRGBColorSpace;
  localTextures.push(boardTex);

  const boardMat = regMat(
    new THREE.MeshStandardMaterial({
      map: boardTex,
      emissive: 0x16a34a,
      emissiveMap: boardTex,
      emissiveIntensity: 0.85,
      roughness: 0.25,
      metalness: 0.35,
    })
  );

  const BOARD_MSG =
    '   LINE 10 EXPRESS: BELLWOOD CENTRAL  >>>  NEXT STOP: GALVAN PRIME  >>>  OMNITRIX PLATFORM READY   ';
  let scrollCharOffset = 0;
  let lastBoardDraw = -1;

  const drawDepartureBoard = (force = false, elapsed = 0) => {
    if (!force && elapsed - lastBoardDraw < 0.5) return;
    lastBoardDraw = elapsed;

    boardCtx.fillStyle = '#050b11';
    boardCtx.fillRect(0, 0, 512, 96);

    boardCtx.strokeStyle = '#39e600';
    boardCtx.lineWidth = 4;
    boardCtx.strokeRect(4, 4, 504, 88);

    boardCtx.fillStyle = '#0f2419';
    boardCtx.fillRect(10, 10, 492, 22);
    boardCtx.fillStyle = '#84ff4d';
    boardCtx.font = 'bold 14px monospace';
    boardCtx.fillText('BELLWOOD TRANSIT · DEPARTURE STATUS', 18, 26);

    const doubled = BOARD_MSG + BOARD_MSG;
    const slice = doubled.slice(scrollCharOffset, scrollCharOffset + 34);
    scrollCharOffset = (scrollCharOffset + 2) % BOARD_MSG.length;

    boardCtx.fillStyle = '#facc15';
    boardCtx.font = 'bold 26px monospace';
    boardCtx.fillText(slice, 18, 70);
    boardTex.needsUpdate = true;
  };
  drawDepartureBoard(true, 0);

  const group = new THREE.Group();

  // Tactile yellow subway platform edge strips
  const edgeGeo = regGeo(new THREE.BoxGeometry(0.28, 0.06, 32));
  [-4.85, 4.85].forEach((ex) => {
    const strip = new THREE.Mesh(edgeGeo, mats.platformEdge);
    strip.position.set(ex, 0.35, -6);
    group.add(strip);
  });

  // Outer subway station tiled walls
  const wallGeo = regGeo(new THREE.BoxGeometry(0.6, 6.8, 32));
  [-10.1, 10.1].forEach((wx) => {
    const wall = new THREE.Mesh(wallGeo, tunnelWallMat);
    wall.position.set(wx, 3.4, -6);
    group.add(wall);
  });

  // Vaulted Station Canopy Roof + Structural Rib Beams
  const roofPanelGeo = regGeo(new THREE.BoxGeometry(21, 0.45, 32));
  const roofPanel = new THREE.Mesh(roofPanelGeo, mats.stationRoof);
  roofPanel.position.set(0, 7.1, -6);
  group.add(roofPanel);

  // Linear ceiling LED light strips over each track (outer 2 have subtle fluorescent flicker)
  const lightStripGeo = regGeo(new THREE.BoxGeometry(0.45, 0.12, 28));
  [-2.55, 0, 2.55].forEach((lx, idx) => {
    const mat = idx === 0 ? flickerLightMatA : idx === 2 ? flickerLightMatB : ceilingLightMat;
    const strip = new THREE.Mesh(lightStripGeo, mat);
    strip.position.set(lx, 6.82, -6);
    group.add(strip);
  });

  // Station Support Pillars + Ribbed Arches
  const pillarGeo = regGeo(new THREE.CylinderGeometry(0.24, 0.28, 6.9, 12));
  const archCrossGeo = regGeo(new THREE.BoxGeometry(19.8, 0.42, 0.55));
  [-16, -6, 4].forEach((pz) => {
    [-6.6, 6.6].forEach((px) => {
      const pillar = new THREE.Mesh(pillarGeo, mats.pylonBody);
      pillar.position.set(px, 3.55, pz);
      group.add(pillar);

      const collar = new THREE.Mesh(
        regGeo(new THREE.CylinderGeometry(0.3, 0.3, 0.3, 12)),
        mats.omniGlow
      );
      collar.position.set(px, 4.6, pz);
      group.add(collar);
    });

    const beam = new THREE.Mesh(archCrossGeo, mats.pylonBody);
    beam.position.set(0, 6.75, pz);
    group.add(beam);
  });

  // Hanging "BELLWOOD CENTRAL" Subway Station Signboards (SVG-backed)
  const signGeo = regGeo(new THREE.BoxGeometry(6.8, 1.45, 0.18));
  const hangerGeo = regGeo(new THREE.CylinderGeometry(0.05, 0.05, 1.3, 8));
  [-11, -1].forEach((sz) => {
    const sign = new THREE.Mesh(signGeo, mats.stationSign);
    sign.position.set(0, 5.45, sz);
    group.add(sign);

    [-2.4, 2.4].forEach((hx) => {
      const hanger = new THREE.Mesh(hangerGeo, mats.trackRail);
      hanger.position.set(hx, 6.3, sz);
      group.add(hanger);
    });
  });

  // Digital Scrolling Departure Board mounted beneath the forward station canopy signboard
  const tickerHousing = new THREE.Mesh(regGeo(new THREE.BoxGeometry(5.6, 1.04, 0.2)), mats.pylonBody);
  tickerHousing.position.set(0, 4.12, -10.95);
  group.add(tickerHousing);

  const tickerScreen = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(5.32, 0.88)), boardMat);
  tickerScreen.position.set(0, 4.12, -10.83);
  group.add(tickerScreen);

  // Platform Subway Benches & Ticket Turnstiles
  const benchSeatGeo = regGeo(new THREE.BoxGeometry(0.75, 0.14, 2.6));
  const benchLegGeo = regGeo(new THREE.BoxGeometry(0.65, 0.45, 0.16));
  [-8.5, -2.5].forEach((bz) => {
    [-7.8, 7.8].forEach((bx) => {
      const seat = new THREE.Mesh(benchSeatGeo, benchWoodMat);
      seat.position.set(bx, 0.82, bz);
      group.add(seat);

      [-1.0, 1.0].forEach((lo) => {
        const leg = new THREE.Mesh(benchLegGeo, mats.trackRail);
        leg.position.set(bx, 0.54, bz + lo);
        group.add(leg);
      });
    });
  });

  // Glowing Ticket Turnstiles along platforms
  const gateBodyGeo = regGeo(new THREE.BoxGeometry(0.28, 0.98, 1.25));
  const gateLedGeo = regGeo(new THREE.BoxGeometry(0.3, 0.12, 0.25));
  [-7.2, -5.8].forEach((gx) => {
    const body = new THREE.Mesh(gateBodyGeo, mats.pylonBody);
    body.position.set(gx, 0.84, 3.2);
    group.add(body);

    const led = new THREE.Mesh(gateLedGeo, mats.omniGlow);
    led.position.set(gx, 1.34, 3.2);
    group.add(led);
  });

  const update = (elapsed: number) => {
    drawDepartureBoard(false, elapsed);
    // Subtle ceiling LED flicker on outer strips
    const waveA = Math.sin(elapsed * 21.3) * Math.sin(elapsed * 7.1);
    flickerLightMatA.emissiveIntensity = waveA > 0.92 ? 0.65 : 1.48 + Math.sin(elapsed * 3.2) * 0.08;
    const waveB = Math.sin(elapsed * 17.7 + 1.9) * Math.cos(elapsed * 5.3);
    flickerLightMatB.emissiveIntensity = waveB > 0.94 ? 0.72 : 1.38 + Math.cos(elapsed * 2.7) * 0.08;
  };

  return {
    group,
    update,
    dispose: () => {
      geos.forEach((g) => g.dispose());
      localMats.forEach((m) => m.dispose());
      localTextures.forEach((t) => t.dispose());
    },
  };
}

function mergeBatchParts(
  parts: Array<{ geo: THREE.BufferGeometry; x: number; y: number; z: number }>,
  regGeo: <T extends THREE.BufferGeometry>(g: T) => T
): THREE.BufferGeometry {
  const clones: THREE.BufferGeometry[] = [];
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    const g = p.geo.clone();
    g.translate(p.x, p.y, p.z);
    clones.push(g);
  }
  const merged = mergeGeometries(clones, false);
  for (let i = 0; i < clones.length; i++) {
    clones[i].dispose();
  }
  if (!merged) {
    throw new Error('Failed to merge track chunk geometries');
  }
  return regGeo(merged);
}

export function createTrackChunks(mats: GameMaterialLibrary): {
  chunks: TrackChunk[];
  dispose: () => void;
} {
  const geos: THREE.BufferGeometry[] = [];
  const tempGeos: THREE.BufferGeometry[] = [];
  const localMats: THREE.Material[] = [];
  const regGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };
  const regTemp = <T extends THREE.BufferGeometry>(g: T): T => {
    tempGeos.push(g);
    return g;
  };
  const regMat = <T extends THREE.Material>(m: T): T => {
    localMats.push(m);
    return m;
  };

  const roadGeo = regGeo(new THREE.PlaneGeometry(9.4, CHUNK_LEN));
  const groundExtendGeo = regGeo(new THREE.PlaneGeometry(90, CHUNK_LEN));
  const groundMat = regMat(
    new THREE.MeshStandardMaterial({ color: 0x091018, roughness: 0.95, metalness: 0.05 })
  );

  const shoulderGeo = regTemp(new THREE.BoxGeometry(5.5, 0.35, CHUNK_LEN));
  const pylonPostGeo = regTemp(new THREE.CylinderGeometry(0.14, 0.18, 4.4, 8));
  const pylonArmGeo = regTemp(new THREE.BoxGeometry(1.1, 0.14, 0.18));
  const pylonLampGeo = regTemp(new THREE.BoxGeometry(0.65, 0.1, 0.24));
  const railGeo = regTemp(new THREE.BoxGeometry(0.14, 0.16, CHUNK_LEN));
  const trackSteelRailGeo = regTemp(new THREE.BoxGeometry(0.09, 0.09, CHUNK_LEN));
  const conduitStripGeo = regTemp(new THREE.BoxGeometry(0.08, 0.06, CHUNK_LEN));
  const safetyEdgeGeo = regTemp(new THREE.BoxGeometry(0.22, 0.04, CHUNK_LEN));
  const archPostGeo = regTemp(new THREE.BoxGeometry(0.45, 7.2, 0.6));
  const archBeamGeo = regTemp(new THREE.BoxGeometry(11.4, 0.55, 0.7));
  const archTrimGeo = regTemp(new THREE.BoxGeometry(10.6, 0.14, 0.76));

  const bldgGeoA = regTemp(new THREE.BoxGeometry(7.5, 22, 10));
  const bldgGeoB = regTemp(new THREE.BoxGeometry(6.5, 32, 9));
  const bldgGeoC = regTemp(new THREE.BoxGeometry(8.5, 16, 11));
  const roofCapGeo = regTemp(new THREE.BoxGeometry(6.8, 0.6, 9.4));
  const spireGeo = regTemp(new THREE.CylinderGeometry(0.08, 0.22, 4.8, 6));
  const beaconTipGeo = regTemp(new THREE.SphereGeometry(0.24, 8, 8));
  const roofCapMat = regMat(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.6 })
  );

  // Batch static sub-meshes per material once and share across chunks
  const railParts: Array<{ geo: THREE.BufferGeometry; x: number; y: number; z: number }> = [];
  for (let l = 0; l < LANE_X.length; l++) {
    const lx = LANE_X[l];
    railParts.push({ geo: trackSteelRailGeo, x: lx - 0.68, y: 0.045, z: 0 });
    railParts.push({ geo: trackSteelRailGeo, x: lx + 0.68, y: 0.045, z: 0 });
  }
  railParts.push({ geo: railGeo, x: -4.72, y: 0.48, z: 0 });
  railParts.push({ geo: railGeo, x: 4.72, y: 0.48, z: 0 });
  const mergedRailsGeo = mergeBatchParts(railParts, regGeo);

  const mergedShoulderGeo = mergeBatchParts(
    [
      { geo: shoulderGeo, x: -7.45, y: 0.16, z: 0 },
      { geo: shoulderGeo, x: 7.45, y: 0.16, z: 0 },
    ],
    regGeo
  );

  const mergedSafetyGeo = mergeBatchParts(
    [
      { geo: safetyEdgeGeo, x: -4.82, y: 0.34, z: 0 },
      { geo: safetyEdgeGeo, x: 4.82, y: 0.34, z: 0 },
    ],
    regGeo
  );

  const buildingSpecs: [number, number, THREE.BufferGeometry, number, boolean][] = [
    [-15.5, -8, bldgGeoA, 22, false],
    [-16.5, 6, bldgGeoB, 32, true],
    [-26, -1, bldgGeoB, 32, false],
    [15.5, -6, bldgGeoC, 16, false],
    [16.2, 8, bldgGeoB, 32, true],
    [25.5, 1, bldgGeoA, 22, false],
  ];

  const bldgParts: Array<{ geo: THREE.BufferGeometry; x: number; y: number; z: number }> = [];
  const roofCapParts: Array<{ geo: THREE.BufferGeometry; x: number; y: number; z: number }> = [];
  const basePylonParts: Array<{ geo: THREE.BufferGeometry; x: number; y: number; z: number }> = [];
  const baseOmniParts: Array<{ geo: THREE.BufferGeometry; x: number; y: number; z: number }> = [
    { geo: conduitStripGeo, x: -1.275, y: 0.03, z: 0 },
    { geo: conduitStripGeo, x: 1.275, y: 0.03, z: 0 },
  ];

  for (const pz of [-9, 6]) {
    for (const px of [-5.1, 5.1]) {
      const sign = px < 0 ? 1 : -1;
      basePylonParts.push({ geo: pylonPostGeo, x: px, y: 2.2, z: pz });
      basePylonParts.push({ geo: pylonArmGeo, x: px + sign * 0.48, y: 4.3, z: pz });
      baseOmniParts.push({ geo: pylonLampGeo, x: px + sign * 0.72, y: 4.22, z: pz });
    }
  }

  for (const [bx, bz, geo, h, hasSpire] of buildingSpecs) {
    bldgParts.push({ geo, x: bx, y: h / 2 - 0.2, z: bz });
    roofCapParts.push({ geo: roofCapGeo, x: bx, y: h + 0.1, z: bz });
    if (hasSpire) {
      basePylonParts.push({ geo: spireGeo, x: bx, y: h + 2.7, z: bz });
      baseOmniParts.push({ geo: beaconTipGeo, x: bx, y: h + 5.15, z: bz });
    }
  }

  const mergedBldgGeo = mergeBatchParts(bldgParts, regGeo);
  const mergedRoofCapGeo = mergeBatchParts(roofCapParts, regGeo);
  const mergedPylonOddGeo = mergeBatchParts(basePylonParts, regGeo);
  const mergedOmniOddGeo = mergeBatchParts(baseOmniParts, regGeo);

  const mergedPylonEvenGeo = mergeBatchParts(
    [
      ...basePylonParts,
      { geo: archPostGeo, x: -5.2, y: 3.6, z: 0 },
      { geo: archPostGeo, x: 5.2, y: 3.6, z: 0 },
      { geo: archBeamGeo, x: 0, y: 7.1, z: 0 },
    ],
    regGeo
  );
  const mergedOmniEvenGeo = mergeBatchParts(
    [...baseOmniParts, { geo: archTrimGeo, x: 0, y: 6.82, z: 0 }],
    regGeo
  );

  // Source template geometries are no longer needed once merged
  for (let i = 0; i < tempGeos.length; i++) {
    tempGeos[i].dispose();
  }

  const chunks: TrackChunk[] = [];

  for (let i = 0; i < NUM_CHUNKS; i++) {
    const group = new THREE.Group();
    const z = 15 - i * CHUNK_LEN;
    group.position.z = z;
    const hasArch = i % 2 === 0;

    // Extended dark urban ground so there are never floating-void edges
    const outerGround = new THREE.Mesh(groundExtendGeo, groundMat);
    outerGround.rotation.x = -Math.PI / 2;
    outerGround.position.y = -0.18;
    group.add(outerGround);

    // Main 3-lane subway track bed
    const road = new THREE.Mesh(roadGeo, mats.trackSurface);
    road.rotation.x = -Math.PI / 2;
    road.position.y = 0;
    road.receiveShadow = true;
    group.add(road);

    const rails = new THREE.Mesh(mergedRailsGeo, mats.trackRail);
    group.add(rails);

    const shoulders = new THREE.Mesh(mergedShoulderGeo, mats.sidewalk);
    shoulders.receiveShadow = true;
    group.add(shoulders);

    const safetyEdges = new THREE.Mesh(mergedSafetyGeo, mats.platformEdge);
    group.add(safetyEdges);

    const omniAccents = new THREE.Mesh(
      hasArch ? mergedOmniEvenGeo : mergedOmniOddGeo,
      mats.omniGlow
    );
    group.add(omniAccents);

    const pylons = new THREE.Mesh(
      hasArch ? mergedPylonEvenGeo : mergedPylonOddGeo,
      mats.pylonBody
    );
    group.add(pylons);

    const buildings = new THREE.Mesh(mergedBldgGeo, mats.buildingMat);
    group.add(buildings);

    const roofCaps = new THREE.Mesh(mergedRoofCapGeo, roofCapMat);
    group.add(roofCaps);

    chunks.push({ group, z });
  }

  return {
    chunks,
    dispose: () => {
      geos.forEach((g) => g.dispose());
      localMats.forEach((m) => m.dispose());
    },
  };
}

export class WorldEntityBuilder {
  private geos: THREE.BufferGeometry[] = [];
  private localMats: THREE.Material[] = [];
  private mats: GameMaterialLibrary;
  private nextId = 1;
  private trainMaterials: THREE.Material[];
  private galvanMaterials: THREE.Material[];
  private plumberMaterials: THREE.Material[];
  private tankerMaterials: THREE.Material[];
  private obstaclePools: Map<string, ActiveObstacle[]> = new Map();
  private collectiblePools: Map<CollectibleKind, ActiveCollectible[]> = new Map();

  // Shared obstacle geometries
  private barrierPostGeo: THREE.CylinderGeometry;
  private barrierBoardGeo: THREE.BoxGeometry;
  private barrierRailGeo: THREE.BoxGeometry;
  private barrierShadowGeo: THREE.PlaneGeometry;
  private gatePostGeo: THREE.BoxGeometry;
  private gateSignGeo: THREE.BoxGeometry;
  private gateLaserGeo: THREE.CylinderGeometry;

  // Upgraded 12-part Subway Train & New Train Variant geometries
  private trainHullGeo: THREE.BoxGeometry;
  private trainCabSlopeGeo: THREE.BoxGeometry;
  private trainBumperGeo: THREE.BoxGeometry;
  private trainRoofPodGeo: THREE.BoxGeometry;
  private trainRoofStripeGeo: THREE.BoxGeometry;
  private trainLampGeo: THREE.CylinderGeometry;
  private trainWheelGeo: THREE.CylinderGeometry;
  private trainBogieGeo: THREE.BoxGeometry;
  private trainShadowGeo: THREE.PlaneGeometry;
  private trainHeadBeamGeo: THREE.CylinderGeometry;

  // Galvan Maglev geometries
  private galvanHullGeo: THREE.BoxGeometry;
  private galvanNoseLowerGeo: THREE.BoxGeometry;
  private galvanNoseUpperGeo: THREE.BoxGeometry;
  private galvanNoseTipGeo: THREE.BoxGeometry;
  private galvanFinGeo: THREE.BoxGeometry;
  private galvanMagRailGeo: THREE.BoxGeometry;

  // Plumber Freight geometries
  private plumberHullGeo: THREE.BoxGeometry;
  private plumberRibGeo: THREE.BoxGeometry;
  private plumberCanisterGeo: THREE.CylinderGeometry;
  private plumberCornerPodGeo: THREE.BoxGeometry;

  // Sector 10 Reactor Tanker geometries
  private tankerBedGeo: THREE.BoxGeometry;
  private tankerCabGeo: THREE.BoxGeometry;
  private tankerDrumGeo: THREE.CylinderGeometry;
  private tankerCradleGeo: THREE.BoxGeometry;
  private tankerPipeGeo: THREE.CylinderGeometry;
  private tankerCatwalkGeo: THREE.BoxGeometry;
  private tankerRailGeo: THREE.BoxGeometry;
  private tankerBeaconGeo: THREE.CylinderGeometry;

  private railGapVoidGeo: THREE.BoxGeometry;
  private railGapRimGeo: THREE.BoxGeometry;
  private railGapSideGeo: THREE.BoxGeometry;

  private rampDeckGeo: THREE.BoxGeometry;
  private rampSideGeo: THREE.BoxGeometry;
  private droneBodyGeo: THREE.SphereGeometry;
  private droneCrestGeo: THREE.CylinderGeometry;
  private droneRotorGeo: THREE.BoxGeometry;
  private droneShadowGeo: THREE.PlaneGeometry;
  private orbCoinGeo: THREE.CylinderGeometry;
  private orbRimGeo: THREE.TorusGeometry;
  private orbFaceGeo: THREE.CylinderGeometry;
  private coreDiscGeo: THREE.CylinderGeometry;
  private coreRingGeo: THREE.TorusGeometry;

  // Power-up pickup geometries & materials
  private puHaloGeo: THREE.TorusGeometry;
  private puPodGeo: THREE.CylinderGeometry;
  private puFlameGeo: THREE.ConeGeometry;
  private puMagnetArcGeo: THREE.TorusGeometry;
  private puMagnetTipGeo: THREE.BoxGeometry;
  private puMultCoinGeo: THREE.CylinderGeometry;
  private puMultGemGeo: THREE.OctahedronGeometry;
  private puShieldShellGeo: THREE.IcosahedronGeometry;
  private puShoeBodyGeo: THREE.BoxGeometry;
  private puShoeCollarGeo: THREE.CylinderGeometry;
  private puShoeSoleGeo: THREE.BoxGeometry;
  private puShoeSpringGeo: THREE.TorusGeometry;
  private puShoeWingGeo: THREE.BoxGeometry;
  private turboPadPlateGeo: THREE.BoxGeometry;
  private turboPadRailGeo: THREE.BoxGeometry;
  private dronePodGeo: THREE.CylinderGeometry;
  private droneScanGeo: THREE.ConeGeometry;
  private trainLedStripGeo: THREE.BoxGeometry;
  private mysteryBoxGeo: THREE.BoxGeometry;
  private mysteryBoxGemGeo: THREE.OctahedronGeometry;

  // 3 new death trap geometries & materials
  private sawRailGeo: THREE.BoxGeometry;
  private sawSlotGeo: THREE.BoxGeometry;
  private sawCapGeo: THREE.BoxGeometry;
  private sawCoreGeo: THREE.CylinderGeometry;
  private sawRimGeo: THREE.TorusGeometry;
  private sawToothGeo: THREE.ConeGeometry;
  private spikeBaseGeo: THREE.BoxGeometry;
  private spikeRimGeo: THREE.BoxGeometry;
  private spikeSideGeo: THREE.BoxGeometry;
  private spikeConeGeo: THREE.ConeGeometry;
  private pylonColumnGeo: THREE.CylinderGeometry;
  private pylonCapGeo: THREE.SphereGeometry;
  private pylonArcGeo: THREE.CylinderGeometry;
  private pylonRingGeo: THREE.TorusGeometry;

  // 3 new power-up pickup geometries & materials
  private puChronoCaseGeo: THREE.CylinderGeometry;
  private puChronoFaceGeo: THREE.CylinderGeometry;
  private puChronoHandVGeo: THREE.BoxGeometry;
  private puChronoHandHGeo: THREE.BoxGeometry;
  private puBoardDeckGeo: THREE.BoxGeometry;
  private puBoardRailGeo: THREE.BoxGeometry;
  private puBlasterBarrelGeo: THREE.BoxGeometry;
  private puBlasterGripGeo: THREE.BoxGeometry;
  private puBlasterMuzzleGeo: THREE.CylinderGeometry;

  private puFlameMat: THREE.MeshStandardMaterial;
  private puMagnetRedMat: THREE.MeshStandardMaterial;
  private puCyanGlowMat: THREE.MeshStandardMaterial;
  private puGoldMat: THREE.MeshStandardMaterial;
  private puShieldMat: THREE.MeshStandardMaterial;
  private puShoeMat: THREE.MeshStandardMaterial;
  private puSteelMat: THREE.MeshStandardMaterial;
  private puMysteryMat: THREE.MeshStandardMaterial;
  private puChronoMat: THREE.MeshStandardMaterial;
  private puPlasmaMat: THREE.MeshStandardMaterial;
  private sawFlameMat: THREE.MeshStandardMaterial;
  private spikeMetalMat: THREE.MeshStandardMaterial;
  private teslaArcMat: THREE.MeshStandardMaterial;
  private headBeamMat: THREE.MeshBasicMaterial;
  private droneScanMat: THREE.MeshBasicMaterial;
  private voidPitMat: THREE.MeshBasicMaterial;

  constructor(mats: GameMaterialLibrary) {
    this.mats = mats;
    const regGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      this.geos.push(g);
      return g;
    };
    const regMat = <T extends THREE.Material>(m: T): T => {
      this.localMats.push(m);
      return m;
    };

    this.barrierPostGeo = regGeo(new THREE.CylinderGeometry(0.10, 0.12, 1.04, 10));
    this.barrierBoardGeo = regGeo(new THREE.BoxGeometry(1.86, 0.52, 0.20));
    this.barrierRailGeo = regGeo(new THREE.BoxGeometry(1.94, 0.11, 0.24));
    this.barrierShadowGeo = regGeo(new THREE.PlaneGeometry(2.1, 0.9));

    this.gatePostGeo = regGeo(new THREE.BoxGeometry(0.18, 2.95, 0.24));
    this.gateSignGeo = regGeo(new THREE.BoxGeometry(1.96, 0.62, 0.26));
    this.gateLaserGeo = regGeo(new THREE.CylinderGeometry(0.055, 0.055, 1.88, 10));

    // Subway Train: 10.56m length (halfZ = 5.28), 1.98m width, 3.04m roof height
    this.trainHullGeo = regGeo(new THREE.BoxGeometry(1.98, 2.64, 10.4));
    this.trainCabSlopeGeo = regGeo(new THREE.BoxGeometry(1.90, 0.60, 0.48));
    this.trainBumperGeo = regGeo(new THREE.BoxGeometry(2.02, 0.34, 0.34));
    this.trainRoofPodGeo = regGeo(new THREE.BoxGeometry(0.30, 0.14, 1.85));
    this.trainRoofStripeGeo = regGeo(new THREE.BoxGeometry(0.30, 0.07, 9.6));
    this.trainLampGeo = regGeo(new THREE.CylinderGeometry(0.15, 0.15, 0.1, 14));
    this.trainWheelGeo = regGeo(new THREE.CylinderGeometry(0.27, 0.27, 0.14, 14));
    this.trainBogieGeo = regGeo(new THREE.BoxGeometry(1.74, 0.32, 1.85));
    this.trainShadowGeo = regGeo(new THREE.PlaneGeometry(2.4, 11.2));
    this.trainHeadBeamGeo = regGeo(new THREE.CylinderGeometry(0.22, 0.92, 5.2, 12, 1, true));

    // Galvan Maglev Bullet geometries (strictly inside halfZ = 5.28, maxY = 3.04)
    this.galvanHullGeo = regGeo(new THREE.BoxGeometry(1.94, 2.48, 8.1));
    this.galvanNoseLowerGeo = regGeo(new THREE.BoxGeometry(1.86, 1.48, 1.25));
    this.galvanNoseUpperGeo = regGeo(new THREE.BoxGeometry(1.80, 0.72, 1.32));
    this.galvanNoseTipGeo = regGeo(new THREE.BoxGeometry(1.66, 0.68, 0.44));
    this.galvanFinGeo = regGeo(new THREE.BoxGeometry(0.11, 0.22, 8.6));
    this.galvanMagRailGeo = regGeo(new THREE.BoxGeometry(0.18, 0.14, 2.2));

    // Plumber Cargo Freight geometries
    this.plumberHullGeo = regGeo(new THREE.BoxGeometry(1.96, 2.46, 10.2));
    this.plumberRibGeo = regGeo(new THREE.BoxGeometry(2.06, 2.50, 0.22));
    this.plumberCanisterGeo = regGeo(new THREE.CylinderGeometry(0.18, 0.18, 2.2, 12));
    this.plumberCornerPodGeo = regGeo(new THREE.BoxGeometry(0.34, 0.22, 0.68));

    // Sector 10 Reactor Tanker geometries
    this.tankerBedGeo = regGeo(new THREE.BoxGeometry(1.98, 0.44, 10.36));
    this.tankerCabGeo = regGeo(new THREE.BoxGeometry(1.94, 2.08, 1.56));
    this.tankerDrumGeo = regGeo(new THREE.CylinderGeometry(0.90, 0.90, 7.25, 14));
    this.tankerCradleGeo = regGeo(new THREE.BoxGeometry(1.96, 1.98, 0.24));
    this.tankerPipeGeo = regGeo(new THREE.CylinderGeometry(0.08, 0.08, 7.1, 10));
    this.tankerCatwalkGeo = regGeo(new THREE.BoxGeometry(1.56, 0.14, 10.32));
    this.tankerRailGeo = regGeo(new THREE.BoxGeometry(0.08, 0.10, 10.1));
    this.tankerBeaconGeo = regGeo(new THREE.CylinderGeometry(0.11, 0.13, 0.18, 12));

    this.railGapVoidGeo = regGeo(new THREE.BoxGeometry(1.94, 0.08, 3.1));
    this.railGapRimGeo = regGeo(new THREE.BoxGeometry(2.04, 0.16, 0.24));
    this.railGapSideGeo = regGeo(new THREE.BoxGeometry(0.14, 0.18, 3.25));

    this.rampDeckGeo = regGeo(new THREE.BoxGeometry(1.96, 0.18, 5.0));
    this.rampSideGeo = regGeo(new THREE.BoxGeometry(0.12, 0.34, 5.0));

    this.droneBodyGeo = regGeo(new THREE.SphereGeometry(0.34, 14, 12));
    this.droneCrestGeo = regGeo(new THREE.CylinderGeometry(0.22, 0.22, 0.1, 16));
    this.droneRotorGeo = regGeo(new THREE.BoxGeometry(0.54, 0.04, 0.09));
    this.droneShadowGeo = regGeo(new THREE.PlaneGeometry(1.0, 1.0));

    this.orbCoinGeo = regGeo(new THREE.CylinderGeometry(0.41, 0.41, 0.11, 20));
    this.orbRimGeo = regGeo(new THREE.TorusGeometry(0.41, 0.052, 8, 22));
    this.orbFaceGeo = regGeo(new THREE.CylinderGeometry(0.32, 0.32, 0.125, 20));

    this.coreDiscGeo = regGeo(new THREE.CylinderGeometry(0.48, 0.48, 0.16, 22));
    this.coreRingGeo = regGeo(new THREE.TorusGeometry(0.58, 0.06, 10, 26));

    this.puHaloGeo = regGeo(new THREE.TorusGeometry(0.62, 0.05, 8, 24));
    this.puPodGeo = regGeo(new THREE.CylinderGeometry(0.14, 0.14, 0.56, 12));
    this.puFlameGeo = regGeo(new THREE.ConeGeometry(0.13, 0.32, 10));
    this.puMagnetArcGeo = regGeo(new THREE.TorusGeometry(0.24, 0.08, 10, 18, Math.PI));
    this.puMagnetTipGeo = regGeo(new THREE.BoxGeometry(0.16, 0.24, 0.16));
    this.puMultCoinGeo = regGeo(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 18));
    this.puMultGemGeo = regGeo(new THREE.OctahedronGeometry(0.24, 0));
    this.puShieldShellGeo = regGeo(new THREE.IcosahedronGeometry(0.42, 1));
    this.puShoeBodyGeo = regGeo(new THREE.BoxGeometry(0.18, 0.16, 0.34));
    this.puShoeCollarGeo = regGeo(new THREE.CylinderGeometry(0.088, 0.095, 0.13, 10));
    this.puShoeSoleGeo = regGeo(new THREE.BoxGeometry(0.21, 0.075, 0.38));
    this.puShoeSpringGeo = regGeo(new THREE.TorusGeometry(0.085, 0.024, 8, 16));
    this.puShoeWingGeo = regGeo(new THREE.BoxGeometry(0.045, 0.095, 0.21));
    this.turboPadPlateGeo = regGeo(new THREE.BoxGeometry(1.74, 0.08, 3.2));
    this.turboPadRailGeo = regGeo(new THREE.BoxGeometry(0.12, 0.14, 3.28));
    this.dronePodGeo = regGeo(new THREE.CylinderGeometry(0.11, 0.11, 0.34, 8));
    this.droneScanGeo = regGeo(new THREE.ConeGeometry(0.62, 1.35, 12, 1, true));
    this.trainLedStripGeo = regGeo(new THREE.BoxGeometry(1.42, 0.14, 0.12));
    this.mysteryBoxGeo = regGeo(new THREE.BoxGeometry(0.68, 0.68, 0.68));
    this.mysteryBoxGemGeo = regGeo(new THREE.OctahedronGeometry(0.26, 0));

    // New Death Trap geometries
    this.sawRailGeo = regGeo(new THREE.BoxGeometry(1.92, 0.10, 0.56));
    this.sawSlotGeo = regGeo(new THREE.BoxGeometry(1.76, 0.115, 0.14));
    this.sawCapGeo = regGeo(new THREE.BoxGeometry(0.18, 0.24, 0.64));
    this.sawCoreGeo = regGeo(new THREE.CylinderGeometry(0.50, 0.50, 0.08, 22));
    this.sawRimGeo = regGeo(new THREE.TorusGeometry(0.50, 0.055, 8, 24));
    this.sawToothGeo = regGeo(new THREE.ConeGeometry(0.105, 0.22, 4));

    this.spikeBaseGeo = regGeo(new THREE.BoxGeometry(1.88, 0.07, 2.24));
    this.spikeRimGeo = regGeo(new THREE.BoxGeometry(2.02, 0.16, 0.20));
    this.spikeSideGeo = regGeo(new THREE.BoxGeometry(0.15, 0.16, 2.34));
    this.spikeConeGeo = regGeo(new THREE.ConeGeometry(0.18, 0.92, 6));

    this.pylonColumnGeo = regGeo(new THREE.CylinderGeometry(0.17, 0.24, 2.82, 12));
    this.pylonCapGeo = regGeo(new THREE.SphereGeometry(0.25, 12, 10));
    this.pylonArcGeo = regGeo(new THREE.CylinderGeometry(0.055, 0.055, 1.72, 8));
    this.pylonRingGeo = regGeo(new THREE.TorusGeometry(0.28, 0.04, 8, 18));

    // New Power-Up pickup geometries
    this.puChronoCaseGeo = regGeo(new THREE.CylinderGeometry(0.36, 0.36, 0.14, 20));
    this.puChronoFaceGeo = regGeo(new THREE.CylinderGeometry(0.27, 0.27, 0.16, 20));
    this.puChronoHandVGeo = regGeo(new THREE.BoxGeometry(0.05, 0.22, 0.18));
    this.puChronoHandHGeo = regGeo(new THREE.BoxGeometry(0.18, 0.05, 0.18));
    this.puBoardDeckGeo = regGeo(new THREE.BoxGeometry(0.36, 0.08, 0.94));
    this.puBoardRailGeo = regGeo(new THREE.BoxGeometry(0.42, 0.05, 0.86));
    this.puBlasterBarrelGeo = regGeo(new THREE.BoxGeometry(0.18, 0.20, 0.56));
    this.puBlasterGripGeo = regGeo(new THREE.BoxGeometry(0.13, 0.22, 0.16));
    this.puBlasterMuzzleGeo = regGeo(new THREE.CylinderGeometry(0.09, 0.09, 0.12, 12));

    this.puFlameMat = regMat(
      new THREE.MeshStandardMaterial({
        color: 0xf97316,
        emissive: 0xfacc15,
        emissiveIntensity: 1.6,
        roughness: 0.2,
      })
    );
    this.puMagnetRedMat = regMat(
      new THREE.MeshStandardMaterial({
        color: 0xef4444,
        emissive: 0x991b1b,
        emissiveIntensity: 0.5,
        roughness: 0.25,
        metalness: 0.5,
      })
    );
    this.puCyanGlowMat = regMat(
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 1.35,
        roughness: 0.18,
      })
    );
    this.puGoldMat = regMat(
      new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xeab308,
        emissiveIntensity: 1.2,
        roughness: 0.18,
        metalness: 0.72,
      })
    );
    this.puShieldMat = regMat(
      new THREE.MeshStandardMaterial({
        color: 0x2dd4bf,
        emissive: 0x14b8a6,
        emissiveIntensity: 1.15,
        roughness: 0.12,
        metalness: 0.3,
        transparent: true,
        opacity: 0.78,
      })
    );
    this.puShoeMat = regMat(
      new THREE.MeshStandardMaterial({
        color: 0xa3ff33,
        emissive: 0x4ade80,
        emissiveIntensity: 1.1,
        roughness: 0.2,
        metalness: 0.35,
      })
    );
    this.puSteelMat = regMat(
      new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        roughness: 0.22,
        metalness: 0.85,
      })
    );
    this.puMysteryMat = regMat(
      new THREE.MeshStandardMaterial({
        color: 0xa855f7,
        emissive: 0x7e22ce,
        emissiveIntensity: 1.05,
        roughness: 0.18,
        metalness: 0.65,
      })
    );
    this.puChronoMat = regMat(
      new THREE.MeshStandardMaterial({
        color: 0x818cf8,
        emissive: 0x4f46e5,
        emissiveIntensity: 1.35,
        roughness: 0.18,
        metalness: 0.45,
      })
    );
    this.puPlasmaMat = regMat(
      new THREE.MeshStandardMaterial({
        color: 0xf43f5e,
        emissive: 0xe11d48,
        emissiveIntensity: 1.35,
        roughness: 0.2,
        metalness: 0.45,
      })
    );
    this.sawFlameMat = regMat(
      new THREE.MeshStandardMaterial({
        color: 0xfb923c,
        emissive: 0xef4444,
        emissiveIntensity: 1.55,
        roughness: 0.2,
        metalness: 0.35,
      })
    );
    this.spikeMetalMat = regMat(
      new THREE.MeshStandardMaterial({
        color: 0x67e8f9,
        emissive: 0x10b981,
        emissiveIntensity: 0.85,
        roughness: 0.15,
        metalness: 0.85,
      })
    );
    this.teslaArcMat = regMat(
      new THREE.MeshStandardMaterial({
        color: 0xe879f9,
        emissive: 0x38bdf8,
        emissiveIntensity: 1.8,
        roughness: 0.15,
      })
    );
    this.headBeamMat = regMat(
      new THREE.MeshBasicMaterial({
        color: 0xfef08a,
        transparent: true,
        opacity: 0.24,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    this.droneScanMat = regMat(
      new THREE.MeshBasicMaterial({
        color: 0xef4444,
        transparent: true,
        opacity: 0.16,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    this.voidPitMat = regMat(
      new THREE.MeshBasicMaterial({
        color: 0x020408,
      })
    );
    this.trainMaterials = [
      this.mats.trainBody, // +X side (subway-train-side.svg)
      this.mats.trainBody, // -X side (subway-train-side.svg)
      this.mats.trainRoof, // +Y roof deck
      this.mats.trainCabHull, // -Y underside
      this.mats.trainFront, // +Z front cab (subway-train-front.svg)
      this.mats.trainFront, // -Z rear cab
    ];
    this.galvanMaterials = [
      this.mats.galvanBody,
      this.mats.galvanBody,
      this.mats.galvanRoof,
      this.mats.trainCabHull,
      this.mats.galvanFront,
      this.mats.galvanFront,
    ];
    this.plumberMaterials = [
      this.mats.plumberBody,
      this.mats.plumberBody,
      this.mats.plumberArmor,
      this.mats.trainCabHull,
      this.mats.plumberFront,
      this.mats.plumberFront,
    ];
    this.tankerMaterials = [
      this.mats.tankerBody,
      this.mats.tankerBody,
      this.mats.plumberArmor,
      this.mats.trainCabHull,
      this.mats.tankerFront,
      this.mats.tankerFront,
    ];
  }

  private getObstaclePoolKey(kind: ObstacleKind, trainVariant?: TrainVariant): string {
    if (kind === 'hover_train' || kind === 'moving_train') {
      return `${kind}:${trainVariant ?? 'metro_classic'}`;
    }
    return kind;
  }

  public acquireObstacle(
    kind: ObstacleKind,
    lane: number,
    z: number,
    speedOffset = 0,
    trainVariant?: TrainVariant
  ): ActiveObstacle {
    const isTrain = kind === 'hover_train' || kind === 'moving_train';
    const resolvedVariant: TrainVariant | undefined = isTrain
      ? (trainVariant ?? TRAIN_VARIANTS[Math.floor(Math.random() * TRAIN_VARIANTS.length)])
      : undefined;
    const poolKey = this.getObstaclePoolKey(kind, resolvedVariant);
    const pool = this.obstaclePools.get(poolKey);
    if (pool && pool.length > 0) {
      const obs = pool.pop()!;
      const x = LANE_X[lane];
      obs.id = this.nextId++;
      obs.lane = lane;
      obs.x = x;
      obs.y = 0;
      obs.z = z;
      obs.prevZ = z;
      obs.speedOffset = kind === 'moving_train' ? speedOffset : 0;
      obs.smashed = false;
      obs.nearMissAwarded = false;
      obs.warningFired = false;
      if (kind === 'drone') {
        obs.minY = 1.24;
        obs.maxY = 1.82;
      }
      obs.mesh.position.set(x, 0, z);
      obs.mesh.rotation.set(0, 0, 0);
      obs.mesh.scale.set(1, 1, 1);
      obs.mesh.visible = true;
      if (obs.beamMesh) {
        obs.beamMesh.scale.set(1, 1, 1);
        obs.beamMesh.rotation.set(0, 0, Math.PI / 2);
      }
      if (obs.rotorA) obs.rotorA.rotation.set(0, 0, 0);
      if (obs.rotorB) obs.rotorB.rotation.set(0, 0, 0);
      if (obs.headlightBeam) {
        obs.headlightBeam.visible = true;
        obs.headlightBeam.scale.set(1, 1, 1);
      }
      if (obs.sawDisc) obs.sawDisc.rotation.set(0, 0, 0);
      if (obs.sawCarriage) obs.sawCarriage.position.set(0, 0, 0);
      if (obs.spikeArray) {
        obs.spikeArray.position.set(0, 0, 0);
        obs.spikeArray.scale.set(1, 1, 1);
      }
      if (obs.pylonArcs) {
        for (let i = 0; i < obs.pylonArcs.length; i++) {
          obs.pylonArcs[i].scale.set(1, 1, 1);
        }
      }
      return obs;
    }
    return this.createObstacle(kind, lane, z, speedOffset, resolvedVariant);
  }

  public releaseObstacle(obs: ActiveObstacle): void {
    obs.mesh.visible = false;
    const poolKey = this.getObstaclePoolKey(obs.kind, obs.trainVariant);
    let pool = this.obstaclePools.get(poolKey);
    if (!pool) {
      pool = [];
      this.obstaclePools.set(poolKey, pool);
    }
    const maxCap = obs.kind === 'hover_train' || obs.kind === 'moving_train' ? 20 : 28;
    if (pool.length < maxCap) {
      pool.push(obs);
    }
  }

  public acquireCollectible(
    kind: CollectibleKind,
    lane: number,
    y: number,
    z: number
  ): ActiveCollectible {
    const pool = this.collectiblePools.get(kind);
    if (pool && pool.length > 0) {
      const item = pool.pop()!;
      const x = LANE_X[lane];
      item.id = this.nextId++;
      item.lane = lane;
      item.x = x;
      item.y = y;
      item.z = z;
      item.collected = false;
      item.mesh.position.set(x, y, z);
      item.mesh.rotation.set(0, 0, 0);
      item.mesh.scale.set(1, 1, 1);
      item.mesh.visible = true;
      return item;
    }
    return this.createCollectible(kind, lane, y, z);
  }

  public releaseCollectible(item: ActiveCollectible): void {
    item.mesh.visible = false;
    let pool = this.collectiblePools.get(item.kind);
    if (!pool) {
      pool = [];
      this.collectiblePools.set(item.kind, pool);
    }
    const maxCap = item.kind === 'orb' ? 160 : 28;
    if (pool.length < maxCap) {
      pool.push(item);
    }
  }

  public createObstacle(
    kind: ObstacleKind,
    lane: number,
    z: number,
    speedOffset = 0,
    trainVariant: TrainVariant = 'metro_classic'
  ): ActiveObstacle {
    const x = LANE_X[lane];
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    if (kind === 'low_barrier') {
      [-0.88, 0.88].forEach((px) => {
        const post = new THREE.Mesh(this.barrierPostGeo, this.mats.pylonBody);
        post.position.set(px, 0.52, 0);
        post.castShadow = true;
        group.add(post);
      });

      const board = new THREE.Mesh(this.barrierBoardGeo, this.mats.hazardStripe);
      board.position.set(0, 0.64, 0);
      board.castShadow = true;
      group.add(board);

      const topBeam = new THREE.Mesh(this.barrierRailGeo, this.mats.laserBeam);
      topBeam.position.set(0, 0.98, 0);
      group.add(topBeam);

      const shadow = new THREE.Mesh(this.barrierShadowGeo, this.mats.contactShadow);
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.y = 0.02;
      group.add(shadow);

      return {
        id: this.nextId++,
        kind,
        lane,
        x,
        y: 0,
        z,
        prevZ: z,
        halfW: 0.86,
        minY: 0,
        maxY: 1.02,
        halfZ: 0.26,
        speedOffset: 0,
        mesh: group,
        smashed: false,
      };
    }

    if (kind === 'laser_gate') {
      [-0.95, 0.95].forEach((px) => {
        const post = new THREE.Mesh(this.gatePostGeo, this.mats.pylonBody);
        post.position.set(px, 1.48, 0);
        post.castShadow = true;
        group.add(post);
      });

      const sign = new THREE.Mesh(this.gateSignGeo, this.mats.hazardStripe);
      sign.position.set(0, 2.55, 0);
      sign.castShadow = true;
      group.add(sign);

      const beam1 = new THREE.Mesh(this.gateLaserGeo, this.mats.laserBeam);
      beam1.rotation.z = Math.PI / 2;
      beam1.position.set(0, 1.18, 0);
      group.add(beam1);

      const beam2 = new THREE.Mesh(this.gateLaserGeo, this.mats.laserBeam);
      beam2.rotation.z = Math.PI / 2;
      beam2.position.set(0, 1.78, 0);
      group.add(beam2);

      return {
        id: this.nextId++,
        kind,
        lane,
        x,
        y: 0,
        z,
        prevZ: z,
        halfW: 0.88,
        minY: 1.12,
        maxY: 2.90,
        halfZ: 0.26,
        speedOffset: 0,
        mesh: group,
        beamMesh: beam1,
        smashed: false,
      };
    }

    if (kind === 'hover_train' || kind === 'moving_train') {
      const accentMat = kind === 'moving_train' ? this.mats.laserBeam : this.mats.omniGlow;
      let headlightBeam: THREE.Mesh | undefined;

      if (trainVariant === 'galvan_bullet') {
        // Design 2: Galvan Prime Maglev Bullet Express (aerodynamic tapered noses + hover coils + side fins)
        const body = new THREE.Mesh(this.galvanHullGeo, this.galvanMaterials);
        body.position.set(0, 1.78, 0); // Top sits cleanly at y = 3.02
        body.castShadow = true;
        body.receiveShadow = true;
        group.add(body);

        [1, -1].forEach((dir) => {
          const noseLower = new THREE.Mesh(this.galvanNoseLowerGeo, this.galvanMaterials);
          noseLower.position.set(0, 1.28, dir * 4.52);
          noseLower.castShadow = true;
          group.add(noseLower);

          const noseUpper = new THREE.Mesh(this.galvanNoseUpperGeo, this.mats.galvanRoof);
          noseUpper.position.set(0, 2.38, dir * 4.44);
          noseUpper.rotation.x = dir * 0.48;
          group.add(noseUpper);

          const noseTip = new THREE.Mesh(this.galvanNoseTipGeo, this.mats.trainCabHull);
          noseTip.position.set(0, 0.96, dir * 5.04);
          group.add(noseTip);
        });

        // Twin outer plasma stabilizer fins (center roof strip remains flat & clear for running)
        [-0.89, 0.89].forEach((fx) => {
          const fin = new THREE.Mesh(this.galvanFinGeo, this.mats.galvanRoof);
          fin.position.set(fx, 3.05, 0);
          group.add(fin);
        });

        const roofStrip = new THREE.Mesh(
          this.trainRoofStripeGeo,
          kind === 'moving_train' ? this.mats.laserBeam : this.mats.galvanAccent
        );
        roofStrip.position.set(0, 3.03, 0);
        group.add(roofStrip);

        const browLed = new THREE.Mesh(
          this.trainLedStripGeo,
          kind === 'moving_train' ? this.mats.laserBeam : this.mats.galvanAccent
        );
        browLed.position.set(0, 2.52, 4.94);
        group.add(browLed);

        // Glowing maglev levitation induction pods under chassis (no conventional wheels)
        [-3.0, 3.0].forEach((bz) => {
          const pod = new THREE.Mesh(this.trainBogieGeo, this.mats.trainCabHull);
          pod.position.set(0, 0.40, bz);
          group.add(pod);

          [-0.78, 0.78].forEach((rx) => {
            const magRail = new THREE.Mesh(
              this.galvanMagRailGeo,
              kind === 'moving_train' ? this.mats.laserBeam : this.mats.galvanAccent
            );
            magRail.position.set(rx, 0.24, bz);
            group.add(magRail);
          });
        });

        [-0.56, 0.56].forEach((lx) => {
          const head = new THREE.Mesh(this.trainLampGeo, this.mats.headlightGlow);
          head.rotation.x = Math.PI / 2;
          head.position.set(lx, 1.05, 5.24);
          group.add(head);

          const tail = new THREE.Mesh(this.trainLampGeo, this.mats.taillightGlow);
          tail.rotation.x = Math.PI / 2;
          tail.position.set(lx, 1.05, -5.24);
          group.add(tail);
        });
      } else if (trainVariant === 'plumber_cargo') {
        // Design 3: Plumber Armored Cargo Freight (exoskeletal ribs + side energy canisters + armored prow)
        const body = new THREE.Mesh(this.plumberHullGeo, this.plumberMaterials);
        body.position.set(0, 1.79, 0); // Top sits cleanly at y = 3.02
        body.castShadow = true;
        body.receiveShadow = true;
        group.add(body);

        // 5 vertical armored exoskeleton ribs wrapping hull & outer roof shoulders
        [-3.9, -1.95, 0, 1.95, 3.9].forEach((rz) => {
          const rib = new THREE.Mesh(this.plumberRibGeo, this.mats.trainCabHull);
          rib.position.set(0, 1.79, rz);
          group.add(rib);
        });

        // Side-mounted pressurized Plumber plasma canisters
        [-0.89, 0.89].forEach((cx) => {
          [-2.9, 2.9].forEach((cz) => {
            const canister = new THREE.Mesh(this.plumberCanisterGeo, this.mats.plumberArmor);
            canister.rotation.x = Math.PI / 2;
            canister.position.set(cx, 1.36, cz);
            group.add(canister);
          });
        });

        // Front & rear armored corner sensor pods (keep center roof runway clear)
        [-0.72, 0.72].forEach((px) => {
          [-4.55, 4.55].forEach((pz) => {
            const pod = new THREE.Mesh(this.plumberCornerPodGeo, this.mats.trainCabHull);
            pod.position.set(px, 3.06, pz);
            group.add(pod);
          });
        });

        const roofStrip = new THREE.Mesh(this.trainRoofStripeGeo, accentMat);
        roofStrip.position.set(0, 3.03, 0);
        group.add(roofStrip);

        [5.14, -5.14].forEach((bz) => {
          const bumper = new THREE.Mesh(this.trainBumperGeo, this.mats.hazardStripe);
          bumper.position.set(0, 0.44, bz);
          group.add(bumper);
        });

        const cabHeader = new THREE.Mesh(this.trainLedStripGeo, accentMat);
        cabHeader.position.set(0, 2.74, 5.14);
        group.add(cabHeader);

        [-0.62, -0.34, 0.34, 0.62].forEach((lx) => {
          const head = new THREE.Mesh(this.trainLampGeo, this.mats.headlightGlow);
          head.rotation.x = Math.PI / 2;
          head.scale.setScalar(0.75);
          head.position.set(lx, 1.12, 5.14);
          group.add(head);
        });

        [-0.58, 0.58].forEach((lx) => {
          const tail = new THREE.Mesh(this.trainLampGeo, this.mats.taillightGlow);
          tail.rotation.x = Math.PI / 2;
          tail.position.set(lx, 1.12, -5.14);
          group.add(tail);
        });

        [-3.25, 3.25].forEach((bz) => {
          const bogie = new THREE.Mesh(this.trainBogieGeo, this.mats.trainCabHull);
          bogie.position.set(0, 0.34, bz);
          group.add(bogie);

          [-0.88, 0.88].forEach((wx) => {
            [-0.55, 0.55].forEach((wz) => {
              const wheel = new THREE.Mesh(this.trainWheelGeo, this.mats.trackRail);
              wheel.rotation.z = Math.PI / 2;
              wheel.position.set(wx, 0.27, bz + wz);
              group.add(wheel);
            });
          });
        });
      } else if (trainVariant === 'rust_tanker') {
        // Design 4: Sector 10 Reactor Tanker (industrial flatbed + reactor tank + full rooftop catwalk)
        const bed = new THREE.Mesh(this.tankerBedGeo, this.mats.trainCabHull);
        bed.position.set(0, 0.74, 0);
        bed.castShadow = true;
        bed.receiveShadow = true;
        group.add(bed);

        [-4.40, 4.40].forEach((cz) => {
          const cab = new THREE.Mesh(this.tankerCabGeo, this.tankerMaterials);
          cab.position.set(0, 1.98, cz); // Top sits at y = 3.02
          cab.castShadow = true;
          cab.receiveShadow = true;
          group.add(cab);
        });

        // Central cylindrical reactor pressure tank
        const drum = new THREE.Mesh(this.tankerDrumGeo, this.mats.tankerDrum);
        drum.rotation.x = Math.PI / 2;
        drum.position.set(0, 1.84, 0);
        drum.castShadow = true;
        group.add(drum);

        [-2.35, 0, 2.35].forEach((sz) => {
          const cradle = new THREE.Mesh(this.tankerCradleGeo, this.mats.trainCabHull);
          cradle.position.set(0, 1.88, sz);
          group.add(cradle);
        });

        // External glowing plasma coolant pipes along flanks
        [-0.90, 0.90].forEach((px) => {
          const pipe = new THREE.Mesh(this.tankerPipeGeo, accentMat);
          pipe.rotation.x = Math.PI / 2;
          pipe.position.set(px, 1.86, 0);
          group.add(pipe);
        });

        // Flat top steel catwalk deck at y = 3.02 + side handrails + amber corner beacons
        const catwalk = new THREE.Mesh(this.tankerCatwalkGeo, this.mats.plumberArmor);
        catwalk.position.set(0, 2.95, 0);
        catwalk.receiveShadow = true;
        group.add(catwalk);

        [-0.82, 0.82].forEach((rx) => {
          const rail = new THREE.Mesh(this.tankerRailGeo, this.mats.trainCabHull);
          rail.position.set(rx, 3.04, 0);
          group.add(rail);
        });

        const roofStrip = new THREE.Mesh(this.trainRoofStripeGeo, accentMat);
        roofStrip.position.set(0, 3.03, 0);
        group.add(roofStrip);

        [-0.68, 0.68].forEach((bx) => {
          [-4.85, 4.85].forEach((bz) => {
            const beacon = new THREE.Mesh(this.tankerBeaconGeo, this.mats.tankerBeacon);
            beacon.position.set(bx, 3.08, bz);
            group.add(beacon);
          });
        });

        [5.18, -5.18].forEach((bz) => {
          const bumper = new THREE.Mesh(this.trainBumperGeo, this.mats.hazardStripe);
          bumper.position.set(0, 0.48, bz);
          group.add(bumper);
        });

        const cabHeader = new THREE.Mesh(this.trainLedStripGeo, accentMat);
        cabHeader.position.set(0, 2.74, 5.19);
        group.add(cabHeader);

        [-0.58, 0.58].forEach((lx) => {
          const head = new THREE.Mesh(this.trainLampGeo, this.mats.headlightGlow);
          head.rotation.x = Math.PI / 2;
          head.position.set(lx, 1.18, 5.19);
          group.add(head);

          const tail = new THREE.Mesh(this.trainLampGeo, this.mats.taillightGlow);
          tail.rotation.x = Math.PI / 2;
          tail.position.set(lx, 1.18, -5.19);
          group.add(tail);
        });

        [-3.25, 3.25].forEach((bz) => {
          const bogie = new THREE.Mesh(this.trainBogieGeo, this.mats.trainCabHull);
          bogie.position.set(0, 0.34, bz);
          group.add(bogie);

          [-0.88, 0.88].forEach((wx) => {
            [-0.55, 0.55].forEach((wz) => {
              const wheel = new THREE.Mesh(this.trainWheelGeo, this.mats.trackRail);
              wheel.rotation.z = Math.PI / 2;
              wheel.position.set(wx, 0.27, bz + wz);
              group.add(wheel);
            });
          });
        });
      } else {
        // Design 1 (Previous Train): Composite 12-part Bellwood Subway Express Car
        const body = new THREE.Mesh(this.trainHullGeo, this.trainMaterials);
        body.position.set(0, 1.70, 0); // Top surface sits cleanly at y = 3.02
        body.castShadow = true;
        body.receiveShadow = true;
        group.add(body);

        // Sloped aerodynamic cab roof visor (+Z & -Z)
        [5.06, -5.06].forEach((cz, idx) => {
          const visor = new THREE.Mesh(this.trainCabSlopeGeo, this.mats.trainCabHull);
          visor.position.set(0, 2.78, cz);
          visor.rotation.x = idx === 0 ? -0.35 : 0.35;
          group.add(visor);
        });

        // Front & Rear reinforced safety bumpers
        [5.18, -5.18].forEach((bz) => {
          const bumper = new THREE.Mesh(this.trainBumperGeo, this.mats.trainCabHull);
          bumper.position.set(0, 0.48, bz);
          group.add(bumper);
        });

        // Twin outer roof HVAC ventilation pods (keep center rooftop runway flush & clear)
        [-2.75, 2.75].forEach((pz) => {
          [-0.68, 0.68].forEach((px) => {
            const pod = new THREE.Mesh(this.trainRoofPodGeo, this.mats.trainCabHull);
            pod.position.set(px, 3.06, pz);
            group.add(pod);
          });
        });

        const roofStrip = new THREE.Mesh(this.trainRoofStripeGeo, accentMat);
        roofStrip.position.set(0, 3.03, 0);
        group.add(roofStrip);

        // Twin warm-yellow Headlights (+Z front), LED cab header strip & red Taillights (-Z rear)
        const cabHeader = new THREE.Mesh(this.trainLedStripGeo, accentMat);
        cabHeader.position.set(0, 2.74, 5.21);
        group.add(cabHeader);

        [-0.58, 0.58].forEach((lx) => {
          const head = new THREE.Mesh(this.trainLampGeo, this.mats.headlightGlow);
          head.rotation.x = Math.PI / 2;
          head.position.set(lx, 0.96, 5.21);
          group.add(head);

          const tail = new THREE.Mesh(this.trainLampGeo, this.mats.taillightGlow);
          tail.rotation.x = Math.PI / 2;
          tail.position.set(lx, 0.96, -5.21);
          group.add(tail);
        });

        // Undercarriage bogie frames & 8 steel subway wheels
        [-3.25, 3.25].forEach((bz) => {
          const bogie = new THREE.Mesh(this.trainBogieGeo, this.mats.trainCabHull);
          bogie.position.set(0, 0.34, bz);
          group.add(bogie);

          [-0.88, 0.88].forEach((wx) => {
            [-0.55, 0.55].forEach((wz) => {
              const wheel = new THREE.Mesh(this.trainWheelGeo, this.mats.trackRail);
              wheel.rotation.z = Math.PI / 2;
              wheel.position.set(wx, 0.27, bz + wz);
              group.add(wheel);
            });
          });
        });
      }

      if (kind === 'moving_train') {
        headlightBeam = new THREE.Mesh(this.trainHeadBeamGeo, this.headBeamMat);
        headlightBeam.rotation.x = -Math.PI / 2;
        headlightBeam.position.set(0, 0.85, 7.8);
        group.add(headlightBeam);
      }

      // Ground contact shadow
      const shadow = new THREE.Mesh(this.trainShadowGeo, this.mats.contactShadow);
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.y = 0.02;
      group.add(shadow);

      return {
        id: this.nextId++,
        kind,
        trainVariant,
        lane,
        x,
        y: 0,
        z,
        prevZ: z,
        halfW: 0.94,
        minY: 0,
        maxY: 3.04,
        halfZ: 5.28,
        speedOffset,
        mesh: group,
        headlightBeam,
        smashed: false,
        warningFired: false,
      };
    }

    if (kind === 'rail_gap') {
      const voidPit = new THREE.Mesh(this.railGapVoidGeo, this.voidPitMat);
      voidPit.position.set(0, 0.03, 0);
      group.add(voidPit);

      [-1.55, 1.55].forEach((rz) => {
        const rim = new THREE.Mesh(this.railGapRimGeo, this.mats.laserBeam);
        rim.position.set(0, 0.09, rz);
        group.add(rim);
      });

      [-0.95, 0.95].forEach((sx) => {
        const side = new THREE.Mesh(this.railGapSideGeo, this.mats.hazardStripe);
        side.position.set(sx, 0.09, 0);
        group.add(side);
      });

      return {
        id: this.nextId++,
        kind,
        lane,
        x,
        y: 0,
        z,
        prevZ: z,
        halfW: 0.94,
        minY: 0,
        maxY: 0.28,
        halfZ: 1.55,
        speedOffset: 0,
        mesh: group,
        smashed: false,
      };
    }

    if (kind === 'ramp') {
      const deck = new THREE.Mesh(this.rampDeckGeo, this.mats.rampDeck);
      deck.position.set(0, 1.52, 0);
      deck.rotation.x = 0.64; // +Z end on ground, -Z end at y = 3.04
      deck.receiveShadow = true;
      group.add(deck);

      [-0.95, 0.95].forEach((sx) => {
        const rail = new THREE.Mesh(this.rampSideGeo, this.mats.omniGlow);
        rail.position.set(sx, 1.6, 0);
        rail.rotation.x = 0.64;
        group.add(rail);
      });

      return {
        id: this.nextId++,
        kind,
        lane,
        x,
        y: 0,
        z,
        prevZ: z,
        halfW: 0.95,
        minY: 0,
        maxY: 3.04,
        halfZ: 2.02,
        speedOffset: 0,
        mesh: group,
        smashed: false,
      };
    }

    if (kind === 'saw_blade') {
      const rail = new THREE.Mesh(this.sawRailGeo, this.mats.pylonBody);
      rail.position.set(0, 0.05, 0);
      group.add(rail);

      const slot = new THREE.Mesh(this.sawSlotGeo, this.sawFlameMat);
      slot.position.set(0, 0.055, 0);
      group.add(slot);

      [-0.96, 0.96].forEach((cx) => {
        const cap = new THREE.Mesh(this.sawCapGeo, this.mats.hazardStripe);
        cap.position.set(cx, 0.12, 0);
        group.add(cap);
      });

      const sawCarriage = new THREE.Group();
      group.add(sawCarriage);

      const sawDisc = new THREE.Group();
      sawDisc.position.set(0, 0.62, 0);
      sawCarriage.add(sawDisc);

      const core = new THREE.Mesh(this.sawCoreGeo, this.puSteelMat);
      core.rotation.x = Math.PI / 2;
      core.castShadow = true;
      sawDisc.add(core);

      const rim = new THREE.Mesh(this.sawRimGeo, this.sawFlameMat);
      sawDisc.add(rim);

      for (let t = 0; t < 8; t++) {
        const angle = (t / 8) * Math.PI * 2;
        const tooth = new THREE.Mesh(this.sawToothGeo, this.sawFlameMat);
        tooth.position.set(Math.cos(angle) * 0.56, Math.sin(angle) * 0.56, 0);
        tooth.rotation.z = angle - Math.PI / 2;
        sawDisc.add(tooth);
      }

      const shadow = new THREE.Mesh(this.barrierShadowGeo, this.mats.contactShadow);
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.y = 0.02;
      group.add(shadow);

      return {
        id: this.nextId++,
        kind,
        lane,
        x,
        y: 0,
        z,
        prevZ: z,
        halfW: 0.88,
        minY: 0,
        maxY: 1.18,
        halfZ: 0.42,
        speedOffset: 0,
        mesh: group,
        sawDisc,
        sawCarriage,
        smashed: false,
      };
    }

    if (kind === 'spike_pit') {
      const base = new THREE.Mesh(this.spikeBaseGeo, this.voidPitMat);
      base.position.set(0, 0.035, 0);
      group.add(base);

      [-1.12, 1.12].forEach((rz) => {
        const rim = new THREE.Mesh(this.spikeRimGeo, this.mats.hazardStripe);
        rim.position.set(0, 0.09, rz);
        group.add(rim);
      });

      [-0.92, 0.92].forEach((sx) => {
        const side = new THREE.Mesh(this.spikeSideGeo, this.mats.omniGlow);
        side.position.set(sx, 0.09, 0);
        group.add(side);
      });

      const spikeArray = new THREE.Group();
      group.add(spikeArray);
      [-0.56, 0, 0.56].forEach((spx) => {
        [-0.52, 0.52].forEach((spz) => {
          const spike = new THREE.Mesh(this.spikeConeGeo, this.spikeMetalMat);
          spike.position.set(spx, 0.48, spz);
          spike.castShadow = true;
          spikeArray.add(spike);
        });
      });

      return {
        id: this.nextId++,
        kind,
        lane,
        x,
        y: 0,
        z,
        prevZ: z,
        halfW: 0.88,
        minY: 0,
        maxY: 0.96,
        halfZ: 1.15,
        speedOffset: 0,
        mesh: group,
        spikeArray,
        smashed: false,
      };
    }

    if (kind === 'shock_pylon') {
      const pylonArcs: THREE.Mesh[] = [];
      [-0.86, 0.86].forEach((px) => {
        const col = new THREE.Mesh(this.pylonColumnGeo, this.mats.pylonBody);
        col.position.set(px, 1.41, 0);
        col.castShadow = true;
        group.add(col);

        const cap = new THREE.Mesh(this.pylonCapGeo, this.teslaArcMat);
        cap.position.set(px, 2.86, 0);
        group.add(cap);

        const ring = new THREE.Mesh(this.pylonRingGeo, this.puCyanGlowMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.set(px, 1.6, 0);
        group.add(ring);
        pylonArcs.push(ring);
      });

      [0.72, 1.52, 2.34].forEach((ay) => {
        const arc = new THREE.Mesh(this.pylonArcGeo, this.teslaArcMat);
        arc.rotation.z = Math.PI / 2;
        arc.position.set(0, ay, 0);
        group.add(arc);
        pylonArcs.push(arc);
      });

      const shadow = new THREE.Mesh(this.barrierShadowGeo, this.mats.contactShadow);
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.y = 0.02;
      group.add(shadow);

      return {
        id: this.nextId++,
        kind,
        lane,
        x,
        y: 0,
        z,
        prevZ: z,
        halfW: 0.84,
        minY: 0,
        maxY: 2.88,
        halfZ: 0.42,
        speedOffset: 0,
        mesh: group,
        pylonArcs,
        smashed: false,
      };
    }

    // 'drone' - hovering oscillating DNAlien sentry drone with side thrusters & scanner beam
    const body = new THREE.Mesh(this.droneBodyGeo, this.mats.pylonBody);
    body.position.set(0, 1.56, 0);
    body.castShadow = true;
    group.add(body);

    const crest = new THREE.Mesh(this.droneCrestGeo, this.mats.droneEye);
    crest.rotation.x = Math.PI / 2;
    crest.position.set(0, 1.56, 0.31);
    group.add(crest);

    [-0.38, 0.38].forEach((px) => {
      const pod = new THREE.Mesh(this.dronePodGeo, this.mats.pylonBody);
      pod.position.set(px, 1.62, 0);
      group.add(pod);
    });

    const scanCone = new THREE.Mesh(this.droneScanGeo, this.droneScanMat);
    scanCone.position.set(0, 0.85, 0);
    group.add(scanCone);

    const rotorA = new THREE.Mesh(this.droneRotorGeo, this.mats.laserBeam);
    rotorA.position.set(-0.38, 1.88, 0);
    group.add(rotorA);

    const rotorB = new THREE.Mesh(this.droneRotorGeo, this.mats.laserBeam);
    rotorB.position.set(0.38, 1.88, 0);
    group.add(rotorB);

    const shadow = new THREE.Mesh(this.droneShadowGeo, this.mats.contactShadow);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.02;
    group.add(shadow);

    return {
      id: this.nextId++,
      kind,
      lane,
      x,
      y: 0,
      z,
      prevZ: z,
      halfW: 0.52,
      minY: 1.24,
      maxY: 1.82,
      halfZ: 0.28,
      speedOffset: 0,
      mesh: group,
      rotorA,
      rotorB,
      smashed: false,
    };
  }

  public createCollectible(
    kind: CollectibleKind,
    lane: number,
    y: number,
    z: number
  ): ActiveCollectible {
    const x = LANE_X[lane];
    const group = new THREE.Group();
    group.position.set(x, y, z);

    if (kind === 'orb') {
      const coinBody = new THREE.Mesh(this.orbCoinGeo, this.mats.orbMat);
      coinBody.rotation.x = Math.PI / 2;
      group.add(coinBody);

      const coinRim = new THREE.Mesh(this.orbRimGeo, this.mats.orbMat);
      group.add(coinRim);

      const coinFace = new THREE.Mesh(this.orbFaceGeo, this.mats.orbFaceMat);
      coinFace.rotation.x = Math.PI / 2;
      group.add(coinFace);
    } else if (kind === 'core') {
      const disc = new THREE.Mesh(this.coreDiscGeo, this.mats.coreMat);
      disc.rotation.x = Math.PI / 2;
      group.add(disc);

      const halo = new THREE.Mesh(this.coreRingGeo, this.mats.omniGlow);
      group.add(halo);
    } else if (kind === 'jetpack') {
      [-0.18, 0.18].forEach((px) => {
        const pod = new THREE.Mesh(this.puPodGeo, this.puSteelMat);
        pod.position.set(px, 0.04, 0);
        group.add(pod);

        const flame = new THREE.Mesh(this.puFlameGeo, this.puFlameMat);
        flame.rotation.x = Math.PI;
        flame.position.set(px, -0.34, 0);
        group.add(flame);
      });
      const halo = new THREE.Mesh(this.puHaloGeo, this.mats.omniGlow);
      group.add(halo);
    } else if (kind === 'magnet') {
      const arc = new THREE.Mesh(this.puMagnetArcGeo, this.puMagnetRedMat);
      arc.rotation.z = Math.PI;
      arc.position.set(0, -0.05, 0);
      group.add(arc);

      [-0.24, 0.24].forEach((tx) => {
        const tip = new THREE.Mesh(this.puMagnetTipGeo, this.puSteelMat);
        tip.position.set(tx, 0.14, 0);
        group.add(tip);
      });
      const halo = new THREE.Mesh(this.puHaloGeo, this.puCyanGlowMat);
      group.add(halo);
    } else if (kind === 'multiplier') {
      const coin = new THREE.Mesh(this.puMultCoinGeo, this.puGoldMat);
      coin.rotation.x = Math.PI / 2;
      group.add(coin);

      const gem = new THREE.Mesh(this.puMultGemGeo, this.mats.omniGlow);
      gem.position.z = 0.08;
      group.add(gem);

      const halo = new THREE.Mesh(this.puHaloGeo, this.puGoldMat);
      group.add(halo);
    } else if (kind === 'jump_shoes') {
      [-0.17, 0.17].forEach((sx) => {
        const boot = new THREE.Group();
        boot.position.set(sx, 0.02, 0);
        boot.rotation.set(-0.22, sx < 0 ? 0.16 : -0.16, sx < 0 ? 0.12 : -0.12);

        const upper = new THREE.Mesh(this.puShoeBodyGeo, this.puSteelMat);
        upper.position.set(0, 0.04, 0.03);
        boot.add(upper);

        const collar = new THREE.Mesh(this.puShoeCollarGeo, this.puSteelMat);
        collar.position.set(0, 0.15, -0.06);
        boot.add(collar);

        const sole = new THREE.Mesh(this.puShoeSoleGeo, this.puShoeMat);
        sole.position.set(0, -0.06, 0.03);
        boot.add(sole);

        const spring = new THREE.Mesh(this.puShoeSpringGeo, this.puCyanGlowMat);
        spring.rotation.x = Math.PI / 2;
        spring.position.set(0, -0.12, 0.03);
        boot.add(spring);

        const wing = new THREE.Mesh(this.puShoeWingGeo, this.puShoeMat);
        wing.position.set(sx < 0 ? -0.11 : 0.11, 0.07, -0.02);
        wing.rotation.x = 0.25;
        boot.add(wing);

        group.add(boot);
      });
      const halo = new THREE.Mesh(this.puHaloGeo, this.puShoeMat);
      group.add(halo);
    } else if (kind === 'speed_pad') {
      const plate = new THREE.Mesh(this.turboPadPlateGeo, this.mats.turboPad);
      group.add(plate);

      [-0.90, 0.90].forEach((rx) => {
        const guide = new THREE.Mesh(this.turboPadRailGeo, this.mats.omniGlow);
        guide.position.set(rx, 0.03, 0);
        group.add(guide);
      });
    } else if (kind === 'mystery_box') {
      const cube = new THREE.Mesh(this.mysteryBoxGeo, this.puMysteryMat);
      cube.rotation.set(0.42, 0.62, 0.28);
      group.add(cube);

      const core = new THREE.Mesh(this.mysteryBoxGemGeo, this.puGoldMat);
      core.position.set(0, 0.56, 0);
      group.add(core);

      const halo = new THREE.Mesh(this.puHaloGeo, this.puGoldMat);
      group.add(halo);
    } else if (kind === 'time_slow') {
      const chronoCase = new THREE.Mesh(this.puChronoCaseGeo, this.puChronoMat);
      chronoCase.rotation.x = Math.PI / 2;
      group.add(chronoCase);

      const face = new THREE.Mesh(this.puChronoFaceGeo, this.puCyanGlowMat);
      face.rotation.x = Math.PI / 2;
      group.add(face);

      const handV = new THREE.Mesh(this.puChronoHandVGeo, this.puGoldMat);
      handV.position.set(0, 0.07, 0);
      group.add(handV);

      const handH = new THREE.Mesh(this.puChronoHandHGeo, this.puGoldMat);
      handH.position.set(0.06, 0, 0);
      group.add(handH);

      const halo = new THREE.Mesh(this.puHaloGeo, this.puChronoMat);
      group.add(halo);
    } else if (kind === 'hoverboard') {
      const board = new THREE.Group();
      board.rotation.set(-0.24, 0.42, 0.14);
      group.add(board);

      const deck = new THREE.Mesh(this.puBoardDeckGeo, this.mats.omniGlow);
      board.add(deck);

      const rail = new THREE.Mesh(this.puBoardRailGeo, this.puSteelMat);
      rail.position.y = -0.02;
      board.add(rail);

      [-0.12, 0.12].forEach((tx) => {
        const thrust = new THREE.Mesh(this.puFlameGeo, this.puCyanGlowMat);
        thrust.rotation.x = Math.PI / 2;
        thrust.position.set(tx, -0.02, -0.52);
        board.add(thrust);
      });

      const halo = new THREE.Mesh(this.puHaloGeo, this.mats.omniGlow);
      group.add(halo);
    } else if (kind === 'laser_blaster') {
      const blaster = new THREE.Group();
      blaster.rotation.set(0.12, -0.45, 0);
      group.add(blaster);

      const barrel = new THREE.Mesh(this.puBlasterBarrelGeo, this.puSteelMat);
      barrel.position.set(0, 0.06, 0);
      blaster.add(barrel);

      const core = new THREE.Mesh(this.puBlasterGripGeo, this.puPlasmaMat);
      core.position.set(0, -0.10, -0.10);
      core.rotation.x = 0.25;
      blaster.add(core);

      const muzzle = new THREE.Mesh(this.puBlasterMuzzleGeo, this.puCyanGlowMat);
      muzzle.rotation.x = Math.PI / 2;
      muzzle.position.set(0, 0.06, 0.30);
      blaster.add(muzzle);

      const halo = new THREE.Mesh(this.puHaloGeo, this.puPlasmaMat);
      group.add(halo);
    } else {
      // 'shield'
      const shell = new THREE.Mesh(this.puShieldShellGeo, this.puShieldMat);
      group.add(shell);

      const innerCore = new THREE.Mesh(this.puMultGemGeo, this.mats.omniGlow);
      group.add(innerCore);

      const halo = new THREE.Mesh(this.puHaloGeo, this.puCyanGlowMat);
      group.add(halo);
    }

    return {
      id: this.nextId++,
      kind,
      lane,
      x,
      y,
      z,
      mesh: group,
      collected: false,
    };
  }

  public dispose(): void {
    this.obstaclePools.clear();
    this.collectiblePools.clear();
    this.geos.forEach((g) => g.dispose());
    this.localMats.forEach((m) => m.dispose());
  }
}

export function createParticleBurstPool(scene: THREE.Scene): ParticleBurstPool {
  const MAX_PARTICLES = 120;
  const geo = new THREE.OctahedronGeometry(0.14, 0);
  const mat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const instanced = new THREE.InstancedMesh(geo, mat, MAX_PARTICLES);
  instanced.frustumCulled = false;
  instanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  scene.add(instanced);

  const active = new Uint8Array(MAX_PARTICLES);
  const pos = new Float32Array(MAX_PARTICLES * 3);
  const vel = new Float32Array(MAX_PARTICLES * 3);
  const grav = new Float32Array(MAX_PARTICLES);
  const life = new Float32Array(MAX_PARTICLES);
  const maxLife = new Float32Array(MAX_PARTICLES);

  const dummy = new THREE.Object3D();
  const color = new THREE.Color(0x65ff2e);

  for (let i = 0; i < MAX_PARTICLES; i++) {
    dummy.scale.setScalar(0);
    dummy.updateMatrix();
    instanced.setMatrixAt(i, dummy.matrix);
    instanced.setColorAt(i, color);
  }
  instanced.instanceMatrix.needsUpdate = true;
  if (instanced.instanceColor) instanced.instanceColor.needsUpdate = true;

  let cursor = 0;
  let qualityScale = 1;

  const setQualityScale = (scale: number) => {
    qualityScale = Math.max(0, Math.min(1, scale));
  };

  const spawn = (
    x: number,
    y: number,
    z: number,
    colorHex: number,
    count = 14,
    speed = 8,
    gravityMult = 1
  ) => {
    const isDrift = gravityMult <= 0.1;
    if (qualityScale < 0.5 && isDrift) return;
    const actualCount = qualityScale >= 0.99 ? count : Math.max(1, Math.round(count * qualityScale));
    color.setHex(colorHex);
    for (let k = 0; k < actualCount; k++) {
      const idx = cursor;
      cursor = (cursor + 1) % MAX_PARTICLES;
      active[idx] = 1;
      pos[idx * 3] = x + (Math.random() - 0.5) * (isDrift ? 1.8 : 0.4);
      pos[idx * 3 + 1] = y + (Math.random() - 0.5) * 0.4;
      pos[idx * 3 + 2] = z + (Math.random() - 0.5) * (isDrift ? 2.4 : 0.4);

      const theta = Math.random() * Math.PI * 2;
      const up = isDrift ? 0.35 + Math.random() * 0.55 : 0.25 + Math.random() * 0.9;
      const spd = speed * (0.45 + Math.random() * 0.75);
      vel[idx * 3] = Math.cos(theta) * spd;
      vel[idx * 3 + 1] = up * spd;
      vel[idx * 3 + 2] = Math.sin(theta) * spd * 0.6;
      grav[idx] = gravityMult;

      life[idx] = 0;
      maxLife[idx] = isDrift ? 1.8 + Math.random() * 1.4 : 0.35 + Math.random() * 0.3;
      instanced.setColorAt(idx, color);
    }
    if (instanced.instanceColor) instanced.instanceColor.needsUpdate = true;
  };

  const update = (dt: number) => {
    let anyChanged = false;
    for (let i = 0; i < MAX_PARTICLES; i++) {
      if (!active[i]) continue;
      anyChanged = true;
      life[i] += dt;
      if (life[i] >= maxLife[i]) {
        active[i] = 0;
        dummy.scale.setScalar(0);
        dummy.updateMatrix();
        instanced.setMatrixAt(i, dummy.matrix);
        continue;
      }

      vel[i * 3 + 1] -= 18 * grav[i] * dt;
      pos[i * 3] += vel[i * 3] * dt;
      pos[i * 3 + 1] += vel[i * 3 + 1] * dt;
      pos[i * 3 + 2] += vel[i * 3 + 2] * dt;

      const age = life[i] / maxLife[i];
      const pop = age < 0.14 ? age / 0.14 : 1;
      const fade = 1 - Math.max(0, (age - 0.14) / 0.86);
      const s = pop * fade * (grav[i] <= 0.1 ? 0.54 : 1.15);
      dummy.position.set(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
      dummy.rotation.set(life[i] * 10, life[i] * 7, life[i] * 5);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      instanced.setMatrixAt(i, dummy.matrix);
    }
    if (anyChanged) {
      instanced.instanceMatrix.needsUpdate = true;
    }
  };

  return {
    spawn,
    update,
    setQualityScale,
    dispose: () => {
      scene.remove(instanced);
      geo.dispose();
      mat.dispose();
    },
  };
}

export function createLobbySlidingDoors(mats: GameMaterialLibrary): {
  leftDoor: THREE.Mesh;
  rightDoor: THREE.Mesh;
  setOpenProgress: (open: number) => void;
  dispose: () => void;
} {
  const doorGeo = new THREE.BoxGeometry(0.08, 1.75, 1.25);
  const doorMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.75,
    roughness: 0.22,
    metalness: 0.65,
    transparent: true,
    opacity: 0.88,
  });

  const leftDoor = new THREE.Mesh(doorGeo, doorMat);
  const rightDoor = new THREE.Mesh(doorGeo, mats.pylonBody);
  leftDoor.position.set(1.01, 1.55, -0.65);
  rightDoor.position.set(1.01, 1.55, 0.65);

  const setOpenProgress = (open: number) => {
    const clamped = Math.max(0, Math.min(1, open));
    leftDoor.position.z = -0.65 - clamped * 0.95;
    rightDoor.position.z = 0.65 + clamped * 0.95;
  };

  return {
    leftDoor,
    rightDoor,
    setOpenProgress,
    dispose: () => {
      doorGeo.dispose();
      doorMat.dispose();
    },
  };
}

export type BossKind = 'sentry' | 'vilgax' | 'kevin11' | 'hex';

export interface SentryBossRig {
  update: (
    active: boolean,
    elapsed: number,
    warningLanes: readonly boolean[],
    firing: boolean,
    kind?: BossKind
  ) => void;
  dispose: () => void;
}

export function createSentryBossRig(
  scene: THREE.Scene,
  mats: GameMaterialLibrary
): SentryBossRig {
  const root = new THREE.Group();
  root.visible = false;
  scene.add(root);

  const hullGeo = new THREE.SphereGeometry(1.15, 16, 12);
  const eyeGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.3, 18);
  const crestGeo = new THREE.CircleGeometry(0.62, 24);
  const rotorGeo = new THREE.BoxGeometry(1.75, 0.1, 0.24);
  const crownGeo = new THREE.TorusGeometry(1.55, 0.08, 8, 24);
  const pauldronGeo = new THREE.BoxGeometry(0.9, 0.85, 0.9);
  const warnGeo = new THREE.BoxGeometry(1.72, 0.08, 22);
  const beamGeo = new THREE.CylinderGeometry(0.32, 0.32, 22, 12);

  const bossArmorMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    emissive: 0x1e293b,
    emissiveIntensity: 0.4,
    roughness: 0.3,
    metalness: 0.72,
  });
  const bossCoreMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });
  const warnMat = new THREE.MeshBasicMaterial({
    color: 0xfacc15,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });

  const bossGroup = new THREE.Group();
  bossGroup.position.set(0, 3.6, -18.5);
  root.add(bossGroup);

  const hull = new THREE.Mesh(hullGeo, bossArmorMat);
  hull.scale.set(1.45, 0.78, 1.1);
  bossGroup.add(hull);

  const eye = new THREE.Mesh(eyeGeo, bossCoreMat);
  eye.rotation.x = Math.PI / 2;
  eye.position.set(0, 0, 1.05);
  bossGroup.add(eye);

  const crest = new THREE.Mesh(crestGeo, mats.bossCrestMats?.sentry ?? bossCoreMat);
  crest.position.set(0, 0, 1.24);
  bossGroup.add(crest);

  const rotorL = new THREE.Mesh(rotorGeo, bossCoreMat);
  rotorL.position.set(-1.35, 0.75, 0);
  bossGroup.add(rotorL);

  const rotorR = new THREE.Mesh(rotorGeo, bossCoreMat);
  rotorR.position.set(1.35, 0.75, 0);
  bossGroup.add(rotorR);

  const pauldronL = new THREE.Mesh(pauldronGeo, bossArmorMat);
  pauldronL.position.set(-1.45, 0.22, 0);
  pauldronL.visible = false;
  bossGroup.add(pauldronL);

  const pauldronR = new THREE.Mesh(pauldronGeo, bossArmorMat);
  pauldronR.position.set(1.45, 0.22, 0);
  pauldronR.visible = false;
  bossGroup.add(pauldronR);

  const runeHalo = new THREE.Mesh(crownGeo, bossCoreMat);
  runeHalo.position.set(0, 0.4, -0.3);
  runeHalo.visible = false;
  bossGroup.add(runeHalo);

  const warnStrips: THREE.Mesh[] = [];
  const activeBeams: THREE.Mesh[] = [];

  for (let lane = 0; lane < 3; lane++) {
    const strip = new THREE.Mesh(warnGeo, warnMat);
    strip.position.set(LANE_X[lane], 0.08, -7.5);
    strip.visible = false;
    root.add(strip);
    warnStrips.push(strip);

    const beam = new THREE.Mesh(beamGeo, bossCoreMat);
    beam.rotation.x = Math.PI / 2;
    beam.position.set(LANE_X[lane], 1.15, -7.5);
    beam.visible = false;
    root.add(beam);
    activeBeams.push(beam);
  }

  let lastKind: BossKind | null = null;
  let wasActive = false;
  let entranceTimer = 0;
  let lastElapsed = -1;

  const update = (
    active: boolean,
    elapsed: number,
    warningLanes: readonly boolean[],
    firing: boolean,
    kind: BossKind = 'sentry'
  ) => {
    root.visible = active;
    if (!active) {
      wasActive = false;
      entranceTimer = 0;
      lastElapsed = -1;
      for (let lane = 0; lane < 3; lane++) {
        warnStrips[lane].visible = false;
        activeBeams[lane].visible = false;
      }
      return;
    }

    const bDt = lastElapsed < 0 ? 1 / 60 : Math.min(0.05, Math.max(0.0001, elapsed - lastElapsed));
    lastElapsed = elapsed;

    if (!wasActive) {
      wasActive = true;
      entranceTimer = 0.55;
      bossGroup.rotation.set(0, 0, 0);
    }
    if (entranceTimer > 0) {
      entranceTimer = Math.max(0, entranceTimer - bDt);
    }
    const entranceP = 1 - entranceTimer / 0.55;
    const entranceEase = 1 - Math.pow(1 - entranceP, 3);

    if (kind !== lastKind) {
      lastKind = kind;
      const crestMat = mats.bossCrestMats?.[kind];
      if (crestMat) {
        crest.material = crestMat;
      }
      if (kind === 'vilgax') {
        bossArmorMat.color.setHex(0x450a0a);
        bossArmorMat.emissive.setHex(0x7f1d1d);
        bossCoreMat.color.setHex(0xf97316);
        bossCoreMat.emissive.setHex(0xea580c);
        hull.scale.set(1.55, 1.05, 1.15);
        pauldronL.visible = true;
        pauldronR.visible = true;
        runeHalo.visible = false;
      } else if (kind === 'kevin11') {
        bossArmorMat.color.setHex(0x312e81);
        bossArmorMat.emissive.setHex(0x4c1d95);
        bossCoreMat.color.setHex(0xa855f7);
        bossCoreMat.emissive.setHex(0x9333ea);
        hull.scale.set(1.65, 1.15, 1.25);
        pauldronL.visible = true;
        pauldronR.visible = true;
        runeHalo.visible = false;
      } else if (kind === 'hex') {
        bossArmorMat.color.setHex(0x1f2937);
        bossArmorMat.emissive.setHex(0x701a75);
        bossCoreMat.color.setHex(0xe879f9);
        bossCoreMat.emissive.setHex(0xd946ef);
        hull.scale.set(1.15, 1.35, 1.0);
        pauldronL.visible = false;
        pauldronR.visible = false;
        runeHalo.visible = true;
      } else {
        bossArmorMat.color.copy(mats.pylonBody.color);
        bossArmorMat.emissive.setHex(0x1e293b);
        bossCoreMat.color.setHex(0xef4444);
        bossCoreMat.emissive.setHex(0xdc2626);
        hull.scale.set(1.45, 0.78, 1.1);
        pauldronL.visible = false;
        pauldronR.visible = false;
        runeHalo.visible = false;
      }
    }

    const baseY = 3.5 + Math.sin(elapsed * 3.4) * 0.28;
    bossGroup.position.y = THREE.MathUtils.lerp(8.2, baseY, entranceEase);
    bossGroup.position.x = Math.sin(elapsed * 1.9) * 0.6;
    // Bank into strafe and pitch aggressively forward during firing volley
    bossGroup.rotation.z = -Math.cos(elapsed * 1.9) * 0.16;
    bossGroup.rotation.x = THREE.MathUtils.damp(
      bossGroup.rotation.x,
      firing ? 0.24 : 0.05 + Math.sin(elapsed * 3.4) * 0.04,
      10,
      bDt
    );

    const eyePulse = firing ? 1.18 + Math.sin(elapsed * 38) * 0.12 : 1;
    eye.scale.setScalar(eyePulse);
    if (pauldronL.visible) {
      const heave = 0.22 + Math.sin(elapsed * 4.2) * 0.04;
      pauldronL.position.y = heave;
      pauldronR.position.y = heave;
    }

    rotorL.rotation.y = elapsed * 24;
    rotorR.rotation.y = -elapsed * 24;
    if (runeHalo.visible) {
      runeHalo.rotation.z = elapsed * 3.2;
      runeHalo.rotation.x = Math.sin(elapsed * 2) * 0.25;
    }

    warnMat.opacity = 0.28 + Math.abs(Math.sin(elapsed * 14)) * 0.45;
    const beamPulse = 0.9 + Math.sin(elapsed * 28) * 0.14;
    const stripScaleX = 0.88 + Math.sin(elapsed * 14) * 0.1;

    for (let lane = 0; lane < 3; lane++) {
      const targeted = Boolean(warningLanes[lane]);
      warnStrips[lane].visible = targeted && !firing;
      if (warnStrips[lane].visible) {
        warnStrips[lane].scale.set(stripScaleX, 1, 1);
      }
      activeBeams[lane].visible = targeted && firing;
      if (targeted && firing) {
        activeBeams[lane].scale.set(beamPulse, 1, beamPulse);
      }
    }
  };

  return {
    update,
    dispose: () => {
      scene.remove(root);
      hullGeo.dispose();
      eyeGeo.dispose();
      crestGeo.dispose();
      rotorGeo.dispose();
      crownGeo.dispose();
      pauldronGeo.dispose();
      warnGeo.dispose();
      beamGeo.dispose();
      bossArmorMat.dispose();
      bossCoreMat.dispose();
      warnMat.dispose();
    },
  };
}

export interface SpeedLinePool {
  update: (dt: number, intensity: number, colorHex: number) => void;
  dispose: () => void;
}

export function createSpeedLinePool(scene: THREE.Scene): SpeedLinePool {
  const COUNT = 26;
  const geo = new THREE.BoxGeometry(0.035, 0.035, 3.8);
  const mat = new THREE.MeshBasicMaterial({
    color: 0x84ff4d,
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
  });
  const mesh = new THREE.InstancedMesh(geo, mat, COUNT);
  mesh.frustumCulled = false;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.visible = false;
  scene.add(mesh);

  const px = new Float32Array(COUNT);
  const py = new Float32Array(COUNT);
  const pz = new Float32Array(COUNT);
  const spd = new Float32Array(COUNT);
  const dummy = new THREE.Object3D();

  const resetLine = (i: number, randomZ: boolean) => {
    const side = i % 2 === 0 ? -1 : 1;
    px[i] = side * (2.6 + Math.random() * 4.5);
    py[i] = 0.7 + Math.random() * 4.4;
    pz[i] = randomZ ? -40 + Math.random() * 48 : -38 - Math.random() * 14;
    spd[i] = 44 + Math.random() * 28;
  };

  for (let i = 0; i < COUNT; i++) {
    resetLine(i, true);
  }

  const update = (dt: number, intensity: number, colorHex: number) => {
    if (intensity <= 0.04) {
      mesh.visible = false;
      return;
    }
    mesh.visible = true;
    mat.color.setHex(colorHex);
    mat.opacity = Math.min(0.55, intensity * 0.52);

    for (let i = 0; i < COUNT; i++) {
      pz[i] += spd[i] * (0.75 + intensity * 0.85) * dt;
      if (pz[i] > 10) {
        resetLine(i, false);
      }
      dummy.position.set(px[i], py[i], pz[i]);
      dummy.scale.set(1, 1, 0.6 + intensity * 0.9);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };

  return {
    update,
    dispose: () => {
      scene.remove(mesh);
      geo.dispose();
      mat.dispose();
    },
  };
}

export interface WeatherPool {
  update: (dt: number, intensity: number) => void;
  dispose: () => void;
}

export function createWeatherPool(scene: THREE.Scene): WeatherPool {
  const COUNT = 84;
  const geo = new THREE.BoxGeometry(0.025, 0.95, 0.025);
  const mat = new THREE.MeshBasicMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  const mesh = new THREE.InstancedMesh(geo, mat, COUNT);
  mesh.frustumCulled = false;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.visible = false;
  scene.add(mesh);

  const rx = new Float32Array(COUNT);
  const ry = new Float32Array(COUNT);
  const rz = new Float32Array(COUNT);
  const rSpd = new Float32Array(COUNT);
  const dummy = new THREE.Object3D();

  const resetDrop = (i: number, randomY: boolean) => {
    rx[i] = (Math.random() - 0.5) * 14;
    ry[i] = randomY ? Math.random() * 14 : 11 + Math.random() * 5;
    rz[i] = -34 + Math.random() * 44;
    rSpd[i] = 24 + Math.random() * 14;
  };

  for (let i = 0; i < COUNT; i++) {
    resetDrop(i, true);
  }

  const update = (dt: number, intensity: number) => {
    if (intensity <= 0.03) {
      mesh.visible = false;
      return;
    }
    mesh.visible = true;
    mat.opacity = Math.min(0.45, intensity * 0.42);
    for (let i = 0; i < COUNT; i++) {
      ry[i] -= rSpd[i] * dt;
      rz[i] += 12 * dt;
      if (ry[i] < 0 || rz[i] > 12) {
        resetDrop(i, false);
      }
      dummy.position.set(rx[i], ry[i], rz[i]);
      dummy.rotation.set(0.24, 0, -0.08);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };

  return {
    update,
    dispose: () => {
      scene.remove(mesh);
      geo.dispose();
      mat.dispose();
    },
  };
}

