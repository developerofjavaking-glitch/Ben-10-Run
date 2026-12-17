import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { createHeroSuite, DeathCause, DeathVariant, HeroForm } from '../characterModels';
import type { GameMaterialLibrary } from '../materials';

function createStubMaterials(): GameMaterialLibrary {
  const std = () => new THREE.MeshStandardMaterial();
  const basic = () => new THREE.MeshBasicMaterial();
  return {
    textures: [],
    materials: [],
    trackSurface: std(),
    trackRail: std(),
    sidewalk: std(),
    platformEdge: std(),
    stationSign: std(),
    stationRoof: std(),
    buildingMat: std(),
    pylonBody: std(),
    omniGlow: std(),
    heroAccentGlow: std(),
    headlightGlow: std(),
    taillightGlow: std(),
    hazardStripe: std(),
    trainBody: std(),
    trainRoof: std(),
    trainFront: std(),
    trainCabHull: std(),
    galvanBody: std(),
    galvanFront: std(),
    galvanRoof: std(),
    galvanAccent: std(),
    plumberBody: std(),
    plumberFront: std(),
    plumberArmor: std(),
    tankerBody: std(),
    tankerFront: std(),
    tankerDrum: std(),
    tankerBeacon: std(),
    droneEye: std(),
    laserBeam: std(),
    rampDeck: std(),
    turboPad: std(),
    benFace: std(),
    benJacket: std(),
    omnitrixDial: std(),
    contactShadow: basic(),
    orbMat: std(),
    orbFaceMat: std(),
    coreMat: std(),
    bossCrestMats: {
      sentry: basic(),
      vilgax: basic(),
      kevin11: basic(),
      hex: basic(),
    },
    setColorblindMode: () => {},
    setHeroSkin: () => {},
    setTrainTheme: () => {},
    dispose: () => {},
  };
}

const ALL_FORMS: HeroForm[] = [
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

const ALL_DEATH_CAUSES: DeathCause[] = [
  'hover_train',
  'moving_train',
  'low_barrier',
  'laser_gate',
  'drone',
  'rail_gap',
  'boss_laser',
  'saw_blade',
  'spike_pit',
  'shock_pylon',
];

describe('3D Character Rigs & Death Animations', () => {
  it('mounts, animates, and grounds all 9 hero forms cleanly across every movement mode and power-up', () => {
    const suite = createHeroSuite(createStubMaterials());

    for (const form of ALL_FORMS) {
      suite.setForm(form);
      expect(suite.activeForm).toBe(form);
      const rig = suite.forms[form];
      expect(rig.root.visible).toBe(true);
      expect(rig.omniRing).toBeDefined();

      // Idle (with pose timer), sprint, jump, fast-fall dive, fast-fall landing absorb, flip, slide, hoverboard, hoverboard fast-fall, jetpack flight
      suite.updateAnimation(0.016, 1.0, 20, true, false, true, 1, 0, false, 0.4, 0, 1, 0, 0, false, false, 0);
      suite.updateAnimation(0.016, 1.5, 24, true, false, false, 1, 0.08, false, 0, 0, 1, 0, 0, false, false, 0);
      suite.updateAnimation(0.016, 2.0, 24, false, false, false, 1.12, -0.05, false, 0, 0, 1, 8, 0, false, false, 0);
      suite.updateAnimation(0.016, 2.2, 24, false, false, false, 1.18, 0.02, false, 0, 0, 1, -26.5, 0, false, true, 0);
      suite.updateAnimation(0.016, 2.35, 24, true, false, false, 0.72, 0.02, false, 0, 0, 1, 0, 0, false, false, 0.85);
      suite.updateAnimation(0.016, 2.5, 24, false, false, false, 1.05, 0.04, false, 0, 0, 1, 4, 0.5, false, false, 0);
      suite.updateAnimation(0.016, 3.0, 24, true, true, false, 0.85, 0, false, 0, 0, 1, 0, 0, false, false, 0);
      suite.updateAnimation(0.016, 3.5, 26, true, false, false, 1, 0.1, false, 0, 0, 1, 0, 0, true, false, 0);
      suite.updateAnimation(0.016, 3.7, 26, false, false, false, 1.15, -0.05, false, 0, 0, 1, -26.5, 0, true, true, 0);
      suite.updateAnimation(0.016, 4.0, 30, false, false, false, 1, -0.1, true, 0, 0, 1, 0, 0, false, false, 0);

      suite.setPowerVisuals(
        {
          jetpack: true,
          magnet: true,
          shield: true,
          multiplier: true,
          jumpShoes: true,
          overdrive: true,
          timeSlow: true,
          hoverboard: true,
          laserBlaster: true,
          blasterRecoil: 0.85,
          blasterAimX: 0.25,
          blasterAimY: 1.1,
          blasterAimZ: -14,
          isGrounded: false,
          velY: 6,
        },
        4.0
      );
      const mount = suite.getBlasterMountOffset?.(false);
      expect(mount).toBeDefined();
      const standX = mount!.x;
      const standY = mount!.y;
      expect(standX).toBeGreaterThan(0.3);
      expect(standY).toBeGreaterThan(0.9);
      const slideMount = suite.getBlasterMountOffset?.(true);
      expect(slideMount!.y).toBeLessThan(standY);

      suite.setPowerVisuals(
        {
          jetpack: false,
          magnet: false,
          shield: false,
          multiplier: false,
          jumpShoes: false,
          overdrive: false,
          timeSlow: false,
          hoverboard: false,
          laserBlaster: false,
        },
        4.1
      );

      expect(Number.isFinite(rig.bodyPivot.position.y)).toBe(true);
      expect(rig.bodyPivot.position.y).toBeGreaterThan(0.2);
      expect(Number.isFinite(rig.bodyPivot.rotation.x)).toBe(true);
      expect(Number.isFinite(rig.headGroup.rotation.x)).toBe(true);
      expect(Number.isFinite(rig.leftArm.rotation.x)).toBe(true);
      expect(Number.isFinite(rig.rightLeg.rotation.x)).toBe(true);
    }

    // Wildmutt stays low and horizontal in quadrupedal sprint
    suite.setForm('wildmutt');
    suite.updateAnimation(0.05, 5.0, 26, true, false, false, 1, 0, false, 0, 0, 1, 0, 0, false);
    expect(suite.forms.wildmutt.bodyPivot.position.y).toBeLessThan(0.9);
    expect(Math.abs(suite.forms.wildmutt.bodyPivot.rotation.x)).toBeLessThan(0.25);

    // Every redesigned grounded character's visible feet rest at y ≈ 0 (Ghostfreak hovers above ground)
    const getVisibleMinY = (root: THREE.Object3D): number => {
      const box = new THREE.Box3();
      const tempBox = new THREE.Box3();
      const walk = (node: THREE.Object3D) => {
        if (!node.visible) return;
        const mesh = node as THREE.Mesh;
        if (mesh.isMesh && mesh.geometry) {
          mesh.geometry.computeBoundingBox();
          if (mesh.geometry.boundingBox) {
            tempBox.copy(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld);
            box.union(tempBox);
          }
        }
        for (let i = 0; i < node.children.length; i++) {
          walk(node.children[i]);
        }
      };
      walk(root);
      return box.min.y;
    };

    suite.resetDeathPose();
    suite.wrapper.updateMatrixWorld(true);
    for (const form of ALL_FORMS) {
      const rig = suite.forms[form];
      const minFootY = Math.min(getVisibleMinY(rig.leftLeg), getVisibleMinY(rig.rightLeg));
      if (form === 'ghostfreak') {
        expect(minFootY).toBeGreaterThanOrEqual(0.1);
        expect(minFootY).toBeLessThanOrEqual(0.25);
      } else {
        expect(Math.abs(minFootY)).toBeLessThan(0.05);
      }

      // Ensure head and Omnitrix dial have valid, finite 3D bounding boxes
      const headBox = new THREE.Box3().setFromObject(rig.headGroup);
      expect(Number.isFinite(headBox.min.z)).toBe(true);
      expect(Number.isFinite(headBox.max.z)).toBe(true);
      expect(headBox.max.z - headBox.min.z).toBeGreaterThan(0.25);

      if (rig.omniRing) {
        const dialBox = new THREE.Box3().setFromObject(rig.omniRing);
        expect(Number.isFinite(dialBox.min.x)).toBe(true);
        expect(dialBox.max.y - dialBox.min.y).toBeGreaterThan(0.05);
      }
    }

    suite.dispose();
  });

  it('performs non-clipping, form-specific slide animations and hoverboard limbo-carve across all 9 hero forms', () => {
    const suite = createHeroSuite(createStubMaterials());

    const getVisibleMinY = (root: THREE.Object3D): number => {
      const box = new THREE.Box3();
      const tempBox = new THREE.Box3();
      const walk = (node: THREE.Object3D) => {
        if (!node.visible) return;
        const mesh = node as THREE.Mesh;
        if (mesh.isMesh && mesh.geometry) {
          mesh.geometry.computeBoundingBox();
          if (mesh.geometry.boundingBox) {
            tempBox.copy(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld);
            box.union(tempBox);
          }
        }
        for (let i = 0; i < node.children.length; i++) {
          walk(node.children[i]);
        }
      };
      walk(root);
      return box.min.y;
    };

    for (const form of ALL_FORMS) {
      suite.resetDeathPose();
      suite.setForm(form);
      const rig = suite.forms[form];

      // Stage 1 & 2: Whip drop-in -> Dynamic carve sustain
      for (let i = 0; i < 16; i++) {
        const progress = 0.05 + (i / 15) * 0.45;
        suite.setPowerVisuals({ jetpack: false, magnet: false, shield: false, multiplier: false, isSliding: true }, 1.0 + i * 0.03);
        suite.updateAnimation(0.03, 1.0 + i * 0.03, 25, true, true, false, 1, 0.06, false, 0, 0, 1, 0, 0, false, false, 0, progress);
      }
      suite.wrapper.updateMatrixWorld(true);

      const midSlideY = rig.bodyPivot.position.y;
      const minLegYMid = Math.min(getVisibleMinY(rig.leftLeg), getVisibleMinY(rig.rightLeg));
      expect(minLegYMid).toBeGreaterThan(-0.14);
      if (form !== 'wildmutt') {
        expect(rig.bodyPivot.rotation.x).toBeGreaterThan(0.72);
        expect(rig.leftLeg.rotation.x).toBeLessThan(-0.25);
        expect(rig.headGroup.rotation.x).toBeGreaterThan(0.45);
      }

      // Stage 3: Parkour kip-up recovery smoothly lifts the hero cleanly without clipping
      for (let i = 0; i < 10; i++) {
        const progress = 0.84 + (i / 9) * 0.16;
        suite.setPowerVisuals({ jetpack: false, magnet: false, shield: false, multiplier: false, isSliding: true }, 1.5 + i * 0.02);
        suite.updateAnimation(0.02, 1.5 + i * 0.02, 25, true, true, false, 1, 0, false, 0, 0, 1, 0, 0, false, false, 0, progress);
      }
      suite.wrapper.updateMatrixWorld(true);

      const minLegYRecover = Math.min(getVisibleMinY(rig.leftLeg), getVisibleMinY(rig.rightLeg));
      expect(minLegYRecover).toBeGreaterThan(-0.14);
      expect(rig.bodyPivot.position.y).toBeGreaterThan(midSlideY + 0.08);
      expect(Number.isFinite(rig.bodyPivot.rotation.x)).toBe(true);

      // Hoverboard slide keeps hero crouched cleanly above the board deck across carve & kip-up
      for (let i = 0; i < 12; i++) {
        const progress = 0.1 + (i / 11) * 0.6;
        suite.setPowerVisuals({ jetpack: false, magnet: false, shield: false, multiplier: false, hoverboard: true, isSliding: true }, 2.0 + i * 0.03);
        suite.updateAnimation(0.03, 2.0 + i * 0.03, 26, true, true, false, 1, 0.05, false, 0, 0, 1, 0, 0, true, false, 0, progress);
      }
      expect(rig.bodyPivot.position.y).toBeGreaterThan(0.55);
    }

    suite.dispose();
  });

  it('executes 4 distinct non-NaN choreographed death variants across all 10 causes and all 9 hero forms', () => {
    const suite = createHeroSuite(createStubMaterials());
    const variants: DeathVariant[] = [0, 1, 2, 3];
    const duration = 1.26;

    for (const form of ALL_FORMS) {
      suite.setForm(form);
      const rig = suite.forms[form];

      for (const cause of ALL_DEATH_CAUSES) {
        const finalSignatures = new Set<string>();

        for (const variant of variants) {
          suite.resetDeathPose();
          for (let step = 0; step <= 25; step++) {
            const p = step / 25;
            const t = p * duration;
            suite.updateDeathAnimation(t, duration, 1, t + 10, cause, variant);

            expect(Number.isFinite(rig.bodyPivot.position.x)).toBe(true);
            expect(Number.isFinite(rig.bodyPivot.position.y)).toBe(true);
            expect(Number.isFinite(rig.bodyPivot.rotation.x)).toBe(true);
            expect(Number.isFinite(rig.bodyPivot.rotation.y)).toBe(true);
            expect(Number.isFinite(rig.bodyPivot.rotation.z)).toBe(true);
            expect(Number.isFinite(rig.bodyPivot.scale.x)).toBe(true);
            expect(Number.isFinite(rig.bodyPivot.scale.y)).toBe(true);
            expect(Number.isFinite(rig.bodyPivot.scale.z)).toBe(true);
          }

          const sig = [
            rig.bodyPivot.rotation.x.toFixed(2),
            rig.bodyPivot.rotation.y.toFixed(2),
            rig.bodyPivot.rotation.z.toFixed(2),
            rig.leftArm.rotation.x.toFixed(2),
            rig.rightArm.rotation.x.toFixed(2),
          ].join('|');
          finalSignatures.add(sig);
        }

        expect(finalSignatures.size).toBe(4);
      }
    }

    suite.dispose();
  });
});
