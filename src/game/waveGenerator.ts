export type WaveObstacleKind =
  | 'low_barrier'
  | 'laser_gate'
  | 'hover_train'
  | 'moving_train'
  | 'ramp'
  | 'drone'
  | 'rail_gap';

export type WaveCollectibleKind =
  | 'orb'
  | 'core'
  | 'jetpack'
  | 'magnet'
  | 'multiplier'
  | 'shield'
  | 'speed_pad';

export interface WaveObstacleSpec {
  kind: WaveObstacleKind;
  lane: number;
  zOffset: number;
  speedOffset: number;
}

export interface WaveCollectibleSpec {
  kind: WaveCollectibleKind;
  lane: number;
  y: number;
  zOffset: number;
}

export interface GeneratedWave {
  pattern: number;
  obstacles: WaveObstacleSpec[];
  collectibles: WaveCollectibleSpec[];
}

export const LANE_COUNT = 3;

export const WAVE_TUNING = {
  EASY_MAX_DIST: 200, // 0-200m: easy patterns only
  MID_MAX_DIST: 600, // 200-600m: slalom, laser gates, rail gaps, moving trains (400m+)
  MOVING_TRAIN_MIN_DIST: 400, // Moving trains never appear before 400m
  HIGH_WEIGHT_DIST: 1200, // 1200m+: heavier blockade & combo waves
  MOVING_TRAIN_SPEED_OFFSET: 14.0, // Extra closing speed (m/s) toward the player
} as const;

export function shuffleLanesInto(
  out: [number, number, number],
  rng: () => number = Math.random
): [number, number, number] {
  out[0] = 0;
  out[1] = 1;
  out[2] = 2;
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}

export function getCandidatePatterns(dist: number): readonly number[] {
  if (dist < WAVE_TUNING.EASY_MAX_DIST) {
    return [0, 0, 1, 2];
  }
  if (dist < WAVE_TUNING.MOVING_TRAIN_MIN_DIST) {
    return [0, 1, 2, 3, 3, 4, 4, 8];
  }
  if (dist < WAVE_TUNING.MID_MAX_DIST) {
    return [0, 1, 2, 3, 4, 4, 7, 7, 8, 8];
  }
  if (dist < WAVE_TUNING.HIGH_WEIGHT_DIST) {
    return [0, 1, 2, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8];
  }
  return [1, 2, 3, 4, 4, 5, 5, 5, 6, 6, 6, 7, 7, 8, 8];
}

export function pickNonRepeatingPattern(
  candidates: readonly number[],
  lastA: number,
  lastB: number,
  rng: () => number = Math.random
): number {
  let chosen = candidates[Math.floor(rng() * candidates.length)];
  if (candidates.length > 1 && chosen === lastA && chosen === lastB) {
    const startIdx = Math.floor(rng() * candidates.length);
    for (let k = 0; k < candidates.length; k++) {
      const candidate = candidates[(startIdx + k) % candidates.length];
      if (candidate !== chosen) {
        chosen = candidate;
        break;
      }
    }
  }
  return chosen;
}

export function buildWaveSpecs(
  dist: number,
  lanes: readonly [number, number, number],
  pattern: number,
  rng: () => number = Math.random
): GeneratedWave {
  const obstacles: WaveObstacleSpec[] = [];
  const collectibles: WaveCollectibleSpec[] = [];

  if (pattern === 0) {
    // Single low barrier + jump orb + open-lane orb line
    const barrierLane = lanes[0];
    obstacles.push({ kind: 'low_barrier', lane: barrierLane, zOffset: 0, speedOffset: 0 });
    collectibles.push({ kind: 'orb', lane: barrierLane, y: 2.1, zOffset: 0 });

    const openLane = lanes[1];
    for (let i = 0; i < 4; i++) {
      collectibles.push({ kind: 'orb', lane: openLane, y: 0.9, zOffset: 3 - i * 2.2 });
    }
  } else if (pattern === 1) {
    // Ramp flush with Hover-Train nose + roof orb trail
    const trainLane = lanes[0];
    obstacles.push({ kind: 'ramp', lane: trainLane, zOffset: 7.28, speedOffset: 0 });
    obstacles.push({ kind: 'hover_train', lane: trainLane, zOffset: 0, speedOffset: 0 });

    for (let i = 0; i < 4; i++) {
      collectibles.push({ kind: 'orb', lane: trainLane, y: 3.65, zOffset: 3.2 - i * 2.2 });
    }

    if (dist >= WAVE_TUNING.EASY_MAX_DIST) {
      obstacles.push({ kind: 'low_barrier', lane: lanes[1], zOffset: 0, speedOffset: 0 });
    }
  } else if (pattern === 2) {
    // Omnitrix Core or Power-Up + guaranteed passable side obstacles
    const puLane = lanes[0];
    const puRoll = rng();
    const pickupKind: WaveCollectibleKind =
      puRoll < 0.34
        ? 'core'
        : puRoll < 0.52
          ? 'jetpack'
          : puRoll < 0.68
            ? 'magnet'
            : puRoll < 0.84
              ? 'multiplier'
              : 'shield';
    collectibles.push({ kind: pickupKind, lane: puLane, y: 1.15, zOffset: 0 });

    if (dist >= WAVE_TUNING.EASY_MAX_DIST) {
      obstacles.push({ kind: 'hover_train', lane: lanes[1], zOffset: -2, speedOffset: 0 });
      obstacles.push({ kind: 'laser_gate', lane: lanes[2], zOffset: 2, speedOffset: 0 });
    } else {
      obstacles.push({ kind: 'low_barrier', lane: lanes[1], zOffset: 0, speedOffset: 0 });
    }
  } else if (pattern === 3) {
    // Slalom barriers + laser gate (or drone at 600m+) leaving lanes[2] open
    obstacles.push({ kind: 'low_barrier', lane: lanes[0], zOffset: 2, speedOffset: 0 });
    const midKind: WaveObstacleKind = dist >= WAVE_TUNING.MID_MAX_DIST ? 'drone' : 'laser_gate';
    obstacles.push({ kind: midKind, lane: lanes[1], zOffset: -4.5, speedOffset: 0 });

    for (let i = 0; i < 3; i++) {
      collectibles.push({ kind: 'orb', lane: lanes[2], y: 0.9, zOffset: 3 - i * 2.4 });
    }
  } else if (pattern === 4) {
    // Trio: Laser Gate (slide) + Low Barrier (jump) + Drone at 600m+ (slide/dodge)
    obstacles.push({ kind: 'laser_gate', lane: lanes[0], zOffset: 0, speedOffset: 0 });
    obstacles.push({ kind: 'low_barrier', lane: lanes[1], zOffset: -1.5, speedOffset: 0 });
    collectibles.push({ kind: 'orb', lane: lanes[1], y: 2.15, zOffset: -1.5 });
    collectibles.push({ kind: 'orb', lane: lanes[0], y: 0.68, zOffset: 0 });

    if (dist >= WAVE_TUNING.MID_MAX_DIST) {
      obstacles.push({ kind: 'drone', lane: lanes[2], zOffset: -9.5, speedOffset: 0 });
      collectibles.push({ kind: 'orb', lane: lanes[2], y: 0.68, zOffset: -9.5 });
    }
  } else if (pattern === 5) {
    // Two-lane Hover-Train blockade leaving lanes[0] completely open
    const openLane = lanes[0];
    obstacles.push({ kind: 'hover_train', lane: lanes[1], zOffset: -1.5, speedOffset: 0 });
    obstacles.push({ kind: 'hover_train', lane: lanes[2], zOffset: -2.5, speedOffset: 0 });
    for (let i = 0; i < 4; i++) {
      collectibles.push({ kind: 'orb', lane: openLane, y: 0.9, zOffset: 3 - i * 2.3 });
    }
  } else if (pattern === 6) {
    // Stair zigzag: 3 staggered barrier steps with 1 shifting open lane
    const stepZ = [4, -2.5, -9];
    for (let s = 0; s < 3; s++) {
      const openLane = lanes[s];
      for (let lane = 0; lane < 3; lane++) {
        if (lane === openLane) {
          collectibles.push({ kind: 'orb', lane, y: 0.9, zOffset: stepZ[s] });
        } else {
          obstacles.push({ kind: 'low_barrier', lane, zOffset: stepZ[s], speedOffset: 0 });
        }
      }
    }
  } else if (pattern === 7) {
    // Moving Train oncoming express (400m+ only, guaranteed >=1 completely open lane)
    const openLane = lanes[0];
    const trainLane = lanes[1];
    obstacles.push({
      kind: 'moving_train',
      lane: trainLane,
      zOffset: -18,
      speedOffset: WAVE_TUNING.MOVING_TRAIN_SPEED_OFFSET,
    });
    if (dist >= WAVE_TUNING.MID_MAX_DIST) {
      obstacles.push({ kind: 'low_barrier', lane: lanes[2], zOffset: 1.5, speedOffset: 0 });
    }
    for (let i = 0; i < 4; i++) {
      collectibles.push({ kind: 'orb', lane: openLane, y: 0.9, zOffset: 3 - i * 2.3 });
    }
  } else {
    // Pattern 8: Rail Gap pit (1 lane <600m, 1-2 lanes >=600m, never with overhead obstacles, >=1 open solid lane)
    const openLane = lanes[0];
    obstacles.push({ kind: 'rail_gap', lane: lanes[1], zOffset: 0, speedOffset: 0 });
    collectibles.push({ kind: 'orb', lane: lanes[1], y: 2.25, zOffset: 0 });

    if (dist >= WAVE_TUNING.MID_MAX_DIST) {
      obstacles.push({ kind: 'rail_gap', lane: lanes[2], zOffset: 0, speedOffset: 0 });
      collectibles.push({ kind: 'orb', lane: lanes[2], y: 2.25, zOffset: 0 });
    }

    for (let i = 0; i < 3; i++) {
      collectibles.push({ kind: 'orb', lane: openLane, y: 0.9, zOffset: 2.5 - i * 2.2 });
    }
  }

  // Bonus chance for a power-up or track turbo pad on a guaranteed clear lane in non-pickup waves
  if (pattern !== 2 && pattern !== 6) {
    const safeBonusLane =
      pattern === 0
        ? lanes[1]
        : pattern === 1 || pattern === 3
          ? lanes[2]
          : pattern === 4
            ? dist < WAVE_TUNING.MID_MAX_DIST
              ? lanes[2]
              : lanes[0]
            : lanes[0];
    const roll = rng();
    if (roll < 0.22) {
      const kinds: readonly WaveCollectibleKind[] = ['jetpack', 'magnet', 'multiplier', 'shield'];
      const chosen = kinds[Math.floor(rng() * kinds.length)];
      collectibles.push({ kind: chosen, lane: safeBonusLane, y: 1.15, zOffset: -12 });
    } else if (
      pattern !== 1 &&
      pattern !== 8 &&
      !(pattern === 4 && dist >= WAVE_TUNING.MID_MAX_DIST) &&
      roll < 0.42
    ) {
      // Safe open-lane Track Turbo Pad
      collectibles.push({ kind: 'speed_pad', lane: safeBonusLane, y: 0.04, zOffset: -9 });
    }
  }

  return { pattern, obstacles, collectibles };
}
