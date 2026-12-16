import assert from 'node:assert/strict';
import {
  buildWaveSpecs,
  getCandidatePatterns,
  getObstacleHalfZ,
  getWaveZBounds,
  pickNonRepeatingPattern,
  shuffleLanesInto,
  WAVE_TUNING,
} from '../src/game/waveGenerator.ts';

const RUNS = 2000;
const DISTANCES = [0, 120, 260, 460, 750, 1400, 1900];

const bucketKey = (dist) => {
  if (dist < 200) return '0-199m';
  if (dist < 400) return '200-399m';
  if (dist < 600) return '400-599m';
  if (dist < 1200) return '600-1199m';
  return '1200m+';
};

const stats = new Map();
for (const d of DISTANCES) {
  const b = bucketKey(d);
  if (!stats.has(b)) stats.set(b, new Map());
}

const laneScratch = [0, 1, 2];

for (let run = 0; run < RUNS; run++) {
  let lastA = -1;
  let lastB = -1;

  for (const dist of DISTANCES) {
    shuffleLanesInto(laneScratch);
    const candidates = getCandidatePatterns(dist);
    const pattern = pickNonRepeatingPattern(candidates, lastA, lastB);
    assert.ok(
      !(candidates.length > 1 && pattern === lastA && pattern === lastB),
      `Pattern ${pattern} repeated 3 times at dist ${dist}`
    );
    lastB = lastA;
    lastA = pattern;

    const wave = buildWaveSpecs(dist, laneScratch, pattern);
    const bounds = getWaveZBounds(wave);
    assert.ok(bounds.frontZ > bounds.backZ, `Pattern ${pattern} produced invalid Z bounds`);

    const bucket = stats.get(bucketKey(dist));
    bucket.set(pattern, (bucket.get(pattern) ?? 0) + 1);

    // 1. Distance constraints
    if (dist < WAVE_TUNING.EASY_MAX_DIST) {
      assert.ok([0, 1, 2, 9, 11].includes(pattern), `Easy zone spawned pattern ${pattern}`);
      for (const o of wave.obstacles) {
        assert.notEqual(o.kind, 'drone', 'Drone spawned < 200m');
        assert.notEqual(o.kind, 'moving_train', 'Moving train spawned < 200m');
        assert.notEqual(o.kind, 'rail_gap', 'Rail gap spawned < 200m');
      }
    }
    if (dist < WAVE_TUNING.MOVING_TRAIN_MIN_DIST) {
      for (const o of wave.obstacles) {
        assert.notEqual(
          o.kind,
          'moving_train',
          `Moving train spawned < ${WAVE_TUNING.MOVING_TRAIN_MIN_DIST}m`
        );
      }
    }

    // 2. Check passability: in every single wave, verify >= 1 lane has zero full-height blocking obstacles
    const trainBlockedLanes = new Set();
    const overheadLanes = new Set();
    const gapLanes = new Set();

    for (const o of wave.obstacles) {
      if (o.kind === 'hover_train' || o.kind === 'moving_train') {
        trainBlockedLanes.add(o.lane);
      }
      if (o.kind === 'laser_gate' || o.kind === 'drone') {
        overheadLanes.add(o.lane);
      }
      if (o.kind === 'rail_gap') {
        gapLanes.add(o.lane);
      }
    }

    assert.ok(
      trainBlockedLanes.size <= 2,
      `Pattern ${pattern} blocked all 3 lanes with trains!`
    );

    // 3. Never pair rail_gap with an overhead obstacle in the same lane (impossible jump + slide)
    for (const lane of gapLanes) {
      assert.ok(
        !overheadLanes.has(lane),
        `Pattern ${pattern} paired rail_gap with overhead obstacle in lane ${lane}`
      );
    }

    // 4. For non-stair/non-trio waves, ensure at least 1 lane has zero obstacles at all
    if (pattern !== 6 && pattern !== 4) {
      const anyBlocked = new Set(wave.obstacles.map((o) => o.lane));
      assert.ok(
        anyBlocked.size <= 2,
        `Pattern ${pattern} at dist ${dist} left 0 completely clear lanes`
      );
    }

    // 5. Verify obstacles in the same lane never overlap each other in Z (including coupled train cars & ramps)
    for (let i = 0; i < wave.obstacles.length; i++) {
      for (let j = i + 1; j < wave.obstacles.length; j++) {
        const a = wave.obstacles[i];
        const b = wave.obstacles[j];
        if (a.lane !== b.lane) continue;
        const minGap = getObstacleHalfZ(a.kind) + getObstacleHalfZ(b.kind) - 0.05;
        assert.ok(
          Math.abs(a.zOffset - b.zOffset) >= minGap,
          `Pattern ${pattern} overlapped ${a.kind} (${a.zOffset}) and ${b.kind} (${b.zOffset}) in lane ${a.lane}`
        );
      }
    }

    // 6. Verify bonus power-ups and turbo pads never overlap obstacles in the same lane
    for (const c of wave.collectibles) {
      if (c.kind === 'orb') continue;
      for (const o of wave.obstacles) {
        if (o.lane !== c.lane) continue;
        const obsHalfZ = getObstacleHalfZ(o.kind);
        const cHalfZ = c.kind === 'speed_pad' ? 1.6 : 0.6;
        assert.ok(
          Math.abs(c.zOffset - o.zOffset) > obsHalfZ + cHalfZ + 0.5,
          `Pattern ${pattern} spawned ${c.kind} (z=${c.zOffset}) colliding with ${o.kind} (z=${o.zOffset}) in lane ${c.lane}`
        );
      }
    }
  }
}

console.log(`Wave simulation passed (${RUNS} runs x ${DISTANCES.length} checkpoints = ${RUNS * DISTANCES.length} waves).`);
console.log('Pattern distribution per distance bucket:');
for (const [bucket, counts] of stats.entries()) {
  const sorted = [...counts.entries()].sort((a, b) => a[0] - b[0]);
  console.log(`  ${bucket}: ${sorted.map(([p, c]) => `P${p}=${c}`).join(', ')}`);
}
