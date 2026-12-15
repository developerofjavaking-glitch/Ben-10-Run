import { describe, expect, it } from 'vitest';
import {
  buildWaveSpecs,
  createMulberry32,
  getCandidatePatterns,
  hashSeed,
  LANE_COUNT,
  pickNonRepeatingPattern,
  shuffleLanesInto,
} from '../waveGenerator';

describe('seeded deterministic wave generation & mystery_box spawns', () => {
  it('produces identical wave sequences and collectible types for identical daily seeds', () => {
    const seed = hashSeed('2026-12-15');
    const runWaveStream = () => {
      const rng = createMulberry32(seed);
      const lanes: [number, number, number] = [0, 1, 2];
      let prev1 = -1;
      let prev2 = -1;
      const out = [];
      for (let i = 0; i < 60; i++) {
        const dist = i * 45;
        const pattern = pickNonRepeatingPattern(getCandidatePatterns(dist), prev1, prev2, rng);
        prev2 = prev1;
        prev1 = pattern;
        const spec = buildWaveSpecs(dist, shuffleLanesInto(lanes, rng), pattern, rng);
        out.push(spec);
      }
      return out;
    };

    const runA = runWaveStream();
    const runB = runWaveStream();
    expect(runA).toEqual(runB);

    // Different dates must diverge
    const otherRng = createMulberry32(hashSeed('2026-12-16'));
    const otherLanes: [number, number, number] = [0, 1, 2];
    const otherPattern = pickNonRepeatingPattern(getCandidatePatterns(300), -1, -1, otherRng);
    const otherSpec = buildWaveSpecs(
      300,
      shuffleLanesInto(otherLanes, otherRng),
      otherPattern,
      otherRng
    );
    expect(otherSpec).not.toEqual(runA[6]);
  });

  it('never blocks all 3 lanes simultaneously and includes mystery_box spawns over extended runs', () => {
    const rng = createMulberry32(hashSeed('mystery-check-seed'));
    const lanes: [number, number, number] = [0, 1, 2];
    let mysteryCount = 0;
    let prev1 = -1;
    let prev2 = -1;

    for (let i = 0; i < 300; i++) {
      const dist = i * 40;
      const pattern = pickNonRepeatingPattern(getCandidatePatterns(dist), prev1, prev2, rng);
      prev2 = prev1;
      prev1 = pattern;
      const spec = buildWaveSpecs(dist, shuffleLanesInto(lanes, rng), pattern, rng);
      const blockedAtZero = new Set(
        spec.obstacles.filter((o) => Math.abs(o.zOffset) < 2).map((o) => o.lane)
      );
      expect(blockedAtZero.size).toBeLessThan(LANE_COUNT);
      mysteryCount += spec.collectibles.filter((c) => c.kind === 'mystery_box').length;
    }

    expect(mysteryCount).toBeGreaterThan(0);
  });
});
