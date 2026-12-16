export type WaveObstacleKind =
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

export type WaveCollectibleKind =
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
  EASY_MAX_DIST: 200, // 0-200m: easy patterns (barriers, standing trains, ramps, pickups)
  MID_MAX_DIST: 600, // 200-600m: moving trains, roof transfers, slalom, laser gates, rail gaps
  MOVING_TRAIN_MIN_DIST: 200, // Moving trains appear starting at 200m
  HIGH_WEIGHT_DIST: 1200, // 1200m+: heavier blockade & multi-train express waves
  MOVING_TRAIN_SPEED_OFFSET: 14.0, // Extra closing speed (m/s) toward the player
  CAR_SPACING_Z: 10.65, // Center-to-center spacing for coupled multi-car trains (halfZ=5.28 -> 0.09m gap)
} as const;

export function hashSeed(seed: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h || 1;
}

export function createMulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getObstacleHalfZ(kind: WaveObstacleKind): number {
  if (kind === 'hover_train' || kind === 'moving_train') return 5.28;
  if (kind === 'ramp') return 2.02;
  if (kind === 'rail_gap') return 1.55;
  if (kind === 'spike_pit') return 1.15;
  if (kind === 'saw_blade' || kind === 'shock_pylon') return 0.42;
  if (kind === 'drone') return 0.28;
  return 0.26;
}

export function getWaveZBounds(wave: GeneratedWave): { frontZ: number; backZ: number } {
  let frontZ = -Infinity;
  let backZ = Infinity;

  for (let i = 0; i < wave.obstacles.length; i++) {
    const o = wave.obstacles[i];
    const hz = getObstacleHalfZ(o.kind);
    if (o.zOffset + hz > frontZ) frontZ = o.zOffset + hz;
    if (o.zOffset - hz < backZ) backZ = o.zOffset - hz;
  }

  for (let i = 0; i < wave.collectibles.length; i++) {
    const c = wave.collectibles[i];
    const hz = c.kind === 'speed_pad' ? 1.6 : 0.6;
    if (c.zOffset + hz > frontZ) frontZ = c.zOffset + hz;
    if (c.zOffset - hz < backZ) backZ = c.zOffset - hz;
  }

  if (!Number.isFinite(frontZ) || !Number.isFinite(backZ)) {
    return { frontZ: 4, backZ: -4 };
  }
  return { frontZ, backZ };
}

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
    // Easy intro packed with standing trains & climbable ramps alongside basic barriers & plasma saws
    return [0, 1, 1, 2, 9, 11];
  }
  if (dist < 450) {
    return [1, 2, 3, 4, 5, 7, 7, 8, 9, 9, 11, 12];
  }
  if (dist < WAVE_TUNING.MID_MAX_DIST) {
    return [1, 2, 3, 4, 5, 7, 7, 8, 9, 9, 10, 11, 12, 13];
  }
  if (dist < WAVE_TUNING.HIGH_WEIGHT_DIST) {
    return [1, 2, 3, 4, 5, 5, 6, 7, 7, 8, 9, 9, 10, 11, 12, 13];
  }
  return [1, 2, 3, 4, 5, 5, 6, 7, 7, 8, 9, 9, 10, 10, 11, 12, 13];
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
  const carStep = WAVE_TUNING.CAR_SPACING_Z;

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
    // Ramp flush with Hover-Train nose + multi-car roof sprint (2 cars at 140m+)
    const trainLane = lanes[0];
    obstacles.push({ kind: 'ramp', lane: trainLane, zOffset: 7.28, speedOffset: 0 });
    obstacles.push({ kind: 'hover_train', lane: trainLane, zOffset: 0, speedOffset: 0 });
    for (let i = 0; i < 4; i++) {
      collectibles.push({ kind: 'orb', lane: trainLane, y: 3.65, zOffset: 3.2 - i * 2.2 });
    }

    if (dist >= 140) {
      obstacles.push({ kind: 'hover_train', lane: trainLane, zOffset: -carStep, speedOffset: 0 });
      for (let i = 0; i < 4; i++) {
        collectibles.push({
          kind: 'orb',
          lane: trainLane,
          y: 3.65,
          zOffset: -carStep + 3.2 - i * 2.2,
        });
      }
    }

    if (dist >= WAVE_TUNING.EASY_MAX_DIST) {
      obstacles.push({ kind: 'low_barrier', lane: lanes[1], zOffset: 0, speedOffset: 0 });
    }
  } else if (pattern === 2) {
    // Omnitrix Core or Power-Up + standing train / side obstacle
    const puLane = lanes[0];
    const puRoll = rng();
    const pickupKind: WaveCollectibleKind =
      puRoll < 0.22
        ? 'core'
        : puRoll < 0.30
          ? 'mystery_box'
          : puRoll < 0.39
            ? 'jetpack'
            : puRoll < 0.48
              ? 'jump_shoes'
              : puRoll < 0.57
                ? 'magnet'
                : puRoll < 0.66
                  ? 'multiplier'
                  : puRoll < 0.75
                    ? 'shield'
                    : puRoll < 0.84
                      ? 'time_slow'
                      : puRoll < 0.92
                        ? 'hoverboard'
                        : 'laser_blaster';
    collectibles.push({ kind: pickupKind, lane: puLane, y: 1.15, zOffset: 0 });

    if (dist >= 100) {
      obstacles.push({ kind: 'hover_train', lane: lanes[1], zOffset: -2, speedOffset: 0 });
      if (dist >= WAVE_TUNING.EASY_MAX_DIST) {
        obstacles.push({ kind: 'laser_gate', lane: lanes[2], zOffset: 2, speedOffset: 0 });
      }
    } else {
      obstacles.push({ kind: 'low_barrier', lane: lanes[1], zOffset: 0, speedOffset: 0 });
    }
  } else if (pattern === 3) {
    // Side-by-Side Roof Transfer: ramp onto Lane A train, switch roofs sideways onto adjacent Lane B train
    obstacles.push({ kind: 'ramp', lane: lanes[0], zOffset: 7.28, speedOffset: 0 });
    obstacles.push({ kind: 'hover_train', lane: lanes[0], zOffset: 0, speedOffset: 0 });
    for (let i = 0; i < 4; i++) {
      collectibles.push({ kind: 'orb', lane: lanes[0], y: 3.65, zOffset: 3.2 - i * 2.2 });
    }

    obstacles.push({ kind: 'hover_train', lane: lanes[1], zOffset: -carStep, speedOffset: 0 });
    for (let i = 0; i < 4; i++) {
      collectibles.push({
        kind: 'orb',
        lane: lanes[1],
        y: 3.65,
        zOffset: -carStep + 3.2 - i * 2.2,
      });
    }
    if (dist >= 500) {
      obstacles.push({ kind: 'hover_train', lane: lanes[1], zOffset: -carStep * 2, speedOffset: 0 });
    }

    for (let i = 0; i < 4; i++) {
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
    // Two-lane Standing Train Canyon (with climbable ramp at 300m+ & 2-car trains at 600m+)
    const openLane = lanes[0];
    if (dist >= 300) {
      obstacles.push({ kind: 'ramp', lane: lanes[1], zOffset: 5.78, speedOffset: 0 });
      for (let i = 0; i < 3; i++) {
        collectibles.push({ kind: 'orb', lane: lanes[1], y: 3.65, zOffset: 1.5 - i * 2.2 });
      }
    }
    obstacles.push({ kind: 'hover_train', lane: lanes[1], zOffset: -1.5, speedOffset: 0 });
    obstacles.push({ kind: 'hover_train', lane: lanes[2], zOffset: -2.5, speedOffset: 0 });
    if (dist >= WAVE_TUNING.MID_MAX_DIST) {
      obstacles.push({
        kind: 'hover_train',
        lane: lanes[1],
        zOffset: -1.5 - carStep,
        speedOffset: 0,
      });
    }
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
    // Running Express Train + Standing Train / Ramp combo (200m+ only, guaranteed open lane)
    const openLane = lanes[0];
    const trainLane = lanes[1];
    obstacles.push({
      kind: 'moving_train',
      lane: trainLane,
      zOffset: -18,
      speedOffset: WAVE_TUNING.MOVING_TRAIN_SPEED_OFFSET,
    });
    if (dist >= 320) {
      if (dist >= 500) {
        obstacles.push({ kind: 'ramp', lane: lanes[2], zOffset: 5.78, speedOffset: 0 });
        for (let i = 0; i < 3; i++) {
          collectibles.push({ kind: 'orb', lane: lanes[2], y: 3.65, zOffset: 1.5 - i * 2.2 });
        }
      }
      obstacles.push({ kind: 'hover_train', lane: lanes[2], zOffset: -1.5, speedOffset: 0 });
    } else {
      obstacles.push({ kind: 'low_barrier', lane: lanes[2], zOffset: 1.5, speedOffset: 0 });
    }
    for (let i = 0; i < 4; i++) {
      collectibles.push({ kind: 'orb', lane: openLane, y: 0.9, zOffset: 3 - i * 2.3 });
    }
  } else if (pattern === 8) {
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
  } else if (pattern === 9) {
    // Station Yard Express: Ramp -> 2-to-3 Car Standing Train Roof Run + Side Standing Train
    const roofLane = lanes[0];
    const openLane = lanes[1];
    const sideTrainLane = lanes[2];

    obstacles.push({ kind: 'ramp', lane: roofLane, zOffset: 7.28, speedOffset: 0 });
    const carCount = dist >= 450 ? 3 : 2;
    for (let c = 0; c < carCount; c++) {
      const cz = -c * carStep;
      obstacles.push({ kind: 'hover_train', lane: roofLane, zOffset: cz, speedOffset: 0 });
      for (let i = 0; i < 4; i++) {
        collectibles.push({ kind: 'orb', lane: roofLane, y: 3.65, zOffset: cz + 3.2 - i * 2.2 });
      }
    }

    obstacles.push({ kind: 'hover_train', lane: sideTrainLane, zOffset: -5.5, speedOffset: 0 });
    if (dist >= 700) {
      obstacles.push({
        kind: 'hover_train',
        lane: sideTrainLane,
        zOffset: -5.5 - carStep,
        speedOffset: 0,
      });
    }

    for (let i = 0; i < 4; i++) {
      collectibles.push({ kind: 'orb', lane: openLane, y: 0.9, zOffset: 3 - i * 2.3 });
    }
  } else if (pattern === 10) {
    // Pattern 10: Dual Running Express Trains (450m+, guaranteed open lane)
    const openLane = lanes[0];
    obstacles.push({
      kind: 'moving_train',
      lane: lanes[1],
      zOffset: -18,
      speedOffset: WAVE_TUNING.MOVING_TRAIN_SPEED_OFFSET,
    });
    obstacles.push({
      kind: 'moving_train',
      lane: lanes[2],
      zOffset: -30,
      speedOffset: WAVE_TUNING.MOVING_TRAIN_SPEED_OFFSET,
    });
    for (let i = 0; i < 4; i++) {
      collectibles.push({ kind: 'orb', lane: openLane, y: 0.9, zOffset: 3 - i * 2.3 });
    }
  } else if (pattern === 11) {
    // Pattern 11: Plasma Saw Blade Gauntlet (jumpable spinning saw track + open lane)
    const openLane = lanes[0];
    const sawLane = lanes[1];
    obstacles.push({ kind: 'saw_blade', lane: sawLane, zOffset: 0, speedOffset: 0 });
    collectibles.push({ kind: 'orb', lane: sawLane, y: 2.3, zOffset: 0 });

    if (dist >= 260) {
      obstacles.push({ kind: 'saw_blade', lane: lanes[2], zOffset: -6.5, speedOffset: 0 });
      collectibles.push({ kind: 'orb', lane: lanes[2], y: 2.3, zOffset: -6.5 });
    } else if (dist >= 100) {
      obstacles.push({ kind: 'low_barrier', lane: lanes[2], zOffset: -4.0, speedOffset: 0 });
    }

    for (let i = 0; i < 4; i++) {
      collectibles.push({ kind: 'orb', lane: openLane, y: 0.9, zOffset: 3 - i * 2.3 });
    }
  } else if (pattern === 12) {
    // Pattern 12: Cryo Spike Pit + Laser Gate Combo (200m+, guaranteed open lane)
    const openLane = lanes[0];
    const pitLane = lanes[1];
    obstacles.push({ kind: 'spike_pit', lane: pitLane, zOffset: 0, speedOffset: 0 });
    collectibles.push({ kind: 'orb', lane: pitLane, y: 2.25, zOffset: 0 });

    obstacles.push({ kind: 'laser_gate', lane: lanes[2], zOffset: -5.5, speedOffset: 0 });
    collectibles.push({ kind: 'orb', lane: lanes[2], y: 0.68, zOffset: -5.5 });

    for (let i = 0; i < 4; i++) {
      collectibles.push({ kind: 'orb', lane: openLane, y: 0.9, zOffset: 3 - i * 2.3 });
    }
  } else {
    // Pattern 13: Tesla Shock Pylon Corridor (450m+, tall vertical arc pillars + open lane)
    const openLane = lanes[0];
    obstacles.push({ kind: 'shock_pylon', lane: lanes[1], zOffset: 0, speedOffset: 0 });
    if (dist >= 550) {
      obstacles.push({ kind: 'shock_pylon', lane: lanes[2], zOffset: -6.0, speedOffset: 0 });
    } else {
      obstacles.push({ kind: 'spike_pit', lane: lanes[2], zOffset: -5.5, speedOffset: 0 });
      collectibles.push({ kind: 'orb', lane: lanes[2], y: 2.25, zOffset: -5.5 });
    }

    for (let i = 0; i < 4; i++) {
      collectibles.push({ kind: 'orb', lane: openLane, y: 0.9, zOffset: 3 - i * 2.3 });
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
              : -1
            : pattern === 9
              ? lanes[1]
              : lanes[0];
    if (safeBonusLane >= 0) {
      const roll = rng();
      if (roll < 0.08) {
        collectibles.push({ kind: 'mystery_box', lane: safeBonusLane, y: 1.15, zOffset: -11 });
      } else if (roll < 0.30) {
        const kinds: readonly WaveCollectibleKind[] = [
          'jetpack',
          'jump_shoes',
          'magnet',
          'multiplier',
          'shield',
          'time_slow',
          'hoverboard',
          'laser_blaster',
        ];
        const chosen = kinds[Math.floor(rng() * kinds.length)];
        collectibles.push({ kind: chosen, lane: safeBonusLane, y: 1.15, zOffset: -12 });
      } else if (
        pattern !== 1 &&
        pattern !== 3 &&
        pattern !== 8 &&
        pattern !== 9 &&
        !(pattern === 4 && dist >= WAVE_TUNING.MID_MAX_DIST) &&
        roll < 0.45
      ) {
        // Safe open-lane Track Turbo Pad
        collectibles.push({ kind: 'speed_pad', lane: safeBonusLane, y: 0.04, zOffset: -9 });
      }
    }
  }

  return { pattern, obstacles, collectibles };
}
