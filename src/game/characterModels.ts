import * as THREE from 'three';
import { GameMaterialLibrary } from './materials';

export type HeroForm =
  | 'ben'
  | 'xlr8'
  | 'diamondhead'
  | 'heatblast'
  | 'fourarms'
  | 'stinkfly'
  | 'ghostfreak'
  | 'upgrade'
  | 'wildmutt';

export type DeathCause =
  | 'hover_train'
  | 'moving_train'
  | 'low_barrier'
  | 'laser_gate'
  | 'drone'
  | 'rail_gap'
  | 'boss_laser'
  | 'saw_blade'
  | 'spike_pit'
  | 'shock_pylon';

export type DeathVariant = 0 | 1 | 2 | 3;

export interface ArticulatedHero {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  headGroup: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  extraLeftArm?: THREE.Group;
  extraRightArm?: THREE.Group;
  flameParts?: THREE.Object3D[];
  tailGroup?: THREE.Group;
  wingsGroup?: THREE.Group;
  omniRing?: THREE.Mesh;
  contactShadow: THREE.Mesh;
  dispose: () => void;
}

export interface HeroSuite {
  wrapper: THREE.Group;
  forms: Record<HeroForm, ArticulatedHero>;
  activeForm: HeroForm;
  setForm: (form: HeroForm) => void;
  setPowerVisuals: (
    opts: {
      jetpack: boolean;
      magnet: boolean;
      shield: boolean;
      multiplier: boolean;
      jumpShoes?: boolean;
      overdrive?: boolean;
      timeSlow?: boolean;
      hoverboard?: boolean;
      laserBlaster?: boolean;
      blasterRecoil?: number;
      isGrounded?: boolean;
      velY?: number;
    },
    elapsed: number
  ) => void;
  updateAnimation: (
    dt: number,
    elapsed: number,
    runSpeed: number,
    isGrounded: boolean,
    isSliding: boolean,
    isIdle: boolean,
    squashY: number,
    leanX: number,
    isFlying?: boolean,
    idlePoseTimer?: number,
    dizzyIntensity?: number,
    dizzyDir?: number,
    velY?: number,
    doubleJumpSpin?: number,
    isHoverboarding?: boolean
  ) => void;
  playTransformBurst?: (colorHex: number) => void;
  updateDeathAnimation: (
    deathElapsed: number,
    duration: number,
    fallDir: number,
    elapsed: number,
    cause?: DeathCause,
    variant?: DeathVariant
  ) => void;
  resetDeathPose: () => void;
  dispose: () => void;
}

function makeRoundedBox(w: number, h: number, d: number, r = 0.06): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const hw = w / 2 - r;
  const hh = h / 2 - r;
  shape.moveTo(-hw, -hh - r);
  shape.lineTo(hw, -hh - r);
  shape.quadraticCurveTo(hw + r, -hh - r, hw + r, -hh);
  shape.lineTo(hw + r, hh);
  shape.quadraticCurveTo(hw + r, hh + r, hw, hh + r);
  shape.lineTo(-hw, hh + r);
  shape.quadraticCurveTo(-hw - r, hh + r, -hw - r, hh);
  shape.lineTo(-hw - r, -hh);
  shape.quadraticCurveTo(-hw - r, -hh - r, -hw, -hh - r);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: d,
    bevelEnabled: true,
    bevelThickness: r * 0.65,
    bevelSize: r * 0.65,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

function buildBenModel(
  mats: GameMaterialLibrary,
  geos: THREE.BufferGeometry[],
  localMats: THREE.Material[]
): ArticulatedHero {
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    localMats.push(m);
    return m;
  };

  const skinMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf3c6a5, roughness: 0.65, metalness: 0.02 })
  );
  const hairMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x5c361e, roughness: 0.85, metalness: 0.04 })
  );
  const sleeveMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.68, metalness: 0.06 })
  );
  const cargoMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x4d5e3a, roughness: 0.82, metalness: 0.05 })
  );
  const shoeMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.2 })
  );
  const soleMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45, metalness: 0.1 })
  );
  const bezelMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.22, metalness: 0.85 })
  );

  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0.88;
  root.add(bodyPivot);

  // 1. Torso (#10 jacket with rounded silhouette + front jacket panel)
  const torsoGeo = trackGeo(makeRoundedBox(0.62, 0.72, 0.34, 0.07));
  const torsoMesh = new THREE.Mesh(torsoGeo, sleeveMat);
  torsoMesh.castShadow = true;
  torsoMesh.position.y = 0.34;
  bodyPivot.add(torsoMesh);

  const chestPanel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.68, 0.04)), mats.benJacket);
  chestPanel.position.set(0, 0.34, 0.195);
  bodyPivot.add(chestPanel);

  // 2. Neck + Jacket collar & zipper trim
  const neck = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.13, 0.16, 12)), skinMat);
  neck.position.set(0, 0.75, 0);
  bodyPivot.add(neck);

  const collar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.28, 0.13, 16)), bezelMat);
  collar.position.set(0, 0.71, 0);
  collar.castShadow = true;
  bodyPivot.add(collar);

  // 3. Head + SVG Cartoon Face + Sculpted Hair Cap & Tufts
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.80, 0);
  bodyPivot.add(headGroup);

  const headGeo = trackGeo(new THREE.BoxGeometry(0.50, 0.50, 0.48));
  const headMesh = new THREE.Mesh(headGeo, [
    skinMat,
    skinMat,
    hairMat,
    skinMat,
    mats.benFace,
    hairMat,
  ]);
  headMesh.position.y = 0.26;
  headMesh.castShadow = true;
  headGroup.add(headMesh);

  // Side hair locks & ear silhouettes
  const earGeo = trackGeo(new THREE.SphereGeometry(0.065, 8, 8));
  [-0.26, 0.26].forEach((ex) => {
    const ear = new THREE.Mesh(earGeo, skinMat);
    ear.position.set(ex, 0.24, 0);
    headGroup.add(ear);
  });

  const hairCrown = new THREE.Mesh(trackGeo(makeRoundedBox(0.53, 0.14, 0.50, 0.04)), hairMat);
  hairCrown.position.set(0, 0.49, -0.02);
  hairCrown.castShadow = true;
  headGroup.add(hairCrown);

  // Hair spiky tufts (5 parts)
  const spikeGeo = trackGeo(new THREE.ConeGeometry(0.13, 0.28, 6));
  const spikeOffsets: [number, number, number, number, number][] = [
    [0, 0.60, -0.02, -0.25, 0],
    [-0.17, 0.55, 0.06, 0.15, 0.48],
    [0.18, 0.55, 0.05, 0.1, -0.5],
    [-0.1, 0.57, -0.18, -0.55, 0.2],
    [0.12, 0.56, -0.18, -0.55, -0.2],
  ];
  spikeOffsets.forEach(([x, y, z, rx, rz]) => {
    const spike = new THREE.Mesh(spikeGeo, hairMat);
    spike.position.set(x, y, z);
    spike.rotation.set(rx, 0, rz);
    spike.castShadow = true;
    headGroup.add(spike);
  });

  // 4. Left Arm + Detailed Omnitrix Gauntlet!
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.42, 0.62, 0);
  bodyPivot.add(leftArm);

  const shoulderGeo = trackGeo(new THREE.SphereGeometry(0.13, 10, 10));
  const lShoulder = new THREE.Mesh(shoulderGeo, sleeveMat);
  leftArm.add(lShoulder);

  const armUpperGeo = trackGeo(new THREE.CapsuleGeometry(0.105, 0.36, 6, 10));
  const lArmMesh = new THREE.Mesh(armUpperGeo, sleeveMat);
  lArmMesh.position.y = -0.22;
  lArmMesh.castShadow = true;
  leftArm.add(lArmMesh);

  const handGeo = trackGeo(new THREE.SphereGeometry(0.11, 10, 10));
  const lHand = new THREE.Mesh(handGeo, skinMat);
  lHand.position.y = -0.49;
  leftArm.add(lHand);

  // Omnitrix Wrist Device (metallic cuff + glowing collar ring + SVG dial face)
  const watchCuff = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.135, 0.135, 0.15, 16)), bezelMat);
  watchCuff.position.y = -0.36;
  watchCuff.castShadow = true;
  leftArm.add(watchCuff);

  const watchGlowRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.138, 0.018, 8, 20)), mats.heroAccentGlow);
  watchGlowRing.rotation.x = Math.PI / 2;
  watchGlowRing.position.y = -0.36;
  leftArm.add(watchGlowRing);

  const dialFace = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.105, 0.105, 0.045, 18)), mats.omnitrixDial);
  dialFace.position.set(-0.115, -0.36, 0.02);
  dialFace.rotation.z = Math.PI / 2;
  leftArm.add(dialFace);

  // 5. Right Arm
  const rightArm = new THREE.Group();
  rightArm.position.set(0.42, 0.62, 0);
  bodyPivot.add(rightArm);

  const rShoulder = new THREE.Mesh(shoulderGeo, sleeveMat);
  rightArm.add(rShoulder);

  const rArmMesh = new THREE.Mesh(armUpperGeo, sleeveMat);
  rArmMesh.position.y = -0.22;
  rArmMesh.castShadow = true;
  rightArm.add(rArmMesh);

  const rHand = new THREE.Mesh(handGeo, skinMat);
  rHand.position.y = -0.49;
  rightArm.add(rHand);

  // 6. Left & Right Legs + Cargo Pockets + Sneakers with glowing heel strip
  const legGeo = trackGeo(new THREE.CapsuleGeometry(0.13, 0.48, 6, 10));
  const pocketGeo = trackGeo(new THREE.BoxGeometry(0.08, 0.18, 0.18));
  const shoeGeo = trackGeo(makeRoundedBox(0.26, 0.15, 0.40, 0.04));
  const soleGeo = trackGeo(new THREE.BoxGeometry(0.28, 0.05, 0.42));
  const heelTrimGeo = trackGeo(new THREE.BoxGeometry(0.27, 0.04, 0.08));

  const buildLeg = (x: number): THREE.Group => {
    const leg = new THREE.Group();
    leg.position.set(x, -0.02, 0);
    const legMesh = new THREE.Mesh(legGeo, cargoMat);
    legMesh.position.y = -0.36;
    legMesh.castShadow = true;
    leg.add(legMesh);

    const pocket = new THREE.Mesh(pocketGeo, cargoMat);
    pocket.position.set(x < 0 ? -0.12 : 0.12, -0.32, 0.02);
    leg.add(pocket);

    const shoe = new THREE.Mesh(shoeGeo, shoeMat);
    shoe.position.set(0, -0.74, 0.07);
    shoe.castShadow = true;
    leg.add(shoe);

    const sole = new THREE.Mesh(soleGeo, soleMat);
    sole.position.set(0, -0.82, 0.07);
    leg.add(sole);

    const heelTrim = new THREE.Mesh(heelTrimGeo, mats.heroAccentGlow);
    heelTrim.position.set(0, -0.76, -0.12);
    leg.add(heelTrim);

    bodyPivot.add(leg);
    return leg;
  };

  const leftLeg = buildLeg(-0.17);
  const rightLeg = buildLeg(0.17);

  // Waist belt + metallic buckle
  const belt = new THREE.Mesh(torsoGeo, bezelMat);
  belt.scale.set(1.03, 0.15, 1.08);
  belt.position.y = 0.02;
  bodyPivot.add(belt);

  const beltBuckle = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.16, 0.11, 0.06)), mats.heroAccentGlow);
  beltBuckle.position.set(0, 0.02, 0.21);
  bodyPivot.add(beltBuckle);

  // Ground contact shadow
  const contactShadow = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.4, 1.4)), mats.contactShadow);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.02;
  root.add(contactShadow);

  return {
    root,
    bodyPivot,
    headGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    omniRing: dialFace,
    contactShadow,
    dispose: () => {},
  };
}

function buildXlr8Model(
  mats: GameMaterialLibrary,
  geos: THREE.BufferGeometry[],
  localMats: THREE.Material[]
): ArticulatedHero {
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    localMats.push(m);
    return m;
  };

  const armorBlack = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.25, metalness: 0.72 })
  );
  const cyberBlue = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.35, metalness: 0.45 })
  );
  const visorCyan = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.8,
      roughness: 0.1,
      metalness: 0.9,
    })
  );
  const wheelMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.2, metalness: 0.9 })
  );

  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0.94;
  root.add(bodyPivot);

  // Aerodynamic forward-leaning torso
  const torso = new THREE.Mesh(trackGeo(makeRoundedBox(0.54, 0.72, 0.34, 0.08)), armorBlack);
  torso.position.y = 0.36;
  torso.rotation.x = 0.18;
  torso.castShadow = true;
  bodyPivot.add(torso);

  // Chest stripe + Omnitrix Core badge
  const stripe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.62, 0.37)), cyberBlue);
  stripe.position.set(0, 0.36, 0);
  stripe.rotation.x = 0.18;
  bodyPivot.add(stripe);

  const chestDial = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.12, 0.12, 0.05, 18)), mats.omnitrixDial);
  chestDial.rotation.x = Math.PI / 2 + 0.18;
  chestDial.position.set(0, 0.44, 0.19);
  bodyPivot.add(chestDial);

  // Spiked Aerodynamic Helmet + Visor
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.78, 0.08);
  bodyPivot.add(headGroup);

  const helmet = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.28, 0.85, 8)), armorBlack);
  helmet.rotation.x = -Math.PI / 2 - 0.18;
  helmet.position.set(0, 0.22, -0.15);
  helmet.castShadow = true;
  headGroup.add(helmet);

  const visor = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.24, 14, 12)), visorCyan);
  visor.scale.set(1.0, 0.78, 1.15);
  visor.position.set(0, 0.22, 0.1);
  headGroup.add(visor);

  // Arms with articulated cyber cuffs & claw tips
  const armGeo = trackGeo(new THREE.CapsuleGeometry(0.085, 0.42, 6, 10));
  const clawGeo = trackGeo(new THREE.ConeGeometry(0.07, 0.22, 5));
  const buildXlr8Arm = (x: number) => {
    const arm = new THREE.Group();
    arm.position.set(x, 0.6, 0.04);
    const mesh = new THREE.Mesh(armGeo, cyberBlue);
    mesh.position.y = -0.22;
    mesh.castShadow = true;
    arm.add(mesh);
    const claw = new THREE.Mesh(clawGeo, visorCyan);
    claw.rotation.x = Math.PI;
    claw.position.set(0, -0.52, 0.04);
    arm.add(claw);
    bodyPivot.add(arm);
    return arm;
  };
  const leftArm = buildXlr8Arm(-0.35);
  const rightArm = buildXlr8Arm(0.35);

  // Legs + Kinetic Wheel Spheres with cyan speed rings
  const legGeo = trackGeo(new THREE.CapsuleGeometry(0.11, 0.52, 6, 10));
  const wheelGeo = trackGeo(new THREE.SphereGeometry(0.16, 14, 14));
  const wheelRingGeo = trackGeo(new THREE.TorusGeometry(0.17, 0.022, 8, 18));

  const makeXlr8Leg = (x: number) => {
    const leg = new THREE.Group();
    leg.position.set(x, 0, 0);
    const l = new THREE.Mesh(legGeo, armorBlack);
    l.position.y = -0.36;
    l.castShadow = true;
    leg.add(l);

    const w = new THREE.Mesh(wheelGeo, wheelMat);
    w.position.set(0, -0.76, 0.04);
    w.castShadow = true;
    leg.add(w);

    const ring = new THREE.Mesh(wheelRingGeo, visorCyan);
    ring.rotation.y = Math.PI / 2;
    ring.position.set(0, -0.76, 0.04);
    leg.add(ring);

    bodyPivot.add(leg);
    return leg;
  };
  const leftLeg = makeXlr8Leg(-0.16);
  const rightLeg = makeXlr8Leg(0.16);

  // Segmented Raptor Tail (TubeGeometry)
  const tailGroup = new THREE.Group();
  tailGroup.position.set(0, 0.14, -0.15);
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, -0.05, -0.45),
    new THREE.Vector3(0, 0.12, -0.95),
    new THREE.Vector3(0, 0.25, -1.35),
  ]);
  const tailGeo = trackGeo(new THREE.TubeGeometry(tailCurve, 14, 0.11, 8, false));
  const tailMesh = new THREE.Mesh(tailGeo, armorBlack);
  tailMesh.castShadow = true;
  tailGroup.add(tailMesh);
  bodyPivot.add(tailGroup);

  const contactShadow = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.5, 1.5)), mats.contactShadow);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.02;
  root.add(contactShadow);

  return {
    root,
    bodyPivot,
    headGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    tailGroup,
    omniRing: chestDial,
    contactShadow,
    dispose: () => {},
  };
}

function buildDiamondheadModel(
  mats: GameMaterialLibrary,
  geos: THREE.BufferGeometry[],
  localMats: THREE.Material[]
): ArticulatedHero {
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    localMats.push(m);
    return m;
  };

  const crystalMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x2dd4bf,
      emissive: 0x0f766e,
      emissiveIntensity: 0.35,
      roughness: 0.14,
      metalness: 0.25,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      flatShading: true,
    })
  );
  const suitBlack = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5, metalness: 0.4 })
  );
  const suitWhite = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4, metalness: 0.2 })
  );

  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0.94;
  root.add(bodyPivot);

  // Broad muscular Petrosapien torso
  const torso = new THREE.Mesh(trackGeo(makeRoundedBox(0.84, 0.84, 0.44, 0.06)), suitBlack);
  torso.position.y = 0.4;
  torso.castShadow = true;
  bodyPivot.add(torso);

  const chestPlate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 0.72, 0.47)), suitWhite);
  chestPlate.position.set(0.12, 0.4, 0);
  bodyPivot.add(chestPlate);

  const chestDial = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.14, 0.06, 18)), mats.omnitrixDial);
  chestDial.rotation.x = Math.PI / 2;
  chestDial.position.set(0, 0.5, 0.25);
  bodyPivot.add(chestDial);

  // Back Crystal Shards (4 jagged prisms)
  const shardGeo = trackGeo(new THREE.ConeGeometry(0.15, 0.65, 5));
  [
    [-0.24, 0.85, -0.22, -0.45, 0.28],
    [0.24, 0.85, -0.22, -0.45, -0.28],
    [-0.14, 0.55, -0.28, -0.85, 0.18],
    [0.14, 0.55, -0.28, -0.85, -0.18],
  ].forEach(([x, y, z, rx, rz]) => {
    const shard = new THREE.Mesh(shardGeo, crystalMat);
    shard.position.set(x, y, z);
    shard.rotation.set(rx, 0, rz);
    shard.castShadow = true;
    bodyPivot.add(shard);
  });

  // Faceted Crystal Head
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.88, 0);
  bodyPivot.add(headGroup);

  const headCrystal = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.32, 0)), crystalMat);
  headCrystal.scale.set(0.95, 1.35, 0.95);
  headCrystal.position.y = 0.28;
  headCrystal.castShadow = true;
  headGroup.add(headCrystal);

  const headCrest = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.13, 0.36, 5)), crystalMat);
  headCrest.position.set(0, 0.64, -0.04);
  headCrest.rotation.x = -0.35;
  headGroup.add(headCrest);

  // Heavy Crystal Forearms + shoulder shards & wrist crystal blades
  const armGeo = trackGeo(new THREE.CylinderGeometry(0.16, 0.12, 0.56, 6));
  const shoulderCrystalGeo = trackGeo(new THREE.OctahedronGeometry(0.18, 0));
  const bladeGeo = trackGeo(new THREE.ConeGeometry(0.10, 0.34, 5));
  const buildCrystalArm = (x: number, dir: number) => {
    const arm = new THREE.Group();
    arm.position.set(x, 0.72, 0);
    const pauldron = new THREE.Mesh(shoulderCrystalGeo, crystalMat);
    pauldron.position.set(dir * 0.06, 0.06, 0);
    arm.add(pauldron);
    const limb = new THREE.Mesh(armGeo, crystalMat);
    limb.position.y = -0.26;
    limb.castShadow = true;
    arm.add(limb);
    const blade = new THREE.Mesh(bladeGeo, crystalMat);
    blade.rotation.x = Math.PI;
    blade.position.set(dir * 0.06, -0.58, 0.06);
    arm.add(blade);
    bodyPivot.add(arm);
    return arm;
  };
  const leftArm = buildCrystalArm(-0.56, -1);
  const rightArm = buildCrystalArm(0.56, 1);

  // Crystal Legs
  const legGeo = trackGeo(new THREE.CylinderGeometry(0.17, 0.14, 0.72, 6));
  const makeCrystalLeg = (x: number) => {
    const leg = new THREE.Group();
    leg.position.set(x, 0, 0);
    const l = new THREE.Mesh(legGeo, crystalMat);
    l.position.y = -0.4;
    l.castShadow = true;
    leg.add(l);
    bodyPivot.add(leg);
    return leg;
  };
  const leftLeg = makeCrystalLeg(-0.22);
  const rightLeg = makeCrystalLeg(0.22);

  const contactShadow = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.75, 1.75)), mats.contactShadow);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.02;
  root.add(contactShadow);

  return {
    root,
    bodyPivot,
    headGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    omniRing: chestDial,
    contactShadow,
    dispose: () => {},
  };
}

function buildHeatblastModel(
  mats: GameMaterialLibrary,
  geos: THREE.BufferGeometry[],
  localMats: THREE.Material[]
): ArticulatedHero {
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    localMats.push(m);
    return m;
  };

  const magmaCrust = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x450a0a, roughness: 0.78, metalness: 0.25 })
  );
  const lavaGlow = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xea580c,
      emissiveIntensity: 1.5,
      roughness: 0.2,
      metalness: 0.1,
    })
  );
  const solarCore = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xfacc15,
      emissiveIntensity: 1.85,
      roughness: 0.15,
    })
  );

  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0.92;
  root.add(bodyPivot);

  const torso = new THREE.Mesh(trackGeo(makeRoundedBox(0.68, 0.76, 0.38, 0.07)), magmaCrust);
  torso.position.y = 0.38;
  torso.castShadow = true;
  bodyPivot.add(torso);

  const chestLava = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 0.54, 0.41)), lavaGlow);
  chestLava.position.set(0, 0.38, 0);
  bodyPivot.add(chestLava);

  const chestDial = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.13, 0.13, 0.06, 18)), mats.omnitrixDial);
  chestDial.rotation.x = Math.PI / 2;
  chestDial.position.set(0, 0.46, 0.22);
  bodyPivot.add(chestDial);

  // Fiery Head + Flame Crown
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.82, 0);
  bodyPivot.add(headGroup);

  const headRock = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.28, 0)), magmaCrust);
  headRock.position.y = 0.26;
  headRock.castShadow = true;
  headGroup.add(headRock);

  const visorFlame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.36, 0.14, 0.28)), solarCore);
  visorFlame.position.set(0, 0.28, 0.12);
  headGroup.add(visorFlame);

  const flameParts: THREE.Object3D[] = [];
  const crownGeo = trackGeo(new THREE.ConeGeometry(0.16, 0.46, 7));
  [
    [0, 0.62, 0, 0, 0],
    [-0.14, 0.56, -0.04, -0.25, 0.3],
    [0.14, 0.56, -0.04, -0.25, -0.3],
  ].forEach(([fx, fy, fz, rx, rz]) => {
    const f = new THREE.Mesh(crownGeo, solarCore);
    f.position.set(fx, fy, fz);
    f.rotation.set(rx, 0, rz);
    headGroup.add(f);
    flameParts.push(f);
  });

  // Magma shoulder pads + arms
  const shoulderGeo = trackGeo(new THREE.OctahedronGeometry(0.22, 0));
  const armGeo = trackGeo(new THREE.CapsuleGeometry(0.11, 0.42, 6, 10));
  const buildArm = (x: number, dir: number) => {
    const arm = new THREE.Group();
    arm.position.set(x, 0.66, 0);
    const pad = new THREE.Mesh(shoulderGeo, lavaGlow);
    pad.position.set(dir * 0.04, 0.04, 0);
    arm.add(pad);
    const limb = new THREE.Mesh(armGeo, magmaCrust);
    limb.position.y = -0.24;
    limb.castShadow = true;
    arm.add(limb);
    const fist = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.13, 10, 10)), solarCore);
    fist.position.y = -0.52;
    arm.add(fist);
    flameParts.push(fist);
    bodyPivot.add(arm);
    return arm;
  };
  const leftArm = buildArm(-0.46, -1);
  const rightArm = buildArm(0.46, 1);

  const legGeo = trackGeo(new THREE.CapsuleGeometry(0.13, 0.5, 6, 10));
  const bootGeo = trackGeo(makeRoundedBox(0.26, 0.16, 0.36, 0.04));
  const buildLeg = (x: number) => {
    const leg = new THREE.Group();
    leg.position.set(x, 0, 0);
    const l = new THREE.Mesh(legGeo, magmaCrust);
    l.position.y = -0.36;
    l.castShadow = true;
    leg.add(l);
    const foot = new THREE.Mesh(bootGeo, lavaGlow);
    foot.position.set(0, -0.76, 0.04);
    leg.add(foot);
    bodyPivot.add(leg);
    return leg;
  };
  const leftLeg = buildLeg(-0.18);
  const rightLeg = buildLeg(0.18);

  const contactShadow = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.5, 1.5)), mats.contactShadow);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.02;
  root.add(contactShadow);

  return {
    root,
    bodyPivot,
    headGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    flameParts,
    omniRing: chestDial,
    contactShadow,
    dispose: () => {},
  };
}

function buildFourArmsModel(
  mats: GameMaterialLibrary,
  geos: THREE.BufferGeometry[],
  localMats: THREE.Material[]
): ArticulatedHero {
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    localMats.push(m);
    return m;
  };

  const redSkin = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.52, metalness: 0.12 })
  );
  const darkSuit = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45, metalness: 0.35 })
  );
  const whiteStripe = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4, metalness: 0.15 })
  );
  const goldEye = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xeab308,
      emissiveIntensity: 1.1,
      roughness: 0.2,
    })
  );

  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0.98;
  root.add(bodyPivot);

  // Broad muscular Tetramand torso
  const torso = new THREE.Mesh(trackGeo(makeRoundedBox(0.92, 0.9, 0.48, 0.08)), redSkin);
  torso.position.y = 0.44;
  torso.castShadow = true;
  bodyPivot.add(torso);

  const shirtStripe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.88, 0.51)), whiteStripe);
  shirtStripe.position.set(0, 0.44, 0);
  bodyPivot.add(shirtStripe);

  const belt = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.94, 0.16, 0.52)), darkSuit);
  belt.position.set(0, 0.04, 0);
  bodyPivot.add(belt);

  const chestDial = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.14, 0.06, 18)), mats.omnitrixDial);
  chestDial.rotation.x = Math.PI / 2;
  chestDial.position.set(0, 0.56, 0.27);
  bodyPivot.add(chestDial);

  // Head + 4 Golden Eyes + Black Crest
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.92, 0);
  bodyPivot.add(headGroup);

  const headMesh = new THREE.Mesh(trackGeo(makeRoundedBox(0.48, 0.5, 0.44, 0.08)), redSkin);
  headMesh.position.y = 0.24;
  headMesh.castShadow = true;
  headGroup.add(headMesh);

  const mohawk = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.1, 0.18, 0.46)), darkSuit);
  mohawk.position.set(0, 0.52, -0.02);
  headGroup.add(mohawk);

  const eyeGeo = trackGeo(new THREE.BoxGeometry(0.08, 0.05, 0.04));
  [
    [-0.11, 0.3, 0.23],
    [0.11, 0.3, 0.23],
    [-0.1, 0.21, 0.23],
    [0.1, 0.21, 0.23],
  ].forEach(([ex, ey, ez]) => {
    const eye = new THREE.Mesh(eyeGeo, goldEye);
    eye.position.set(ex, ey, ez);
    headGroup.add(eye);
  });

  // Four Articulated Arms!
  const upperArmGeo = trackGeo(new THREE.CapsuleGeometry(0.135, 0.44, 6, 10));
  const gauntletGeo = trackGeo(new THREE.CylinderGeometry(0.15, 0.14, 0.22, 10));
  const fistGeo = trackGeo(new THREE.SphereGeometry(0.15, 10, 10));

  const buildFourArm = (x: number, y: number, z: number) => {
    const arm = new THREE.Group();
    arm.position.set(x, y, z);
    const limb = new THREE.Mesh(upperArmGeo, redSkin);
    limb.position.y = -0.24;
    limb.castShadow = true;
    arm.add(limb);
    const cuff = new THREE.Mesh(gauntletGeo, darkSuit);
    cuff.position.y = -0.4;
    arm.add(cuff);
    const fist = new THREE.Mesh(fistGeo, redSkin);
    fist.position.y = -0.54;
    arm.add(fist);
    bodyPivot.add(arm);
    return arm;
  };

  const leftArm = buildFourArm(-0.58, 0.8, 0.02);
  const rightArm = buildFourArm(0.58, 0.8, 0.02);
  const extraLeftArm = buildFourArm(-0.54, 0.44, -0.06);
  const extraRightArm = buildFourArm(0.54, 0.44, -0.06);

  // Heavy Legs
  const legGeo = trackGeo(new THREE.CapsuleGeometry(0.16, 0.5, 6, 10));
  const bootGeo = trackGeo(makeRoundedBox(0.3, 0.2, 0.42, 0.05));
  const buildLeg = (x: number) => {
    const leg = new THREE.Group();
    leg.position.set(x, -0.02, 0);
    const pants = new THREE.Mesh(legGeo, darkSuit);
    pants.position.y = -0.36;
    pants.castShadow = true;
    leg.add(pants);
    const boot = new THREE.Mesh(bootGeo, darkSuit);
    boot.position.set(0, -0.78, 0.06);
    leg.add(boot);
    bodyPivot.add(leg);
    return leg;
  };
  const leftLeg = buildLeg(-0.24);
  const rightLeg = buildLeg(0.24);

  const contactShadow = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.85, 1.85)), mats.contactShadow);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.02;
  root.add(contactShadow);

  return {
    root,
    bodyPivot,
    headGroup,
    leftArm,
    rightArm,
    extraLeftArm,
    extraRightArm,
    leftLeg,
    rightLeg,
    omniRing: chestDial,
    contactShadow,
    dispose: () => {},
  };
}

function buildStinkflyModel(
  mats: GameMaterialLibrary,
  geos: THREE.BufferGeometry[],
  localMats: THREE.Material[]
): ArticulatedHero {
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    localMats.push(m);
    return m;
  };

  const chitinMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.48, metalness: 0.12 }));
  const suitMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45, metalness: 0.2 }));
  const wingMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd9f99d,
      emissive: 0x65a30d,
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0.72,
      roughness: 0.2,
      side: THREE.DoubleSide,
    })
  );
  const eyeMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xeab308, emissiveIntensity: 1.25 })
  );

  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0.94;
  root.add(bodyPivot);

  const torso = new THREE.Mesh(trackGeo(makeRoundedBox(0.54, 0.74, 0.38, 0.08)), chitinMat);
  torso.position.y = 0.34;
  torso.castShadow = true;
  bodyPivot.add(torso);

  const stripe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.72, 0.4)), suitMat);
  stripe.position.set(0, 0.34, 0);
  bodyPivot.add(stripe);

  const chestDial = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.12, 0.12, 0.06, 16)), mats.omnitrixDial);
  chestDial.rotation.x = Math.PI / 2;
  chestDial.position.set(0, 0.42, 0.22);
  bodyPivot.add(chestDial);

  const wingsGroup = new THREE.Group();
  wingsGroup.position.set(0, 0.56, -0.2);
  [-1, 1].forEach((side) => {
    const upperWing = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.95, 0.04, 0.34)), wingMat);
    upperWing.position.set(side * 0.55, 0.12, -0.18);
    upperWing.rotation.set(-0.22, side * -0.28, side * 0.25);
    wingsGroup.add(upperWing);
    const lowerWing = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.7, 0.035, 0.24)), wingMat);
    lowerWing.position.set(side * 0.42, -0.06, -0.16);
    lowerWing.rotation.set(-0.18, side * -0.22, side * -0.15);
    wingsGroup.add(lowerWing);
  });
  bodyPivot.add(wingsGroup);

  const tailGroup = new THREE.Group();
  tailGroup.position.set(0, 0.08, -0.22);
  const stinger = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.12, 0.78, 10)), suitMat);
  stinger.rotation.x = -Math.PI * 0.62;
  stinger.position.set(0, 0.05, -0.32);
  tailGroup.add(stinger);
  bodyPivot.add(tailGroup);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.86, 0.05);
  const headMesh = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.24, 14, 12)), chitinMat);
  headMesh.scale.set(0.95, 0.88, 1.25);
  headGroup.add(headMesh);
  [-0.18, -0.09, 0.09, 0.18].forEach((ex, i) => {
    const stalk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.025, 0.025, 0.16, 8)), chitinMat);
    stalk.position.set(ex, 0.16 + (i === 1 || i === 2 ? 0.04 : 0), 0.14);
    stalk.rotation.z = -ex * 1.4;
    headGroup.add(stalk);
    const optic = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.062, 10, 10)), eyeMat);
    optic.position.set(ex * 1.15, 0.23 + (i === 1 || i === 2 ? 0.05 : 0), 0.18);
    headGroup.add(optic);
  });
  bodyPivot.add(headGroup);

  const armGeo = trackGeo(new THREE.CylinderGeometry(0.075, 0.065, 0.56, 10));
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.34, 0.62, 0);
  const lArmM = new THREE.Mesh(armGeo, chitinMat);
  lArmM.position.y = -0.26;
  leftArm.add(lArmM);
  bodyPivot.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.34, 0.62, 0);
  const rArmM = new THREE.Mesh(armGeo, chitinMat);
  rArmM.position.y = -0.26;
  rightArm.add(rArmM);
  bodyPivot.add(rightArm);

  const legGeo = trackGeo(new THREE.CylinderGeometry(0.095, 0.075, 0.72, 10));
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.17, 0.02, 0);
  const lLegM = new THREE.Mesh(legGeo, suitMat);
  lLegM.position.y = -0.36;
  leftLeg.add(lLegM);
  bodyPivot.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.17, 0.02, 0);
  const rLegM = new THREE.Mesh(legGeo, suitMat);
  rLegM.position.y = -0.36;
  rightLeg.add(rLegM);
  bodyPivot.add(rightLeg);

  const contactShadow = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.5, 1.5)), mats.contactShadow);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.02;
  root.add(contactShadow);

  return {
    root,
    bodyPivot,
    headGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    wingsGroup,
    tailGroup,
    omniRing: chestDial,
    contactShadow,
    dispose: () => {},
  };
}

function buildGhostfreakModel(
  mats: GameMaterialLibrary,
  geos: THREE.BufferGeometry[],
  localMats: THREE.Material[]
): ArticulatedHero {
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    localMats.push(m);
    return m;
  };

  const shroudMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      emissive: 0x3b0764,
      emissiveIntensity: 0.25,
      transparent: true,
      opacity: 0.86,
      roughness: 0.55,
    })
  );
  const seamMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.45 }));
  const eyeMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe879f9, emissive: 0xc026d3, emissiveIntensity: 1.8 })
  );

  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0.94;
  root.add(bodyPivot);

  const torso = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.38, 0.78, 14)), shroudMat);
  torso.position.y = 0.34;
  bodyPivot.add(torso);

  const seamLine = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.76, 0.42)), seamMat);
  seamLine.position.set(0.06, 0.34, 0.04);
  bodyPivot.add(seamLine);

  const chestDial = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 16)), mats.omnitrixDial);
  chestDial.rotation.x = Math.PI / 2;
  chestDial.position.set(-0.08, 0.38, 0.25);
  bodyPivot.add(chestDial);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.88, 0.04);
  const skull = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.25, 14, 14)), shroudMat);
  skull.scale.set(0.95, 1.15, 1.05);
  headGroup.add(skull);
  const eyeTrack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.07, 0.08)), seamMat);
  eyeTrack.position.set(0, 0.02, 0.21);
  eyeTrack.rotation.z = 0.22;
  headGroup.add(eyeTrack);
  const singleEye = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.065, 10, 10)), eyeMat);
  singleEye.position.set(0.05, 0.03, 0.24);
  headGroup.add(singleEye);
  bodyPivot.add(headGroup);

  const tailGroup = new THREE.Group();
  tailGroup.position.set(0, -0.05, -0.05);
  const wisp = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.26, 0.76, 12)), shroudMat);
  wisp.rotation.x = Math.PI * 0.9;
  wisp.position.set(0, -0.28, -0.14);
  tailGroup.add(wisp);
  bodyPivot.add(tailGroup);

  const armGeo = trackGeo(new THREE.CylinderGeometry(0.08, 0.045, 0.62, 10));
  const clawGeo = trackGeo(new THREE.ConeGeometry(0.045, 0.18, 6));
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.36, 0.62, 0);
  const lArmM = new THREE.Mesh(armGeo, shroudMat);
  lArmM.position.y = -0.28;
  leftArm.add(lArmM);
  const lClaw = new THREE.Mesh(clawGeo, seamMat);
  lClaw.rotation.x = Math.PI;
  lClaw.position.y = -0.64;
  leftArm.add(lClaw);
  bodyPivot.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.36, 0.62, 0);
  const rArmM = new THREE.Mesh(armGeo, shroudMat);
  rArmM.position.y = -0.28;
  rightArm.add(rArmM);
  const rClaw = new THREE.Mesh(clawGeo, seamMat);
  rClaw.rotation.x = Math.PI;
  rClaw.position.y = -0.64;
  rightArm.add(rClaw);
  bodyPivot.add(rightArm);

  const legGeo = trackGeo(new THREE.CylinderGeometry(0.11, 0.05, 0.65, 10));
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.14, 0.02, 0);
  const lLegM = new THREE.Mesh(legGeo, shroudMat);
  lLegM.position.y = -0.32;
  leftLeg.add(lLegM);
  bodyPivot.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.14, 0.02, 0);
  const rLegM = new THREE.Mesh(legGeo, shroudMat);
  rLegM.position.y = -0.32;
  rightLeg.add(rLegM);
  bodyPivot.add(rightLeg);

  const contactShadow = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.3, 1.3)), mats.contactShadow);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.02;
  root.add(contactShadow);

  return {
    root,
    bodyPivot,
    headGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    tailGroup,
    omniRing: chestDial,
    contactShadow,
    dispose: () => {},
  };
}

function buildUpgradeModel(
  mats: GameMaterialLibrary,
  geos: THREE.BufferGeometry[],
  localMats: THREE.Material[]
): ArticulatedHero {
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    localMats.push(m);
    return m;
  };

  const mechBlack = trackMat(new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.25, metalness: 0.72 }));
  const circuitGreen = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x4ade80,
      emissive: 0x22c55e,
      emissiveIntensity: 1.35,
      roughness: 0.2,
    })
  );
  const coreWhite = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 }));

  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0.94;
  root.add(bodyPivot);

  const torso = new THREE.Mesh(trackGeo(makeRoundedBox(0.58, 0.76, 0.34, 0.07)), mechBlack);
  torso.position.y = 0.34;
  torso.castShadow = true;
  bodyPivot.add(torso);

  const circuitV = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.1, 0.36)), circuitGreen);
  circuitV.position.set(0, 0.44, 0);
  bodyPivot.add(circuitV);

  const bellyPlate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.44, 0.44, 0.05)), coreWhite);
  bellyPlate.position.set(0, 0.24, 0.18);
  bodyPivot.add(bellyPlate);

  const chestDial = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.12, 0.12, 0.06, 16)), mats.omnitrixDial);
  chestDial.rotation.x = Math.PI / 2;
  chestDial.position.set(0, 0.44, 0.22);
  bodyPivot.add(chestDial);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.88, 0);
  const headMesh = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.24, 16, 14)), mechBlack);
  headMesh.scale.set(0.95, 1.05, 0.95);
  headGroup.add(headMesh);
  const eyeRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.11, 0.032, 8, 22)), circuitGreen);
  eyeRing.position.set(0, 0.02, 0.21);
  headGroup.add(eyeRing);
  bodyPivot.add(headGroup);

  const armGeo = trackGeo(new THREE.CylinderGeometry(0.1, 0.085, 0.62, 10));
  const bandGeo = trackGeo(new THREE.TorusGeometry(0.095, 0.02, 8, 16));
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.39, 0.62, 0);
  const lArmM = new THREE.Mesh(armGeo, mechBlack);
  lArmM.position.y = -0.28;
  leftArm.add(lArmM);
  const lBand = new THREE.Mesh(bandGeo, circuitGreen);
  lBand.rotation.x = Math.PI / 2;
  lBand.position.y = -0.4;
  leftArm.add(lBand);
  bodyPivot.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.39, 0.62, 0);
  const rArmM = new THREE.Mesh(armGeo, mechBlack);
  rArmM.position.y = -0.28;
  rightArm.add(rArmM);
  const rBand = new THREE.Mesh(bandGeo, circuitGreen);
  rBand.rotation.x = Math.PI / 2;
  rBand.position.y = -0.4;
  rightArm.add(rBand);
  bodyPivot.add(rightArm);

  const legGeo = trackGeo(new THREE.CylinderGeometry(0.115, 0.09, 0.74, 10));
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.18, 0.02, 0);
  const lLegM = new THREE.Mesh(legGeo, mechBlack);
  lLegM.position.y = -0.36;
  leftLeg.add(lLegM);
  const lLegStripe = new THREE.Mesh(bandGeo, circuitGreen);
  lLegStripe.rotation.x = Math.PI / 2;
  lLegStripe.position.y = -0.42;
  leftLeg.add(lLegStripe);
  bodyPivot.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.18, 0.02, 0);
  const rLegM = new THREE.Mesh(legGeo, mechBlack);
  rLegM.position.y = -0.36;
  rightLeg.add(rLegM);
  const rLegStripe = new THREE.Mesh(bandGeo, circuitGreen);
  rLegStripe.rotation.x = Math.PI / 2;
  rLegStripe.position.y = -0.42;
  rightLeg.add(rLegStripe);
  bodyPivot.add(rightLeg);

  const contactShadow = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.5, 1.5)), mats.contactShadow);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.02;
  root.add(contactShadow);

  return {
    root,
    bodyPivot,
    headGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    omniRing: chestDial,
    contactShadow,
    dispose: () => {},
  };
}

function buildWildmuttModel(
  mats: GameMaterialLibrary,
  geos: THREE.BufferGeometry[],
  localMats: THREE.Material[]
): ArticulatedHero {
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    localMats.push(m);
    return m;
  };

  const furMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.78, metalness: 0.06 }));
  const maneMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.85 }));
  const cuffMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.65 }));
  const fangMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 }));

  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0.94;
  root.add(bodyPivot);

  const torso = new THREE.Mesh(trackGeo(makeRoundedBox(0.76, 0.72, 0.48, 0.1)), furMat);
  torso.position.y = 0.34;
  torso.castShadow = true;
  bodyPivot.add(torso);

  const mane = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.68, 0.36, 0.5)), maneMat);
  mane.position.set(0, 0.62, 0);
  bodyPivot.add(mane);

  const collarBadge = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.13, 0.13, 0.06, 16)), mats.omnitrixDial);
  collarBadge.rotation.z = Math.PI / 2;
  collarBadge.position.set(-0.4, 0.56, 0.05);
  bodyPivot.add(collarBadge);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.82, 0.18);
  const snout = new THREE.Mesh(trackGeo(makeRoundedBox(0.46, 0.34, 0.54, 0.09)), furMat);
  headGroup.add(snout);
  [-0.24, 0.24].forEach((gx) => {
    for (let g = 0; g < 3; g++) {
      const gill = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.05, 0.14, 0.06)), maneMat);
      gill.position.set(gx, -0.02, -0.04 + g * 0.09);
      headGroup.add(gill);
    }
  });
  [-0.14, 0.14].forEach((fx) => {
    const fang = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.035, 0.11, 6)), fangMat);
    fang.position.set(fx, -0.14, 0.24);
    headGroup.add(fang);
  });
  bodyPivot.add(headGroup);

  const armGeo = trackGeo(new THREE.CylinderGeometry(0.14, 0.12, 0.72, 10));
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.46, 0.58, 0.05);
  const lArmM = new THREE.Mesh(armGeo, furMat);
  lArmM.position.y = -0.34;
  leftArm.add(lArmM);
  const lCuff = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.135, 0.135, 0.16, 12)), cuffMat);
  lCuff.position.y = -0.58;
  leftArm.add(lCuff);
  bodyPivot.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.46, 0.58, 0.05);
  const rArmM = new THREE.Mesh(armGeo, furMat);
  rArmM.position.y = -0.34;
  rightArm.add(rArmM);
  const rCuff = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.135, 0.135, 0.16, 12)), cuffMat);
  rCuff.position.y = -0.58;
  rightArm.add(rCuff);
  bodyPivot.add(rightArm);

  const legGeo = trackGeo(new THREE.CylinderGeometry(0.13, 0.105, 0.7, 10));
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.22, 0.02, -0.04);
  const lLegM = new THREE.Mesh(legGeo, furMat);
  lLegM.position.y = -0.34;
  leftLeg.add(lLegM);
  bodyPivot.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.22, 0.02, -0.04);
  const rLegM = new THREE.Mesh(legGeo, furMat);
  rLegM.position.y = -0.34;
  rightLeg.add(rLegM);
  bodyPivot.add(rightLeg);

  const contactShadow = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.75, 1.75)), mats.contactShadow);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.02;
  root.add(contactShadow);

  return {
    root,
    bodyPivot,
    headGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    omniRing: collarBadge,
    contactShadow,
    dispose: () => {},
  };
}

export function createHeroSuite(mats: GameMaterialLibrary): HeroSuite {
  const geos: THREE.BufferGeometry[] = [];
  const localMats: THREE.Material[] = [];

  const wrapper = new THREE.Group();
  const forms: Record<HeroForm, ArticulatedHero> = {
    ben: buildBenModel(mats, geos, localMats),
    xlr8: buildXlr8Model(mats, geos, localMats),
    diamondhead: buildDiamondheadModel(mats, geos, localMats),
    heatblast: buildHeatblastModel(mats, geos, localMats),
    fourarms: buildFourArmsModel(mats, geos, localMats),
    stinkfly: buildStinkflyModel(mats, geos, localMats),
    ghostfreak: buildGhostfreakModel(mats, geos, localMats),
    upgrade: buildUpgradeModel(mats, geos, localMats),
    wildmutt: buildWildmuttModel(mats, geos, localMats),
  };

  Object.entries(forms).forEach(([key, model]) => {
    model.root.visible = key === 'ben';
    // Character faces away from camera (-Z is forward along track!)
    model.bodyPivot.rotation.y = Math.PI;
    wrapper.add(model.root);
  });

  // Shared 3D Power-Up Visual Rigs attached to hero wrapper
  const trackRigGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };
  const trackRigMat = <T extends THREE.Material>(m: T): T => {
    localMats.push(m);
    return m;
  };

  // 1) Omnitrix Aero-Jetpack: armored reactor core, deployable swept wings, gimbaled twin thrusters,
  // multi-layer additive plasma plumes, Mach shockwave rings, and wingtip contrails
  const jetpackRig = new THREE.Group();
  jetpackRig.position.set(0, 1.18, 0.26);
  jetpackRig.visible = false;

  const jpArmorMat = trackRigMat(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3, metalness: 0.82 })
  );
  const jpSteelMat = trackRigMat(
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.22, metalness: 0.88 })
  );
  const jpNozzleMat = trackRigMat(
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.36, metalness: 0.9 })
  );
  const jpCoreFlameMat = trackRigMat(
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.96,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const jpFlameMat = trackRigMat(
    new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const jpPlasmaMat = trackRigMat(
    new THREE.MeshBasicMaterial({
      color: 0x65ff2e,
      transparent: true,
      opacity: 0.48,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const jpShockRingMat = trackRigMat(
    new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.8,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const jpTrailMat = trackRigMat(
    new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );

  // Central chassis & Omnitrix reactor core facing the chase camera
  const jpChassis = new THREE.Mesh(trackRigGeo(makeRoundedBox(0.30, 0.44, 0.16, 0.04)), jpArmorMat);
  jetpackRig.add(jpChassis);

  const jpUpperCowl = new THREE.Mesh(trackRigGeo(makeRoundedBox(0.24, 0.16, 0.18, 0.03)), jpSteelMat);
  jpUpperCowl.position.set(0, 0.18, 0.01);
  jetpackRig.add(jpUpperCowl);

  const jpReactorBezel = new THREE.Mesh(
    trackRigGeo(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 16)),
    jpNozzleMat
  );
  jpReactorBezel.rotation.x = Math.PI / 2;
  jpReactorBezel.position.set(0, 0.02, 0.09);
  jetpackRig.add(jpReactorBezel);

  const jpReactorDial = new THREE.Mesh(
    trackRigGeo(new THREE.CylinderGeometry(0.082, 0.082, 0.06, 16)),
    mats.omnitrixDial
  );
  jpReactorDial.rotation.x = Math.PI / 2;
  jpReactorDial.position.set(0, 0.02, 0.10);
  jetpackRig.add(jpReactorDial);

  // Deployable left/right swept delta wings + wingtip plasma strips + contrails
  const jpWingShape = new THREE.Shape();
  jpWingShape.moveTo(0, 0.14);
  jpWingShape.lineTo(0.58, -0.14);
  jpWingShape.lineTo(0.54, -0.27);
  jpWingShape.lineTo(0.08, -0.11);
  jpWingShape.closePath();
  const jpWingGeo = trackRigGeo(
    new THREE.ExtrudeGeometry(jpWingShape, {
      depth: 0.035,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 2,
    })
  );
  const jpWingEdgeGeo = trackRigGeo(new THREE.BoxGeometry(0.045, 0.24, 0.045));
  const jpContrailGeo = trackRigGeo(new THREE.ConeGeometry(0.038, 1.35, 8));
  const jpWings: { pivot: THREE.Group; side: -1 | 1; contrail: THREE.Mesh }[] = [];

  ([-1, 1] as const).forEach((side) => {
    const wingPivot = new THREE.Group();
    wingPivot.position.set(side * 0.14, 0.12, 0.03);

    const wingMesh = new THREE.Mesh(jpWingGeo, jpArmorMat);
    wingMesh.scale.x = side;
    wingMesh.rotation.x = 0.28;
    wingMesh.position.set(0, 0, -0.02);
    wingPivot.add(wingMesh);

    const wingTipGlow = new THREE.Mesh(jpWingEdgeGeo, mats.heroAccentGlow);
    wingTipGlow.position.set(side * 0.56, -0.19, 0.06);
    wingTipGlow.rotation.z = side * 0.16;
    wingPivot.add(wingTipGlow);

    const contrail = new THREE.Mesh(jpContrailGeo, jpTrailMat);
    contrail.rotation.x = -Math.PI / 2;
    contrail.position.set(side * 0.57, -0.20, 0.76);
    wingPivot.add(contrail);

    jetpackRig.add(wingPivot);
    jpWings.push({ pivot: wingPivot, side, contrail });
  });

  // Shoulder aero-slipstream wind streaks
  const jpWindStreakGeo = trackRigGeo(new THREE.BoxGeometry(0.022, 0.022, 1.05));
  const jpWindStreaks: { mesh: THREE.Mesh; side: -1 | 1; phase: number }[] = [];
  for (let i = 0; i < 4; i++) {
    const side: -1 | 1 = i % 2 === 0 ? -1 : 1;
    const streak = new THREE.Mesh(jpWindStreakGeo, jpTrailMat);
    jetpackRig.add(streak);
    jpWindStreaks.push({ mesh: streak, side, phase: i * 0.25 });
  }

  // Twin gimbaled rocket thruster pods + 3-layer additive plumes + Mach shock rings
  const jpPodGeo = trackRigGeo(new THREE.CylinderGeometry(0.098, 0.112, 0.44, 14));
  const jpIntakeGeo = trackRigGeo(new THREE.SphereGeometry(0.098, 12, 10));
  const jpCollarGeo = trackRigGeo(new THREE.TorusGeometry(0.105, 0.022, 8, 16));
  const jpBellGeo = trackRigGeo(new THREE.CylinderGeometry(0.082, 0.132, 0.15, 14));
  const jpAfterburnerGeo = trackRigGeo(new THREE.CircleGeometry(0.105, 14));
  const jpCoreFlameGeo = trackRigGeo(new THREE.ConeGeometry(0.064, 0.54, 10));
  const jpOuterFlameGeo = trackRigGeo(new THREE.ConeGeometry(0.125, 0.92, 12));
  const jpPlasmaFlameGeo = trackRigGeo(new THREE.ConeGeometry(0.168, 1.12, 12));
  const jpShockGeo = trackRigGeo(new THREE.TorusGeometry(0.115, 0.018, 6, 16));

  const jpPods: {
    group: THREE.Group;
    side: -1 | 1;
    coreFlame: THREE.Mesh;
    outerFlame: THREE.Mesh;
    plasmaFlame: THREE.Mesh;
    afterburner: THREE.Mesh;
    shockRings: { mesh: THREE.Mesh; phase: number }[];
  }[] = [];

  ([-1, 1] as const).forEach((side, podIdx) => {
    const podGroup = new THREE.Group();
    podGroup.position.set(side * 0.185, -0.02, 0.03);
    podGroup.rotation.set(0.22, 0, side * 0.08);

    const pod = new THREE.Mesh(jpPodGeo, jpSteelMat);
    podGroup.add(pod);

    const cap = new THREE.Mesh(jpIntakeGeo, mats.heroAccentGlow);
    cap.position.set(0, 0.22, 0);
    podGroup.add(cap);

    const collar = new THREE.Mesh(jpCollarGeo, mats.heroAccentGlow);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, 0.14, 0);
    podGroup.add(collar);

    const bell = new THREE.Mesh(jpBellGeo, jpNozzleMat);
    bell.position.set(0, -0.26, 0);
    podGroup.add(bell);

    const afterburner = new THREE.Mesh(jpAfterburnerGeo, jpCoreFlameMat);
    afterburner.rotation.x = Math.PI / 2;
    afterburner.position.set(0, -0.33, 0);
    podGroup.add(afterburner);

    const coreFlame = new THREE.Mesh(jpCoreFlameGeo, jpCoreFlameMat);
    coreFlame.rotation.x = Math.PI;
    coreFlame.position.set(0, -0.58, 0);
    podGroup.add(coreFlame);

    const outerFlame = new THREE.Mesh(jpOuterFlameGeo, jpFlameMat);
    outerFlame.rotation.x = Math.PI;
    outerFlame.position.set(0, -0.76, 0);
    podGroup.add(outerFlame);

    const plasmaFlame = new THREE.Mesh(jpPlasmaFlameGeo, jpPlasmaMat);
    plasmaFlame.rotation.x = Math.PI;
    plasmaFlame.position.set(0, -0.84, 0);
    podGroup.add(plasmaFlame);

    const shockRings: { mesh: THREE.Mesh; phase: number }[] = [];
    for (let r = 0; r < 3; r++) {
      const ring = new THREE.Mesh(jpShockGeo, jpShockRingMat);
      ring.rotation.x = Math.PI / 2;
      podGroup.add(ring);
      shockRings.push({ mesh: ring, phase: (r / 3 + podIdx * 0.16) % 1 });
    }

    jetpackRig.add(podGroup);
    jpPods.push({
      group: podGroup,
      side,
      coreFlame,
      outerFlame,
      plasmaFlame,
      afterburner,
      shockRings,
    });
  });

  wrapper.add(jetpackRig);

  // 2) Energy Shield Forcefield Dome (Inner plasma shell + hex wireframe cage + dual orbital gyro rings + 4 defense nodes)
  const shieldInnerMat = trackRigMat(
    new THREE.MeshBasicMaterial({
      color: 0x2dd4bf,
      transparent: true,
      opacity: 0.14,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const shieldBubbleMat = trackRigMat(
    new THREE.MeshBasicMaterial({
      color: 0x5eead4,
      transparent: true,
      opacity: 0.34,
      wireframe: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const shieldGyroMat = trackRigMat(
    new THREE.MeshBasicMaterial({
      color: 0x99f6e4,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const shieldRig = new THREE.Group();
  shieldRig.position.set(0, 1.05, 0);
  shieldRig.visible = false;

  const shieldInnerShell = new THREE.Mesh(
    trackRigGeo(new THREE.IcosahedronGeometry(1.13, 1)),
    shieldInnerMat
  );
  shieldRig.add(shieldInnerShell);

  const shieldOuterCage = new THREE.Mesh(
    trackRigGeo(new THREE.IcosahedronGeometry(1.22, 1)),
    shieldBubbleMat
  );
  shieldRig.add(shieldOuterCage);

  const shieldGyroGeo = trackRigGeo(new THREE.TorusGeometry(1.26, 0.022, 6, 36));
  const shieldGyroA = new THREE.Mesh(shieldGyroGeo, shieldGyroMat);
  shieldGyroA.rotation.x = 0.62;
  shieldRig.add(shieldGyroA);

  const shieldGyroB = new THREE.Mesh(shieldGyroGeo, shieldGyroMat);
  shieldGyroB.rotation.set(-0.58, 0.4, 0.8);
  shieldRig.add(shieldGyroB);

  const shieldNodeGeo = trackRigGeo(new THREE.OctahedronGeometry(0.075, 0));
  const shieldNodes: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const node = new THREE.Mesh(shieldNodeGeo, shieldGyroMat);
    const angle = (i / 4) * Math.PI * 2;
    node.position.set(Math.cos(angle) * 1.26, Math.sin(angle) * 1.26, 0);
    shieldGyroA.add(node);
    shieldNodes.push(node);
  }
  wrapper.add(shieldRig);

  // 3) Magnet Induction Pods (twin copper-coiled horseshoe magnets + arcing field + pulsing flux waves + 8 spiral suction darts)
  const magnetRig = new THREE.Group();
  magnetRig.visible = false;
  const magnetBodyMat = trackRigMat(
    new THREE.MeshStandardMaterial({
      color: 0xef4444,
      roughness: 0.28,
      metalness: 0.48,
      emissive: 0x991b1b,
      emissiveIntensity: 0.42,
    })
  );
  const magnetTipMat = trackRigMat(
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.88 })
  );
  const magnetCoilMat = trackRigMat(
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.24,
      metalness: 0.86,
      emissive: 0x78350f,
      emissiveIntensity: 0.25,
    })
  );
  const magnetArcMat = trackRigMat(
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const magnetFluxMat = trackRigMat(
    new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const magnetArcGeo = trackRigGeo(new THREE.TorusGeometry(0.145, 0.042, 8, 16, Math.PI));
  const magnetTipGeo = trackRigGeo(new THREE.BoxGeometry(0.088, 0.088, 0.11));
  const magnetCoilGeo = trackRigGeo(new THREE.TorusGeometry(0.056, 0.017, 6, 12));
  const magnetGlowGeo = trackRigGeo(new THREE.SphereGeometry(0.056, 8, 8));
  const magnetFieldArcGeo = trackRigGeo(new THREE.TorusGeometry(0.16, 0.014, 6, 16, Math.PI * 0.85));
  const magnetPods: THREE.Group[] = [];
  const magnetFieldArcs: THREE.Mesh[] = [];
  [-0.74, 0.74].forEach((px, idx) => {
    const pod = new THREE.Group();
    pod.position.set(px, 1.24, -0.04);
    const uArc = new THREE.Mesh(magnetArcGeo, magnetBodyMat);
    uArc.rotation.x = Math.PI / 2;
    uArc.rotation.z = idx === 0 ? -0.18 : 0.18;
    pod.add(uArc);
    [-0.145, 0.145].forEach((tx) => {
      const tip = new THREE.Mesh(magnetTipGeo, magnetTipMat);
      tip.position.set(tx, 0, -0.055);
      pod.add(tip);
      const coil = new THREE.Mesh(magnetCoilGeo, magnetCoilMat);
      coil.position.set(tx, 0, -0.005);
      pod.add(coil);
      const glow = new THREE.Mesh(magnetGlowGeo, magnetArcMat);
      glow.position.set(tx, 0, -0.125);
      pod.add(glow);
    });
    const fieldArc = new THREE.Mesh(magnetFieldArcGeo, magnetArcMat);
    fieldArc.position.set(0, 0, -0.13);
    fieldArc.rotation.z = 0.24;
    pod.add(fieldArc);
    magnetFieldArcs.push(fieldArc);

    magnetRig.add(pod);
    magnetPods.push(pod);
  });

  const magnetFluxGeo = trackRigGeo(new THREE.TorusGeometry(0.95, 0.02, 6, 36));
  const magnetFluxRings: { mesh: THREE.Mesh; phase: number }[] = [];
  for (let i = 0; i < 2; i++) {
    const flux = new THREE.Mesh(magnetFluxGeo, magnetFluxMat);
    flux.rotation.x = Math.PI / 2;
    magnetRig.add(flux);
    magnetFluxRings.push({ mesh: flux, phase: i * 0.5 });
  }

  const magnetSparkGeo = trackRigGeo(new THREE.OctahedronGeometry(0.068, 0));
  const magnetSparks: { mesh: THREE.Mesh; angle: number; baseY: number; phase: number }[] = [];
  const sparkAngles = [-0.4, 0.4, -0.95, 0.95, -1.65, 1.65, -2.35, 2.35];
  for (let i = 0; i < sparkAngles.length; i++) {
    const spark = new THREE.Mesh(magnetSparkGeo, magnetArcMat);
    spark.scale.set(0.75, 0.75, 1.85);
    magnetRig.add(spark);
    magnetSparks.push({
      mesh: spark,
      angle: sparkAngles[i],
      baseY: 0.68 + (i % 4) * 0.28,
      phase: i / sparkAngles.length,
    });
  }
  wrapper.add(magnetRig);

  // 4) 2X Multiplier Triple-Tier Ascending Golden Chevrons + Starburst Halo Gems + Ground Radiance
  const multAuraMat = trackRigMat(
    new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const multCoreMat = trackRigMat(
    new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.96,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const multBeamMat = trackRigMat(
    new THREE.MeshBasicMaterial({
      color: 0xfde047,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const multRig = new THREE.Group();
  multRig.visible = false;
  const multBladeGeo = trackRigGeo(new THREE.BoxGeometry(0.20, 0.055, 0.06));
  const multChevrons: { group: THREE.Group; side: -1 | 1; tier: number }[] = [];
  ([-1, 1] as const).forEach((side) => {
    for (let tier = 0; tier < 3; tier++) {
      const chev = new THREE.Group();
      const leftBlade = new THREE.Mesh(multBladeGeo, tier === 1 ? multCoreMat : multAuraMat);
      leftBlade.position.set(-0.072, 0, 0);
      leftBlade.rotation.z = 0.54;
      const rightBlade = new THREE.Mesh(multBladeGeo, tier === 1 ? multCoreMat : multAuraMat);
      rightBlade.position.set(0.072, 0, 0);
      rightBlade.rotation.z = -0.54;
      chev.add(leftBlade, rightBlade);
      chev.position.set(side * 0.68, 0.4, 0.04);
      multRig.add(chev);
      multChevrons.push({ group: chev, side, tier });
    }
  });
  const multStarGeo = trackRigGeo(new THREE.OctahedronGeometry(0.12, 0));
  const multStarHaloGeo = trackRigGeo(new THREE.TorusGeometry(0.18, 0.018, 6, 18));
  const multStars: THREE.Group[] = [];
  [-0.72, 0.72].forEach((sx) => {
    const starGroup = new THREE.Group();
    starGroup.position.set(sx, 1.66, 0.05);
    const star = new THREE.Mesh(multStarGeo, multCoreMat);
    starGroup.add(star);
    const starHalo = new THREE.Mesh(multStarHaloGeo, multAuraMat);
    starHalo.rotation.x = Math.PI / 3;
    starGroup.add(starHalo);
    multRig.add(starGroup);
    multStars.push(starGroup);
  });
  const multPillarGeo = trackRigGeo(new THREE.BoxGeometry(0.028, 1.45, 0.028));
  const multPillars: THREE.Mesh[] = [];
  [-0.68, 0.68].forEach((px) => {
    const pillar = new THREE.Mesh(multPillarGeo, multBeamMat);
    pillar.position.set(px, 1.0, 0.04);
    multRig.add(pillar);
    multPillars.push(pillar);
  });
  const multGroundRing = new THREE.Mesh(
    trackRigGeo(new THREE.RingGeometry(0.56, 0.74, 24)),
    multBeamMat
  );
  multGroundRing.rotation.x = -Math.PI / 2;
  multGroundRing.position.set(0, 0.06, 0);
  multRig.add(multGroundRing);
  wrapper.add(multRig);

  // 5) Omnitrix Surge Erupting Dual-Helix Plasma Columns + 8 Spiraling Flame Spires + Ground Shockwave
  const overdriveColumnMat = trackRigMat(
    new THREE.MeshBasicMaterial({
      color: 0x84ff4d,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const overdriveGoldColMat = trackRigMat(
    new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.18,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const overdriveSpireMat = trackRigMat(
    new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const overdriveRig = new THREE.Group();
  overdriveRig.visible = false;
  const overdriveColumn = new THREE.Mesh(
    trackRigGeo(new THREE.CylinderGeometry(0.72, 0.52, 2.0, 18, 1, true)),
    overdriveColumnMat
  );
  overdriveColumn.position.set(0, 1.02, 0);
  overdriveRig.add(overdriveColumn);

  const overdriveInnerColumn = new THREE.Mesh(
    trackRigGeo(new THREE.CylinderGeometry(0.54, 0.38, 1.85, 16, 1, true)),
    overdriveGoldColMat
  );
  overdriveInnerColumn.position.set(0, 0.96, 0);
  overdriveRig.add(overdriveInnerColumn);

  const overdriveBandGeo = trackRigGeo(new THREE.TorusGeometry(0.74, 0.026, 6, 28));
  const overdriveBands: THREE.Mesh[] = [];
  for (let i = 0; i < 2; i++) {
    const band = new THREE.Mesh(overdriveBandGeo, i === 0 ? overdriveSpireMat : multCoreMat);
    band.position.set(0, 1.0, 0);
    band.rotation.x = i === 0 ? 0.85 : -0.85;
    overdriveRig.add(band);
    overdriveBands.push(band);
  }

  const overdriveGroundRing = new THREE.Mesh(
    trackRigGeo(new THREE.RingGeometry(0.58, 0.88, 28)),
    overdriveSpireMat
  );
  overdriveGroundRing.rotation.x = -Math.PI / 2;
  overdriveGroundRing.position.set(0, 0.07, 0);
  overdriveRig.add(overdriveGroundRing);

  const overdriveSpireGeo = trackRigGeo(new THREE.ConeGeometry(0.115, 0.68, 6));
  const overdriveSpires: { mesh: THREE.Mesh; angle: number; radius: number; phase: number }[] = [];
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const radius = 0.64 + (i % 2) * 0.14;
    const spire = new THREE.Mesh(overdriveSpireGeo, i % 2 === 0 ? overdriveSpireMat : multCoreMat);
    overdriveRig.add(spire);
    overdriveSpires.push({ mesh: spire, angle, radius, phase: i / 8 });
  }
  wrapper.add(overdriveRig);

  // 5b) Worn Cyber Jump Shoes with Animated Aero-Wings, Shock Coils & Repulsor Thrust Cones
  const jumpShoeBodyGeo = trackRigGeo(makeRoundedBox(0.30, 0.18, 0.46, 0.04));
  const jumpShoeSoleGeo = trackRigGeo(new THREE.BoxGeometry(0.33, 0.08, 0.49));
  const jumpShoeSpringGeo = trackRigGeo(new THREE.TorusGeometry(0.135, 0.028, 8, 18));
  const jumpShoeWingGeo = trackRigGeo(new THREE.BoxGeometry(0.055, 0.12, 0.28));
  const jumpShoeFlameGeo = trackRigGeo(new THREE.ConeGeometry(0.095, 0.36, 8));
  const jumpShoeSoleMat = trackRigMat(
    new THREE.MeshStandardMaterial({
      color: 0xa3ff33,
      emissive: 0x39e600,
      emissiveIntensity: 1.35,
      roughness: 0.2,
      metalness: 0.35,
    })
  );
  const jumpShoeSpringMat = trackRigMat(
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.94,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const jumpShoeFlameMat = trackRigMat(
    new THREE.MeshBasicMaterial({
      color: 0xa3ff33,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const jumpShoeRigs: THREE.Group[] = [];
  const jumpShoeSprings: THREE.Mesh[] = [];
  const jumpShoeFins: { mesh: THREE.Mesh; side: -1 | 1 }[] = [];
  const jumpShoeFlames: THREE.Mesh[] = [];

  (Object.entries(forms) as [HeroForm, ArticulatedHero][]).forEach(([formKey, model]) => {
    const footY =
      formKey === 'fourarms'
        ? -0.79
        : formKey === 'ben' || formKey === 'diamondhead'
          ? -0.77
          : -0.76;
    const bootScale = formKey === 'fourarms' ? 1.15 : formKey === 'diamondhead' ? 1.06 : 1.0;

    [
      { leg: model.leftLeg, side: -1 as const },
      { leg: model.rightLeg, side: 1 as const },
    ].forEach(({ leg, side }) => {
      const boot = new THREE.Group();
      boot.position.set(0, footY, 0.055);
      boot.scale.setScalar(bootScale);
      boot.visible = false;

      const shell = new THREE.Mesh(jumpShoeBodyGeo, jpSteelMat);
      shell.position.set(0, 0.02, 0);
      boot.add(shell);

      const sole = new THREE.Mesh(jumpShoeSoleGeo, jumpShoeSoleMat);
      sole.position.set(0, -0.08, 0);
      boot.add(sole);

      const spring = new THREE.Mesh(jumpShoeSpringGeo, jumpShoeSpringMat);
      spring.rotation.x = Math.PI / 2;
      spring.position.set(0, -0.14, 0);
      boot.add(spring);
      jumpShoeSprings.push(spring);

      const fin = new THREE.Mesh(jumpShoeWingGeo, jumpShoeSoleMat);
      fin.position.set(side * 0.165, 0.05, -0.06);
      fin.rotation.x = 0.24;
      boot.add(fin);
      jumpShoeFins.push({ mesh: fin, side });

      const flame = new THREE.Mesh(jumpShoeFlameGeo, jumpShoeFlameMat);
      flame.rotation.x = Math.PI;
      flame.position.set(0, -0.32, 0);
      flame.visible = false;
      boot.add(flame);
      jumpShoeFlames.push(flame);

      leg.add(boot);
      jumpShoeRigs.push(boot);
    });
  });

  // 5b2) Chrono-Watch Time-Slow Orbiting Rings Rig
  const chronoRig = new THREE.Group();
  chronoRig.visible = false;
  const chronoMat = trackRigMat(
    new THREE.MeshBasicMaterial({
      color: 0x818cf8,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const chronoGoldMat = trackRigMat(
    new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const chronoOuterRing = new THREE.Mesh(
    trackRigGeo(new THREE.TorusGeometry(0.95, 0.025, 8, 36)),
    chronoMat
  );
  chronoOuterRing.position.set(0, 1.05, 0);
  chronoRig.add(chronoOuterRing);

  const chronoInnerRing = new THREE.Mesh(
    trackRigGeo(new THREE.TorusGeometry(0.76, 0.022, 8, 32)),
    chronoGoldMat
  );
  chronoInnerRing.position.set(0, 1.05, 0);
  chronoRig.add(chronoInnerRing);

  const chronoFloorRing = new THREE.Mesh(
    trackRigGeo(new THREE.RingGeometry(0.68, 0.86, 32)),
    chronoMat
  );
  chronoFloorRing.rotation.x = -Math.PI / 2;
  chronoFloorRing.position.set(0, 0.05, 0);
  chronoRig.add(chronoFloorRing);
  wrapper.add(chronoRig);

  // 5b3) Galvan Hoverboard Rig (mounted under runner boots)
  const hoverboardRig = new THREE.Group();
  hoverboardRig.visible = false;
  hoverboardRig.position.set(0, 0.14, 0);
  const hbDeckMat = trackRigMat(
    new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      emissive: 0x16a34a,
      emissiveIntensity: 0.45,
      roughness: 0.25,
      metalness: 0.75,
    })
  );
  const hbGlowMat = trackRigMat(
    new THREE.MeshBasicMaterial({
      color: 0x4ade80,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const hbDeck = new THREE.Mesh(
    trackRigGeo(makeRoundedBox(0.46, 0.08, 1.38, 0.025)),
    hbDeckMat
  );
  hoverboardRig.add(hbDeck);
  const hbRail = new THREE.Mesh(
    trackRigGeo(new THREE.BoxGeometry(0.52, 0.045, 1.24)),
    hbGlowMat
  );
  hoverboardRig.add(hbRail);
  const hbUnderGlow = new THREE.Mesh(
    trackRigGeo(new THREE.RingGeometry(0.22, 0.44, 24)),
    hbGlowMat
  );
  hbUnderGlow.rotation.x = -Math.PI / 2;
  hbUnderGlow.position.set(0, -0.07, 0);
  hoverboardRig.add(hbUnderGlow);
  const hbThrusterFlames: THREE.Mesh[] = [];
  const hbFlameGeo = trackRigGeo(new THREE.ConeGeometry(0.085, 0.44, 8));
  [-0.14, 0.14].forEach((tx) => {
    const flame = new THREE.Mesh(hbFlameGeo, jumpShoeFlameMat);
    flame.rotation.x = Math.PI / 2;
    flame.position.set(tx, -0.01, 0.84);
    hoverboardRig.add(flame);
    hbThrusterFlames.push(flame);
  });
  wrapper.add(hoverboardRig);

  // 5b4) Twin Shoulder-Mounted Plumber Plasma Blasters Rig
  const blasterRig = new THREE.Group();
  blasterRig.visible = false;
  const blasterBodyMat = trackRigMat(
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.28,
      metalness: 0.82,
    })
  );
  const blasterCoreMat = trackRigMat(
    new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: 0xe11d48,
      emissiveIntensity: 1.4,
      roughness: 0.18,
    })
  );
  const blasterBarrelGeo = trackRigGeo(new THREE.BoxGeometry(0.16, 0.16, 0.54));
  const blasterCoreGeo = trackRigGeo(new THREE.BoxGeometry(0.18, 0.09, 0.24));
  const blasterMuzzleGeo = trackRigGeo(new THREE.TorusGeometry(0.085, 0.025, 8, 16));
  const blasterPods: { group: THREE.Group; muzzle: THREE.Mesh; side: -1 | 1 }[] = [];
  [-1, 1].forEach((side) => {
    const pod = new THREE.Group();
    pod.position.set(side * 0.50, 1.46, -0.08);
    const barrel = new THREE.Mesh(blasterBarrelGeo, blasterBodyMat);
    pod.add(barrel);
    const core = new THREE.Mesh(blasterCoreGeo, blasterCoreMat);
    core.position.set(0, 0.06, -0.02);
    pod.add(core);
    const muzzle = new THREE.Mesh(blasterMuzzleGeo, jumpShoeSpringMat);
    muzzle.position.set(0, 0, -0.29);
    pod.add(muzzle);
    blasterRig.add(pod);
    blasterPods.push({ group: pod, muzzle, side: side as -1 | 1 });
  });
  wrapper.add(blasterRig);

  // 5c) Omnitrix Alien Transformation Flash & Shockwave Burst Rig (zero-alloc)
  const transformBurstMat = trackRigMat(
    new THREE.MeshBasicMaterial({
      color: 0x65ff2e,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const transformRingMat = trackRigMat(
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const transformRig = new THREE.Group();
  transformRig.position.set(0, 1.05, 0);
  transformRig.visible = false;

  const transformCoreSphere = new THREE.Mesh(
    trackRigGeo(new THREE.IcosahedronGeometry(0.85, 1)),
    transformBurstMat
  );
  transformRig.add(transformCoreSphere);

  const transformRingH = new THREE.Mesh(
    trackRigGeo(new THREE.RingGeometry(0.45, 0.82, 28)),
    transformRingMat
  );
  transformRingH.rotation.x = -Math.PI / 2;
  transformRig.add(transformRingH);

  const transformRingV = new THREE.Mesh(
    trackRigGeo(new THREE.TorusGeometry(0.75, 0.045, 8, 28)),
    transformBurstMat
  );
  transformRig.add(transformRingV);
  wrapper.add(transformRig);

  // 6) Crash Impact Multi-Stage Shockwaves & Omnitrix Overload VFX
  const deathRingMat = trackRigMat(
    new THREE.MeshBasicMaterial({
      color: 0xff453a,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  const deathRing = new THREE.Mesh(
    trackRigGeo(new THREE.RingGeometry(0.45, 0.72, 28)),
    deathRingMat
  );
  deathRing.rotation.x = -Math.PI / 2;
  deathRing.position.set(0, 0.08, 0);
  deathRing.visible = false;
  wrapper.add(deathRing);

  const deathRing2Mat = trackRigMat(
    new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  const deathRing2 = new THREE.Mesh(
    trackRigGeo(new THREE.RingGeometry(0.28, 0.56, 28)),
    deathRing2Mat
  );
  deathRing2.rotation.x = -Math.PI / 2;
  deathRing2.position.set(0, 0.1, 0);
  deathRing2.visible = false;
  wrapper.add(deathRing2);

  // Frontal vertical/tilted shockwave blast halo facing the obstacle impact
  const impactSlashMat = trackRigMat(
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  const impactSlashRing = new THREE.Mesh(
    trackRigGeo(new THREE.RingGeometry(0.55, 0.94, 28)),
    impactSlashMat
  );
  impactSlashRing.position.set(0, 0.98, -0.18);
  impactSlashRing.visible = false;
  wrapper.add(impactSlashRing);

  // Initial kinetic energy burst sphere right at collision
  const deathBurstMat = trackRigMat(
    new THREE.MeshBasicMaterial({
      color: 0xff453a,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  const deathBurstSphere = new THREE.Mesh(
    trackRigGeo(new THREE.IcosahedronGeometry(0.76, 1)),
    deathBurstMat
  );
  deathBurstSphere.position.set(0, 0.96, 0);
  deathBurstSphere.visible = false;
  wrapper.add(deathBurstSphere);

  // Omnitrix Timeout Overload Ring pulsing around hero's chest/torso
  const omnitrixPulseMat = trackRigMat(
    new THREE.MeshBasicMaterial({
      color: 0xff2d20,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  const omnitrixPulseRing = new THREE.Mesh(
    trackRigGeo(new THREE.TorusGeometry(0.48, 0.045, 8, 28)),
    omnitrixPulseMat
  );
  omnitrixPulseRing.position.set(0, 0.95, 0);
  omnitrixPulseRing.visible = false;
  wrapper.add(omnitrixPulseRing);

  // 7) Orbiting 3D KO Dizzy Stars Halo (reused zero-alloc above knocked-out hero)
  const koStarsRig = new THREE.Group();
  koStarsRig.visible = false;
  const koStarMat = trackRigMat(
    new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      transparent: true,
      opacity: 0.94,
    })
  );
  const koStarCoreMat = trackRigMat(
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.85,
    })
  );
  const koStarGeo = trackRigGeo(new THREE.OctahedronGeometry(0.095, 0));
  const koStarCoreGeo = trackRigGeo(new THREE.OctahedronGeometry(0.05, 0));
  const koStars: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2;
    const star = new THREE.Mesh(koStarGeo, koStarMat);
    star.position.set(Math.cos(angle) * 0.34, 0, Math.sin(angle) * 0.34);
    const core = new THREE.Mesh(koStarCoreGeo, koStarCoreMat);
    star.add(core);
    koStarsRig.add(star);
    koStars.push(star);
  }
  wrapper.add(koStarsRig);
  const _koHeadPos = new THREE.Vector3();

  const FORM_KEYS: readonly HeroForm[] = [
    'ben',
    'xlr8',
    'diamondhead',
    'heatblast',
    'fourarms',
    'stinkfly',
    'ghostfreak',
    'upgrade',
    'wildmutt',
  ];
  let activeForm: HeroForm = 'ben';
  let runPhase = 0;
  let jetpackFlightTime = 0;
  let jetpackLastLean = 0;
  let transformBurstTimer = 0;
  const TRANSFORM_BURST_DUR = 0.48;
  let wasFlipping = false;
  let lastVisualElapsed = -1;
  let shieldDeploy = 0;
  let magnetDeploy = 0;
  let multDeploy = 0;
  let shoesDeploy = 0;
  let overdriveDeploy = 0;
  let chronoDeploy = 0;
  let hoverboardDeploy = 0;
  let blasterDeploy = 0;
  let hoverboardLastLean = 0;
  let hoverboardLastVelY = 0;

  const easeOutBack = (t: number): number => {
    const c1 = 1.55;
    const c3 = c1 + 1;
    const u = Math.max(0, Math.min(1, t)) - 1;
    return 1 + c3 * u * u * u + c1 * u * u;
  };

  const setForm = (form: HeroForm) => {
    const prevHero = forms[activeForm];
    const nextHero = forms[form];
    if (activeForm !== form && prevHero && nextHero) {
      nextHero.bodyPivot.position.y = prevHero.bodyPivot.position.y;
      nextHero.bodyPivot.rotation.copy(prevHero.bodyPivot.rotation);
      nextHero.bodyPivot.scale.copy(prevHero.bodyPivot.scale);
      nextHero.leftArm.rotation.copy(prevHero.leftArm.rotation);
      nextHero.rightArm.rotation.copy(prevHero.rightArm.rotation);
      nextHero.leftLeg.rotation.copy(prevHero.leftLeg.rotation);
      nextHero.rightLeg.rotation.copy(prevHero.rightLeg.rotation);
      nextHero.headGroup.rotation.copy(prevHero.headGroup.rotation);
    }
    activeForm = form;
    for (let i = 0; i < FORM_KEYS.length; i++) {
      const k = FORM_KEYS[i];
      forms[k].root.visible = k === form;
    }
  };

  const playTransformBurst = (colorHex: number) => {
    transformBurstTimer = TRANSFORM_BURST_DUR;
    transformBurstMat.color.setHex(colorHex);
    transformRingMat.color.setHex(colorHex);
  };

  const setPowerVisuals = (
    opts: {
      jetpack: boolean;
      magnet: boolean;
      shield: boolean;
      multiplier: boolean;
      jumpShoes?: boolean;
      overdrive?: boolean;
      timeSlow?: boolean;
      hoverboard?: boolean;
      laserBlaster?: boolean;
      blasterRecoil?: number;
      isGrounded?: boolean;
      velY?: number;
    },
    elapsed: number
  ) => {
    const visDt =
      lastVisualElapsed < 0 ? 0.016 : Math.max(0, Math.min(0.05, elapsed - lastVisualElapsed));
    lastVisualElapsed = elapsed;

    jetpackRig.visible = opts.jetpack;
    if (!opts.jetpack) {
      jetpackFlightTime = 0;
    } else {
      const takeoffT = Math.min(1, jetpackFlightTime / 0.42);
      const wingDeploy = 1 - Math.pow(1 - takeoffT, 3);
      const ignitionSurge = 1 + (1 - takeoffT) * 0.72;
      const bank = jetpackLastLean;

      // Spin reactor dial on back & sync outer plasma sheath tint with active hero accent
      jpReactorDial.rotation.y = elapsed * 6.5;
      jpPlasmaMat.color.copy(mats.heroAccentGlow.color);
      jpPlasmaMat.opacity = 0.44 + Math.sin(elapsed * 26) * 0.1;
      jpShockRingMat.opacity = 0.62 + Math.sin(elapsed * 24) * 0.22;
      jpTrailMat.opacity = 0.52 + Math.min(0.32, Math.abs(bank) * 1.25);

      // Deployable swept aero-wings + banking flex + wingtip contrails
      for (let i = 0; i < jpWings.length; i++) {
        const w = jpWings[i];
        const foldAngle = (1 - wingDeploy) * 1.15;
        const bankFlex = bank * 0.35;
        w.pivot.rotation.y = w.side * -foldAngle;
        w.pivot.rotation.z = w.side * (0.06 - foldAngle * 0.45) + bankFlex;
        const trailLen = (0.75 + wingDeploy * 0.55 + Math.abs(bank) * 0.9) * (0.88 + Math.sin(elapsed * 24 + i) * 0.14);
        w.contrail.scale.set(1, trailLen, 1);
        w.contrail.position.z = 0.76 * trailLen;
      }

      // Shoulder aero-slipstream ribbons rushing past
      for (let i = 0; i < jpWindStreaks.length; i++) {
        const st = jpWindStreaks[i];
        const t = (elapsed * 3.8 + st.phase) % 1;
        st.mesh.position.set(
          st.side * (0.44 + (i > 1 ? 0.22 : 0.04)),
          0.16 - t * 0.25 + (i > 1 ? -0.14 : 0.08),
          -0.45 + t * 2.1
        );
        const sLen = Math.sin(t * Math.PI);
        st.mesh.scale.set(0.8, 0.8, Math.max(0.05, sLen * 1.25));
      }

      // Twin gimbaled rocket pods, 3-layer flames & traveling Mach shock rings
      for (let i = 0; i < jpPods.length; i++) {
        const pod = jpPods[i];
        const gimbalZ = pod.side * 0.08 - bank * 0.38;
        const gimbalX = 0.24 + (1 - takeoffT) * 0.16 + Math.sin(elapsed * 16 + i) * 0.03;
        pod.group.rotation.set(gimbalX, 0, gimbalZ);

        const flickerA = 0.88 + Math.sin(elapsed * 52 + i * 2.1) * 0.22 + Math.cos(elapsed * 79) * 0.08;
        const flickerB = 0.90 + Math.cos(elapsed * 46 + i * 1.7) * 0.24;
        const flameLen = flickerA * ignitionSurge;
        const flameRad = 0.92 + Math.sin(elapsed * 64 + i) * 0.12 + (1 - takeoffT) * 0.25;

        pod.coreFlame.scale.set(flameRad, flameLen * 1.08, flameRad);
        pod.coreFlame.position.y = -0.34 - 0.24 * flameLen;

        pod.outerFlame.scale.set(flameRad * 1.04, flickerB * ignitionSurge * 1.12, flameRad * 1.04);
        pod.outerFlame.position.y = -0.36 - 0.42 * flickerB * ignitionSurge;

        pod.plasmaFlame.scale.set(flameRad * 1.08, flameLen * 1.18, flameRad * 1.08);
        pod.plasmaFlame.position.y = -0.38 - 0.48 * flameLen;

        pod.afterburner.scale.setScalar(0.92 + Math.sin(elapsed * 55 + i) * 0.18);

        for (let r = 0; r < pod.shockRings.length; r++) {
          const sr = pod.shockRings[r];
          const rt = (elapsed * 5.2 + sr.phase) % 1;
          sr.mesh.position.set(0, -0.36 - rt * 1.15 * ignitionSurge, 0);
          const ringScale = 0.62 + rt * 0.95;
          sr.mesh.scale.set(ringScale, ringScale, 1);
        }
      }
    }

    shieldRig.visible = opts.shield;
    if (!opts.shield) {
      shieldDeploy = 0;
    } else {
      shieldDeploy = Math.min(1, shieldDeploy + visDt * 4.5);
      const deployPop = easeOutBack(shieldDeploy);
      const pulse = 1 + Math.sin(elapsed * 6.5) * 0.045;
      shieldRig.scale.setScalar(deployPop * pulse);
      shieldInnerShell.rotation.y = -elapsed * 0.9;
      shieldOuterCage.rotation.y = elapsed * 1.65;
      shieldOuterCage.rotation.z = elapsed * 0.8;
      shieldInnerMat.opacity = (0.11 + Math.sin(elapsed * 9) * 0.045) * shieldDeploy;
      shieldBubbleMat.opacity = (0.28 + Math.cos(elapsed * 14) * 0.08) * shieldDeploy;
      shieldGyroMat.opacity = (0.72 + Math.sin(elapsed * 11) * 0.16) * shieldDeploy;
      shieldGyroA.rotation.set(0.62 + Math.sin(elapsed * 2.1) * 0.25, elapsed * 2.4, elapsed * 1.1);
      shieldGyroB.rotation.set(-0.58 + Math.cos(elapsed * 1.9) * 0.25, -elapsed * 2.1, elapsed * 1.4);
      for (let i = 0; i < shieldNodes.length; i++) {
        shieldNodes[i].rotation.y = elapsed * 7 + i;
        shieldNodes[i].scale.setScalar(0.85 + Math.sin(elapsed * 12 + i * 1.5) * 0.25);
      }
    }

    magnetRig.visible = opts.magnet;
    if (!opts.magnet) {
      magnetDeploy = 0;
    } else {
      magnetDeploy = Math.min(1, magnetDeploy + visDt * 4.6);
      const mPop = easeOutBack(magnetDeploy);
      magnetRig.scale.setScalar(mPop);
      magnetArcMat.opacity = (0.74 + Math.sin(elapsed * 36) * 0.22) * magnetDeploy;
      magnetFluxMat.opacity = (0.45 + Math.cos(elapsed * 14) * 0.16) * magnetDeploy;
      for (let i = 0; i < magnetPods.length; i++) {
        const side = i === 0 ? -1 : 1;
        const bob = Math.sin(elapsed * 6.2 + i * Math.PI * 0.65);
        const orbit = Math.cos(elapsed * 4.4 + i * Math.PI);
        magnetPods[i].position.set(
          side * (0.76 + bob * 0.06),
          1.26 + bob * 0.12,
          -0.06 + orbit * 0.08
        );
        magnetPods[i].rotation.set(
          Math.sin(elapsed * 5.2 + i) * 0.22,
          side * -0.26 + orbit * 0.14,
          bob * 0.16
        );
        magnetFieldArcs[i].scale.setScalar(0.85 + Math.sin(elapsed * 28 + i * 2) * 0.25);
        magnetFieldArcs[i].rotation.z = Math.sin(elapsed * 18 + i) * 0.35;
      }
      for (let i = 0; i < magnetFluxRings.length; i++) {
        const fr = magnetFluxRings[i];
        const ft = (elapsed * 1.85 + fr.phase) % 1;
        const ringScale = 1.32 - ft * 0.82;
        fr.mesh.position.set(0, 1.08 + Math.sin(ft * Math.PI) * 0.12, 0);
        fr.mesh.scale.setScalar(ringScale);
        fr.mesh.rotation.z = elapsed * (i === 0 ? 3.2 : -3.2);
      }
      for (let i = 0; i < magnetSparks.length; i++) {
        const sp = magnetSparks[i];
        const t = (elapsed * 2.55 + sp.phase) % 1;
        const radius = 1.65 * (1 - t) + 0.26;
        const swirlAngle = sp.angle + t * 1.85 * (i % 2 === 0 ? 1 : -1);
        const sx = Math.sin(swirlAngle) * radius;
        const sz = -Math.cos(swirlAngle) * radius * 0.58;
        const sy = sp.baseY + Math.sin(t * Math.PI) * 0.28;
        const sScale = Math.sin(t * Math.PI) * 1.25;
        sp.mesh.position.set(sx, sy, sz);
        sp.mesh.rotation.set(0, Math.atan2(-sx, -sz), 0);
        sp.mesh.scale.set(0.75 * sScale, 0.75 * sScale, 2.2 * sScale);
      }
    }

    multRig.visible = opts.multiplier;
    if (!opts.multiplier) {
      multDeploy = 0;
    } else {
      multDeploy = Math.min(1, multDeploy + visDt * 4.5);
      multRig.scale.setScalar(easeOutBack(multDeploy));
      multAuraMat.opacity = (0.8 + Math.sin(elapsed * 12) * 0.16) * multDeploy;
      for (let i = 0; i < multChevrons.length; i++) {
        const ch = multChevrons[i];
        const offset = (ch.side < 0 ? 0 : 0.18) + ch.tier * 0.33;
        const t = (elapsed * 2.15 + offset) % 1;
        const riseY = 0.22 + t * 1.56;
        const popScale = Math.sin(t * Math.PI) * 1.22;
        ch.group.position.set(ch.side * (0.68 + Math.sin(t * Math.PI) * 0.06), riseY, 0.04);
        ch.group.rotation.y = Math.sin(elapsed * 4 + ch.tier) * 0.18 * ch.side;
        ch.group.scale.setScalar(Math.max(0.05, popScale));
      }
      for (let i = 0; i < multStars.length; i++) {
        const side = i === 0 ? -1 : 1;
        multStars[i].position.set(
          side * 0.72,
          1.72 + Math.sin(elapsed * 5.6 + i * 1.8) * 0.12,
          0.05
        );
        multStars[i].rotation.set(Math.sin(elapsed * 3.4) * 0.25, elapsed * 3.6 * side, 0);
        multStars[i].scale.setScalar(0.95 + Math.sin(elapsed * 9 + i) * 0.18);
      }
      for (let i = 0; i < multPillars.length; i++) {
        multPillars[i].scale.set(1 + Math.sin(elapsed * 11 + i) * 0.25, 0.9 + Math.sin(elapsed * 6 + i) * 0.12, 1);
      }
      const gScale = 0.92 + Math.sin(elapsed * 7.5) * 0.16;
      multGroundRing.scale.setScalar(gScale);
    }

    const shoesActive = Boolean(opts.jumpShoes);
    const airborne = opts.isGrounded === false && !opts.jetpack;
    const jumpVel = opts.velY ?? 0;
    const springCompression = airborne
      ? jumpVel > 2
        ? 1.28
        : 1.08
      : 1 + Math.sin(elapsed * 16) * 0.12;
    if (!shoesActive) {
      shoesDeploy = 0;
    } else {
      shoesDeploy = Math.min(1, shoesDeploy + visDt * 5.2);
    }
    const shoePop = easeOutBack(shoesDeploy);
    for (let i = 0; i < jumpShoeRigs.length; i++) {
      jumpShoeRigs[i].visible = shoesActive;
    }
    if (shoesActive) {
      for (let i = 0; i < jumpShoeSprings.length; i++) {
        jumpShoeSprings[i].scale.set(
          springCompression * shoePop,
          springCompression * shoePop,
          shoePop
        );
      }
      const finFlare = airborne ? 0.52 + Math.sin(elapsed * 22) * 0.14 : 0.1 + Math.sin(elapsed * 8) * 0.04;
      for (let i = 0; i < jumpShoeFins.length; i++) {
        const f = jumpShoeFins[i];
        f.mesh.rotation.z = f.side * -finFlare;
      }
      const showRepulsor = airborne && jumpVel > -3;
      const repulsorScale = 0.85 + Math.sin(elapsed * 46) * 0.24 + (jumpVel > 6 ? 0.38 : 0);
      jumpShoeFlameMat.opacity = 0.72 + Math.sin(elapsed * 54) * 0.22;
      for (let i = 0; i < jumpShoeFlames.length; i++) {
        jumpShoeFlames[i].visible = showRepulsor;
        if (showRepulsor) {
          jumpShoeFlames[i].scale.set(1, repulsorScale, 1);
        }
      }
    }

    const over = Boolean(opts.overdrive);
    overdriveRig.visible = over;
    if (!over) {
      overdriveDeploy = 0;
    } else {
      overdriveDeploy = Math.min(1, overdriveDeploy + visDt * 5.0);
      overdriveRig.scale.setScalar(easeOutBack(overdriveDeploy));
      const auraBreath = 1 + Math.sin(elapsed * 14) * 0.09;
      overdriveColumn.scale.set(auraBreath, 1 + Math.cos(elapsed * 10) * 0.06, auraBreath);
      overdriveColumn.rotation.y = elapsed * 4.5;
      overdriveInnerColumn.scale.set(1 / auraBreath, 1 + Math.sin(elapsed * 12) * 0.07, 1 / auraBreath);
      overdriveInnerColumn.rotation.y = -elapsed * 5.8;

      overdriveBands[0].rotation.set(0.85, elapsed * 6.2, elapsed * 2.5);
      overdriveBands[1].rotation.set(-0.85, -elapsed * 5.8, -elapsed * 2.2);

      const waveT = (elapsed * 2.4) % 1;
      overdriveGroundRing.scale.setScalar(0.65 + waveT * 1.15);

      for (let i = 0; i < overdriveSpires.length; i++) {
        const sp = overdriveSpires[i];
        const t = (elapsed * 3.1 + sp.phase) % 1;
        const spiralA = sp.angle + t * 1.5;
        const flare = Math.sin(t * Math.PI) * 1.32;
        sp.mesh.position.set(
          Math.cos(spiralA) * sp.radius,
          0.22 + t * 1.85,
          Math.sin(spiralA) * sp.radius
        );
        sp.mesh.scale.set(Math.max(0.08, flare * 0.85), Math.max(0.1, flare * 1.45), Math.max(0.08, flare * 0.85));
      }
    }

    const chronoActive = Boolean(opts.timeSlow);
    chronoRig.visible = chronoActive;
    if (!chronoActive) {
      chronoDeploy = 0;
    } else {
      chronoDeploy = Math.min(1, chronoDeploy + visDt * 5.0);
      chronoRig.scale.setScalar(easeOutBack(chronoDeploy));
      chronoOuterRing.rotation.set(0.65 + Math.sin(elapsed * 1.6) * 0.25, elapsed * 2.1, elapsed * 0.9);
      chronoInnerRing.rotation.set(-0.55 + Math.cos(elapsed * 1.9) * 0.2, -elapsed * 3.2, elapsed * 1.4);
      chronoFloorRing.scale.setScalar(0.9 + Math.sin(elapsed * 4.5) * 0.14);
      chronoMat.opacity = (0.62 + Math.sin(elapsed * 6) * 0.18) * chronoDeploy;
    }

    const boardActive = Boolean(opts.hoverboard) && !opts.jetpack;
    hoverboardRig.visible = boardActive;
    if (!boardActive) {
      hoverboardDeploy = 0;
    } else {
      hoverboardDeploy = Math.min(1, hoverboardDeploy + visDt * 5.5);
      const hbPop = easeOutBack(hoverboardDeploy);
      const bob = Math.sin(elapsed * 9.5) * 0.025;
      const pitchTilt = Math.max(-0.28, Math.min(0.28, -hoverboardLastVelY * 0.018));
      hoverboardRig.position.set(0, 0.14 + bob, 0);
      hoverboardRig.rotation.set(pitchTilt, Math.sin(elapsed * 3.5) * 0.04, hoverboardLastLean * 1.15);
      hoverboardRig.scale.setScalar(hbPop);
      const flamePulse = 0.85 + Math.sin(elapsed * 36) * 0.24;
      for (let i = 0; i < hbThrusterFlames.length; i++) {
        hbThrusterFlames[i].scale.set(1, flamePulse, 1);
      }
    }

    const blasterActive = Boolean(opts.laserBlaster);
    blasterRig.visible = blasterActive;
    if (!blasterActive) {
      blasterDeploy = 0;
    } else {
      blasterDeploy = Math.min(1, blasterDeploy + visDt * 5.5);
      const bPop = easeOutBack(blasterDeploy);
      const recoil = Math.max(0, Math.min(1, opts.blasterRecoil ?? 0));
      blasterRig.scale.setScalar(bPop);
      for (let i = 0; i < blasterPods.length; i++) {
        const pod = blasterPods[i];
        pod.group.position.set(
          pod.side * (activeForm === 'fourarms' ? 0.62 : 0.50),
          activeForm === 'fourarms' ? 1.56 : 1.46,
          -0.08 + recoil * 0.16
        );
        pod.group.rotation.x = recoil * 0.22;
        pod.muzzle.scale.setScalar(1 + recoil * 0.7 + Math.sin(elapsed * 18 + i) * 0.1);
      }
    }
  };

  const updateAnimation = (
    dt: number,
    elapsed: number,
    runSpeed: number,
    isGrounded: boolean,
    isSliding: boolean,
    isIdle: boolean,
    squashY: number,
    leanX: number,
    isFlying = false,
    idlePoseTimer = 0,
    dizzyIntensity = 0,
    dizzyDir = 1,
    velY = 0,
    doubleJumpSpin = 0,
    isHoverboarding = false
  ) => {
    hoverboardLastLean = leanX;
    hoverboardLastVelY = velY;
    const hero = forms[activeForm];
    const safeDt = Math.min(0.05, Math.max(0.001, dt));
    const baseHeight = activeForm === 'ben' ? 0.88 : activeForm === 'fourarms' ? 0.98 : 0.94;
    const tempoScale = activeForm === 'xlr8' ? 1.16 : activeForm === 'fourarms' ? 0.9 : 1.0;
    const strideFreq = isIdle ? 4.2 : 0.42 * runSpeed * tempoScale;
    runPhase += dt * strideFreq;

    // Omnitrix Transformation Shockwave Burst update (zero-alloc)
    let dialPulse = 1;
    if (transformBurstTimer > 0) {
      transformBurstTimer = Math.max(0, transformBurstTimer - dt);
      const tp = 1 - transformBurstTimer / TRANSFORM_BURST_DUR;
      const tEase = 1 - Math.pow(1 - tp, 2.4);
      transformRig.visible = true;
      transformCoreSphere.scale.setScalar(0.45 + tEase * 1.55);
      transformCoreSphere.rotation.set(elapsed * 9, elapsed * 11, 0);
      transformBurstMat.opacity = (1 - tp) * 0.72;
      transformRingH.scale.setScalar(0.55 + tEase * 2.8);
      transformRingV.scale.setScalar(0.55 + tEase * 2.2);
      transformRingV.rotation.set(tp * 2.6, elapsed * 6, tp * 1.8);
      transformRingMat.opacity = (1 - tp) * 0.9;
      dialPulse = 1 + Math.sin(tp * Math.PI) * 0.24;
    } else {
      transformRig.visible = false;
    }

    // Keep contact shadow hidden while high in the air on jetpack
    hero.contactShadow.visible = !isFlying;

    if (isIdle) {
      wasFlipping = false;
      koStarsRig.visible = false;
      // Title screen hero pose: breathing, weight shift, periodic Omnitrix dial inspection & tap slam pose
      const posing = idlePoseTimer > 0;
      const poseWave = posing ? Math.sin(Math.min(1, idlePoseTimer / 0.85) * Math.PI) : 0;
      const watchCycle = Math.max(0, Math.sin(elapsed * 0.68) - 0.62) / 0.38;
      const hoverFloat =
        activeForm === 'ghostfreak'
          ? 0.14 + Math.sin(elapsed * 3.2) * 0.08
          : activeForm === 'stinkfly'
            ? 0.08 + Math.sin(elapsed * 4.5) * 0.05
            : 0;
      const bob = Math.sin(elapsed * 2.6) * 0.045 + poseWave * 0.12 + hoverFloat;
      const xlr8Lean = activeForm === 'xlr8' ? -0.14 : activeForm === 'wildmutt' ? -0.12 : 0;
      const wildmuttSniff = activeForm === 'wildmutt' ? Math.sin(elapsed * 6.5) * 0.08 : 0;

      hero.bodyPivot.position.y = THREE.MathUtils.damp(
        hero.bodyPivot.position.y,
        baseHeight + bob,
        14,
        safeDt
      );
      hero.bodyPivot.rotation.set(
        THREE.MathUtils.damp(hero.bodyPivot.rotation.x, xlr8Lean + poseWave * -0.1, 14, safeDt),
        Math.PI + Math.sin(elapsed * 0.85) * 0.16,
        THREE.MathUtils.damp(hero.bodyPivot.rotation.z, Math.sin(elapsed * 1.3) * 0.035, 14, safeDt)
      );
      hero.leftArm.rotation.set(
        THREE.MathUtils.damp(
          hero.leftArm.rotation.x,
          -0.42 - watchCycle * 0.72 - poseWave * 1.28,
          14,
          safeDt
        ),
        0,
        THREE.MathUtils.damp(
          hero.leftArm.rotation.z,
          -0.2 - poseWave * 0.35 + watchCycle * 0.22,
          14,
          safeDt
        )
      );
      hero.rightArm.rotation.set(
        THREE.MathUtils.damp(
          hero.rightArm.rotation.x,
          0.15 + Math.sin(elapsed * 2.4) * 0.08 - poseWave * 0.88,
          14,
          safeDt
        ),
        0,
        THREE.MathUtils.damp(hero.rightArm.rotation.z, 0.16 + poseWave * 0.36, 14, safeDt)
      );
      if (hero.extraLeftArm) {
        hero.extraLeftArm.rotation.set(
          THREE.MathUtils.damp(hero.extraLeftArm.rotation.x, 0.18 - poseWave * 0.94, 14, safeDt),
          0,
          THREE.MathUtils.damp(hero.extraLeftArm.rotation.z, -0.32 - poseWave * 0.28, 14, safeDt)
        );
      }
      if (hero.extraRightArm) {
        hero.extraRightArm.rotation.set(
          THREE.MathUtils.damp(hero.extraRightArm.rotation.x, -0.22 - poseWave * 0.94, 14, safeDt),
          0,
          THREE.MathUtils.damp(hero.extraRightArm.rotation.z, 0.32 + poseWave * 0.28, 14, safeDt)
        );
      }
      hero.leftLeg.rotation.set(
        THREE.MathUtils.damp(hero.leftLeg.rotation.x, 0.08 + poseWave * 0.2, 14, safeDt),
        0,
        THREE.MathUtils.damp(hero.leftLeg.rotation.z, 0, 14, safeDt)
      );
      hero.rightLeg.rotation.set(
        THREE.MathUtils.damp(hero.rightLeg.rotation.x, -0.08 - poseWave * 0.2, 14, safeDt),
        0,
        THREE.MathUtils.damp(hero.rightLeg.rotation.z, 0, 14, safeDt)
      );
      hero.headGroup.rotation.set(
        THREE.MathUtils.damp(
          hero.headGroup.rotation.x,
          Math.sin(elapsed * 1.4) * 0.05 + watchCycle * 0.16 - poseWave * 0.12 + wildmuttSniff,
          14,
          safeDt
        ),
        THREE.MathUtils.damp(
          hero.headGroup.rotation.y,
          Math.sin(elapsed * 0.9) * 0.14 - watchCycle * 0.22,
          14,
          safeDt
        ),
        THREE.MathUtils.damp(hero.headGroup.rotation.z, 0, 14, safeDt)
      );
      if (hero.omniRing) {
        hero.omniRing.scale.setScalar(dialPulse + watchCycle * 0.12 + poseWave * 0.14);
      }
      if (hero.wingsGroup) {
        const wingBeat = Math.sin(elapsed * 20) * 0.22;
        hero.wingsGroup.rotation.x = wingBeat;
        hero.wingsGroup.rotation.z = Math.cos(elapsed * 10) * 0.06;
        hero.wingsGroup.scale.set(1, 1 + wingBeat * 0.15, 1);
      }
      if (hero.tailGroup) {
        hero.tailGroup.rotation.y = Math.sin(elapsed * 3.2) * (0.2 + poseWave * 0.32);
        hero.tailGroup.rotation.x = Math.cos(elapsed * 2.1) * 0.08;
      }
      if (hero.flameParts) {
        for (let idx = 0; idx < hero.flameParts.length; idx++) {
          hero.flameParts[idx].scale.setScalar(
            0.94 + poseWave * 0.32 + Math.sin(elapsed * 18 + idx * 1.4) * 0.16
          );
        }
      }
      const poseScale = 1 + poseWave * 0.07;
      hero.bodyPivot.scale.set(
        THREE.MathUtils.damp(hero.bodyPivot.scale.x, poseScale, 16, safeDt),
        THREE.MathUtils.damp(hero.bodyPivot.scale.y, poseScale, 16, safeDt),
        THREE.MathUtils.damp(hero.bodyPivot.scale.z, poseScale, 16, safeDt)
      );
      return;
    }

    if (isFlying) {
      wasFlipping = false;
      koStarsRig.visible = false;
      jetpackFlightTime += dt;
      jetpackLastLean = leanX;

      const takeoffT = Math.min(1, jetpackFlightTime / 0.42);
      const takeoffEase = 1 - Math.pow(1 - takeoffT, 3);
      // Sleek superhero aerial flight pitch + dynamic hover weave + turn banking
      const hoverBob = Math.sin(elapsed * 5.4) * 0.065 + Math.cos(elapsed * 9.2) * 0.022;
      const flightPitch = THREE.MathUtils.lerp(-0.24, -0.62, takeoffEase) + Math.sin(elapsed * 4.5) * 0.035;
      const flightRoll = leanX * 1.48;
      const bodyY = 0.96 + hoverBob;

      hero.bodyPivot.position.y = THREE.MathUtils.damp(hero.bodyPivot.position.y, bodyY, 18, safeDt);
      hero.bodyPivot.rotation.set(
        THREE.MathUtils.damp(hero.bodyPivot.rotation.x, flightPitch, 18, safeDt),
        Math.PI,
        THREE.MathUtils.damp(hero.bodyPivot.rotation.z, flightRoll, 18, safeDt)
      );

      // Heroic superhero flight pose: lead arm reaching forward, trailing arm angled back for aero control
      const armBuffet = Math.sin(elapsed * 11) * 0.06;
      hero.leftArm.rotation.set(
        THREE.MathUtils.damp(hero.leftArm.rotation.x, -2.32 + armBuffet, 18, safeDt),
        0,
        THREE.MathUtils.damp(hero.leftArm.rotation.z, -0.18 + leanX * 0.28, 18, safeDt)
      );
      hero.rightArm.rotation.set(
        THREE.MathUtils.damp(hero.rightArm.rotation.x, 0.46 - armBuffet, 18, safeDt),
        0,
        THREE.MathUtils.damp(hero.rightArm.rotation.z, 0.36 + leanX * 0.34, 18, safeDt)
      );
      if (hero.extraLeftArm) {
        hero.extraLeftArm.rotation.set(
          THREE.MathUtils.damp(hero.extraLeftArm.rotation.x, 0.55 + armBuffet, 18, safeDt),
          0,
          THREE.MathUtils.damp(hero.extraLeftArm.rotation.z, -0.45 + leanX * 0.3, 18, safeDt)
        );
      }
      if (hero.extraRightArm) {
        hero.extraRightArm.rotation.set(
          THREE.MathUtils.damp(hero.extraRightArm.rotation.x, 0.55 - armBuffet, 18, safeDt),
          0,
          THREE.MathUtils.damp(hero.extraRightArm.rotation.z, 0.45 + leanX * 0.3, 18, safeDt)
        );
      }

      // Streamlined staggered legs with high-speed slipstream flutter
      const legFlutter = Math.sin(elapsed * 8.5) * 0.075;
      hero.leftLeg.rotation.set(
        THREE.MathUtils.damp(hero.leftLeg.rotation.x, 0.28 + legFlutter, 18, safeDt),
        0,
        THREE.MathUtils.damp(hero.leftLeg.rotation.z, -0.05, 18, safeDt)
      );
      hero.rightLeg.rotation.set(
        THREE.MathUtils.damp(hero.rightLeg.rotation.x, 0.54 - legFlutter, 18, safeDt),
        0,
        THREE.MathUtils.damp(hero.rightLeg.rotation.z, 0.05, 18, safeDt)
      );

      // Head lifted looking ahead down the skyway and banking slightly into turns
      hero.headGroup.rotation.set(
        THREE.MathUtils.damp(hero.headGroup.rotation.x, 0.56 - (1 - takeoffEase) * 0.2, 18, safeDt),
        THREE.MathUtils.damp(hero.headGroup.rotation.y, -leanX * 0.55, 18, safeDt),
        THREE.MathUtils.damp(hero.headGroup.rotation.z, -leanX * 0.22, 18, safeDt)
      );

      if (hero.omniRing) {
        hero.omniRing.scale.setScalar(dialPulse);
      }
      if (hero.wingsGroup) {
        const wingBeat = Math.sin(elapsed * 42) * 0.22;
        hero.wingsGroup.rotation.x = wingBeat;
        hero.wingsGroup.scale.set(1, 1 + wingBeat * 0.16, 1);
      }
      if (hero.tailGroup) {
        hero.tailGroup.rotation.y = Math.sin(elapsed * 10) * 0.24 - leanX * 0.4;
        hero.tailGroup.rotation.x = 0.22;
      }
      if (hero.flameParts) {
        for (let idx = 0; idx < hero.flameParts.length; idx++) {
          hero.flameParts[idx].scale.setScalar(1.18 + Math.sin(elapsed * 24 + idx * 1.4) * 0.2);
        }
      }
      hero.bodyPivot.scale.set(
        THREE.MathUtils.damp(hero.bodyPivot.scale.x, 1, 16, safeDt),
        THREE.MathUtils.damp(hero.bodyPivot.scale.y, 1, 16, safeDt),
        THREE.MathUtils.damp(hero.bodyPivot.scale.z, 1, 16, safeDt)
      );

      // Lock jetpack rig flush onto the tilted hero's back & match banking roll
      const torsoHeight = activeForm === 'fourarms' ? 0.45 : 0.38;
      const backDist = activeForm === 'fourarms' ? 0.31 : activeForm === 'wildmutt' ? 0.30 : 0.24;
      const sinP = Math.sin(flightPitch);
      const cosP = Math.cos(flightPitch);
      jetpackRig.position.set(
        -Math.sin(flightRoll) * 0.16,
        bodyY + cosP * torsoHeight - sinP * backDist,
        sinP * torsoHeight + cosP * backDist
      );
      jetpackRig.rotation.set(flightPitch, 0, -flightRoll);
      jetpackRig.scale.setScalar(activeForm === 'fourarms' ? 1.14 : 1.0);
      return;
    }
    jetpackFlightTime = 0;
    jetpackLastLean = 0;

    const dAmt = dizzyIntensity > 0.001 ? Math.min(1, dizzyIntensity) : 0;
    const headSpinYaw = dAmt > 0 ? Math.sin(elapsed * 16) * 0.72 * dAmt * dizzyDir : 0;
    const headSpinRoll = dAmt > 0 ? Math.cos(elapsed * 16) * 0.46 * dAmt * dizzyDir : 0;
    const headSpinPitch = dAmt > 0 ? Math.sin(elapsed * 22) * 0.22 * dAmt : 0;
    const bodySwayZ = dAmt > 0 ? Math.sin(elapsed * 11) * 0.24 * dAmt * dizzyDir : 0;

    let targetBodyY = baseHeight;
    let targetPitch = 0;
    let targetYaw = Math.PI;
    let targetRoll = leanX;
    let targetLArmX = 0;
    let targetLArmZ = -0.18;
    let targetRArmX = 0;
    let targetRArmZ = 0.18;
    let targetExLArmX = 0;
    let targetExLArmZ = -0.34;
    let targetExRArmX = 0;
    let targetExRArmZ = 0.34;
    let targetLLegX = 0;
    let targetLLegZ = 0;
    let targetRLegX = 0;
    let targetRLegZ = 0;
    let targetHeadX = 0.1;
    let targetHeadY = 0;
    let targetHeadZ = 0;
    let targetScaleX = 1;
    let targetScaleY = 1;
    let targetScaleZ = 1;
    let isFlippingNow = false;
    let blendLambda = 24;

    if (isSliding) {
      // Expressive baseball/parkour slide: front leg extended, trailing knee tucked, low aerodynamic lean
      const skim = Math.sin(elapsed * 32) * 0.02;
      targetBodyY = 0.44 + skim;
      targetPitch = 1.12;
      targetYaw = Math.PI - 0.14;
      targetRoll = leanX * 0.65 + bodySwayZ * 0.5;
      targetLArmX = -0.65;
      targetLArmZ = -0.52;
      targetRArmX = 0.38;
      targetRArmZ = 0.48;
      targetExLArmX = -0.5;
      targetExLArmZ = -0.6;
      targetExRArmX = 0.25;
      targetExRArmZ = 0.55;
      targetLLegX = -0.58;
      targetLLegZ = -0.06;
      targetRLegX = 0.68;
      targetRLegZ = 0.08;
      targetHeadX = -0.58 + headSpinPitch;
      targetHeadY = 0.14 + headSpinYaw;
      targetHeadZ = headSpinRoll;
      targetScaleX = 1.08;
      targetScaleY = 0.84;
      targetScaleZ = 1.08;
      blendLambda = 28;
    } else if (!isGrounded) {
      // Dynamic mid-air pose driven by vertical velocity + 360° Jump Shoes double-jump flip
      isFlippingNow = doubleJumpSpin > 0.001 && doubleJumpSpin < 0.999;
      if (isFlippingNow) {
        const flipEase = doubleJumpSpin * doubleJumpSpin * (3 - 2 * doubleJumpSpin);
        targetBodyY = baseHeight + 0.06;
        targetPitch = -0.22 - flipEase * Math.PI * 2;
        targetYaw = Math.PI;
        targetRoll = leanX * 0.85;
        targetLArmX = -1.1;
        targetLArmZ = -0.25;
        targetRArmX = -1.1;
        targetRArmZ = 0.25;
        targetExLArmX = -0.9;
        targetExLArmZ = -0.35;
        targetExRArmX = -0.9;
        targetExRArmZ = 0.35;
        targetLLegX = -0.95;
        targetLLegZ = -0.05;
        targetRLegX = -0.85;
        targetRLegZ = 0.05;
        targetHeadX = -0.35;
        targetHeadY = 0;
        targetHeadZ = 0;
        blendLambda = 30;
      } else {
        const riseFactor = Math.max(-1, Math.min(1, velY / 14));
        const stinkGlide = activeForm === 'stinkfly' && velY < 0;
        const ghostFloat = activeForm === 'ghostfreak';
        targetBodyY = baseHeight + (ghostFloat ? Math.sin(elapsed * 6) * 0.06 : 0);
        targetPitch = stinkGlide
          ? -0.34
          : THREE.MathUtils.lerp(-0.28, -0.04, (riseFactor + 1) * 0.5);
        targetYaw = Math.PI;
        targetRoll = leanX * 1.15 + bodySwayZ * 0.65;
        targetLArmX = ghostFloat
          ? -1.25 + Math.sin(elapsed * 7) * 0.22
          : -1.75 + (1 - riseFactor) * 0.55;
        targetLArmZ = -0.32 - dAmt * 0.35;
        targetRArmX = ghostFloat
          ? -0.85 + Math.cos(elapsed * 7) * 0.22
          : 0.45 + (1 - riseFactor) * 0.25;
        targetRArmZ = 0.28 + dAmt * 0.35;
        targetExLArmX = -1.1;
        targetExLArmZ = -0.48;
        targetExRArmX = 0.55;
        targetExRArmZ = 0.48;
        targetLLegX = ghostFloat ? 0.32 : riseFactor > 0 ? -0.82 : 0.38;
        targetLLegZ = -0.04;
        targetRLegX = ghostFloat ? 0.44 : riseFactor > 0 ? 0.58 : -0.28;
        targetRLegZ = 0.04;
        targetHeadX = 0.14 * riseFactor + headSpinPitch;
        targetHeadY = headSpinYaw;
        targetHeadZ = headSpinRoll;
        blendLambda = 22;
      }
      const invXZ = 1 / Math.sqrt(Math.max(0.65, squashY));
      targetScaleX = invXZ;
      targetScaleY = squashY;
      targetScaleZ = invXZ;
    } else if (isHoverboarding) {
      // Elevated Galvan Hoverboard surf stance locked onto board deck
      const carve = Math.sin(elapsed * 5.2) * 0.05;
      targetBodyY = baseHeight + 0.16 + Math.sin(elapsed * 9.5) * 0.025;
      targetPitch = -0.14;
      targetYaw = Math.PI + 0.56 + carve;
      targetRoll = leanX * 1.18 + bodySwayZ * 0.6;
      targetLArmX = -0.32;
      targetLArmZ = -0.78 - leanX * 0.25;
      targetRArmX = 0.24;
      targetRArmZ = 0.78 - leanX * 0.25;
      targetExLArmX = -0.22;
      targetExLArmZ = -0.65;
      targetExRArmX = 0.2;
      targetExRArmZ = 0.65;
      targetLLegX = -0.24;
      targetLLegZ = -0.06;
      targetRLegX = 0.24;
      targetRLegZ = 0.06;
      targetHeadX = 0.06 + headSpinPitch;
      targetHeadY = -0.52 + headSpinYaw;
      targetHeadZ = headSpinRoll;
      const invXZ = 1 / Math.sqrt(Math.max(0.65, squashY));
      targetScaleX = invXZ;
      targetScaleY = squashY;
      targetScaleZ = invXZ;
      blendLambda = 26;
    } else {
      // High-energy sprint cycle with form-specific personality, torso counter-twist & shoulder roll
      const swing = Math.sin(runPhase);
      const bounce =
        Math.abs(Math.cos(runPhase)) * (activeForm === 'fourarms' ? 0.115 : 0.095);
      const isGhost = activeForm === 'ghostfreak';
      const isWild = activeForm === 'wildmutt';
      const isXlr8 = activeForm === 'xlr8';
      const isFourArms = activeForm === 'fourarms';

      const forwardPitch = isXlr8
        ? -0.40
        : isWild
          ? -0.45 + Math.cos(runPhase * 2) * 0.06
          : isFourArms
            ? -0.14
            : -0.18;

      targetBodyY =
        baseHeight +
        bounce +
        (isGhost ? 0.15 + Math.sin(elapsed * 5.2) * 0.09 : 0);
      targetPitch = forwardPitch;
      targetYaw = Math.PI + swing * (isWild ? 0.11 : 0.085);
      targetRoll = leanX + swing * (isWild ? 0.065 : 0.042) + bodySwayZ;

      const legAmp = isXlr8 ? 1.12 : isFourArms ? 0.92 : 1.0;
      targetLLegX = isGhost ? 0.32 + Math.sin(elapsed * 5) * 0.14 : swing * legAmp;
      targetLLegZ = dAmt * -0.1;
      targetRLegX = isGhost ? 0.44 - Math.sin(elapsed * 5) * 0.14 : -swing * legAmp;
      targetRLegZ = dAmt * 0.1;

      const armAmp = isXlr8 ? 1.04 : 0.92;
      targetLArmX = isGhost
        ? -0.95 + Math.sin(elapsed * 6) * 0.24
        : -swing * armAmp;
      targetLArmZ = -0.18 - Math.max(0, -swing) * 0.08 - dAmt * 0.48;
      targetRArmX = isGhost
        ? -0.75 + Math.cos(elapsed * 6) * 0.24
        : swing * armAmp;
      targetRArmZ = 0.18 + Math.max(0, swing) * 0.08 + dAmt * 0.48;

      targetExLArmX = isFourArms ? swing * 0.84 + 0.25 : swing * 0.78;
      targetExLArmZ = -0.34 - dAmt * 0.32;
      targetExRArmX = isFourArms ? -swing * 0.84 + 0.25 : -swing * 0.78;
      targetExRArmZ = 0.34 + dAmt * 0.32;

      targetHeadX = (isXlr8 ? 0.18 : 0.1) + headSpinPitch;
      targetHeadY = -swing * 0.04 + headSpinYaw;
      targetHeadZ = headSpinRoll;

      const invXZ = 1 / Math.sqrt(Math.max(0.65, squashY));
      targetScaleX = invXZ;
      targetScaleY = squashY;
      targetScaleZ = invXZ;
      blendLambda = 26;
    }

    // Wrap cleanly when exiting a 360° front flip so bodyPivot.rotation.x never unwinds backwards
    if (wasFlipping && !isFlippingNow) {
      hero.bodyPivot.rotation.x = -0.22;
    }
    wasFlipping = isFlippingNow;

    hero.bodyPivot.position.y = THREE.MathUtils.damp(
      hero.bodyPivot.position.y,
      targetBodyY,
      blendLambda,
      safeDt
    );
    hero.bodyPivot.rotation.set(
      isFlippingNow
        ? targetPitch
        : THREE.MathUtils.damp(hero.bodyPivot.rotation.x, targetPitch, blendLambda, safeDt),
      THREE.MathUtils.damp(hero.bodyPivot.rotation.y, targetYaw, blendLambda, safeDt),
      THREE.MathUtils.damp(hero.bodyPivot.rotation.z, targetRoll, blendLambda, safeDt)
    );
    hero.leftArm.rotation.set(
      THREE.MathUtils.damp(hero.leftArm.rotation.x, targetLArmX, blendLambda, safeDt),
      0,
      THREE.MathUtils.damp(hero.leftArm.rotation.z, targetLArmZ, blendLambda, safeDt)
    );
    hero.rightArm.rotation.set(
      THREE.MathUtils.damp(hero.rightArm.rotation.x, targetRArmX, blendLambda, safeDt),
      0,
      THREE.MathUtils.damp(hero.rightArm.rotation.z, targetRArmZ, blendLambda, safeDt)
    );
    if (hero.extraLeftArm) {
      hero.extraLeftArm.rotation.set(
        THREE.MathUtils.damp(hero.extraLeftArm.rotation.x, targetExLArmX, blendLambda, safeDt),
        0,
        THREE.MathUtils.damp(hero.extraLeftArm.rotation.z, targetExLArmZ, blendLambda, safeDt)
      );
    }
    if (hero.extraRightArm) {
      hero.extraRightArm.rotation.set(
        THREE.MathUtils.damp(hero.extraRightArm.rotation.x, targetExRArmX, blendLambda, safeDt),
        0,
        THREE.MathUtils.damp(hero.extraRightArm.rotation.z, targetExRArmZ, blendLambda, safeDt)
      );
    }
    hero.leftLeg.rotation.set(
      THREE.MathUtils.damp(hero.leftLeg.rotation.x, targetLLegX, blendLambda, safeDt),
      0,
      THREE.MathUtils.damp(hero.leftLeg.rotation.z, targetLLegZ, blendLambda, safeDt)
    );
    hero.rightLeg.rotation.set(
      THREE.MathUtils.damp(hero.rightLeg.rotation.x, targetRLegX, blendLambda, safeDt),
      0,
      THREE.MathUtils.damp(hero.rightLeg.rotation.z, targetRLegZ, blendLambda, safeDt)
    );
    hero.headGroup.rotation.set(
      THREE.MathUtils.damp(hero.headGroup.rotation.x, targetHeadX, blendLambda, safeDt),
      THREE.MathUtils.damp(hero.headGroup.rotation.y, targetHeadY, blendLambda, safeDt),
      THREE.MathUtils.damp(hero.headGroup.rotation.z, targetHeadZ, blendLambda, safeDt)
    );
    hero.bodyPivot.scale.set(
      THREE.MathUtils.damp(hero.bodyPivot.scale.x, targetScaleX, blendLambda, safeDt),
      THREE.MathUtils.damp(hero.bodyPivot.scale.y, targetScaleY, blendLambda, safeDt),
      THREE.MathUtils.damp(hero.bodyPivot.scale.z, targetScaleZ, blendLambda, safeDt)
    );

    if (hero.omniRing) {
      hero.omniRing.scale.setScalar(dialPulse);
    }

    if (!isSliding) {
      if (hero.wingsGroup) {
        const wingBeat = Math.sin(elapsed * (isGrounded ? 28 : 42)) * 0.26;
        hero.wingsGroup.rotation.x = wingBeat;
        hero.wingsGroup.rotation.z = Math.cos(elapsed * 21) * 0.08;
        hero.wingsGroup.scale.set(1, 1 + wingBeat * 0.2, 1);
      }
      if (hero.tailGroup) {
        hero.tailGroup.rotation.y = Math.sin(runPhase * 0.7) * 0.26 - leanX * 0.25;
        hero.tailGroup.rotation.x =
          activeForm === 'xlr8'
            ? 0.25 + Math.sin(runPhase * 2) * 0.08
            : Math.cos(elapsed * 4.5) * 0.1;
      }
      if (hero.flameParts) {
        for (let idx = 0; idx < hero.flameParts.length; idx++) {
          hero.flameParts[idx].scale.setScalar(0.92 + Math.sin(elapsed * 26 + idx * 1.4) * 0.18);
        }
      }
    }

    // Orbiting 3D dizzy stars halo above head during side-bump stumble
    if (dAmt > 0) {
      wrapper.updateMatrixWorld(true);
      hero.headGroup.getWorldPosition(_koHeadPos);
      wrapper.worldToLocal(_koHeadPos);
      koStarsRig.visible = true;
      koStarsRig.position.set(
        _koHeadPos.x,
        _koHeadPos.y + 0.46 + Math.sin(elapsed * 8) * 0.04,
        _koHeadPos.z
      );
      koStarsRig.rotation.y = elapsed * 8.2 * dizzyDir;
      koStarsRig.rotation.z = Math.sin(elapsed * 6.4) * 0.22 * dAmt;
      koStarMat.color.setHex(0xfacc15);
      koStarMat.opacity = Math.min(0.95, 0.35 + dAmt * 0.65);
      for (let i = 0; i < koStars.length; i++) {
        koStars[i].rotation.y = elapsed * 9 + i * 1.1;
        koStars[i].position.y = Math.sin(elapsed * 10 + i * 1.6) * 0.05;
      }
    } else {
      koStarsRig.visible = false;
    }
  };

  const resetDeathPose = () => {
    deathRing.visible = false;
    deathRing.scale.setScalar(1);
    deathRingMat.opacity = 0;
    deathRing2.visible = false;
    deathRing2.scale.setScalar(1);
    deathRing2Mat.opacity = 0;
    impactSlashRing.visible = false;
    impactSlashRing.scale.setScalar(1);
    impactSlashRing.rotation.set(0, 0, 0);
    impactSlashMat.opacity = 0;
    deathBurstSphere.visible = false;
    deathBurstSphere.scale.setScalar(1);
    deathBurstSphere.rotation.set(0, 0, 0);
    deathBurstMat.opacity = 0;
    omnitrixPulseRing.visible = false;
    omnitrixPulseRing.scale.setScalar(1);
    omnitrixPulseRing.rotation.set(0, 0, 0);
    omnitrixPulseMat.opacity = 0;
    transformBurstTimer = 0;
    transformRig.visible = false;
    koStarsRig.visible = false;
    koStarsRig.position.set(0, 1.2, 0);
    koStarsRig.rotation.set(0, 0, 0);
    koStarsRig.scale.setScalar(1);
    for (let i = 0; i < FORM_KEYS.length; i++) {
      const formKey = FORM_KEYS[i];
      const hero = forms[formKey];
      const baseHeight = formKey === 'ben' ? 0.88 : formKey === 'fourarms' ? 0.98 : 0.94;
      hero.bodyPivot.position.set(0, baseHeight, 0);
      hero.bodyPivot.rotation.set(0, Math.PI, 0);
      hero.bodyPivot.scale.set(1, 1, 1);
      hero.headGroup.rotation.set(0, 0, 0);
      hero.leftArm.rotation.set(0, 0, 0);
      hero.rightArm.rotation.set(0, 0, 0);
      hero.leftLeg.rotation.set(0, 0, 0);
      hero.rightLeg.rotation.set(0, 0, 0);
      if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(0, 0, 0);
      if (hero.extraRightArm) hero.extraRightArm.rotation.set(0, 0, 0);
      if (hero.tailGroup) hero.tailGroup.rotation.set(0, 0, 0);
      if (hero.flameParts) {
        for (let idx = 0; idx < hero.flameParts.length; idx++) {
          hero.flameParts[idx].scale.setScalar(1);
        }
      }
      hero.contactShadow.visible = true;
      hero.contactShadow.scale.set(1, 1, 1);
    }
  };

  const updateDeathAnimation = (
    deathElapsed: number,
    duration: number,
    fallDir: number,
    elapsed: number,
    cause: DeathCause = 'hover_train',
    variant: DeathVariant = 0
  ) => {
    const hero = forms[activeForm];
    const baseHeight = activeForm === 'ben' ? 0.88 : activeForm === 'fourarms' ? 0.98 : 0.94;
    const p = Math.min(1, Math.max(0, deathElapsed / Math.max(0.1, duration)));
    const alt = variant === 1;
    transformBurstTimer = 0;
    transformRig.visible = false;
    koStarMat.opacity = 0.94;

    // Tint multi-stage shockwaves & impact VFX based on obstacle cause
    let primaryHex = 0xff453a;
    let secondaryHex = 0xfbbf24;
    if (cause === 'laser_gate') {
      primaryHex = Math.sin(elapsed * 45) > 0 ? 0x38bdf8 : 0xef4444;
      secondaryHex = 0x7dd3fc;
    } else if (cause === 'low_barrier') {
      primaryHex = 0xfacc15;
      secondaryHex = 0xfb923c;
    } else if (cause === 'moving_train' || cause === 'boss_laser') {
      primaryHex = 0xff3b30;
      secondaryHex = 0xfacc15;
    } else if (cause === 'drone') {
      primaryHex = 0xef4444;
      secondaryHex = 0x38bdf8;
    } else if (cause === 'rail_gap') {
      primaryHex = 0xef4444;
      secondaryHex = 0x65ff2e;
    } else if (cause === 'saw_blade') {
      primaryHex = 0xfb923c;
      secondaryHex = 0xef4444;
    } else if (cause === 'spike_pit') {
      primaryHex = 0x10b981;
      secondaryHex = 0x67e8f9;
    } else if (cause === 'shock_pylon') {
      primaryHex = 0xe879f9;
      secondaryHex = 0x38bdf8;
    }
    deathRingMat.color.setHex(primaryHex);
    deathRing2Mat.color.setHex(secondaryHex);
    deathBurstMat.color.setHex(primaryHex);
    impactSlashMat.color.setHex(secondaryHex);

    const slamP =
      cause === 'laser_gate'
        ? variant === 3
          ? 0.68
          : variant === 2
            ? 0.66
            : alt
              ? 0.64
              : 0.72
        : cause === 'shock_pylon'
          ? variant === 3
            ? 0.68
            : variant === 2
              ? 0.66
              : alt
                ? 0.64
                : 0.70
          : cause === 'boss_laser'
            ? variant === 3
              ? 0.66
              : 0.56
            : cause === 'rail_gap'
              ? 0.56
              : cause === 'moving_train'
                ? variant === 3
                  ? 0.58
                  : 0.54
                : cause === 'saw_blade'
                  ? variant === 3
                    ? 0.68
                    : variant === 1
                      ? 0.50
                      : 0.52
                  : cause === 'spike_pit'
                    ? variant === 2
                      ? 0.56
                      : variant === 0
                        ? 0.54
                        : 0.52
                    : cause === 'low_barrier'
                      ? variant === 3
                        ? 0.50
                        : 0.46
                      : cause === 'drone'
                        ? variant === 3
                          ? 0.72
                          : 0.50
                        : 0.48;

    // 1) Initial collision energy burst sphere + frontal impact blast halo
    if (p < 0.28) {
      const bp = p / 0.28;
      const bEase = 1 - Math.pow(1 - bp, 2.5);
      deathBurstSphere.visible = true;
      deathBurstSphere.position.set(0, Math.max(0.45, hero.bodyPivot.position.y), 0);
      deathBurstSphere.scale.setScalar(0.55 + bEase * (cause === 'moving_train' || cause === 'boss_laser' ? 1.85 : 1.45));
      deathBurstSphere.rotation.set(elapsed * 8, elapsed * 10 * fallDir, 0);
      deathBurstMat.opacity = (1 - bp) * 0.78;
    } else {
      deathBurstSphere.visible = false;
    }

    if (cause !== 'rail_gap' && p < 0.42) {
      const sp = p / 0.42;
      const sEase = 1 - Math.pow(1 - sp, 2.2);
      impactSlashRing.visible = true;
      impactSlashRing.position.set(0, Math.max(0.55, hero.bodyPivot.position.y), -0.18);
      impactSlashRing.rotation.set(0.18, fallDir * 0.28, elapsed * 4 * fallDir);
      impactSlashRing.scale.setScalar(0.55 + sEase * (cause === 'moving_train' || cause === 'boss_laser' ? 3.4 : 2.65));
      impactSlashMat.opacity = (1 - sp) * 0.85;
    } else {
      impactSlashRing.visible = false;
    }

    // 2) Omnitrix Timeout Red-Blink Pulse Ring around hero during overload window
    if (p > 0.16 && p < 0.88) {
      const op = (p - 0.16) / 0.72;
      const redBlink = Math.sin(p * 36) > 0;
      omnitrixPulseRing.visible = true;
      omnitrixPulseRing.position.set(0, Math.max(0.35, hero.bodyPivot.position.y), 0);
      omnitrixPulseRing.rotation.set(Math.PI * 0.35 + op * 1.8, elapsed * 5 * fallDir, op * 2.2);
      const pulseScale = 0.75 + Math.sin(op * Math.PI) * 1.15 + (redBlink ? 0.18 : 0);
      omnitrixPulseRing.scale.setScalar(pulseScale);
      omnitrixPulseMat.color.setHex(redBlink ? 0xff2d20 : 0x65ff2e);
      omnitrixPulseMat.opacity = Math.sin(op * Math.PI) * (redBlink ? 0.85 : 0.42);
    } else {
      omnitrixPulseRing.visible = false;
    }

    // 3) Ground rings: initial blast ring + secondary crater shockwave at actual ground slam
    if (cause === 'rail_gap') {
      if (p < 0.42) {
        const rp = p / 0.42;
        deathRing.visible = true;
        deathRing.scale.setScalar(0.6 + rp * 2.6);
        deathRingMat.opacity = (1 - rp) * 0.78;
      } else {
        deathRing.visible = false;
      }
      if (p > 0.14 && p < 0.62) {
        const rp2 = (p - 0.14) / 0.48;
        deathRing2.visible = true;
        deathRing2.scale.setScalar(0.4 + rp2 * 3.1);
        deathRing2Mat.opacity = (1 - rp2) * 0.72;
      } else {
        deathRing2.visible = false;
      }
    } else {
      if (p < 0.46) {
        const rp = p / 0.46;
        const ringEase = 1 - Math.pow(1 - rp, 2.4);
        deathRing.visible = true;
        deathRing.scale.setScalar(0.5 + ringEase * (cause === 'moving_train' || cause === 'boss_laser' ? 4.4 : 3.4));
        deathRingMat.opacity = (1 - rp) * 0.88;
      } else {
        deathRing.visible = false;
      }
      if (p >= slamP && p < slamP + 0.46) {
        const rp2 = (p - slamP) / 0.46;
        const ease2 = 1 - Math.pow(1 - rp2, 2.5);
        deathRing2.visible = true;
        deathRing2.scale.setScalar(0.45 + ease2 * (cause === 'moving_train' || cause === 'boss_laser' ? 4.5 : 3.6));
        deathRing2Mat.opacity = (1 - rp2) * 0.92;
      } else {
        deathRing2.visible = false;
      }
    }

    if (cause === 'low_barrier') {
      hero.contactShadow.visible = true;
      if (variant === 3) {
        // Variant 3: Pinwheel Barrel-Roll Skid -> Splayed Back Collapse
        const rollAngle = fallDir * Math.PI * 3.85;
        if (p < 0.50) {
          const t = p / 0.50;
          const easeOut = 1 - Math.pow(1 - t, 2.4);
          const arcY = Math.sin(t * Math.PI) * 1.18;
          hero.bodyPivot.position.set(0, THREE.MathUtils.lerp(baseHeight, 0.24, t * t) + arcY, 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(-0.12, Math.PI * 0.48, easeOut),
            Math.PI + fallDir * 0.55 * easeOut,
            rollAngle * easeOut
          );
          hero.leftArm.rotation.set(-0.35, 0, -1.42);
          hero.rightArm.rotation.set(-0.35, 0, 1.42);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.25, 0, -1.18);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.25, 0, 1.18);
          hero.leftLeg.rotation.set(0.16, 0, -0.34);
          hero.rightLeg.rotation.set(-0.12, 0, 0.34);
          hero.headGroup.rotation.set(-0.25, fallDir * 0.35 * easeOut, 0);
          if (hero.tailGroup) hero.tailGroup.rotation.set(0.32 * easeOut, fallDir * 0.4, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(0.84 + 0.56 * t);
        } else if (p < 0.78) {
          const bt = (p - 0.50) / 0.28;
          const bounce = Math.sin(bt * Math.PI) * 0.22 * (1 - bt);
          const splay = Math.sin(bt * Math.PI) * 0.28;
          hero.bodyPivot.position.set(0, 0.24 + bounce, 0);
          hero.bodyPivot.rotation.set(
            Math.PI * 0.48 - Math.sin(bt * Math.PI) * 0.14,
            Math.PI + fallDir * 0.55,
            rollAngle
          );
          hero.leftArm.rotation.set(-0.28 + splay, 0, -1.42);
          hero.rightArm.rotation.set(-0.22 + splay, 0, 1.42);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.25, 0, -1.18);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.25, 0, 1.18);
          hero.leftLeg.rotation.set(0.24 - splay * 0.4, 0, -0.38);
          hero.rightLeg.rotation.set(0.12 - splay * 0.4, 0, 0.38);
          hero.headGroup.rotation.set(-0.34, fallDir * 0.35, 0);
          const squash = bt < 0.36 ? Math.sin((bt / 0.36) * Math.PI) * 0.18 : 0;
          hero.bodyPivot.scale.set(1 + squash, 1 - squash * 0.84, 1 + squash * 0.7);
          hero.contactShadow.scale.setScalar(1.4);
        } else {
          const twitch = Math.sin(elapsed * 2.3) * 0.028;
          hero.bodyPivot.position.set(0, 0.24, 0);
          hero.bodyPivot.rotation.set(Math.PI * 0.48, Math.PI + fallDir * 0.55, rollAngle);
          hero.leftArm.rotation.set(-0.28 + twitch, 0, -1.42);
          hero.rightArm.rotation.set(-0.22 - twitch, 0, 1.42);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.25, 0, -1.18);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.25, 0, 1.18);
          hero.leftLeg.rotation.set(0.24, 0, -0.38);
          hero.rightLeg.rotation.set(0.12, 0, 0.38);
          hero.headGroup.rotation.set(-0.34, fallDir * 0.35 + twitch, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(1.4);
        }
      } else if (variant === 2) {
        // Variant 2: Vault-Vault Scorpion Faceplant
        if (p < 0.44) {
          const t = p / 0.44;
          const easeOut = 1 - Math.pow(1 - t, 2.5);
          const arcY = Math.sin(t * Math.PI) * 1.12;
          hero.bodyPivot.position.set(0, THREE.MathUtils.lerp(baseHeight, 0.22, t * t) + arcY, 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(-0.2, -Math.PI * 0.54, easeOut),
            Math.PI + fallDir * 0.18 * easeOut,
            fallDir * 0.14 * Math.sin(t * Math.PI)
          );
          hero.leftArm.rotation.set(-2.25 * easeOut, 0, -0.65);
          hero.rightArm.rotation.set(-2.15 * easeOut, 0, 0.65);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-1.7 * easeOut, 0, -0.8);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-1.7 * easeOut, 0, 0.8);
          hero.leftLeg.rotation.set(-1.15 * easeOut, 0, -0.18);
          hero.rightLeg.rotation.set(-0.95 * easeOut, 0, 0.18);
          hero.headGroup.rotation.set(0.32 * easeOut, fallDir * 0.24 * easeOut, 0);
          if (hero.tailGroup) hero.tailGroup.rotation.set(-0.55 * easeOut, 0, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(0.84 + 0.5 * t);
        } else if (p < 0.78) {
          const bt = (p - 0.44) / 0.34;
          const bounce = Math.sin(bt * Math.PI) * 0.15 * (1 - bt);
          // Extreme cartoon scorpion heel-arch overhead before snapping flat
          const scorpWhip = Math.sin(bt * Math.PI) * 1.35;
          hero.bodyPivot.position.set(0, 0.22 + bounce, 0);
          hero.bodyPivot.rotation.set(
            -Math.PI * 0.54 + Math.sin(bt * Math.PI) * 0.16,
            Math.PI + fallDir * 0.18,
            0
          );
          hero.leftArm.rotation.set(-2.25, 0, -0.95);
          hero.rightArm.rotation.set(-2.15, 0, 0.95);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-1.7, 0, -0.88);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-1.7, 0, 0.88);
          hero.leftLeg.rotation.set(-0.2 - scorpWhip, 0, -0.2);
          hero.rightLeg.rotation.set(-0.15 - scorpWhip * 0.88, 0, 0.2);
          hero.headGroup.rotation.set(-0.35 + Math.sin(bt * Math.PI) * 0.25, fallDir * 0.28, 0);
          if (hero.tailGroup) hero.tailGroup.rotation.set(-0.3 - scorpWhip * 0.4, 0, 0);
          const squash = bt < 0.32 ? Math.sin((bt / 0.32) * Math.PI) * 0.22 : 0;
          hero.bodyPivot.scale.set(1 + squash, 1 - squash * 0.85, 1 + squash * 0.75);
          hero.contactShadow.scale.setScalar(1.36);
        } else {
          const twitch = Math.sin(elapsed * 2.5) * 0.025;
          hero.bodyPivot.position.set(0, 0.22, 0);
          hero.bodyPivot.rotation.set(-Math.PI * 0.54, Math.PI + fallDir * 0.18, 0);
          hero.leftArm.rotation.set(-2.25 + twitch, 0, -0.95);
          hero.rightArm.rotation.set(-2.15 - twitch, 0, 0.95);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-1.7, 0, -0.88);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-1.7, 0, 0.88);
          hero.leftLeg.rotation.set(-0.12, 0, -0.2);
          hero.rightLeg.rotation.set(-0.08, 0, 0.2);
          hero.headGroup.rotation.set(-0.35, fallDir * 0.28 + twitch, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(1.36);
        }
      } else if (alt) {
        // Variant 1: Ankle-Clip Cartwheel Wipeout
        if (p < 0.46) {
          const t = p / 0.46;
          const easeOut = 1 - Math.pow(1 - t, 2.5);
          const arcY = Math.sin(t * Math.PI) * 1.38;
          hero.bodyPivot.position.set(0, THREE.MathUtils.lerp(baseHeight, 0.24, t * t) + arcY, 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(-0.24, -Math.PI * 0.56, easeOut),
            Math.PI + fallDir * 0.65 * easeOut,
            fallDir * Math.PI * 2.15 * easeOut
          );
          const spin = Math.sin(t * Math.PI * 3.0);
          hero.leftArm.rotation.set(-1.7 + spin * 0.5, 0, -1.25);
          hero.rightArm.rotation.set(-1.7 - spin * 0.5, 0, 1.25);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-1.2, 0, -1.0);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-1.2, 0, 1.0);
          hero.leftLeg.rotation.set(0.85 * Math.sin(t * Math.PI * 1.5), 0, -0.35);
          hero.rightLeg.rotation.set(-0.85 * Math.sin(t * Math.PI * 1.5), 0, 0.35);
          hero.headGroup.rotation.set(0.25, fallDir * 0.42 * easeOut, fallDir * 0.2);
          if (hero.tailGroup) hero.tailGroup.rotation.set(-0.3 * easeOut, fallDir * 0.4, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(0.82 + 0.54 * t);
        } else if (p < 0.76) {
          const bt = (p - 0.46) / 0.30;
          const bounce = Math.sin(bt * Math.PI) * 0.18 * (1 - bt);
          const whip = Math.sin(bt * Math.PI) * 0.55;
          hero.bodyPivot.position.set(0, 0.24 + bounce, 0);
          hero.bodyPivot.rotation.set(
            -Math.PI * 0.56 + Math.sin(bt * Math.PI) * 0.14,
            Math.PI + fallDir * 0.65,
            fallDir * Math.PI * 2.15
          );
          hero.leftArm.rotation.set(-1.85 + whip * 0.25, 0, -1.25);
          hero.rightArm.rotation.set(-1.55 + whip * 0.25, 0, 1.25);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-1.2, 0, -1.0);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-1.2, 0, 1.0);
          hero.leftLeg.rotation.set(-whip, 0, -0.32);
          hero.rightLeg.rotation.set(-whip * 0.65, 0, 0.32);
          hero.headGroup.rotation.set(0.22, fallDir * 0.45, fallDir * 0.18);
          if (hero.tailGroup) hero.tailGroup.rotation.set(-0.2 + whip * 0.35, fallDir * 0.3, 0);
          const squash = bt < 0.36 ? Math.sin((bt / 0.36) * Math.PI) * 0.18 : 0;
          hero.bodyPivot.scale.set(1 + squash, 1 - squash * 0.82, 1 + squash * 0.72);
          hero.contactShadow.scale.setScalar(1.38);
        } else {
          const twitch = Math.sin(elapsed * 2.5) * 0.028;
          hero.bodyPivot.position.set(0, 0.24, 0);
          hero.bodyPivot.rotation.set(-Math.PI * 0.56, Math.PI + fallDir * 0.65, fallDir * Math.PI * 2.15);
          hero.leftArm.rotation.set(-1.85 + twitch, 0, -1.25);
          hero.rightArm.rotation.set(-1.55 - twitch, 0, 1.25);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-1.2, 0, -1.0);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-1.2, 0, 1.0);
          hero.leftLeg.rotation.set(0.1, 0, -0.32);
          hero.rightLeg.rotation.set(-0.08, 0, 0.32);
          hero.headGroup.rotation.set(0.22, fallDir * 0.45 + twitch, fallDir * 0.18);
          if (hero.tailGroup) hero.tailGroup.rotation.set(-0.14, fallDir * 0.28, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(1.38);
        }
      } else {
        // Variant 0 (Upgraded): Tripped Hurdle Somersault & Dual Heel-Whip Belly-Skid
        if (p < 0.46) {
          const t = p / 0.46;
          const easeOut = 1 - Math.pow(1 - t, 2.5);
          const arcY = Math.sin(t * Math.PI) * 1.36;
          hero.bodyPivot.position.set(0, THREE.MathUtils.lerp(baseHeight, 0.22, t * t) + arcY, 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(-0.22, -Math.PI * 2.5, easeOut),
            Math.PI + fallDir * 0.26 * easeOut,
            fallDir * 0.28 * Math.sin(t * Math.PI)
          );
          const windmill = Math.sin(t * Math.PI * 2.8);
          hero.leftArm.rotation.set(-2.15 * t + windmill * 0.52, 0, -0.35 - 0.72 * easeOut);
          hero.rightArm.rotation.set(-2.05 * t - windmill * 0.52, 0, 0.35 + 0.72 * easeOut);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-1.65 * t, 0, -0.75);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-1.65 * t, 0, 0.75);
          hero.leftLeg.rotation.set(0.8 * Math.sin(t * Math.PI * 1.4), 0, -0.18 * easeOut);
          hero.rightLeg.rotation.set(-0.7 * Math.sin(t * Math.PI * 1.4), 0, 0.18 * easeOut);
          hero.headGroup.rotation.set(0.4 * (1 - t) - 0.22 * t, fallDir * 0.48 * easeOut, 0);
          if (hero.tailGroup) hero.tailGroup.rotation.set(-0.38 * easeOut, fallDir * 0.38, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(0.8 + 0.58 * t);
        } else if (p < 0.78) {
          const bt = (p - 0.46) / 0.32;
          const bounce = Math.sin(bt * Math.PI) * 0.16 * (1 - bt);
          const heelKickL = Math.sin(bt * Math.PI * 1.2) * 0.78 * (1 - bt * 0.35);
          const heelKickR = Math.sin(Math.max(0, bt - 0.1) * Math.PI * 1.1) * 0.68 * (1 - bt * 0.35);
          hero.bodyPivot.position.set(0, 0.22 + bounce, 0);
          hero.bodyPivot.rotation.set(
            -Math.PI * 2.5 + Math.sin(bt * Math.PI) * 0.14,
            Math.PI + fallDir * 0.26,
            fallDir * 0.12 * (1 - bt)
          );
          hero.leftArm.rotation.set(-2.18 + heelKickL * 0.25, 0, -1.08);
          hero.rightArm.rotation.set(-1.98 + heelKickR * 0.25, 0, 1.08);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-1.65, 0, -0.75);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-1.65, 0, 0.75);
          hero.leftLeg.rotation.set(-heelKickL, 0, -0.22);
          hero.rightLeg.rotation.set(-heelKickR, 0, 0.25);
          hero.headGroup.rotation.set(-0.24, fallDir * 0.5, 0);
          if (hero.tailGroup) hero.tailGroup.rotation.set(-0.2 + heelKickL * 0.4, fallDir * 0.28, 0);
          const squash = bt < 0.36 ? Math.sin((bt / 0.36) * Math.PI) * 0.2 : 0;
          hero.bodyPivot.scale.set(1 + squash, 1 - squash * 0.85, 1 + squash * 0.8);
          hero.contactShadow.scale.setScalar(1.38);
        } else {
          const twitch = Math.sin(elapsed * 2.4) * 0.028;
          hero.bodyPivot.position.set(0, 0.22, 0);
          hero.bodyPivot.rotation.set(-Math.PI * 2.5, Math.PI + fallDir * 0.26, 0);
          hero.leftArm.rotation.set(-2.18 + twitch, 0, -1.08);
          hero.rightArm.rotation.set(-1.98 - twitch, 0, 1.08);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-1.65, 0, -0.75);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-1.65, 0, 0.75);
          hero.leftLeg.rotation.set(0.06, 0, -0.22);
          hero.rightLeg.rotation.set(-0.04, 0, 0.25);
          hero.headGroup.rotation.set(-0.24, fallDir * 0.5 + twitch, 0);
          if (hero.tailGroup) hero.tailGroup.rotation.set(-0.12, fallDir * 0.26, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(1.4);
        }
      }
    } else if (cause === 'laser_gate') {
      hero.contactShadow.visible = true;
      if (variant === 3) {
        // Variant 3: Plasma Overload Spiral Eject -> Crumpled Kneel Collapse
        const spinYaw = fallDir * Math.PI * 3.1;
        if (p < 0.34) {
          const t = p / 0.34;
          const jx = Math.sin(elapsed * 92) * 0.045;
          hero.bodyPivot.position.set(jx, baseHeight + 0.58 * Math.sin(t * Math.PI * 0.65), 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(-0.1, 0.34, t),
            Math.PI + spinYaw * t,
            fallDir * 0.22 * Math.sin(t * Math.PI)
          );
          hero.leftArm.rotation.set(-1.55, 0, -1.45);
          hero.rightArm.rotation.set(-1.55, 0, 1.45);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-1.2, 0, -1.2);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-1.2, 0, 1.2);
          hero.leftLeg.rotation.set(0.45 * t, 0, -0.32);
          hero.rightLeg.rotation.set(-0.35 * t, 0, 0.32);
          hero.headGroup.rotation.set(-0.55 * t, Math.sin(elapsed * 60) * 0.14, 0);
          const zap = 1 + Math.sin(elapsed * 66) * 0.06;
          hero.bodyPivot.scale.set(zap, 1 / Math.sqrt(zap), zap);
          hero.contactShadow.scale.setScalar(0.86);
        } else if (p < 0.68) {
          const t = (p - 0.34) / 0.34;
          const ease = 1 - Math.pow(1 - t, 2.3);
          hero.bodyPivot.position.set(0, THREE.MathUtils.lerp(baseHeight + 0.52, 0.24, t * t), 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(0.34, Math.PI * 0.48, ease),
            Math.PI + spinYaw,
            fallDir * 0.52 * ease
          );
          hero.leftArm.rotation.set(THREE.MathUtils.lerp(-1.55, -0.35, ease), 0, -1.2);
          hero.rightArm.rotation.set(THREE.MathUtils.lerp(-1.55, -0.25, ease), 0, 1.2);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.4, 0, -1.0);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.4, 0, 1.0);
          hero.leftLeg.rotation.set(0.55 * ease, 0, -0.22);
          hero.rightLeg.rotation.set(0.28 * ease, 0, 0.22);
          hero.headGroup.rotation.set(0.32 * ease, fallDir * 0.35, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(0.86 + 0.48 * t);
        } else {
          const bt = Math.min(1, (p - 0.68) / 0.22);
          const bounce = p < 0.9 ? Math.sin(bt * Math.PI) * 0.16 * (1 - bt) : 0;
          const twitch = Math.sin(elapsed * 2.2) * 0.025;
          hero.bodyPivot.position.set(0, 0.24 + bounce, 0);
          hero.bodyPivot.rotation.set(Math.PI * 0.48, Math.PI + spinYaw, fallDir * 0.52);
          hero.leftArm.rotation.set(-0.35 + twitch, 0, -1.2);
          hero.rightArm.rotation.set(-0.25 - twitch, 0, 1.2);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.4, 0, -1.0);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.4, 0, 1.0);
          hero.leftLeg.rotation.set(0.55, 0, -0.22);
          hero.rightLeg.rotation.set(0.28, 0, 0.22);
          hero.headGroup.rotation.set(0.32, fallDir * 0.35 + twitch, 0);
          const squash = bt < 0.38 && p < 0.9 ? Math.sin((bt / 0.38) * Math.PI) * 0.18 : 0;
          hero.bodyPivot.scale.set(1 + squash, 1 - squash * 0.82, 1 + squash * 0.65);
          hero.contactShadow.scale.setScalar(1.34);
        }
      } else if (variant === 2) {
        // Variant 2: High-Voltage Stiff Plank Lock -> Rigid Timber Topple
        if (p < 0.32) {
          const jx = Math.sin(elapsed * 105) * 0.055;
          const jz = Math.cos(elapsed * 112) * 0.04;
          hero.bodyPivot.position.set(jx, baseHeight + 0.06, jz);
          hero.bodyPivot.rotation.set(0.08, Math.PI, Math.sin(elapsed * 90) * 0.06);
          hero.leftArm.rotation.set(0, 0, -1.52);
          hero.rightArm.rotation.set(0, 0, 1.52);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(0, 0, -1.32);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(0, 0, 1.32);
          hero.leftLeg.rotation.set(0, 0, -0.05);
          hero.rightLeg.rotation.set(0, 0, 0.05);
          hero.headGroup.rotation.set(-0.32, Math.sin(elapsed * 85) * 0.16, 0);
          const zapScale = 1 + Math.sin(elapsed * 75) * 0.065;
          hero.bodyPivot.scale.set(zapScale, 1 / Math.sqrt(zapScale), zapScale);
          hero.contactShadow.scale.setScalar(0.95);
        } else if (p < 0.66) {
          const t = (p - 0.32) / 0.34;
          const fall = t * t; // accelerating timber pivot
          hero.bodyPivot.position.set(0, THREE.MathUtils.lerp(baseHeight, 0.24, fall), 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(0.08, Math.PI * 0.49, fall),
            Math.PI + fallDir * 0.18 * fall,
            0
          );
          hero.leftArm.rotation.set(0, 0, -1.52);
          hero.rightArm.rotation.set(0, 0, 1.52);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(0, 0, -1.32);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(0, 0, 1.32);
          hero.leftLeg.rotation.set(0, 0, -0.05);
          hero.rightLeg.rotation.set(0, 0, 0.05);
          hero.headGroup.rotation.set(-0.28, fallDir * 0.12, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(0.95 + 0.42 * fall);
        } else {
          const bt = Math.min(1, (p - 0.66) / 0.22);
          const boardSpring = p < 0.88 ? Math.sin(bt * Math.PI) * 0.24 * (1 - bt) : 0;
          const twitch = Math.sin(elapsed * 2.4) * 0.024;
          hero.bodyPivot.position.set(0, 0.24 + boardSpring * 0.7, 0);
          hero.bodyPivot.rotation.set(
            Math.PI * 0.49 - boardSpring,
            Math.PI + fallDir * 0.18,
            0
          );
          hero.leftArm.rotation.set(twitch, 0, -1.48);
          hero.rightArm.rotation.set(-twitch, 0, 1.48);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(0, 0, -1.3);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(0, 0, 1.3);
          hero.leftLeg.rotation.set(0.08, 0, -0.06);
          hero.rightLeg.rotation.set(0.06, 0, 0.06);
          hero.headGroup.rotation.set(-0.26, fallDir * 0.14 + twitch, 0);
          const squash = bt < 0.36 && p < 0.88 ? Math.sin((bt / 0.36) * Math.PI) * 0.18 : 0;
          hero.bodyPivot.scale.set(1 + squash, 1 - squash * 0.82, 1 + squash * 0.65);
          hero.contactShadow.scale.setScalar(1.37);
        }
      } else if (alt) {
        // Variant 1: Plasma Barrier Repulse Snap -> Rebound Slam
        if (p < 0.24) {
          const t = p / 0.24;
          const jx = Math.sin(elapsed * 98) * 0.05;
          hero.bodyPivot.position.set(jx, baseHeight + 0.18 * Math.sin(t * Math.PI), 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(-0.1, 0.52, t),
            Math.PI + fallDir * 0.16 * t,
            fallDir * 0.15 * Math.sin(t * Math.PI)
          );
          hero.leftArm.rotation.set(-0.6 - t * 0.9, 0, -1.35);
          hero.rightArm.rotation.set(-0.6 - t * 0.9, 0, 1.35);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.8, 0, -1.15);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.8, 0, 1.15);
          hero.leftLeg.rotation.set(0.35 * t, 0, -0.24);
          hero.rightLeg.rotation.set(-0.35 * t, 0, 0.24);
          hero.headGroup.rotation.set(-0.58 * t, fallDir * 0.18, 0);
          const zapScale = 1 + Math.sin(elapsed * 70) * 0.06;
          hero.bodyPivot.scale.set(zapScale, 1 / Math.sqrt(zapScale), zapScale);
          hero.contactShadow.scale.setScalar(0.95);
        } else if (p < 0.64) {
          const t = (p - 0.24) / 0.40;
          const ease = 1 - Math.pow(1 - t, 2.6);
          const arcY = Math.sin(t * Math.PI) * 0.72;
          hero.bodyPivot.position.set(0, THREE.MathUtils.lerp(baseHeight, 0.24, t * t) + arcY, 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(0.52, Math.PI * 0.49, ease),
            Math.PI + fallDir * (Math.PI * 1.15) * ease,
            fallDir * 0.24 * Math.sin(t * Math.PI)
          );
          hero.leftArm.rotation.set(-0.3, 0, -1.35);
          hero.rightArm.rotation.set(-0.2, 0, 1.35);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.4, 0, -1.1);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.4, 0, 1.1);
          hero.leftLeg.rotation.set(0.28 * Math.sin(t * Math.PI), 0, -0.22);
          hero.rightLeg.rotation.set(-0.22 * Math.sin(t * Math.PI), 0, 0.22);
          hero.headGroup.rotation.set(-0.38, fallDir * 0.22, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(0.95 + 0.38 * t);
        } else {
          const bt = Math.min(1, (p - 0.64) / 0.22);
          const bounce = p < 0.86 ? Math.sin(bt * Math.PI) * 0.18 * (1 - bt) : 0;
          const twitch = Math.sin(elapsed * 2.2) * 0.025;
          hero.bodyPivot.position.set(0, 0.24 + bounce, 0);
          hero.bodyPivot.rotation.set(Math.PI * 0.49, Math.PI + fallDir * Math.PI * 1.15, 0);
          hero.leftArm.rotation.set(-0.3 + twitch, 0, -1.35);
          hero.rightArm.rotation.set(-0.2 - twitch, 0, 1.35);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.4, 0, -1.1);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.4, 0, 1.1);
          hero.leftLeg.rotation.set(0.18, 0, -0.22);
          hero.rightLeg.rotation.set(0.08, 0, 0.22);
          hero.headGroup.rotation.set(-0.38, fallDir * 0.22 + twitch, 0);
          const squash = bt < 0.38 && p < 0.86 ? Math.sin((bt / 0.38) * Math.PI) * 0.16 : 0;
          hero.bodyPivot.scale.set(1 + squash, 1 - squash * 0.82, 1 + squash * 0.65);
          hero.contactShadow.scale.setScalar(1.34);
        }
      } else {
        // Variant 0 (Upgraded): High-Voltage Electro-Freeze -> Ragdoll Collapse & Aftershocks
        if (p < 0.42) {
          const t = p / 0.42;
          const jx = Math.sin(elapsed * 102) * 0.062 * (1 - t * 0.2);
          const jz = Math.cos(elapsed * 116) * 0.062 * (1 - t * 0.2);
          const limbJit = Math.sin(elapsed * 84) * 0.2;
          hero.bodyPivot.position.set(jx, baseHeight + 0.16 + Math.sin(t * Math.PI) * 0.16, jz);
          hero.bodyPivot.rotation.set(
            0.38 + Math.sin(elapsed * 72) * 0.08,
            Math.PI + fallDir * 0.14,
            Math.cos(elapsed * 88) * 0.11
          );
          hero.leftArm.rotation.set(-0.76 + limbJit, 0, -1.28 - limbJit * 0.5);
          hero.rightArm.rotation.set(-0.76 - limbJit, 0, 1.28 + limbJit * 0.5);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.58 - limbJit, 0, -1.12);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.58 + limbJit, 0, 1.12);
          hero.leftLeg.rotation.set(0.28 + limbJit * 0.5, 0, -0.28);
          hero.rightLeg.rotation.set(-0.28 - limbJit * 0.5, 0, 0.28);
          hero.headGroup.rotation.set(-0.54 + Math.sin(elapsed * 94) * 0.11, Math.cos(elapsed * 80) * 0.14, 0);
          if (hero.tailGroup) hero.tailGroup.rotation.set(0.42, Math.sin(elapsed * 68) * 0.38, 0);
          const zapPulse = 1 + Math.sin(elapsed * 68) * 0.065;
          hero.bodyPivot.scale.set(zapPulse, 1 / Math.sqrt(zapPulse), zapPulse);
          hero.contactShadow.scale.setScalar(0.92);
        } else if (p < 0.74) {
          const bt = (p - 0.42) / 0.32;
          const ease = 1 - Math.pow(1 - bt, 2.4);
          const bounce = bt > 0.72 ? Math.sin(((bt - 0.72) / 0.28) * Math.PI) * 0.14 : 0;
          hero.bodyPivot.position.set(0, THREE.MathUtils.lerp(baseHeight + 0.16, 0.24, bt * bt) + bounce, 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(0.38, Math.PI * 0.44, ease),
            Math.PI + fallDir * 0.5 * ease,
            fallDir * 0.64 * ease
          );
          hero.leftArm.rotation.set(THREE.MathUtils.lerp(-0.76, -0.22, ease), 0, THREE.MathUtils.lerp(-1.28, -0.96, ease));
          hero.rightArm.rotation.set(THREE.MathUtils.lerp(-0.76, 0.36, ease), 0, THREE.MathUtils.lerp(1.28, 0.74, ease));
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.35, 0, -0.92);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(0.15, 0, 0.78);
          hero.leftLeg.rotation.set(0.4 * ease, 0, -0.18);
          hero.rightLeg.rotation.set(-0.28 * ease, 0, 0.26);
          hero.headGroup.rotation.set(THREE.MathUtils.lerp(-0.54, 0.26, ease), fallDir * 0.4 * ease, fallDir * 0.28 * ease);
          if (hero.tailGroup) hero.tailGroup.rotation.set(0.16, fallDir * 0.36, 0);
          const squash = bt > 0.72 ? Math.sin(((bt - 0.72) / 0.28) * Math.PI) * 0.16 : 0;
          hero.bodyPivot.scale.set(1 + squash, 1 - squash * 0.8, 1 + squash * 0.6);
          hero.contactShadow.scale.setScalar(0.92 + 0.42 * ease);
        } else {
          const afterShock = p < 0.9 ? Math.sin(elapsed * 52) * 0.055 * (1 - (p - 0.74) / 0.16) : 0;
          const restTwitch = Math.sin(elapsed * 2.1) * 0.02 + afterShock;
          hero.bodyPivot.position.set(0, 0.24, 0);
          hero.bodyPivot.rotation.set(Math.PI * 0.44, Math.PI + fallDir * 0.5, fallDir * 0.64);
          hero.leftArm.rotation.set(-0.22 + restTwitch, 0, -0.96);
          hero.rightArm.rotation.set(0.36 - restTwitch, 0, 0.74);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.35, 0, -0.92);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(0.15, 0, 0.78);
          hero.leftLeg.rotation.set(0.4, 0, -0.18);
          hero.rightLeg.rotation.set(-0.28, 0, 0.26);
          hero.headGroup.rotation.set(0.26, fallDir * 0.4 + restTwitch * 1.4, fallDir * 0.28);
          if (hero.tailGroup) hero.tailGroup.rotation.set(0.1, fallDir * 0.3, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(1.34);
        }
      }
    } else if (cause === 'drone') {
      hero.contactShadow.visible = true;
      const spinAngle = fallDir * Math.PI * (alt ? -2.65 : 2.75);
      if (variant === 3) {
        // Variant 3: Dizzy Boxing-KO Stagger -> Knee Buckle & Crumple
        if (p < 0.48) {
          const t = p / 0.48;
          const sway = Math.sin(t * Math.PI * 3.5) * (0.45 + 0.35 * t);
          const bob = Math.abs(Math.sin(t * Math.PI * 3.5)) * 0.08;
          hero.bodyPivot.position.set(sway * 0.18, baseHeight - 0.15 * t + bob, 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(0.1, 0.35 * t, t),
            Math.PI + sway * 0.45,
            sway * 0.55
          );
          hero.leftArm.rotation.set(-0.85 + Math.sin(t * 16) * 0.65, 0, -0.95);
          hero.rightArm.rotation.set(-0.85 - Math.sin(t * 16) * 0.65, 0, 0.95);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.6, 0, -0.8);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.6, 0, 0.8);
          hero.leftLeg.rotation.set(0.35 * Math.sin(t * 11), 0, -0.2);
          hero.rightLeg.rotation.set(-0.35 * Math.sin(t * 11), 0, 0.2);
          hero.headGroup.rotation.set(-0.22, Math.sin(t * 18) * 0.55, sway * 0.4);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(0.95 + 0.15 * t);
        } else if (p < 0.74) {
          const bt = (p - 0.48) / 0.26;
          const ease = 1 - Math.pow(1 - bt, 2.2);
          hero.bodyPivot.position.set(0, THREE.MathUtils.lerp(baseHeight - 0.15, 0.24, bt * bt), 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(0.35, -Math.PI * 0.48, ease),
            Math.PI + fallDir * 0.48 * ease,
            fallDir * 0.35 * ease
          );
          hero.leftArm.rotation.set(-1.75 * ease, 0, -1.15);
          hero.rightArm.rotation.set(-1.65 * ease, 0, 1.15);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-1.2, 0, -0.95);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-1.2, 0, 0.95);
          hero.leftLeg.rotation.set(0.18, 0, -0.24);
          hero.rightLeg.rotation.set(-0.12, 0, 0.24);
          hero.headGroup.rotation.set(0.28, fallDir * 0.34, 0);
          const squash = bt > 0.72 ? Math.sin(((bt - 0.72) / 0.28) * Math.PI) * 0.16 : 0;
          hero.bodyPivot.scale.set(1 + squash, 1 - squash * 0.82, 1 + squash * 0.65);
          hero.contactShadow.scale.setScalar(1.1 + 0.24 * ease);
        } else {
          const dizzy = Math.sin(elapsed * 2.8) * 0.03;
          hero.bodyPivot.position.set(0, 0.24, 0);
          hero.bodyPivot.rotation.set(-Math.PI * 0.48, Math.PI + fallDir * 0.48, fallDir * 0.35);
          hero.leftArm.rotation.set(-1.75 + dizzy, 0, -1.15);
          hero.rightArm.rotation.set(-1.65 - dizzy, 0, 1.15);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-1.2, 0, -0.95);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-1.2, 0, 0.95);
          hero.leftLeg.rotation.set(0.18, 0, -0.24);
          hero.rightLeg.rotation.set(-0.12, 0, 0.24);
          hero.headGroup.rotation.set(0.28, fallDir * 0.34 + dizzy, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(1.34);
        }
      } else if (variant === 2) {
        // Variant 2: Uppercut Ragdoll Flip -> Belly Starfish Splatter
        if (p < 0.50) {
          const t = p / 0.50;
          const easeOut = 1 - Math.pow(1 - t, 2.5);
          const arcY = Math.sin(t * Math.PI) * 1.48;
          hero.bodyPivot.position.set(0, THREE.MathUtils.lerp(baseHeight, 0.23, t * t) + arcY, 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(0.2, Math.PI * 1.52, easeOut),
            Math.PI + fallDir * 0.42 * easeOut,
            fallDir * 0.22 * Math.sin(t * Math.PI)
          );
          hero.leftArm.rotation.set(-1.95, 0, -1.38);
          hero.rightArm.rotation.set(-1.95, 0, 1.38);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-1.4, 0, -1.12);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-1.4, 0, 1.12);
          hero.leftLeg.rotation.set(0.45 * Math.sin(t * 14), 0, -0.4);
          hero.rightLeg.rotation.set(-0.45 * Math.sin(t * 14), 0, 0.4);
          hero.headGroup.rotation.set(-0.4, fallDir * 0.26, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(0.82 + 0.54 * t);
        } else if (p < 0.78) {
          const bt = (p - 0.50) / 0.28;
          const bounce = Math.sin(bt * Math.PI) * 0.2 * (1 - bt);
          hero.bodyPivot.position.set(0, 0.23 + bounce, 0);
          hero.bodyPivot.rotation.set(Math.PI * 1.52, Math.PI + fallDir * 0.42, 0);
          hero.leftArm.rotation.set(-1.95, 0, -1.38);
          hero.rightArm.rotation.set(-1.95, 0, 1.38);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-1.4, 0, -1.12);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-1.4, 0, 1.12);
          hero.leftLeg.rotation.set(-0.35 * Math.sin(bt * Math.PI), 0, -0.44);
          hero.rightLeg.rotation.set(-0.25 * Math.sin(bt * Math.PI), 0, 0.44);
          hero.headGroup.rotation.set(-0.32, fallDir * 0.26, 0);
          const squash = bt < 0.36 ? Math.sin((bt / 0.36) * Math.PI) * 0.2 : 0;
          hero.bodyPivot.scale.set(1 + squash, 1 - squash * 0.84, 1 + squash * 0.7);
          hero.contactShadow.scale.setScalar(1.36);
        } else {
          const dizzy = Math.sin(elapsed * 2.6) * 0.028;
          hero.bodyPivot.position.set(0, 0.23, 0);
          hero.bodyPivot.rotation.set(Math.PI * 1.52, Math.PI + fallDir * 0.42, 0);
          hero.leftArm.rotation.set(-1.95 + dizzy, 0, -1.38);
          hero.rightArm.rotation.set(-1.95 - dizzy, 0, 1.38);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-1.4, 0, -1.12);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-1.4, 0, 1.12);
          hero.leftLeg.rotation.set(0.06, 0, -0.44);
          hero.rightLeg.rotation.set(-0.04, 0, 0.44);
          hero.headGroup.rotation.set(-0.32, fallDir * 0.26 + dizzy, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(1.36);
        }
      } else if (alt) {
        // Variant 1: Aerial Rotor-Clip Nose Dive & Track Skid
        if (p < 0.48) {
          const t = p / 0.48;
          const easeOut = 1 - Math.pow(1 - t, 2.8);
          const arcY = Math.sin(t * Math.PI) * 1.05;
          hero.bodyPivot.position.set(0, THREE.MathUtils.lerp(baseHeight, 0.24, t * t) + arcY, 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(-0.25, -Math.PI * 0.48, easeOut),
            Math.PI + spinAngle * easeOut,
            fallDir * 0.45 * Math.sin(t * Math.PI)
          );
          const flail = Math.sin(t * 16);
          hero.leftArm.rotation.set(-1.65 + flail * 0.7, 0, -1.25);
          hero.rightArm.rotation.set(-1.65 - flail * 0.7, 0, 1.25);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-1.2 + flail * 0.5, 0, -1.05);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-1.2 - flail * 0.5, 0, 1.05);
          hero.leftLeg.rotation.set(-0.55 * flail, 0, -0.22);
          hero.rightLeg.rotation.set(0.55 * flail, 0, 0.22);
          hero.headGroup.rotation.set(0.25, -fallDir * 0.28 * Math.sin(t * Math.PI), 0);
          if (hero.tailGroup) hero.tailGroup.rotation.set(-0.35, -fallDir * 0.4, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(0.84 + 0.5 * t);
        } else if (p < 0.75) {
          const bt = (p - 0.48) / 0.27;
          const bounce = Math.sin(bt * Math.PI) * 0.2 * (1 - bt);
          const heelFlip = Math.sin(bt * Math.PI) * 0.52;
          hero.bodyPivot.position.set(0, 0.24 + bounce, 0);
          hero.bodyPivot.rotation.set(-Math.PI * 0.48, Math.PI + spinAngle, fallDir * 0.14 * (1 - bt));
          hero.leftArm.rotation.set(-1.85 + heelFlip * 0.3, 0, -1.22);
          hero.rightArm.rotation.set(-1.75 + heelFlip * 0.3, 0, 1.22);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-1.3, 0, -1.02);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-1.3, 0, 1.02);
          hero.leftLeg.rotation.set(-heelFlip, 0, -0.22);
          hero.rightLeg.rotation.set(-heelFlip * 0.72, 0, 0.22);
          hero.headGroup.rotation.set(0.2, fallDir * 0.26, 0);
          const squash = bt < 0.35 ? Math.sin((bt / 0.35) * Math.PI) * 0.16 : 0;
          hero.bodyPivot.scale.set(1 + squash, 1 - squash * 0.82, 1 + squash * 0.65);
          hero.contactShadow.scale.setScalar(1.34);
        } else {
          const dizzy = Math.sin(elapsed * 2.8) * 0.03;
          hero.bodyPivot.position.set(0, 0.24, 0);
          hero.bodyPivot.rotation.set(-Math.PI * 0.48, Math.PI + spinAngle, 0);
          hero.leftArm.rotation.set(-1.85 + dizzy, 0, -1.22);
          hero.rightArm.rotation.set(-1.75 - dizzy, 0, 1.22);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-1.3, 0, -1.02);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-1.3, 0, 1.02);
          hero.leftLeg.rotation.set(0.08, 0, -0.22);
          hero.rightLeg.rotation.set(-0.06, 0, 0.22);
          hero.headGroup.rotation.set(0.2, fallDir * 0.26 + dizzy, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(1.34);
        }
      } else {
        // Variant 0 (Upgraded): Helicopter Corkscrew Spin Knockdown
        if (p < 0.49) {
          const t = p / 0.49;
          const easeOut = 1 - Math.pow(1 - t, 3);
          const arcY = Math.sin(t * Math.PI) * 1.22;
          hero.bodyPivot.position.set(0, THREE.MathUtils.lerp(baseHeight, 0.25, t * t) + arcY, 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(-0.1, Math.PI * 0.46, easeOut),
            Math.PI + spinAngle * easeOut,
            fallDir * 0.38 * Math.sin(t * Math.PI)
          );
          const flail = Math.sin(t * 16);
          hero.leftArm.rotation.set(-0.65 + flail * 0.95, 0, -1.34);
          hero.rightArm.rotation.set(-0.65 - flail * 0.95, 0, 1.34);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(flail * 0.7, 0, -1.1);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-flail * 0.7, 0, 1.1);
          hero.leftLeg.rotation.set(0.62 * flail, 0, -0.24 * easeOut);
          hero.rightLeg.rotation.set(-0.62 * flail, 0, 0.24 * easeOut);
          hero.headGroup.rotation.set(-0.38 * easeOut, -fallDir * 0.35 * Math.sin(t * Math.PI), 0);
          if (hero.tailGroup) hero.tailGroup.rotation.set(0.38, -fallDir * 0.55 * Math.sin(t * Math.PI), 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(0.84 + 0.5 * t);
        } else if (p < 0.76) {
          const bt = (p - 0.49) / 0.27;
          const bounce = Math.sin(bt * Math.PI) * 0.24 * (1 - bt);
          const limbBounce = Math.sin(bt * Math.PI) * 0.28;
          hero.bodyPivot.position.set(0, 0.25 + bounce, 0);
          hero.bodyPivot.rotation.set(
            Math.PI * 0.46 - Math.sin(bt * Math.PI) * 0.16,
            Math.PI + spinAngle,
            fallDir * 0.18 * (1 - bt)
          );
          hero.leftArm.rotation.set(-0.32 + limbBounce, 0, -1.3);
          hero.rightArm.rotation.set(-0.18 + limbBounce, 0, 1.3);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.4, 0, -1.06);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.4, 0, 1.06);
          hero.leftLeg.rotation.set(0.24 - limbBounce * 0.55, 0, -0.24);
          hero.rightLeg.rotation.set(-0.14 - limbBounce * 0.55, 0, 0.24);
          hero.headGroup.rotation.set(-0.36 + limbBounce * 0.4, fallDir * 0.26, 0);
          if (hero.tailGroup) hero.tailGroup.rotation.set(0.1, fallDir * 0.24, 0);
          const squash = bt < 0.35 ? Math.sin((bt / 0.35) * Math.PI) * 0.16 : 0;
          hero.bodyPivot.scale.set(1 + squash, 1 - squash * 0.8, 1 + squash * 0.65);
          hero.contactShadow.scale.setScalar(1.34);
        } else {
          const dizzy = Math.sin(elapsed * 2.8) * 0.03;
          hero.bodyPivot.position.set(0, 0.25, 0);
          hero.bodyPivot.rotation.set(Math.PI * 0.46, Math.PI + spinAngle, 0);
          hero.leftArm.rotation.set(-0.32 + dizzy, 0, -1.3);
          hero.rightArm.rotation.set(-0.18 - dizzy, 0, 1.3);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.4, 0, -1.06);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.4, 0, 1.06);
          hero.leftLeg.rotation.set(0.24, 0, -0.24);
          hero.rightLeg.rotation.set(-0.14, 0, 0.24);
          hero.headGroup.rotation.set(-0.36, fallDir * 0.26 + dizzy * 1.4, 0);
          if (hero.tailGroup) hero.tailGroup.rotation.set(0.08, fallDir * 0.22, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(1.34);
        }
      }
    } else if (cause === 'rail_gap') {
      hero.contactShadow.visible = false;
      if (variant === 3) {
        // Variant 3: Parachute Flail Belly-Flop Pit Drop
        if (p < 0.58) {
          const t = p / 0.58;
          const wave = Math.sin(elapsed * 28);
          const lookFreeze = t < 0.22 ? Math.sin((t / 0.22) * Math.PI) * 0.16 : 0;
          hero.bodyPivot.position.set(0, baseHeight * (1 - Math.max(0, t - 0.16) * 0.45) + lookFreeze, 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(0, -Math.PI * 0.48, Math.min(1, t * 1.35)),
            Math.PI + fallDir * 0.35 * t,
            wave * 0.16
          );
          hero.leftArm.rotation.set(-1.55 + wave * 0.4, 0, -1.35);
          hero.rightArm.rotation.set(-1.55 - wave * 0.4, 0, 1.35);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-1.2, 0, -1.1);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-1.2, 0, 1.1);
          hero.leftLeg.rotation.set(0.25 + wave * 0.3, 0, -0.36);
          hero.rightLeg.rotation.set(0.25 - wave * 0.3, 0, 0.36);
          hero.headGroup.rotation.set(0.58, Math.sin(elapsed * 18) * 0.22, 0);
          hero.bodyPivot.scale.set(1.04, 0.96, 1.04);
        } else {
          hero.bodyPivot.position.set(0, 0.24, 0);
          hero.bodyPivot.rotation.set(-Math.PI * 0.48, Math.PI + fallDir * 0.35, 0);
          hero.leftArm.rotation.set(-1.55, 0, -1.35);
          hero.rightArm.rotation.set(-1.55, 0, 1.35);
          hero.leftLeg.rotation.set(0.18, 0, -0.34);
          hero.rightLeg.rotation.set(0.12, 0, 0.34);
          hero.bodyPivot.scale.set(1, 1, 1);
        }
      } else if (variant === 2) {
        // Variant 2: Cannonball Tuck & Rapid Tumbling Pit Flip
        if (p < 0.56) {
          const t = p / 0.56;
          hero.bodyPivot.position.set(0, baseHeight * (1 - t * 0.42), 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(-0.15, -Math.PI * 3.4, t),
            Math.PI + fallDir * 0.45 * t,
            fallDir * 0.25 * t
          );
          hero.leftArm.rotation.set(-1.1, 0, -0.25);
          hero.rightArm.rotation.set(-1.1, 0, 0.25);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.9, 0, -0.4);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.9, 0, 0.4);
          hero.leftLeg.rotation.set(-1.25, 0, -0.15);
          hero.rightLeg.rotation.set(-1.25, 0, 0.15);
          hero.headGroup.rotation.set(0.45, 0, 0);
          hero.bodyPivot.scale.set(0.95, 0.92, 1.08);
        } else {
          hero.bodyPivot.position.set(0, 0.24, 0);
          hero.bodyPivot.rotation.set(-Math.PI * 0.52, Math.PI + fallDir * 0.45, 0);
          hero.leftArm.rotation.set(-1.5, 0, -1.0);
          hero.rightArm.rotation.set(-1.5, 0, 1.0);
          hero.leftLeg.rotation.set(0.2, 0, -0.2);
          hero.rightLeg.rotation.set(-0.1, 0, 0.2);
          hero.bodyPivot.scale.set(1, 1, 1);
        }
      } else if (alt) {
        // Variant 1: Headfirst Void-Dive Corkscrew
        if (p < 0.56) {
          const t = p / 0.56;
          const armWave = Math.cos(elapsed * 26);
          hero.bodyPivot.position.set(0, baseHeight * (1 - t * 0.4), 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(-0.2, -Math.PI * 0.85, t * t),
            Math.PI + fallDir * Math.PI * 1.65 * t,
            fallDir * 0.45 * t
          );
          hero.leftArm.rotation.set(-2.4 + armWave * 0.45, 0, -0.5);
          hero.rightArm.rotation.set(-2.4 - armWave * 0.45, 0, 0.5);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-2.0, 0, -0.7);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-2.0, 0, 0.7);
          hero.leftLeg.rotation.set(-0.4 + Math.sin(elapsed * 22) * 0.5, 0, -0.18);
          hero.rightLeg.rotation.set(-0.4 - Math.sin(elapsed * 22) * 0.5, 0, 0.18);
          hero.headGroup.rotation.set(0.35, Math.sin(elapsed * 20) * 0.16, 0);
          if (hero.tailGroup) hero.tailGroup.rotation.set(-0.4 * t, Math.sin(elapsed * 18) * 0.35, 0);
          hero.bodyPivot.scale.set(0.94, 1.08, 0.94);
        } else {
          hero.bodyPivot.position.set(0, 0.24, 0);
          hero.bodyPivot.rotation.set(-Math.PI * 0.56, Math.PI + fallDir * 0.5, 0);
          hero.leftArm.rotation.set(-1.6, 0, -1.1);
          hero.rightArm.rotation.set(-1.5, 0, 1.1);
          hero.leftLeg.rotation.set(0.18, 0, -0.2);
          hero.rightLeg.rotation.set(-0.12, 0, 0.2);
          hero.bodyPivot.scale.set(1, 1, 1);
        }
      } else {
        // Variant 0 (Upgraded): Wile-E.-Coyote Air Hang Scramble -> Void Plunge
        if (p < 0.56) {
          const t = p / 0.56;
          const pedal = Math.sin(elapsed * 32);
          const armWave = Math.cos(elapsed * 26);
          const panicFreeze = t < 0.24 ? Math.sin((t / 0.24) * Math.PI) * 0.18 : 0;
          hero.bodyPivot.position.set(0, baseHeight * (1 - Math.max(0, t - 0.18) * 0.42) + panicFreeze, 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(-0.12, Math.PI * 0.68, t * t),
            Math.PI + fallDir * 0.5 * t,
            fallDir * 0.42 * t
          );
          hero.leftArm.rotation.set(-2.45 + armWave * 0.72, 0, -0.48 - Math.abs(armWave) * 0.35);
          hero.rightArm.rotation.set(-2.45 - armWave * 0.72, 0, 0.48 + Math.abs(armWave) * 0.35);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-2.0 + armWave * 0.5, 0, -0.68);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-2.0 - armWave * 0.5, 0, 0.68);
          hero.leftLeg.rotation.set(pedal * 1.15, 0, -0.15);
          hero.rightLeg.rotation.set(-pedal * 1.15, 0, 0.15);
          hero.headGroup.rotation.set(0.6 * (1 - t) - 0.3 * t, Math.sin(elapsed * 20) * 0.2, 0);
          if (hero.tailGroup) hero.tailGroup.rotation.set(0.65 * t, Math.sin(elapsed * 22) * 0.38, 0);
          hero.bodyPivot.scale.set(0.95, 1.08, 0.95);
        } else {
          const bt = Math.min(1, (p - 0.56) / 0.25);
          const bounce = Math.sin(bt * Math.PI) * 0.12 * (1 - bt);
          hero.bodyPivot.position.set(0, 0.24 + bounce, 0);
          hero.bodyPivot.rotation.set(Math.PI * 0.54, Math.PI + fallDir * 0.42, fallDir * 0.32);
          hero.leftArm.rotation.set(-0.45, 0, -1.2);
          hero.rightArm.rotation.set(-0.35, 0, 1.2);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.5, 0, -1.0);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.5, 0, 1.0);
          hero.leftLeg.rotation.set(0.32, 0, -0.2);
          hero.rightLeg.rotation.set(-0.18, 0, 0.22);
          hero.headGroup.rotation.set(-0.3, fallDir * 0.32, 0);
          if (hero.tailGroup) hero.tailGroup.rotation.set(0.15, fallDir * 0.2, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
        }
      }
    } else if (cause === 'boss_laser') {
      hero.contactShadow.visible = true;
      const slamP = 0.56;
      if (variant === 3) {
        // Variant 3: Visor-Shield Knee Collapse Under Searing Orbital Beam
        if (p < 0.34) {
          const t = p / 0.34;
          const jx = Math.sin(elapsed * 88) * 0.045;
          hero.bodyPivot.position.set(jx, THREE.MathUtils.lerp(baseHeight, baseHeight * 0.56, t), 0);
          hero.bodyPivot.rotation.set(0.24 * t, Math.PI + fallDir * 0.2 * t, Math.sin(elapsed * 65) * 0.06);
          hero.leftArm.rotation.set(-1.95, 0, 0.42);
          hero.rightArm.rotation.set(-1.85, 0, -0.42);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-1.4, 0, -0.8);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-1.4, 0, 0.8);
          hero.leftLeg.rotation.set(0.85 * t, 0, -0.2);
          hero.rightLeg.rotation.set(-0.65 * t, 0, 0.2);
          hero.headGroup.rotation.set(0.32 * t, fallDir * 0.25, 0);
          const zap = 1 + Math.sin(elapsed * 60) * 0.055;
          hero.bodyPivot.scale.set(zap, 1 / Math.sqrt(zap), zap);
          hero.contactShadow.scale.setScalar(0.95 + 0.15 * t);
        } else if (p < 0.66) {
          const t = (p - 0.34) / 0.32;
          const ease = 1 - Math.pow(1 - t, 2.2);
          hero.bodyPivot.position.set(0, THREE.MathUtils.lerp(baseHeight * 0.56, 0.24, t * t), 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(0.24, Math.PI * 0.48, ease),
            Math.PI + fallDir * 0.68 * ease,
            fallDir * 0.72 * ease
          );
          hero.leftArm.rotation.set(THREE.MathUtils.lerp(-1.95, -0.35, ease), 0, THREE.MathUtils.lerp(0.42, -1.25, ease));
          hero.rightArm.rotation.set(THREE.MathUtils.lerp(-1.85, -0.22, ease), 0, THREE.MathUtils.lerp(-0.42, 1.25, ease));
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.5, 0, -1.02);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.5, 0, 1.02);
          hero.leftLeg.rotation.set(0.35, 0, -0.22);
          hero.rightLeg.rotation.set(-0.15, 0, 0.22);
          hero.headGroup.rotation.set(0.22, fallDir * 0.42, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(1.1 + 0.28 * ease);
        } else {
          const twitch = Math.sin(elapsed * 2.2) * 0.028;
          hero.bodyPivot.position.set(0, 0.24, 0);
          hero.bodyPivot.rotation.set(Math.PI * 0.48, Math.PI + fallDir * 0.68, fallDir * 0.72);
          hero.leftArm.rotation.set(-0.35 + twitch, 0, -1.25);
          hero.rightArm.rotation.set(-0.22 - twitch, 0, 1.25);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.5, 0, -1.02);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.5, 0, 1.02);
          hero.leftLeg.rotation.set(0.35, 0, -0.22);
          hero.rightLeg.rotation.set(-0.15, 0, 0.22);
          hero.headGroup.rotation.set(0.22, fallDir * 0.42 + twitch, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(1.38);
        }
      } else if (variant === 2) {
        // Variant 2: Orbital Shockwave Back-Throw Cartwheel Slam
        const yawFin = fallDir * Math.PI * 1.75;
        const rollFin = fallDir * Math.PI * 2.1;
        if (p < slamP) {
          const t = p / slamP;
          const easeOut = 1 - Math.pow(1 - t, 2.6);
          const arcY = Math.sin(t * Math.PI) * 1.42;
          hero.bodyPivot.position.set(0, THREE.MathUtils.lerp(baseHeight, 0.24, t * t) + arcY, 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(-0.1, Math.PI * 0.5, easeOut),
            Math.PI + yawFin * easeOut,
            rollFin * easeOut
          );
          const wave = Math.sin(t * 15);
          hero.leftArm.rotation.set(-1.3 + wave * 0.6, 0, -1.36);
          hero.rightArm.rotation.set(-1.3 - wave * 0.6, 0, 1.36);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.8, 0, -1.1);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.8, 0, 1.1);
          hero.leftLeg.rotation.set(0.55 * wave, 0, -0.32);
          hero.rightLeg.rotation.set(-0.55 * wave, 0, 0.32);
          hero.headGroup.rotation.set(-0.38, fallDir * 0.32, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(0.82 + 0.56 * t);
        } else if (p < 0.82) {
          const bt = (p - slamP) / (0.82 - slamP);
          const bounce = Math.sin(bt * Math.PI) * 0.26 * (1 - bt);
          hero.bodyPivot.position.set(0, 0.24 + bounce, 0);
          hero.bodyPivot.rotation.set(Math.PI * 0.5, Math.PI + yawFin, rollFin);
          hero.leftArm.rotation.set(-0.32, 0, -1.36);
          hero.rightArm.rotation.set(-0.22, 0, 1.36);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.45, 0, -1.1);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.45, 0, 1.1);
          hero.leftLeg.rotation.set(0.22, 0, -0.28);
          hero.rightLeg.rotation.set(-0.1, 0, 0.28);
          hero.headGroup.rotation.set(-0.38, fallDir * 0.32, 0);
          const squash = bt < 0.36 ? Math.sin((bt / 0.36) * Math.PI) * 0.2 : 0;
          hero.bodyPivot.scale.set(1 + squash, 1 - squash * 0.85, 1 + squash * 0.72);
          hero.contactShadow.scale.setScalar(1.38);
        } else {
          const twitch = Math.sin(elapsed * 2.2) * 0.028;
          hero.bodyPivot.position.set(0, 0.24, 0);
          hero.bodyPivot.rotation.set(Math.PI * 0.5, Math.PI + yawFin, rollFin);
          hero.leftArm.rotation.set(-0.32 + twitch, 0, -1.36);
          hero.rightArm.rotation.set(-0.22 - twitch, 0, 1.36);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.45, 0, -1.1);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.45, 0, 1.1);
          hero.leftLeg.rotation.set(0.22, 0, -0.28);
          hero.rightLeg.rotation.set(-0.1, 0, 0.28);
          hero.headGroup.rotation.set(-0.38, fallDir * 0.32 + twitch, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(1.38);
        }
      } else if (alt) {
        // Variant 1: Zero-G Anti-Gravity Upside-Down Helix Spin -> Headfirst Crater Slam
        if (p < 0.28) {
          const t = p / 0.28;
          const jx = Math.sin(elapsed * 85) * 0.04;
          hero.bodyPivot.position.set(jx, baseHeight + 0.85 * Math.sin(t * Math.PI * 0.5), 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(-0.1, Math.PI * 1.15, t),
            Math.PI - fallDir * t * Math.PI * 2.4,
            fallDir * 0.32 * Math.sin(t * Math.PI)
          );
          hero.leftArm.rotation.set(-1.9, 0, -1.25);
          hero.rightArm.rotation.set(-1.9, 0, 1.25);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-1.4, 0, -1.0);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-1.4, 0, 1.0);
          hero.leftLeg.rotation.set(-0.35 * t, 0, -0.28);
          hero.rightLeg.rotation.set(0.35 * t, 0, 0.28);
          hero.headGroup.rotation.set(-0.5, Math.sin(elapsed * 40) * 0.14, 0);
          const zap = 1 + Math.sin(elapsed * 58) * 0.06;
          hero.bodyPivot.scale.set(zap, 1 / Math.sqrt(zap), zap);
          hero.contactShadow.scale.setScalar(0.75 + 0.15 * t);
        } else if (p < slamP) {
          const t = (p - 0.28) / (slamP - 0.28);
          const dropY = THREE.MathUtils.lerp(baseHeight + 0.85, 0.24, t * t);
          hero.bodyPivot.position.set(0, dropY, 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(Math.PI * 1.15, -Math.PI * 0.5, t),
            Math.PI - fallDir * Math.PI * (2.4 + 0.65 * t),
            fallDir * 0.2 * (1 - t)
          );
          hero.leftArm.rotation.set(-2.0, 0, -1.32);
          hero.rightArm.rotation.set(-2.0, 0, 1.32);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-1.5, 0, -1.08);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-1.5, 0, 1.08);
          hero.leftLeg.rotation.set(0.18, 0, -0.26);
          hero.rightLeg.rotation.set(-0.12, 0, 0.26);
          hero.headGroup.rotation.set(0.28, fallDir * 0.28, 0);
          hero.bodyPivot.scale.set(0.92, 1.1, 0.92);
          hero.contactShadow.scale.setScalar(0.85 + 0.52 * t);
        } else if (p < 0.82) {
          const bt = (p - slamP) / (0.82 - slamP);
          const bounce = Math.sin(bt * Math.PI) * 0.28 * (1 - bt);
          const finalYaw = Math.PI - fallDir * Math.PI * 3.05;
          hero.bodyPivot.position.set(0, 0.24 + bounce, 0);
          hero.bodyPivot.rotation.set(-Math.PI * 0.5, finalYaw, 0);
          hero.leftArm.rotation.set(-1.95, 0, -1.32);
          hero.rightArm.rotation.set(-1.85, 0, 1.32);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-1.4, 0, -1.08);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-1.4, 0, 1.08);
          hero.leftLeg.rotation.set(-0.35 * Math.sin(bt * Math.PI), 0, -0.26);
          hero.rightLeg.rotation.set(-0.25 * Math.sin(bt * Math.PI), 0, 0.26);
          hero.headGroup.rotation.set(0.26, fallDir * 0.28, 0);
          const squash = bt < 0.36 ? Math.sin((bt / 0.36) * Math.PI) * 0.2 : 0;
          hero.bodyPivot.scale.set(1 + squash, 1 - squash * 0.85, 1 + squash * 0.72);
          hero.contactShadow.scale.setScalar(1.38);
        } else {
          const twitch = Math.sin(elapsed * 2.2) * 0.028;
          const finalYaw = Math.PI - fallDir * Math.PI * 3.05;
          hero.bodyPivot.position.set(0, 0.24, 0);
          hero.bodyPivot.rotation.set(-Math.PI * 0.5, finalYaw, 0);
          hero.leftArm.rotation.set(-1.95 + twitch, 0, -1.32);
          hero.rightArm.rotation.set(-1.85 - twitch, 0, 1.32);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-1.4, 0, -1.08);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-1.4, 0, 1.08);
          hero.leftLeg.rotation.set(0.1, 0, -0.26);
          hero.rightLeg.rotation.set(-0.08, 0, 0.26);
          hero.headGroup.rotation.set(0.26, fallDir * 0.28 + twitch, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(1.38);
        }
      } else {
        // Variant 0: Dedicated Orbital Sentry Beam Levitation Spin -> Heavy Slam
        if (p < 0.28) {
          // Pinned & levitated under orbital beam with arched torso and spinning lift
          const t = p / 0.28;
          const jx = Math.sin(elapsed * 85) * 0.04;
          const spin = fallDir * t * Math.PI * 1.6;
          hero.bodyPivot.position.set(jx, baseHeight + 0.65 * Math.sin(t * Math.PI * 0.5), 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(-0.1, 0.48, t),
            Math.PI + spin,
            fallDir * 0.24 * Math.sin(t * Math.PI)
          );
          const reach = -1.65 - 0.55 * t;
          hero.leftArm.rotation.set(reach, 0, -1.15);
          hero.rightArm.rotation.set(reach, 0, 1.15);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(reach + 0.35, 0, -0.95);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(reach + 0.35, 0, 0.95);
          hero.leftLeg.rotation.set(0.35 * t, 0, -0.26);
          hero.rightLeg.rotation.set(-0.22 * t, 0, 0.26);
          hero.headGroup.rotation.set(-0.62 * t, Math.sin(elapsed * 40) * 0.14, 0);
          if (hero.tailGroup) hero.tailGroup.rotation.set(0.55 * t, Math.sin(elapsed * 32) * 0.35, 0);
          const zap = 1 + Math.sin(elapsed * 58) * 0.06;
          hero.bodyPivot.scale.set(zap, 1 / Math.sqrt(zap), zap);
          hero.contactShadow.scale.setScalar(0.75 + 0.15 * t);
        } else if (p < slamP) {
          // Beam cuts off -> high-gravity spinning plummet to track
          const t = (p - 0.28) / (slamP - 0.28);
          const dropY = THREE.MathUtils.lerp(baseHeight + 0.65, 0.24, t * t);
          const spinStart = fallDir * Math.PI * 1.6;
          hero.bodyPivot.position.set(0, dropY, 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(0.48, Math.PI * 0.48, t),
            Math.PI + spinStart + fallDir * Math.PI * 0.85 * t,
            fallDir * 0.35 * (1 - t)
          );
          hero.leftArm.rotation.set(-1.1 + t * 0.78, 0, -1.32);
          hero.rightArm.rotation.set(-1.1 + t * 0.86, 0, 1.32);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.6, 0, -1.08);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.6, 0, 1.08);
          hero.leftLeg.rotation.set(0.24, 0, -0.26);
          hero.rightLeg.rotation.set(0.06, 0, 0.26);
          hero.headGroup.rotation.set(-0.46, fallDir * 0.28, 0);
          hero.bodyPivot.scale.set(0.94, 1.08, 0.94);
          hero.contactShadow.scale.setScalar(0.85 + 0.52 * t);
        } else if (p < 0.82) {
          const bt = (p - slamP) / (0.82 - slamP);
          const bounce = Math.sin(bt * Math.PI) * 0.28 * (1 - bt);
          const limbBounce = Math.sin(bt * Math.PI) * 0.32;
          const finalYaw = Math.PI + fallDir * Math.PI * 2.45;
          hero.bodyPivot.position.set(0, 0.24 + bounce, 0);
          hero.bodyPivot.rotation.set(Math.PI * 0.48 - Math.sin(bt * Math.PI) * 0.18, finalYaw, 0);
          hero.leftArm.rotation.set(-0.32 + limbBounce, 0, -1.32);
          hero.rightArm.rotation.set(-0.24 + limbBounce, 0, 1.32);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.45 + limbBounce * 0.6, 0, -1.08);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.45 + limbBounce * 0.6, 0, 1.08);
          hero.leftLeg.rotation.set(0.2 - limbBounce * 0.6, 0, -0.26);
          hero.rightLeg.rotation.set(0.08 - limbBounce * 0.6, 0, 0.26);
          hero.headGroup.rotation.set(-0.44 + limbBounce * 0.45, fallDir * 0.28, 0);
          const squash = bt < 0.36 ? Math.sin((bt / 0.36) * Math.PI) * 0.2 : 0;
          hero.bodyPivot.scale.set(1 + squash, 1 - squash * 0.85, 1 + squash * 0.72);
          hero.contactShadow.scale.setScalar(1.38);
        } else {
          const twitch = Math.sin(elapsed * 2.2) * 0.028;
          const finalYaw = Math.PI + fallDir * Math.PI * 2.45;
          hero.bodyPivot.position.set(0, 0.24, 0);
          hero.bodyPivot.rotation.set(Math.PI * 0.48, finalYaw, 0);
          hero.leftArm.rotation.set(-0.32 + twitch, 0, -1.32);
          hero.rightArm.rotation.set(-0.24 - twitch, 0, 1.32);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.45, 0, -1.08);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.45, 0, 1.08);
          hero.leftLeg.rotation.set(0.2, 0, -0.26);
          hero.rightLeg.rotation.set(0.08, 0, 0.26);
          hero.headGroup.rotation.set(-0.44, fallDir * 0.28 + twitch, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(1.38);
        }
      }
    } else if (cause === 'moving_train') {
      hero.contactShadow.visible = true;
      const slamP = 0.54;
      if (variant === 3) {
        // Variant 3: Express Windshield Decal Splat -> Slow Slide & Peel-Back Slam
        if (p < 0.20) {
          const st = p / 0.20;
          const splat = Math.sin(st * Math.PI * 0.5);
          hero.bodyPivot.position.set(0, baseHeight + 0.14 - 0.16 * st, 0);
          hero.bodyPivot.rotation.set(-0.06, Math.PI, fallDir * 0.08);
          hero.leftArm.rotation.set(-1.52, 0, -1.38 * splat);
          hero.rightArm.rotation.set(-1.52, 0, 1.38 * splat);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-1.05, 0, -1.16);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-1.05, 0, 1.16);
          hero.leftLeg.rotation.set(0.18, 0, -0.32 * splat);
          hero.rightLeg.rotation.set(-0.18, 0, 0.32 * splat);
          hero.headGroup.rotation.set(-0.24 * splat, fallDir * 0.36 * splat, 0);
          hero.bodyPivot.scale.set(1 + 0.32 * splat, 1 - 0.16 * splat, 0.58 + 0.42 * (1 - splat));
          hero.contactShadow.scale.setScalar(1.0);
        } else if (p < 0.58) {
          const t = (p - 0.20) / 0.38;
          const easeOut = 1 - Math.pow(1 - t, 2.7);
          const arcY = Math.sin(t * Math.PI) * 1.12;
          hero.bodyPivot.position.set(0, THREE.MathUtils.lerp(baseHeight - 0.02, 0.24, t * t) + arcY, 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(-0.06, Math.PI * 0.5, easeOut),
            Math.PI + fallDir * 0.65 * easeOut,
            fallDir * 0.32 * Math.sin(t * Math.PI)
          );
          hero.leftArm.rotation.set(-1.4 * (1 - t) - 0.3 * t, 0, -1.36);
          hero.rightArm.rotation.set(-1.3 * (1 - t) - 0.2 * t, 0, 1.36);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.5, 0, -1.1);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.5, 0, 1.1);
          hero.leftLeg.rotation.set(-0.5 * Math.sin(t * Math.PI) + 0.16 * t, 0, -0.26);
          hero.rightLeg.rotation.set(0.45 * Math.sin(t * Math.PI) + 0.1 * t, 0, 0.26);
          hero.headGroup.rotation.set(-0.42 * easeOut, fallDir * 0.34, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(0.95 + 0.43 * t);
        } else if (p < 0.82) {
          const bt = (p - 0.58) / 0.24;
          const bounce = Math.sin(bt * Math.PI) * 0.28 * (1 - bt);
          hero.bodyPivot.position.set(0, 0.24 + bounce, 0);
          hero.bodyPivot.rotation.set(Math.PI * 0.5, Math.PI + fallDir * 0.65, 0);
          hero.leftArm.rotation.set(-0.3, 0, -1.36);
          hero.rightArm.rotation.set(-0.2, 0, 1.36);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.5, 0, -1.1);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.5, 0, 1.1);
          hero.leftLeg.rotation.set(0.16, 0, -0.26);
          hero.rightLeg.rotation.set(0.1, 0, 0.26);
          hero.headGroup.rotation.set(-0.42, fallDir * 0.34, 0);
          const squash = bt < 0.36 ? Math.sin((bt / 0.36) * Math.PI) * 0.22 : 0;
          hero.bodyPivot.scale.set(1 + squash, 1 - squash * 0.85, 1 + squash * 0.72);
          hero.contactShadow.scale.setScalar(1.38);
        } else {
          const twitch = Math.sin(elapsed * 2.2) * 0.028;
          hero.bodyPivot.position.set(0, 0.24, 0);
          hero.bodyPivot.rotation.set(Math.PI * 0.5, Math.PI + fallDir * 0.65, 0);
          hero.leftArm.rotation.set(-0.3 + twitch, 0, -1.36);
          hero.rightArm.rotation.set(-0.2 - twitch, 0, 1.36);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.5, 0, -1.1);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.5, 0, 1.1);
          hero.leftLeg.rotation.set(0.16, 0, -0.26);
          hero.rightLeg.rotation.set(0.1, 0, 0.26);
          hero.headGroup.rotation.set(-0.42, fallDir * 0.34 + twitch, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(1.38);
        }
      } else if (variant === 2) {
        // Variant 2: Mega Express Side-Over-Side Pinwheel Cartwheel Sky Launch
        const rollZ = fallDir * Math.PI * 3.45;
        if (p < slamP) {
          const t = p / slamP;
          const easeOut = 1 - Math.pow(1 - t, 2.7);
          const arcY = Math.sin(t * Math.PI) * 1.82;
          hero.bodyPivot.position.set(0, THREE.MathUtils.lerp(baseHeight, 0.24, t * t) + arcY, 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(-0.18, -Math.PI * 0.52, easeOut),
            Math.PI + fallDir * 0.72 * easeOut,
            rollZ * easeOut
          );
          const flail = Math.sin(t * Math.PI * 3.8);
          hero.leftArm.rotation.set(-1.75 + flail * 0.55, 0, -1.38);
          hero.rightArm.rotation.set(-1.75 - flail * 0.55, 0, 1.38);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-1.2, 0, -1.15);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-1.2, 0, 1.15);
          hero.leftLeg.rotation.set(0.55 * flail, 0, -0.32);
          hero.rightLeg.rotation.set(-0.55 * flail, 0, 0.32);
          hero.headGroup.rotation.set(0.28, fallDir * 0.34, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(0.78 + 0.6 * t);
        } else if (p < 0.82) {
          const bt = (p - slamP) / (0.82 - slamP);
          const bounce = Math.sin(bt * Math.PI * 1.4) * 0.32 * (1 - bt);
          hero.bodyPivot.position.set(0, 0.24 + Math.max(0, bounce), 0);
          hero.bodyPivot.rotation.set(-Math.PI * 0.52, Math.PI + fallDir * 0.72, rollZ);
          hero.leftArm.rotation.set(-1.82, 0, -1.36);
          hero.rightArm.rotation.set(-1.72, 0, 1.36);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-1.2, 0, -1.14);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-1.2, 0, 1.14);
          hero.leftLeg.rotation.set(-0.35 * Math.sin(bt * Math.PI), 0, -0.3);
          hero.rightLeg.rotation.set(-0.25 * Math.sin(bt * Math.PI), 0, 0.3);
          hero.headGroup.rotation.set(0.24, fallDir * 0.34, 0);
          const squash = bt < 0.36 ? Math.sin((bt / 0.36) * Math.PI) * 0.22 : 0;
          hero.bodyPivot.scale.set(1 + squash, 1 - squash * 0.85, 1 + squash * 0.72);
          hero.contactShadow.scale.setScalar(1.38);
        } else {
          const twitch = Math.sin(elapsed * 2.2) * 0.028;
          hero.bodyPivot.position.set(0, 0.24, 0);
          hero.bodyPivot.rotation.set(-Math.PI * 0.52, Math.PI + fallDir * 0.72, rollZ);
          hero.leftArm.rotation.set(-1.82 + twitch, 0, -1.36);
          hero.rightArm.rotation.set(-1.72 - twitch, 0, 1.36);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-1.2, 0, -1.14);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-1.2, 0, 1.14);
          hero.leftLeg.rotation.set(0.08, 0, -0.3);
          hero.rightLeg.rotation.set(-0.06, 0, 0.3);
          hero.headGroup.rotation.set(0.24, fallDir * 0.34 + twitch, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(1.38);
        }
      } else if (alt) {
        // Variant 1: Express Tornado Corkscrew Ragdoll Launch
        const rollZ = fallDir * Math.PI * 2.15;
        const yawY = fallDir * Math.PI * 2.85;
        if (p < slamP) {
          const t = p / slamP;
          const easeOut = 1 - Math.pow(1 - t, 2.7);
          const arcY = Math.sin(t * Math.PI) * 1.66;
          hero.bodyPivot.position.set(0, THREE.MathUtils.lerp(baseHeight, 0.24, t * t) + arcY, 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(-0.18, Math.PI * 0.5, easeOut),
            Math.PI + yawY * easeOut,
            rollZ * easeOut
          );
          const flail = Math.sin(t * Math.PI * 3.4);
          hero.leftArm.rotation.set(-1.35 + flail * 0.65, 0, -1.35);
          hero.rightArm.rotation.set(-1.2 - flail * 0.65, 0, 1.35);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.8, 0, -1.12);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.8, 0, 1.12);
          hero.leftLeg.rotation.set(0.65 * flail, 0, -0.28);
          hero.rightLeg.rotation.set(-0.65 * flail, 0, 0.28);
          hero.headGroup.rotation.set(-0.42, fallDir * 0.35 * Math.sin(t * Math.PI), 0);
          if (hero.tailGroup) hero.tailGroup.rotation.set(0.45, fallDir * 0.45, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(0.8 + 0.58 * t);
        } else if (p < 0.80) {
          const bt = (p - slamP) / (0.80 - slamP);
          const bounce = Math.sin(bt * Math.PI) * 0.3 * (1 - bt);
          const limbBounce = Math.sin(bt * Math.PI) * 0.32;
          hero.bodyPivot.position.set(0, 0.24 + bounce, 0);
          hero.bodyPivot.rotation.set(Math.PI * 0.5, Math.PI + yawY, rollZ);
          hero.leftArm.rotation.set(-0.34 + limbBounce, 0, -1.34);
          hero.rightArm.rotation.set(-0.22 + limbBounce, 0, 1.34);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.45, 0, -1.1);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.45, 0, 1.1);
          hero.leftLeg.rotation.set(0.24 - limbBounce * 0.55, 0, -0.26);
          hero.rightLeg.rotation.set(-0.1 - limbBounce * 0.55, 0, 0.26);
          hero.headGroup.rotation.set(-0.4, fallDir * 0.3, 0);
          const squash = bt < 0.36 ? Math.sin((bt / 0.36) * Math.PI) * 0.2 : 0;
          hero.bodyPivot.scale.set(1 + squash, 1 - squash * 0.85, 1 + squash * 0.72);
          hero.contactShadow.scale.setScalar(1.38);
        } else {
          const twitch = Math.sin(elapsed * 2.2) * 0.028;
          hero.bodyPivot.position.set(0, 0.24, 0);
          hero.bodyPivot.rotation.set(Math.PI * 0.5, Math.PI + yawY, rollZ);
          hero.leftArm.rotation.set(-0.34 + twitch, 0, -1.34);
          hero.rightArm.rotation.set(-0.22 - twitch, 0, 1.34);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.45, 0, -1.1);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.45, 0, 1.1);
          hero.leftLeg.rotation.set(0.24, 0, -0.26);
          hero.rightLeg.rotation.set(-0.1, 0, 0.26);
          hero.headGroup.rotation.set(-0.4, fallDir * 0.3 + twitch, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(1.38);
        }
      } else {
        // Variant 0 (Upgraded): Express High-Velocity Backflip Launch + Heavy Ground Slam
        if (p < slamP) {
          const t = p / slamP;
          const easeOut = 1 - Math.pow(1 - t, 2.7);
          const arcY = Math.sin(t * Math.PI) * 1.68;
          hero.bodyPivot.position.set(0, THREE.MathUtils.lerp(baseHeight, 0.24, t * t) + arcY, 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(-0.14, Math.PI * 2.52, easeOut),
            Math.PI + fallDir * 0.58 * easeOut,
            fallDir * 0.32 * Math.sin(t * Math.PI)
          );
          const flail = Math.sin(t * Math.PI * 3.2);
          hero.leftArm.rotation.set(-1.45 + flail * 0.6, 0, -0.35 - 0.98 * easeOut);
          hero.rightArm.rotation.set(-1.25 - flail * 0.6, 0, 0.35 + 0.98 * easeOut);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.65 * t, 0, -0.45 - 0.68 * easeOut);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.65 * t, 0, 0.45 + 0.68 * easeOut);
          hero.leftLeg.rotation.set(-0.78 * Math.sin(t * Math.PI) + 0.16 * t, 0, -0.26 * easeOut);
          hero.rightLeg.rotation.set(0.7 * Math.sin(t * Math.PI) + 0.12 * t, 0, 0.26 * easeOut);
          hero.headGroup.rotation.set(-0.48 * easeOut, fallDir * 0.32 * easeOut, 0);
          if (hero.tailGroup) hero.tailGroup.rotation.set(0.5 * easeOut, fallDir * 0.45, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(0.8 + 0.58 * t);
        } else if (p < 0.80) {
          const bt = (p - slamP) / (0.80 - slamP);
          const bounce = Math.sin(bt * Math.PI) * 0.3 * (1 - bt);
          const limbBounce = Math.sin(bt * Math.PI) * 0.32;
          hero.bodyPivot.position.set(0, 0.24 + bounce, 0);
          hero.bodyPivot.rotation.set(
            Math.PI * 2.52 - Math.sin(bt * Math.PI) * 0.18,
            Math.PI + fallDir * 0.58,
            fallDir * 0.18 * (1 - bt)
          );
          hero.leftArm.rotation.set(-0.34 + limbBounce, 0, -1.34);
          hero.rightArm.rotation.set(-0.22 + limbBounce, 0, 1.34);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.45 + limbBounce * 0.6, 0, -1.1);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.45 + limbBounce * 0.6, 0, 1.1);
          hero.leftLeg.rotation.set(0.22 - limbBounce * 0.6, 0, -0.26);
          hero.rightLeg.rotation.set(0.08 - limbBounce * 0.6, 0, 0.26);
          hero.headGroup.rotation.set(-0.44 + limbBounce * 0.45, fallDir * 0.32, 0);
          if (hero.tailGroup) hero.tailGroup.rotation.set(0.12, fallDir * 0.26, 0);
          const squash = bt < 0.36 ? Math.sin((bt / 0.36) * Math.PI) * 0.2 : 0;
          hero.bodyPivot.scale.set(1 + squash, 1 - squash * 0.85, 1 + squash * 0.72);
          hero.contactShadow.scale.setScalar(1.38);
        } else {
          const twitch = Math.sin(elapsed * 2.2) * 0.028;
          hero.bodyPivot.position.set(0, 0.24, 0);
          hero.bodyPivot.rotation.set(Math.PI * 2.52, Math.PI + fallDir * 0.58, 0);
          hero.leftArm.rotation.set(-0.34 + twitch, 0, -1.34);
          hero.rightArm.rotation.set(-0.22 - twitch, 0, 1.34);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.45, 0, -1.1);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.45, 0, 1.1);
          hero.leftLeg.rotation.set(0.22, 0, -0.26);
          hero.rightLeg.rotation.set(0.08, 0, 0.26);
          hero.headGroup.rotation.set(-0.44, fallDir * 0.32 + twitch, 0);
          if (hero.tailGroup) hero.tailGroup.rotation.set(0.08, fallDir * 0.22, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(1.38);
        }
      }
    } else if (cause === 'saw_blade') {
      hero.contactShadow.visible = true;
      if (variant === 3) {
        // Variant 3: Upper-Rim Corkscrew Eject -> Knee-Drop & Faceplant Tip-Over
        const spinYaw = fallDir * Math.PI * 3.85;
        if (p < 0.46) {
          const t = p / 0.46;
          const easeOut = 1 - Math.pow(1 - t, 2.5);
          const arcY = Math.sin(t * Math.PI) * 1.42;
          hero.bodyPivot.position.set(0, THREE.MathUtils.lerp(baseHeight, 0.42, t * t) + arcY, 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(-0.15, 0.25, easeOut),
            Math.PI + spinYaw * easeOut,
            fallDir * 0.24 * Math.sin(t * Math.PI)
          );
          const flail = Math.sin(t * 18);
          hero.leftArm.rotation.set(-1.35 + flail * 0.65, 0, -1.28);
          hero.rightArm.rotation.set(-1.35 - flail * 0.65, 0, 1.28);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.95 + flail * 0.45, 0, -1.05);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.95 - flail * 0.45, 0, 1.05);
          hero.leftLeg.rotation.set(-0.78 * easeOut, 0, -0.24);
          hero.rightLeg.rotation.set(-0.68 * easeOut, 0, 0.24);
          hero.headGroup.rotation.set(-0.35 * easeOut, fallDir * 0.34, 0);
          if (hero.tailGroup) hero.tailGroup.rotation.set(0.32, fallDir * 0.42, 0);
          if (hero.wingsGroup) hero.wingsGroup.rotation.x = Math.sin(t * 28) * 0.28;
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(0.84 + 0.42 * t);
        } else if (p < 0.68) {
          const t = (p - 0.46) / 0.22;
          const tip = t * t;
          hero.bodyPivot.position.set(0, THREE.MathUtils.lerp(0.42, 0.23, tip), 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(0.25, -Math.PI * 0.50, tip),
            Math.PI + spinYaw,
            fallDir * 0.16 * tip
          );
          hero.leftArm.rotation.set(THREE.MathUtils.lerp(-1.1, -1.85, tip), 0, -1.24);
          hero.rightArm.rotation.set(THREE.MathUtils.lerp(-1.1, -1.75, tip), 0, 1.24);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-1.25, 0, -1.04);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-1.25, 0, 1.04);
          hero.leftLeg.rotation.set(THREE.MathUtils.lerp(-0.78, 0.18, tip), 0, -0.22);
          hero.rightLeg.rotation.set(THREE.MathUtils.lerp(-0.68, 0.08, tip), 0, 0.22);
          hero.headGroup.rotation.set(0.26 * tip, fallDir * 0.34, 0);
          if (hero.tailGroup) hero.tailGroup.rotation.set(-0.18 * tip, fallDir * 0.25, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(1.26 + 0.12 * tip);
        } else if (p < 0.86) {
          const bt = (p - 0.68) / 0.18;
          const bounce = Math.sin(bt * Math.PI) * 0.18 * (1 - bt);
          hero.bodyPivot.position.set(0, 0.23 + bounce, 0);
          hero.bodyPivot.rotation.set(-Math.PI * 0.50, Math.PI + spinYaw, fallDir * 0.16);
          hero.leftArm.rotation.set(-1.85, 0, -1.24);
          hero.rightArm.rotation.set(-1.75, 0, 1.24);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-1.25, 0, -1.04);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-1.25, 0, 1.04);
          hero.leftLeg.rotation.set(0.18 - Math.sin(bt * Math.PI) * 0.38, 0, -0.22);
          hero.rightLeg.rotation.set(0.08 - Math.sin(bt * Math.PI) * 0.28, 0, 0.22);
          hero.headGroup.rotation.set(0.26, fallDir * 0.34, 0);
          const squash = bt < 0.4 ? Math.sin((bt / 0.4) * Math.PI) * 0.2 : 0;
          hero.bodyPivot.scale.set(1 + squash, 1 - squash * 0.84, 1 + squash * 0.68);
          hero.contactShadow.scale.setScalar(1.38);
        } else {
          const twitch = Math.sin(elapsed * 2.4) * 0.028;
          hero.bodyPivot.position.set(0, 0.23, 0);
          hero.bodyPivot.rotation.set(-Math.PI * 0.50, Math.PI + spinYaw, fallDir * 0.16);
          hero.leftArm.rotation.set(-1.85 + twitch, 0, -1.24);
          hero.rightArm.rotation.set(-1.75 - twitch, 0, 1.24);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-1.25, 0, -1.04);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-1.25, 0, 1.04);
          hero.leftLeg.rotation.set(0.18, 0, -0.22);
          hero.rightLeg.rotation.set(0.08, 0, 0.22);
          hero.headGroup.rotation.set(0.26, fallDir * 0.34 + twitch, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(1.38);
        }
      } else if (variant === 2) {
        // Variant 2: Ricochet Side-Slash Cartwheel -> Hip-Slam & Side Collapse
        const rollTarget = fallDir * Math.PI * 2.42;
        if (p < 0.52) {
          const t = p / 0.52;
          const easeOut = 1 - Math.pow(1 - t, 2.5);
          const arcY = Math.sin(t * Math.PI) * 1.48;
          hero.bodyPivot.position.set(0, THREE.MathUtils.lerp(baseHeight, 0.24, t * t) + arcY, 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(-0.1, Math.PI * 0.44, easeOut),
            Math.PI + fallDir * 0.88 * easeOut,
            rollTarget * easeOut
          );
          hero.leftArm.rotation.set(-0.45, 0, -1.45);
          hero.rightArm.rotation.set(-0.45, 0, 1.45);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.3, 0, -1.22);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.3, 0, 1.22);
          hero.leftLeg.rotation.set(0.5 * Math.sin(t * 14), 0, -0.38);
          hero.rightLeg.rotation.set(-0.5 * Math.sin(t * 14), 0, 0.38);
          hero.headGroup.rotation.set(-0.24, fallDir * 0.35 * easeOut, fallDir * 0.25);
          if (hero.tailGroup) hero.tailGroup.rotation.set(0.28, fallDir * 0.5, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(0.84 + 0.52 * t);
        } else if (p < 0.80) {
          const bt = (p - 0.52) / 0.28;
          const bounce = Math.sin(bt * Math.PI) * 0.24 * (1 - bt);
          const splay = Math.sin(bt * Math.PI) * 0.28;
          hero.bodyPivot.position.set(0, 0.24 + bounce, 0);
          hero.bodyPivot.rotation.set(
            Math.PI * 0.44 - Math.sin(bt * Math.PI) * 0.14,
            Math.PI + fallDir * 0.88,
            rollTarget
          );
          hero.leftArm.rotation.set(-0.32 + splay, 0, -1.45);
          hero.rightArm.rotation.set(-0.22 + splay, 0, 1.45);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.32, 0, -1.2);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.32, 0, 1.2);
          hero.leftLeg.rotation.set(0.24 - splay * 0.45, 0, -0.36);
          hero.rightLeg.rotation.set(0.1 - splay * 0.45, 0, 0.36);
          hero.headGroup.rotation.set(-0.32, fallDir * 0.38, fallDir * 0.22);
          const squash = bt < 0.36 ? Math.sin((bt / 0.36) * Math.PI) * 0.2 : 0;
          hero.bodyPivot.scale.set(1 + squash, 1 - squash * 0.84, 1 + squash * 0.68);
          hero.contactShadow.scale.setScalar(1.36);
        } else {
          const twitch = Math.sin(elapsed * 2.3) * 0.028;
          hero.bodyPivot.position.set(0, 0.24, 0);
          hero.bodyPivot.rotation.set(Math.PI * 0.44, Math.PI + fallDir * 0.88, rollTarget);
          hero.leftArm.rotation.set(-0.32 + twitch, 0, -1.45);
          hero.rightArm.rotation.set(-0.22 - twitch, 0, 1.45);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.32, 0, -1.2);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.32, 0, 1.2);
          hero.leftLeg.rotation.set(0.24, 0, -0.36);
          hero.rightLeg.rotation.set(0.1, 0, 0.36);
          hero.headGroup.rotation.set(-0.32, fallDir * 0.38 + twitch, fallDir * 0.22);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(1.36);
        }
      } else if (alt) {
        // Variant 1: Blade-Vault Double Front-Flip -> Face-First Heel-Whip Skid
        if (p < 0.50) {
          const t = p / 0.50;
          const easeOut = 1 - Math.pow(1 - t, 2.5);
          const arcY = Math.sin(t * Math.PI) * 1.62;
          hero.bodyPivot.position.set(0, THREE.MathUtils.lerp(baseHeight, 0.22, t * t) + arcY, 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(-0.18, -Math.PI * 2.52, easeOut),
            Math.PI + fallDir * 0.42 * easeOut,
            fallDir * 0.26 * Math.sin(t * Math.PI)
          );
          const tuck = Math.sin(t * Math.PI);
          hero.leftArm.rotation.set(-1.95 * easeOut, 0, -0.8 - 0.5 * easeOut);
          hero.rightArm.rotation.set(-1.95 * easeOut, 0, 0.8 + 0.5 * easeOut);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-1.45 * easeOut, 0, -0.95);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-1.45 * easeOut, 0, 0.95);
          hero.leftLeg.rotation.set(-0.75 * tuck, 0, -0.22);
          hero.rightLeg.rotation.set(-0.65 * tuck, 0, 0.22);
          hero.headGroup.rotation.set(0.32 * tuck - 0.22 * easeOut, fallDir * 0.28 * easeOut, 0);
          if (hero.tailGroup) hero.tailGroup.rotation.set(-0.42 * easeOut, fallDir * 0.35, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(0.82 + 0.56 * t);
        } else if (p < 0.78) {
          const bt = (p - 0.50) / 0.28;
          const bounce = Math.sin(bt * Math.PI) * 0.18 * (1 - bt);
          const heelWhip = Math.sin(bt * Math.PI) * 0.92;
          hero.bodyPivot.position.set(0, 0.22 + bounce, 0);
          hero.bodyPivot.rotation.set(
            -Math.PI * 2.52 + Math.sin(bt * Math.PI) * 0.14,
            Math.PI + fallDir * 0.42,
            0
          );
          hero.leftArm.rotation.set(-2.05, 0, -1.26);
          hero.rightArm.rotation.set(-1.92, 0, 1.26);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-1.45, 0, -0.98);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-1.45, 0, 0.98);
          hero.leftLeg.rotation.set(-heelWhip, 0, -0.24);
          hero.rightLeg.rotation.set(-heelWhip * 0.78, 0, 0.24);
          hero.headGroup.rotation.set(-0.24, fallDir * 0.32, 0);
          if (hero.tailGroup) hero.tailGroup.rotation.set(-0.2 - heelWhip * 0.3, fallDir * 0.25, 0);
          const squash = bt < 0.35 ? Math.sin((bt / 0.35) * Math.PI) * 0.2 : 0;
          hero.bodyPivot.scale.set(1 + squash, 1 - squash * 0.85, 1 + squash * 0.72);
          hero.contactShadow.scale.setScalar(1.38);
        } else {
          const twitch = Math.sin(elapsed * 2.4) * 0.026;
          hero.bodyPivot.position.set(0, 0.22, 0);
          hero.bodyPivot.rotation.set(-Math.PI * 2.52, Math.PI + fallDir * 0.42, 0);
          hero.leftArm.rotation.set(-2.05 + twitch, 0, -1.26);
          hero.rightArm.rotation.set(-1.92 - twitch, 0, 1.26);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-1.45, 0, -0.98);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-1.45, 0, 0.98);
          hero.leftLeg.rotation.set(0.08, 0, -0.24);
          hero.rightLeg.rotation.set(-0.06, 0, 0.24);
          hero.headGroup.rotation.set(-0.24, fallDir * 0.32 + twitch, 0);
          if (hero.tailGroup) hero.tailGroup.rotation.set(-0.12, fallDir * 0.22, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(1.38);
        }
      } else {
        // Variant 0: Saw-Rim Snag Pop -> Helicopter Pinwheel Back-Slam
        const yawSpin = fallDir * Math.PI * 3.5;
        if (p < 0.14) {
          const st = p / 0.14;
          const snag = Math.sin(st * Math.PI * 0.65);
          hero.bodyPivot.position.set(0, baseHeight + 0.22 * snag, 0);
          hero.bodyPivot.rotation.set(-0.34 * snag, Math.PI + fallDir * 0.22 * snag, fallDir * 0.16 * snag);
          hero.leftArm.rotation.set(-1.55 * snag, 0, -1.25 * snag);
          hero.rightArm.rotation.set(-1.55 * snag, 0, 1.25 * snag);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-1.1 * snag, 0, -1.05);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-1.1 * snag, 0, 1.05);
          hero.leftLeg.rotation.set(-0.45 * snag, 0, -0.2);
          hero.rightLeg.rotation.set(0.45 * snag, 0, 0.2);
          hero.headGroup.rotation.set(-0.35 * snag, fallDir * 0.25, 0);
          hero.bodyPivot.scale.set(0.92, 1.12, 0.92);
          hero.contactShadow.scale.setScalar(0.92);
        } else if (p < 0.52) {
          const t = (p - 0.14) / 0.38;
          const easeOut = 1 - Math.pow(1 - t, 2.6);
          const arcY = Math.sin(t * Math.PI) * 1.55;
          hero.bodyPivot.position.set(0, THREE.MathUtils.lerp(baseHeight + 0.18, 0.24, t * t) + arcY, 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(-0.3, Math.PI * 0.49, easeOut),
            Math.PI + yawSpin * easeOut,
            fallDir * 0.45 * Math.sin(t * Math.PI)
          );
          const flail = Math.sin(t * 20);
          hero.leftArm.rotation.set(-1.2 + flail * 0.72, 0, -1.36);
          hero.rightArm.rotation.set(-1.2 - flail * 0.72, 0, 1.36);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.7 + flail * 0.5, 0, -1.12);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.7 - flail * 0.5, 0, 1.12);
          hero.leftLeg.rotation.set(-0.68 * flail, 0, -0.26);
          hero.rightLeg.rotation.set(0.68 * flail, 0, 0.26);
          hero.headGroup.rotation.set(-0.36, fallDir * 0.3, 0);
          if (hero.tailGroup) hero.tailGroup.rotation.set(0.38 * easeOut, fallDir * 0.45 * Math.sin(t * Math.PI), 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(0.86 + 0.5 * t);
        } else if (p < 0.78) {
          const bt = (p - 0.52) / 0.26;
          const bounce = Math.sin(bt * Math.PI) * 0.26 * (1 - bt);
          const limbBounce = Math.sin(bt * Math.PI) * 0.28;
          hero.bodyPivot.position.set(0, 0.24 + bounce, 0);
          hero.bodyPivot.rotation.set(Math.PI * 0.49 - Math.sin(bt * Math.PI) * 0.14, Math.PI + yawSpin, 0);
          hero.leftArm.rotation.set(-0.34 + limbBounce, 0, -1.34);
          hero.rightArm.rotation.set(-0.24 + limbBounce, 0, 1.34);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.45, 0, -1.08);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.45, 0, 1.08);
          hero.leftLeg.rotation.set(0.2 - limbBounce * 0.55, 0, -0.26);
          hero.rightLeg.rotation.set(0.08 - limbBounce * 0.55, 0, 0.26);
          hero.headGroup.rotation.set(-0.36, fallDir * 0.3, 0);
          if (hero.tailGroup) hero.tailGroup.rotation.set(0.12, fallDir * 0.24, 0);
          const squash = bt < 0.36 ? Math.sin((bt / 0.36) * Math.PI) * 0.2 : 0;
          hero.bodyPivot.scale.set(1 + squash, 1 - squash * 0.84, 1 + squash * 0.7);
          hero.contactShadow.scale.setScalar(1.38);
        } else {
          const twitch = Math.sin(elapsed * 2.4) * 0.028;
          hero.bodyPivot.position.set(0, 0.24, 0);
          hero.bodyPivot.rotation.set(Math.PI * 0.49, Math.PI + yawSpin, 0);
          hero.leftArm.rotation.set(-0.34 + twitch, 0, -1.34);
          hero.rightArm.rotation.set(-0.24 - twitch, 0, 1.34);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.45, 0, -1.08);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.45, 0, 1.08);
          hero.leftLeg.rotation.set(0.2, 0, -0.26);
          hero.rightLeg.rotation.set(0.08, 0, 0.26);
          hero.headGroup.rotation.set(-0.36, fallDir * 0.3 + twitch, 0);
          if (hero.tailGroup) hero.tailGroup.rotation.set(0.08, fallDir * 0.2, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(1.38);
        }
      }
    } else if (cause === 'spike_pit') {
      hero.contactShadow.visible = true;
      if (variant === 3) {
        // Variant 3: Side-Vault Propeller Roll -> Belly/Side Skid Collapse
        const rollAngle = fallDir * Math.PI * 3.1;
        if (p < 0.52) {
          const t = p / 0.52;
          const easeOut = 1 - Math.pow(1 - t, 2.4);
          const arcY = Math.sin(t * Math.PI) * 1.25;
          hero.bodyPivot.position.set(0, THREE.MathUtils.lerp(baseHeight, 0.23, t * t) + arcY, 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(-0.18, -Math.PI * 0.49, easeOut),
            Math.PI + fallDir * 0.58 * easeOut,
            rollAngle * easeOut
          );
          hero.leftArm.rotation.set(-1.65, 0, -1.36);
          hero.rightArm.rotation.set(-1.65, 0, 1.36);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-1.2, 0, -1.1);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-1.2, 0, 1.1);
          hero.leftLeg.rotation.set(-0.55 * Math.sin(t * 14), 0, -0.32);
          hero.rightLeg.rotation.set(0.55 * Math.sin(t * 14), 0, 0.32);
          hero.headGroup.rotation.set(0.24, fallDir * 0.32 * easeOut, 0);
          if (hero.tailGroup) hero.tailGroup.rotation.set(-0.28, fallDir * 0.38, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(0.84 + 0.54 * t);
        } else if (p < 0.80) {
          const bt = (p - 0.52) / 0.28;
          const bounce = Math.sin(bt * Math.PI) * 0.2 * (1 - bt);
          const splay = Math.sin(bt * Math.PI) * 0.26;
          hero.bodyPivot.position.set(0, 0.23 + bounce, 0);
          hero.bodyPivot.rotation.set(-Math.PI * 0.49, Math.PI + fallDir * 0.58, rollAngle);
          hero.leftArm.rotation.set(-1.75 + splay, 0, -1.36);
          hero.rightArm.rotation.set(-1.65 + splay, 0, 1.36);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-1.25, 0, -1.1);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-1.25, 0, 1.1);
          hero.leftLeg.rotation.set(-0.22 - splay * 0.5, 0, -0.32);
          hero.rightLeg.rotation.set(-0.14 - splay * 0.5, 0, 0.32);
          hero.headGroup.rotation.set(0.26, fallDir * 0.34, 0);
          const squash = bt < 0.36 ? Math.sin((bt / 0.36) * Math.PI) * 0.18 : 0;
          hero.bodyPivot.scale.set(1 + squash, 1 - squash * 0.84, 1 + squash * 0.68);
          hero.contactShadow.scale.setScalar(1.38);
        } else {
          const twitch = Math.sin(elapsed * 2.4) * 0.026;
          hero.bodyPivot.position.set(0, 0.23, 0);
          hero.bodyPivot.rotation.set(-Math.PI * 0.49, Math.PI + fallDir * 0.58, rollAngle);
          hero.leftArm.rotation.set(-1.75 + twitch, 0, -1.36);
          hero.rightArm.rotation.set(-1.65 - twitch, 0, 1.36);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-1.25, 0, -1.1);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-1.25, 0, 1.1);
          hero.leftLeg.rotation.set(0.12, 0, -0.32);
          hero.rightLeg.rotation.set(-0.08, 0, 0.32);
          hero.headGroup.rotation.set(0.26, fallDir * 0.34 + twitch, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(1.38);
        }
      } else if (variant === 2) {
        // Variant 2: Ankle-Sting Panic Spin Hop -> Seated Crumple & Back Tip
        const spinYaw = fallDir * Math.PI * 2.25;
        if (p < 0.26) {
          const t = p / 0.26;
          const hop = Math.sin(t * Math.PI) * 1.18;
          hero.bodyPivot.position.set(0, baseHeight + hop, 0);
          hero.bodyPivot.rotation.set(-0.18, Math.PI + spinYaw * t, fallDir * 0.18 * Math.sin(t * Math.PI));
          hero.leftArm.rotation.set(-0.6 - Math.sin(t * 22) * 0.5, 0, -0.95);
          hero.rightArm.rotation.set(-2.15 + Math.sin(t * 22) * 0.4, 0, 0.85);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-1.2, 0, -0.9);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-1.6, 0, 0.9);
          hero.leftLeg.rotation.set(-1.05 * Math.sin(t * Math.PI), 0, -0.22);
          hero.rightLeg.rotation.set(-0.75 * Math.sin(t * Math.PI), 0, 0.22);
          hero.headGroup.rotation.set(-0.38, Math.sin(elapsed * 32) * 0.18, 0);
          hero.bodyPivot.scale.set(0.92, 1.1, 0.92);
          hero.contactShadow.scale.setScalar(0.84);
        } else if (p < 0.56) {
          const t = (p - 0.26) / 0.30;
          const easeOut = 1 - Math.pow(1 - t, 2.2);
          hero.bodyPivot.position.set(0, THREE.MathUtils.lerp(baseHeight + 0.4, 0.24, t * t), 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(-0.18, Math.PI * 0.48, easeOut),
            Math.PI + spinYaw,
            fallDir * 0.18 * (1 - t)
          );
          hero.leftArm.rotation.set(-0.34, 0, -1.32);
          hero.rightArm.rotation.set(-0.24, 0, 1.32);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.45, 0, -1.05);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.45, 0, 1.05);
          hero.leftLeg.rotation.set(0.26 * easeOut, 0, -0.24);
          hero.rightLeg.rotation.set(0.14 * easeOut, 0, 0.24);
          hero.headGroup.rotation.set(-0.36, fallDir * 0.3, 0);
          if (hero.tailGroup) hero.tailGroup.rotation.set(0.22, fallDir * 0.26, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(0.84 + 0.52 * t);
        } else if (p < 0.80) {
          const bt = (p - 0.56) / 0.24;
          const bounce = Math.sin(bt * Math.PI) * 0.22 * (1 - bt);
          hero.bodyPivot.position.set(0, 0.24 + bounce, 0);
          hero.bodyPivot.rotation.set(Math.PI * 0.48 - Math.sin(bt * Math.PI) * 0.14, Math.PI + spinYaw, 0);
          hero.leftArm.rotation.set(-0.34 + Math.sin(bt * Math.PI) * 0.28, 0, -1.32);
          hero.rightArm.rotation.set(-0.24 + Math.sin(bt * Math.PI) * 0.28, 0, 1.32);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.45, 0, -1.05);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.45, 0, 1.05);
          hero.leftLeg.rotation.set(0.26 - Math.sin(bt * Math.PI) * 0.3, 0, -0.24);
          hero.rightLeg.rotation.set(0.14 - Math.sin(bt * Math.PI) * 0.24, 0, 0.24);
          hero.headGroup.rotation.set(-0.36, fallDir * 0.3, 0);
          const squash = bt < 0.36 ? Math.sin((bt / 0.36) * Math.PI) * 0.18 : 0;
          hero.bodyPivot.scale.set(1 + squash, 1 - squash * 0.84, 1 + squash * 0.68);
          hero.contactShadow.scale.setScalar(1.36);
        } else {
          const twitch = Math.sin(elapsed * 2.3) * 0.026;
          hero.bodyPivot.position.set(0, 0.24, 0);
          hero.bodyPivot.rotation.set(Math.PI * 0.48, Math.PI + spinYaw, 0);
          hero.leftArm.rotation.set(-0.34 + twitch, 0, -1.32);
          hero.rightArm.rotation.set(-0.24 - twitch, 0, 1.32);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.45, 0, -1.05);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.45, 0, 1.05);
          hero.leftLeg.rotation.set(0.26, 0, -0.24);
          hero.rightLeg.rotation.set(0.14, 0, 0.24);
          hero.headGroup.rotation.set(-0.36, fallDir * 0.3 + twitch, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(1.36);
        }
      } else if (alt) {
        // Variant 1: Pit-Rim Trip Vault -> Cartoon Scorpion Faceplant
        if (p < 0.52) {
          const t = p / 0.52;
          const easeOut = 1 - Math.pow(1 - t, 2.5);
          const arcY = Math.sin(t * Math.PI) * 1.08;
          hero.bodyPivot.position.set(0, THREE.MathUtils.lerp(baseHeight, 0.22, t * t) + arcY, 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(-0.35, -Math.PI * 1.54, easeOut),
            Math.PI + fallDir * 0.24 * easeOut,
            fallDir * 0.15 * Math.sin(t * Math.PI)
          );
          hero.leftArm.rotation.set(-2.2 * easeOut, 0, -0.82);
          hero.rightArm.rotation.set(-2.1 * easeOut, 0, 0.82);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-1.6 * easeOut, 0, -0.92);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-1.6 * easeOut, 0, 0.92);
          hero.leftLeg.rotation.set(-1.05 * easeOut, 0, -0.2);
          hero.rightLeg.rotation.set(-0.88 * easeOut, 0, 0.2);
          hero.headGroup.rotation.set(0.32 * easeOut, fallDir * 0.26 * easeOut, 0);
          if (hero.tailGroup) hero.tailGroup.rotation.set(-0.5 * easeOut, 0, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(0.84 + 0.52 * t);
        } else if (p < 0.80) {
          const bt = (p - 0.52) / 0.28;
          const bounce = Math.sin(bt * Math.PI) * 0.16 * (1 - bt);
          const scorpWhip = Math.sin(bt * Math.PI) * 1.25;
          hero.bodyPivot.position.set(0, 0.22 + bounce, 0);
          hero.bodyPivot.rotation.set(-Math.PI * 1.54 + Math.sin(bt * Math.PI) * 0.14, Math.PI + fallDir * 0.24, 0);
          hero.leftArm.rotation.set(-2.2, 0, -1.04);
          hero.rightArm.rotation.set(-2.1, 0, 1.04);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-1.6, 0, -0.95);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-1.6, 0, 0.95);
          hero.leftLeg.rotation.set(-0.18 - scorpWhip, 0, -0.22);
          hero.rightLeg.rotation.set(-0.12 - scorpWhip * 0.86, 0, 0.22);
          hero.headGroup.rotation.set(-0.32 + Math.sin(bt * Math.PI) * 0.22, fallDir * 0.28, 0);
          if (hero.tailGroup) hero.tailGroup.rotation.set(-0.28 - scorpWhip * 0.35, 0, 0);
          const squash = bt < 0.34 ? Math.sin((bt / 0.34) * Math.PI) * 0.22 : 0;
          hero.bodyPivot.scale.set(1 + squash, 1 - squash * 0.85, 1 + squash * 0.72);
          hero.contactShadow.scale.setScalar(1.36);
        } else {
          const twitch = Math.sin(elapsed * 2.4) * 0.025;
          hero.bodyPivot.position.set(0, 0.22, 0);
          hero.bodyPivot.rotation.set(-Math.PI * 1.54, Math.PI + fallDir * 0.24, 0);
          hero.leftArm.rotation.set(-2.2 + twitch, 0, -1.04);
          hero.rightArm.rotation.set(-2.1 - twitch, 0, 1.04);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-1.6, 0, -0.95);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-1.6, 0, 0.95);
          hero.leftLeg.rotation.set(-0.1, 0, -0.22);
          hero.rightLeg.rotation.set(-0.06, 0, 0.22);
          hero.headGroup.rotation.set(-0.32, fallDir * 0.28 + twitch, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(1.36);
        }
      } else {
        // Variant 0: "YEOWCH!" Spike-Sting Rocket Hop -> Starfish Back-Flop
        if (p < 0.24) {
          const t = p / 0.24;
          const hop = Math.sin(t * Math.PI) * 1.48;
          hero.bodyPivot.position.set(0, baseHeight + hop, 0);
          hero.bodyPivot.rotation.set(-0.28, Math.PI + fallDir * 0.18 * t, fallDir * 0.16 * Math.sin(t * Math.PI));
          hero.leftArm.rotation.set(-2.45, 0, -0.7);
          hero.rightArm.rotation.set(-2.45, 0, 0.7);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-1.95, 0, -0.85);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-1.95, 0, 0.85);
          hero.leftLeg.rotation.set(-1.12, 0, -0.28);
          hero.rightLeg.rotation.set(-1.08, 0, 0.28);
          hero.headGroup.rotation.set(-0.48, Math.sin(elapsed * 32) * 0.18, 0);
          if (hero.tailGroup) hero.tailGroup.rotation.set(0.45, Math.sin(elapsed * 26) * 0.3, 0);
          hero.bodyPivot.scale.set(0.88, 1.16, 0.88);
          hero.contactShadow.scale.setScalar(0.78);
        } else if (p < 0.54) {
          const t = (p - 0.24) / 0.30;
          const easeOut = 1 - Math.pow(1 - t, 2.3);
          hero.bodyPivot.position.set(0, THREE.MathUtils.lerp(baseHeight + 0.55, 0.24, t * t), 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(-0.28, Math.PI * 0.48, easeOut),
            Math.PI + fallDir * 0.48 * easeOut,
            fallDir * 0.22 * (1 - t)
          );
          hero.leftArm.rotation.set(THREE.MathUtils.lerp(-2.45, -0.34, easeOut), 0, -1.36);
          hero.rightArm.rotation.set(THREE.MathUtils.lerp(-2.45, -0.24, easeOut), 0, 1.36);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.55, 0, -1.12);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.55, 0, 1.12);
          hero.leftLeg.rotation.set(0.22 * easeOut, 0, -0.34);
          hero.rightLeg.rotation.set(0.1 * easeOut, 0, 0.34);
          hero.headGroup.rotation.set(-0.34, fallDir * 0.32, 0);
          if (hero.tailGroup) hero.tailGroup.rotation.set(0.16, fallDir * 0.28, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(0.84 + 0.52 * t);
        } else if (p < 0.80) {
          const bt = (p - 0.54) / 0.26;
          const bounce = Math.sin(bt * Math.PI) * 0.24 * (1 - bt);
          const splay = Math.sin(bt * Math.PI) * 0.26;
          hero.bodyPivot.position.set(0, 0.24 + bounce, 0);
          hero.bodyPivot.rotation.set(Math.PI * 0.48 - Math.sin(bt * Math.PI) * 0.14, Math.PI + fallDir * 0.48, 0);
          hero.leftArm.rotation.set(-0.34 + splay, 0, -1.36);
          hero.rightArm.rotation.set(-0.24 + splay, 0, 1.36);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.55, 0, -1.12);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.55, 0, 1.12);
          hero.leftLeg.rotation.set(0.22 - splay * 0.45, 0, -0.34);
          hero.rightLeg.rotation.set(0.1 - splay * 0.45, 0, 0.34);
          hero.headGroup.rotation.set(-0.34, fallDir * 0.32, 0);
          const squash = bt < 0.36 ? Math.sin((bt / 0.36) * Math.PI) * 0.2 : 0;
          hero.bodyPivot.scale.set(1 + squash, 1 - squash * 0.84, 1 + squash * 0.68);
          hero.contactShadow.scale.setScalar(1.36);
        } else {
          const twitch = Math.sin(elapsed * 2.2) * 0.025;
          hero.bodyPivot.position.set(0, 0.24, 0);
          hero.bodyPivot.rotation.set(Math.PI * 0.48, Math.PI + fallDir * 0.48, 0);
          hero.leftArm.rotation.set(-0.34 + twitch, 0, -1.36);
          hero.rightArm.rotation.set(-0.24 - twitch, 0, 1.36);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.55, 0, -1.12);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.55, 0, 1.12);
          hero.leftLeg.rotation.set(0.22, 0, -0.34);
          hero.rightLeg.rotation.set(0.1, 0, 0.34);
          hero.headGroup.rotation.set(-0.34, fallDir * 0.32 + twitch, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(1.36);
        }
      }
    } else if (cause === 'shock_pylon') {
      hero.contactShadow.visible = true;
      if (variant === 3) {
        // Variant 3: Tesla Coil Spiral Short-Circuit -> Kneel-Jitter & Side Crumple
        const spinYaw = fallDir * Math.PI * 3.35;
        if (p < 0.36) {
          const t = p / 0.36;
          const jx = Math.sin(elapsed * 96) * 0.05;
          hero.bodyPivot.position.set(jx, baseHeight + 0.52 * Math.sin(t * Math.PI * 0.68), 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(-0.1, 0.28, t),
            Math.PI + spinYaw * t,
            fallDir * 0.2 * Math.sin(t * Math.PI)
          );
          const limbJit = Math.sin(elapsed * 82) * 0.22;
          hero.leftArm.rotation.set(-1.35 + limbJit, 0, -1.42);
          hero.rightArm.rotation.set(-1.35 - limbJit, 0, 1.42);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-1.05 - limbJit, 0, -1.18);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-1.05 + limbJit, 0, 1.18);
          hero.leftLeg.rotation.set(0.38 * t, 0, -0.28);
          hero.rightLeg.rotation.set(-0.3 * t, 0, 0.28);
          hero.headGroup.rotation.set(-0.52 * t, Math.sin(elapsed * 72) * 0.15, 0);
          if (hero.tailGroup) hero.tailGroup.rotation.set(0.38, Math.sin(elapsed * 64) * 0.35, 0);
          const zap = 1 + Math.sin(elapsed * 70) * 0.065;
          hero.bodyPivot.scale.set(zap, 1 / Math.sqrt(zap), zap);
          hero.contactShadow.scale.setScalar(0.88);
        } else if (p < 0.68) {
          const t = (p - 0.36) / 0.32;
          const ease = 1 - Math.pow(1 - t, 2.3);
          hero.bodyPivot.position.set(0, THREE.MathUtils.lerp(baseHeight + 0.44, 0.24, t * t), 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(0.28, Math.PI * 0.46, ease),
            Math.PI + spinYaw,
            fallDir * 0.62 * ease
          );
          hero.leftArm.rotation.set(THREE.MathUtils.lerp(-1.35, -0.32, ease), 0, -1.22);
          hero.rightArm.rotation.set(THREE.MathUtils.lerp(-1.35, 0.25, ease), 0, 0.92);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.38, 0, -1.0);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(0.15, 0, 0.85);
          hero.leftLeg.rotation.set(0.48 * ease, 0, -0.22);
          hero.rightLeg.rotation.set(-0.24 * ease, 0, 0.26);
          hero.headGroup.rotation.set(0.28 * ease, fallDir * 0.38, fallDir * 0.25 * ease);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(0.88 + 0.48 * t);
        } else {
          const bt = Math.min(1, (p - 0.68) / 0.22);
          const bounce = p < 0.9 ? Math.sin(bt * Math.PI) * 0.16 * (1 - bt) : 0;
          const afterShock = p < 0.9 ? Math.sin(elapsed * 54) * 0.05 * (1 - bt) : 0;
          const twitch = Math.sin(elapsed * 2.3) * 0.025 + afterShock;
          hero.bodyPivot.position.set(0, 0.24 + bounce, 0);
          hero.bodyPivot.rotation.set(Math.PI * 0.46, Math.PI + spinYaw, fallDir * 0.62);
          hero.leftArm.rotation.set(-0.32 + twitch, 0, -1.22);
          hero.rightArm.rotation.set(0.25 - twitch, 0, 0.92);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.38, 0, -1.0);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(0.15, 0, 0.85);
          hero.leftLeg.rotation.set(0.48, 0, -0.22);
          hero.rightLeg.rotation.set(-0.24, 0, 0.26);
          hero.headGroup.rotation.set(0.28, fallDir * 0.38 + twitch, fallDir * 0.25);
          const squash = bt < 0.38 && p < 0.9 ? Math.sin((bt / 0.38) * Math.PI) * 0.18 : 0;
          hero.bodyPivot.scale.set(1 + squash, 1 - squash * 0.82, 1 + squash * 0.65);
          hero.contactShadow.scale.setScalar(1.36);
        }
      } else if (variant === 2) {
        // Variant 2: High-Voltage Stiff Plank Lock -> Forward Timber Nose-Topple
        if (p < 0.34) {
          const jx = Math.sin(elapsed * 108) * 0.058;
          const jz = Math.cos(elapsed * 116) * 0.042;
          hero.bodyPivot.position.set(jx, baseHeight + 0.08, jz);
          hero.bodyPivot.rotation.set(-0.08, Math.PI, Math.sin(elapsed * 90) * 0.06);
          hero.leftArm.rotation.set(0, 0, -1.52);
          hero.rightArm.rotation.set(0, 0, 1.52);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(0, 0, -1.32);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(0, 0, 1.32);
          hero.leftLeg.rotation.set(0, 0, -0.05);
          hero.rightLeg.rotation.set(0, 0, 0.05);
          hero.headGroup.rotation.set(-0.34, Math.sin(elapsed * 85) * 0.16, 0);
          const zapScale = 1 + Math.sin(elapsed * 76) * 0.065;
          hero.bodyPivot.scale.set(zapScale, 1 / Math.sqrt(zapScale), zapScale);
          hero.contactShadow.scale.setScalar(0.95);
        } else if (p < 0.66) {
          const t = (p - 0.34) / 0.32;
          const fall = t * t;
          hero.bodyPivot.position.set(0, THREE.MathUtils.lerp(baseHeight + 0.08, 0.23, fall), 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(-0.08, -Math.PI * 0.49, fall),
            Math.PI + fallDir * 0.18 * fall,
            0
          );
          hero.leftArm.rotation.set(0, 0, -1.52);
          hero.rightArm.rotation.set(0, 0, 1.52);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(0, 0, -1.32);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(0, 0, 1.32);
          hero.leftLeg.rotation.set(0, 0, -0.05);
          hero.rightLeg.rotation.set(0, 0, 0.05);
          hero.headGroup.rotation.set(0.24 * fall, fallDir * 0.12, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(0.95 + 0.42 * fall);
        } else {
          const bt = Math.min(1, (p - 0.66) / 0.22);
          const boardSpring = p < 0.88 ? Math.sin(bt * Math.PI) * 0.24 * (1 - bt) : 0;
          const twitch = Math.sin(elapsed * 2.4) * 0.024;
          hero.bodyPivot.position.set(0, 0.23 + boardSpring * 0.72, 0);
          hero.bodyPivot.rotation.set(-Math.PI * 0.49 + boardSpring, Math.PI + fallDir * 0.18, 0);
          hero.leftArm.rotation.set(twitch, 0, -1.48);
          hero.rightArm.rotation.set(-twitch, 0, 1.48);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(0, 0, -1.3);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(0, 0, 1.3);
          hero.leftLeg.rotation.set(-0.08 - boardSpring * 0.4, 0, -0.06);
          hero.rightLeg.rotation.set(-0.06 - boardSpring * 0.4, 0, 0.06);
          hero.headGroup.rotation.set(0.24, fallDir * 0.14 + twitch, 0);
          const squash = bt < 0.36 && p < 0.88 ? Math.sin((bt / 0.36) * Math.PI) * 0.18 : 0;
          hero.bodyPivot.scale.set(1 + squash, 1 - squash * 0.82, 1 + squash * 0.65);
          hero.contactShadow.scale.setScalar(1.37);
        }
      } else if (alt) {
        // Variant 1: Tesla Arc-Repulse Blast -> Roll-Flip Track Slam
        if (p < 0.24) {
          const t = p / 0.24;
          const jx = Math.sin(elapsed * 102) * 0.055;
          hero.bodyPivot.position.set(jx, baseHeight + 0.22 * Math.sin(t * Math.PI), 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(-0.1, 0.54, t),
            Math.PI + fallDir * 0.18 * t,
            fallDir * 0.16 * Math.sin(t * Math.PI)
          );
          hero.leftArm.rotation.set(-0.7 - t * 0.9, 0, -1.38);
          hero.rightArm.rotation.set(-0.7 - t * 0.9, 0, 1.38);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.85, 0, -1.16);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.85, 0, 1.16);
          hero.leftLeg.rotation.set(0.35 * t, 0, -0.24);
          hero.rightLeg.rotation.set(-0.35 * t, 0, 0.24);
          hero.headGroup.rotation.set(-0.56 * t, fallDir * 0.2, 0);
          const zapScale = 1 + Math.sin(elapsed * 72) * 0.065;
          hero.bodyPivot.scale.set(zapScale, 1 / Math.sqrt(zapScale), zapScale);
          hero.contactShadow.scale.setScalar(0.95);
        } else if (p < 0.64) {
          const t = (p - 0.24) / 0.40;
          const ease = 1 - Math.pow(1 - t, 2.5);
          const arcY = Math.sin(t * Math.PI) * 0.95;
          hero.bodyPivot.position.set(0, THREE.MathUtils.lerp(baseHeight, 0.24, t * t) + arcY, 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(0.54, Math.PI * 0.49, ease),
            Math.PI + fallDir * (Math.PI * 1.4) * ease,
            fallDir * Math.PI * 1.8 * ease
          );
          hero.leftArm.rotation.set(-0.32, 0, -1.36);
          hero.rightArm.rotation.set(-0.22, 0, 1.36);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.42, 0, -1.1);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.42, 0, 1.1);
          hero.leftLeg.rotation.set(0.28 * Math.sin(t * Math.PI), 0, -0.24);
          hero.rightLeg.rotation.set(-0.22 * Math.sin(t * Math.PI), 0, 0.24);
          hero.headGroup.rotation.set(-0.38, fallDir * 0.24, 0);
          if (hero.tailGroup) hero.tailGroup.rotation.set(0.28, fallDir * 0.34, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(0.95 + 0.4 * t);
        } else {
          const bt = Math.min(1, (p - 0.64) / 0.22);
          const bounce = p < 0.86 ? Math.sin(bt * Math.PI) * 0.2 * (1 - bt) : 0;
          const twitch = Math.sin(elapsed * 2.3) * 0.025;
          hero.bodyPivot.position.set(0, 0.24 + bounce, 0);
          hero.bodyPivot.rotation.set(Math.PI * 0.49, Math.PI + fallDir * Math.PI * 1.4, fallDir * Math.PI * 1.8);
          hero.leftArm.rotation.set(-0.32 + twitch, 0, -1.36);
          hero.rightArm.rotation.set(-0.22 - twitch, 0, 1.36);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.42, 0, -1.1);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.42, 0, 1.1);
          hero.leftLeg.rotation.set(0.18, 0, -0.24);
          hero.rightLeg.rotation.set(0.08, 0, 0.24);
          hero.headGroup.rotation.set(-0.38, fallDir * 0.24 + twitch, 0);
          const squash = bt < 0.38 && p < 0.86 ? Math.sin((bt / 0.38) * Math.PI) * 0.18 : 0;
          hero.bodyPivot.scale.set(1 + squash, 1 - squash * 0.82, 1 + squash * 0.65);
          hero.contactShadow.scale.setScalar(1.35);
        }
      } else {
        // Variant 0: Tesla Levitation Strobe -> Ragdoll Collapse & Electric Aftershocks
        if (p < 0.40) {
          const t = p / 0.40;
          const jx = Math.sin(elapsed * 108) * 0.062;
          const jz = Math.cos(elapsed * 114) * 0.055;
          const limbJit = Math.sin(elapsed * 86) * 0.22;
          hero.bodyPivot.position.set(jx, baseHeight + 0.34 + Math.sin(t * Math.PI) * 0.12, jz);
          hero.bodyPivot.rotation.set(
            0.26 + Math.sin(elapsed * 72) * 0.08,
            Math.PI + fallDir * 0.16,
            Math.sin(elapsed * 85) * 0.11
          );
          hero.leftArm.rotation.set(-0.88 + limbJit, 0, -1.38 - limbJit * 0.4);
          hero.rightArm.rotation.set(-0.88 - limbJit, 0, 1.38 + limbJit * 0.4);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.62 - limbJit, 0, -1.15);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.62 + limbJit, 0, 1.15);
          hero.leftLeg.rotation.set(0.25 + limbJit * 0.45, 0, -0.24);
          hero.rightLeg.rotation.set(-0.25 - limbJit * 0.45, 0, 0.24);
          hero.headGroup.rotation.set(-0.52 + Math.sin(elapsed * 92) * 0.12, Math.sin(elapsed * 78) * 0.16, 0);
          if (hero.tailGroup) hero.tailGroup.rotation.set(0.42, Math.sin(elapsed * 68) * 0.38, 0);
          const zap = 1 + Math.sin(elapsed * 72) * 0.068;
          hero.bodyPivot.scale.set(zap, 1 / Math.sqrt(zap), zap);
          hero.contactShadow.scale.setScalar(0.92);
        } else if (p < 0.70) {
          const t = (p - 0.40) / 0.30;
          const ease = 1 - Math.pow(1 - t, 2.3);
          hero.bodyPivot.position.set(0, THREE.MathUtils.lerp(baseHeight + 0.34, 0.24, t * t), 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(0.26, Math.PI * 0.46, ease),
            Math.PI + fallDir * 0.55 * ease,
            fallDir * 0.56 * ease
          );
          hero.leftArm.rotation.set(-0.34, 0, -1.28);
          hero.rightArm.rotation.set(0.28, 0, 0.88);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.36, 0, -0.96);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(0.16, 0, 0.82);
          hero.leftLeg.rotation.set(0.36 * ease, 0, -0.22);
          hero.rightLeg.rotation.set(-0.22 * ease, 0, 0.24);
          hero.headGroup.rotation.set(0.24, fallDir * 0.38, fallDir * 0.24 * ease);
          if (hero.tailGroup) hero.tailGroup.rotation.set(0.16, fallDir * 0.32, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(0.92 + 0.43 * ease);
        } else {
          const bt = Math.min(1, (p - 0.70) / 0.20);
          const bounce = p < 0.90 ? Math.sin(bt * Math.PI) * 0.16 * (1 - bt) : 0;
          const afterShock = p < 0.90 ? Math.sin(elapsed * 56) * 0.055 * (1 - bt) : 0;
          const twitch = Math.sin(elapsed * 2.4) * 0.025 + afterShock;
          hero.bodyPivot.position.set(0, 0.24 + bounce, 0);
          hero.bodyPivot.rotation.set(Math.PI * 0.46, Math.PI + fallDir * 0.55, fallDir * 0.56);
          hero.leftArm.rotation.set(-0.34 + twitch, 0, -1.28);
          hero.rightArm.rotation.set(0.28 - twitch, 0, 0.88);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.36, 0, -0.96);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(0.16, 0, 0.82);
          hero.leftLeg.rotation.set(0.36, 0, -0.22);
          hero.rightLeg.rotation.set(-0.22, 0, 0.24);
          hero.headGroup.rotation.set(0.24, fallDir * 0.38 + twitch * 1.4, fallDir * 0.24);
          const squash = bt < 0.38 && p < 0.90 ? Math.sin((bt / 0.38) * Math.PI) * 0.18 : 0;
          hero.bodyPivot.scale.set(1 + squash, 1 - squash * 0.82, 1 + squash * 0.65);
          hero.contactShadow.scale.setScalar(1.35);
        }
      }
    } else {
      // 'hover_train'
      hero.contactShadow.visible = true;
      if (variant === 3) {
        // Variant 3: Corner Fender Top-Spin -> Hip-Bump Sit & Back Flop
        const spinYaw = fallDir * Math.PI * 3.15;
        if (p < 0.44) {
          const t = p / 0.44;
          const easeOut = 1 - Math.pow(1 - t, 2.5);
          const arcY = Math.sin(t * Math.PI) * 0.92;
          hero.bodyPivot.position.set(0, THREE.MathUtils.lerp(baseHeight, 0.34, t * t) + arcY, 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(0, -0.28, easeOut),
            Math.PI + spinYaw * easeOut,
            fallDir * 0.25 * Math.sin(t * Math.PI)
          );
          hero.leftArm.rotation.set(-1.1 + Math.sin(t * 15) * 0.5, 0, -1.25);
          hero.rightArm.rotation.set(-1.1 - Math.sin(t * 15) * 0.5, 0, 1.25);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.8, 0, -1.05);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.8, 0, 1.05);
          hero.leftLeg.rotation.set(-0.55 * easeOut, 0, -0.24);
          hero.rightLeg.rotation.set(-0.45 * easeOut, 0, 0.24);
          hero.headGroup.rotation.set(0.24, fallDir * 0.35, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(0.9 + 0.38 * t);
        } else if (p < 0.74) {
          // Brief funny seated hip-bounce then flop flat onto back
          const bt = (p - 0.44) / 0.30;
          const hop = bt < 0.4 ? Math.sin((bt / 0.4) * Math.PI) * 0.18 : 0;
          const flop = Math.max(0, (bt - 0.25) / 0.75);
          hero.bodyPivot.position.set(0, THREE.MathUtils.lerp(0.34, 0.24, flop) + hop, 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(-0.28, Math.PI * 0.48, flop),
            Math.PI + spinYaw,
            0
          );
          hero.leftArm.rotation.set(THREE.MathUtils.lerp(-1.1, -0.32, flop), 0, -1.34);
          hero.rightArm.rotation.set(THREE.MathUtils.lerp(-1.1, -0.22, flop), 0, 1.34);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.45, 0, -1.08);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.45, 0, 1.08);
          hero.leftLeg.rotation.set(THREE.MathUtils.lerp(-0.55, 0.22, flop), 0, -0.24);
          hero.rightLeg.rotation.set(THREE.MathUtils.lerp(-0.45, 0.08, flop), 0, 0.24);
          hero.headGroup.rotation.set(THREE.MathUtils.lerp(0.24, -0.38, flop), fallDir * 0.3, 0);
          const squash = bt < 0.32 ? Math.sin((bt / 0.32) * Math.PI) * 0.18 : 0;
          hero.bodyPivot.scale.set(1 + squash, 1 - squash * 0.84, 1 + squash * 0.65);
          hero.contactShadow.scale.setScalar(1.34);
        } else {
          const twitch = Math.sin(elapsed * 2.2) * 0.025;
          hero.bodyPivot.position.set(0, 0.24, 0);
          hero.bodyPivot.rotation.set(Math.PI * 0.48, Math.PI + spinYaw, 0);
          hero.leftArm.rotation.set(-0.32 + twitch, 0, -1.34);
          hero.rightArm.rotation.set(-0.22 - twitch, 0, 1.34);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.45, 0, -1.08);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.45, 0, 1.08);
          hero.leftLeg.rotation.set(0.22, 0, -0.24);
          hero.rightLeg.rotation.set(0.08, 0, 0.24);
          hero.headGroup.rotation.set(-0.38, fallDir * 0.3 + twitch, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(1.34);
        }
      } else if (variant === 2) {
        // Variant 2: Bumper Vault Forward Flip -> Rubbery Belly Bounce
        if (p < 0.48) {
          const t = p / 0.48;
          const easeOut = 1 - Math.pow(1 - t, 2.5);
          const arcY = Math.sin(t * Math.PI) * 1.24;
          hero.bodyPivot.position.set(0, THREE.MathUtils.lerp(baseHeight, 0.23, t * t) + arcY, 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(-0.14, -Math.PI * 2.48, easeOut),
            Math.PI + fallDir * 0.38 * easeOut,
            fallDir * 0.2 * Math.sin(t * Math.PI)
          );
          hero.leftArm.rotation.set(-1.95 * easeOut, 0, -1.12);
          hero.rightArm.rotation.set(-1.95 * easeOut, 0, 1.12);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-1.4, 0, -0.95);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-1.4, 0, 0.95);
          hero.leftLeg.rotation.set(0.65 * Math.sin(t * 14), 0, -0.22);
          hero.rightLeg.rotation.set(-0.65 * Math.sin(t * 14), 0, 0.22);
          hero.headGroup.rotation.set(-0.22, fallDir * 0.24, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(0.84 + 0.52 * t);
        } else if (p < 0.78) {
          const bt = (p - 0.48) / 0.30;
          const bounce = Math.sin(bt * Math.PI) * 0.24 * (1 - bt);
          hero.bodyPivot.position.set(0, 0.23 + bounce, 0);
          hero.bodyPivot.rotation.set(-Math.PI * 2.48, Math.PI + fallDir * 0.38, 0);
          hero.leftArm.rotation.set(-1.95, 0, -1.24);
          hero.rightArm.rotation.set(-1.85, 0, 1.24);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-1.4, 0, -0.95);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-1.4, 0, 0.95);
          hero.leftLeg.rotation.set(-0.42 * Math.sin(bt * Math.PI), 0, -0.24);
          hero.rightLeg.rotation.set(-0.32 * Math.sin(bt * Math.PI), 0, 0.24);
          hero.headGroup.rotation.set(-0.24, fallDir * 0.26, 0);
          const squash = bt < 0.36 ? Math.sin((bt / 0.36) * Math.PI) * 0.22 : 0;
          hero.bodyPivot.scale.set(1 + squash, 1 - squash * 0.85, 1 + squash * 0.75);
          hero.contactShadow.scale.setScalar(1.36);
        } else {
          const twitch = Math.sin(elapsed * 2.3) * 0.025;
          hero.bodyPivot.position.set(0, 0.23, 0);
          hero.bodyPivot.rotation.set(-Math.PI * 2.48, Math.PI + fallDir * 0.38, 0);
          hero.leftArm.rotation.set(-1.95 + twitch, 0, -1.24);
          hero.rightArm.rotation.set(-1.85 - twitch, 0, 1.24);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-1.4, 0, -0.95);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-1.4, 0, 0.95);
          hero.leftLeg.rotation.set(0.08, 0, -0.24);
          hero.rightLeg.rotation.set(-0.06, 0, 0.24);
          hero.headGroup.rotation.set(-0.24, fallDir * 0.26 + twitch, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(1.36);
        }
      } else if (alt) {
        // Variant 1: Cab-Corner Side-Glance Ricochet Whip
        const yawTarget = fallDir * Math.PI * 1.48;
        if (p < 0.48) {
          const t = p / 0.48;
          const easeOut = 1 - Math.pow(1 - t, 2.7);
          const arcY = Math.sin(t * Math.PI) * 1.02;
          hero.bodyPivot.position.set(0, THREE.MathUtils.lerp(baseHeight, 0.24, t * t) + arcY, 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(-0.1, Math.PI * 0.47, easeOut),
            Math.PI + yawTarget * easeOut,
            fallDir * 0.46 * Math.sin(t * Math.PI)
          );
          const flail = Math.sin(t * 14);
          hero.leftArm.rotation.set(-0.7 + flail * 0.6, 0, -1.3);
          hero.rightArm.rotation.set(-0.7 - flail * 0.6, 0, 1.3);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.5, 0, -1.08);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.5, 0, 1.08);
          hero.leftLeg.rotation.set(0.45 * flail, 0, -0.24);
          hero.rightLeg.rotation.set(-0.45 * flail, 0, 0.24);
          hero.headGroup.rotation.set(-0.36 * easeOut, fallDir * 0.35, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(0.88 + 0.44 * t);
        } else if (p < 0.76) {
          const bt = (p - 0.48) / 0.28;
          const bounce = Math.sin(bt * Math.PI) * 0.24 * (1 - bt);
          const limbBounce = Math.sin(bt * Math.PI) * 0.26;
          hero.bodyPivot.position.set(0, 0.24 + bounce, 0);
          hero.bodyPivot.rotation.set(
            Math.PI * 0.47 - Math.sin(bt * Math.PI) * 0.14,
            Math.PI + yawTarget,
            fallDir * 0.16 * (1 - bt)
          );
          hero.leftArm.rotation.set(-0.32 + limbBounce, 0, -1.32);
          hero.rightArm.rotation.set(-0.2 + limbBounce, 0, 1.32);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.45, 0, -1.08);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.45, 0, 1.08);
          hero.leftLeg.rotation.set(0.18 - limbBounce * 0.55, 0, -0.24);
          hero.rightLeg.rotation.set(0.06 - limbBounce * 0.55, 0, 0.24);
          hero.headGroup.rotation.set(-0.38, fallDir * 0.3, 0);
          const squash = bt < 0.35 ? Math.sin((bt / 0.35) * Math.PI) * 0.16 : 0;
          hero.bodyPivot.scale.set(1 + squash, 1 - squash * 0.82, 1 + squash * 0.65);
          hero.contactShadow.scale.setScalar(1.34);
        } else {
          const twitch = Math.sin(elapsed * 2.2) * 0.025;
          hero.bodyPivot.position.set(0, 0.24, 0);
          hero.bodyPivot.rotation.set(Math.PI * 0.47, Math.PI + yawTarget, 0);
          hero.leftArm.rotation.set(-0.32 + twitch, 0, -1.32);
          hero.rightArm.rotation.set(-0.2 - twitch, 0, 1.32);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.45, 0, -1.08);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.45, 0, 1.08);
          hero.leftLeg.rotation.set(0.18, 0, -0.24);
          hero.rightLeg.rotation.set(0.06, 0, 0.24);
          hero.headGroup.rotation.set(-0.38, fallDir * 0.3 + twitch, 0);
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(1.34);
        }
      } else {
        // Variant 0 (Upgraded): Brief cab-nose cartoon splat & peel-back tumble onto track
        if (p < 0.13) {
          const st = p / 0.13;
          const splat = Math.sin(st * Math.PI * 0.5);
          hero.bodyPivot.position.set(0, baseHeight + 0.07 * splat, 0);
          hero.bodyPivot.rotation.set(-0.08, Math.PI, fallDir * 0.09);
          hero.leftArm.rotation.set(-1.38, 0, -1.24 * splat);
          hero.rightArm.rotation.set(-1.38, 0, 1.24 * splat);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.88, 0, -1.04);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.88, 0, 1.04);
          hero.leftLeg.rotation.set(0.2, 0, -0.24 * splat);
          hero.rightLeg.rotation.set(-0.2, 0, 0.24 * splat);
          hero.headGroup.rotation.set(-0.3 * splat, fallDir * 0.28 * splat, 0);
          hero.bodyPivot.scale.set(1 + 0.25 * splat, 1 - 0.12 * splat, 0.68 + 0.32 * (1 - splat));
          hero.contactShadow.scale.setScalar(1.0);
        } else if (p < 0.48) {
          const t = (p - 0.13) / 0.35;
          const easeOut = 1 - Math.pow(1 - t, 2.8);
          const arcY = Math.sin(t * Math.PI) * 0.94;
          hero.bodyPivot.position.set(0, THREE.MathUtils.lerp(baseHeight, 0.24, t * t) + arcY, 0);
          hero.bodyPivot.rotation.set(
            THREE.MathUtils.lerp(-0.08, Math.PI * 0.48, easeOut),
            Math.PI + fallDir * 0.38 * easeOut,
            fallDir * 0.28 * Math.sin(t * Math.PI * 0.7)
          );
          hero.leftArm.rotation.set(-1.38 * (1 - t) - 0.32 * t, 0, -1.24 - 0.1 * easeOut);
          hero.rightArm.rotation.set(-1.12 * (1 - t) - 0.24 * t, 0, 1.24 + 0.1 * easeOut);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.45 * t, 0, -1.07);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.45 * t, 0, 1.07);
          hero.leftLeg.rotation.set(-0.64 * Math.sin(t * Math.PI) + 0.16 * t, 0, -0.22 * easeOut);
          hero.rightLeg.rotation.set(0.56 * Math.sin(t * Math.PI) + 0.1 * t, 0, 0.22 * easeOut);
          hero.headGroup.rotation.set(-0.42 * easeOut, fallDir * 0.26 * easeOut, 0);
          if (hero.tailGroup) {
            hero.tailGroup.rotation.set(0.45 * easeOut, fallDir * 0.45 * Math.sin(t * Math.PI), 0);
          }
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(0.95 + 0.38 * t);
        } else if (p < 0.75) {
          const bt = (p - 0.48) / 0.27;
          const bounce = Math.sin(bt * Math.PI) * 0.24 * (1 - bt);
          const limbBounce = Math.sin(bt * Math.PI) * 0.28;
          hero.bodyPivot.position.set(0, 0.24 + bounce, 0);
          hero.bodyPivot.rotation.set(
            Math.PI * 0.48 - Math.sin(bt * Math.PI) * 0.14,
            Math.PI + fallDir * 0.38,
            fallDir * 0.14 * (1 - bt)
          );
          hero.leftArm.rotation.set(-0.32 + limbBounce, 0, -1.32 + limbBounce * 0.5);
          hero.rightArm.rotation.set(-0.24 + limbBounce, 0, 1.32 - limbBounce * 0.5);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.45 + limbBounce * 0.6, 0, -1.07);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.45 + limbBounce * 0.6, 0, 1.07);
          hero.leftLeg.rotation.set(0.16 - limbBounce * 0.6, 0, -0.22);
          hero.rightLeg.rotation.set(0.1 - limbBounce * 0.6, 0, 0.22);
          hero.headGroup.rotation.set(-0.42 + limbBounce * 0.5, fallDir * 0.26, 0);
          if (hero.tailGroup) {
            hero.tailGroup.rotation.set(0.12, fallDir * 0.25, 0);
          }
          const squash = bt < 0.35 ? Math.sin((bt / 0.35) * Math.PI) * 0.16 : 0;
          hero.bodyPivot.scale.set(1 + squash, 1 - squash * 0.82, 1 + squash * 0.68);
          hero.contactShadow.scale.setScalar(1.32);
        } else {
          const twitch = Math.sin(elapsed * 2.2) * 0.025;
          hero.bodyPivot.position.set(0, 0.24, 0);
          hero.bodyPivot.rotation.set(Math.PI * 0.48, Math.PI + fallDir * 0.38, 0);
          hero.leftArm.rotation.set(-0.32 + twitch, 0, -1.32);
          hero.rightArm.rotation.set(-0.24 - twitch, 0, 1.32);
          if (hero.extraLeftArm) hero.extraLeftArm.rotation.set(-0.45, 0, -1.07);
          if (hero.extraRightArm) hero.extraRightArm.rotation.set(-0.45, 0, 1.07);
          hero.leftLeg.rotation.set(0.16, 0, -0.22);
          hero.rightLeg.rotation.set(0.1, 0, 0.22);
          hero.headGroup.rotation.set(-0.42, fallDir * 0.26 + twitch * 0.8, 0);
          if (hero.tailGroup) {
            hero.tailGroup.rotation.set(0.08, fallDir * 0.22, 0);
          }
          hero.bodyPivot.scale.set(1, 1, 1);
          hero.contactShadow.scale.setScalar(1.34);
        }
      }
    }

    // Orbiting 3D KO Dizzy Stars Halo above the fallen hero's head (hidden in rail_gap void)
    const starShowP =
      cause === 'laser_gate'
        ? variant === 2
          ? 0.68
          : variant === 3
            ? 0.70
            : alt
              ? 0.66
              : 0.72
        : cause === 'shock_pylon'
          ? variant === 3
            ? 0.70
            : variant === 2
              ? 0.68
              : alt
                ? 0.66
                : 0.72
          : cause === 'boss_laser'
            ? variant === 3
              ? 0.66
              : 0.58
            : cause === 'moving_train'
              ? variant === 3
                ? 0.60
                : 0.56
              : cause === 'saw_blade'
                ? variant === 3
                  ? 0.70
                  : 0.54
                : cause === 'spike_pit'
                  ? variant === 2
                    ? 0.58
                    : 0.55
                  : 0.50;
    if (cause !== 'rail_gap' && p > starShowP) {
      wrapper.updateMatrixWorld(true);
      hero.headGroup.getWorldPosition(_koHeadPos);
      wrapper.worldToLocal(_koHeadPos);
      const starIntro = Math.min(1, (p - starShowP) / 0.14);
      const popScale =
        starIntro < 1
          ? 0.25 + Math.sin(starIntro * Math.PI * 0.82) * 1.15
          : 1.0;
      koStarsRig.visible = true;
      koStarsRig.position.set(
        _koHeadPos.x,
        Math.max(0.62, _koHeadPos.y + 0.48 + Math.sin(elapsed * 4.5) * 0.045),
        _koHeadPos.z
      );
      koStarsRig.scale.setScalar(popScale);
      koStarsRig.rotation.x = 0.14;
      koStarsRig.rotation.y = elapsed * (starIntro < 1 ? 6.4 : 4.1) * fallDir;
      koStarsRig.rotation.z = Math.sin(elapsed * 2.6) * 0.18;
      koStarMat.color.setHex(
        cause === 'laser_gate'
          ? 0x38bdf8
          : cause === 'boss_laser' || cause === 'saw_blade'
            ? 0xfb923c
            : cause === 'shock_pylon'
              ? 0xe879f9
              : cause === 'spike_pit'
                ? 0x10b981
                : 0xfacc15
      );
      for (let i = 0; i < koStars.length; i++) {
        koStars[i].rotation.y = elapsed * 7.2 + i * 1.1;
        koStars[i].rotation.z = elapsed * 4.2 + i * 0.7;
        koStars[i].position.y = Math.sin(elapsed * 7 + i * 1.6) * 0.06;
      }
    } else {
      koStarsRig.visible = false;
      koStarsRig.scale.setScalar(1);
    }

    // Sputtering embers for Heatblast during crash/KO
    if (hero.flameParts) {
      const emberScale = Math.max(0.32, 0.95 - p * 0.63);
      for (let idx = 0; idx < hero.flameParts.length; idx++) {
        hero.flameParts[idx].scale.setScalar(
          emberScale + Math.sin(elapsed * 14 + idx * 1.4) * 0.06
        );
      }
    }
  };

  const dispose = () => {
    geos.forEach((g) => g.dispose());
    localMats.forEach((m) => m.dispose());
  };

  return {
    wrapper,
    forms,
    get activeForm() {
      return activeForm;
    },
    setForm,
    setPowerVisuals,
    updateAnimation,
    playTransformBurst,
    updateDeathAnimation,
    resetDeathPose,
    dispose,
  };
}
