import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { createHeroSuite, DeathCause, DeathVariant } from '../characterModels';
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

describe('New Trap Death Animations (saw_blade, spike_pit, shock_pylon)', () => {
  it('executes 4 distinct non-NaN choreographed death variants for each of the 3 new traps', () => {
    const suite = createHeroSuite(createStubMaterials());
    const newTraps: DeathCause[] = ['saw_blade', 'spike_pit', 'shock_pylon'];
    const variants: DeathVariant[] = [0, 1, 2, 3];
    const duration = 1.26;

    for (const form of ['ben', 'fourarms', 'xlr8'] as const) {
      suite.setForm(form);
      const rig = suite.forms[form];

      for (const cause of newTraps) {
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
