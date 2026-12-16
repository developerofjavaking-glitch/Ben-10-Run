import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  applyMissionClaim,
  claimAchievement,
  claimDailyStreak,
  claimWelcomeBonus,
  clearPendingRun,
  createDailyMissions,
  DAILY_STREAK_REWARDS,
  defaultProgressionState,
  equipCosmetic,
  getAchievementList,
  getDailyStreakStatus,
  getPowerUpDuration,
  getWelcomeBonusStatus,
  HERO_CATALOG,
  loadPendingRun,
  loadProgression,
  MAX_BEST_RUNS,
  migrateProgression,
  PROGRESSION_VERSION,
  purchaseCosmetic,
  recordRevivePurchase,
  recordRunCompletion,
  recoverPendingRun,
  savePendingRun,
  saveProgression,
  WELCOME_BONUS_REWARDS,
} from '../progression';
import { DEFAULT_SETTINGS, loadSettings, saveSettings } from '../settings';
import {
  hasStorageWarning,
  onStorageFallback,
  resetStorageFallbackForTests,
  safeGetItem,
  safeRemoveItem,
  safeSetItem,
  syncExternalStorageEvent,
} from '../storage';
import {
  buildWaveSpecs,
  getCandidatePatterns,
  LANE_COUNT,
  pickNonRepeatingPattern,
  shuffleLanesInto,
  WAVE_TUNING,
} from '../waveGenerator';

const originalWindow = globalThis.window;

beforeEach(() => {
  resetStorageFallbackForTests();
});

afterEach(() => {
  if (originalWindow === undefined) {
    // @ts-expect-error Restoring undefined window in Node test runtime
    delete globalThis.window;
  } else {
    globalThis.window = originalWindow;
  }
  resetStorageFallbackForTests();
});

describe('progression migrations & sanitization', () => {
  it('migrates legacy v1 saves to current version without wiping coins or heroes', () => {
    const legacyV1 = {
      coins: 640,
      unlockedHeroes: ['ben', 'xlr8', 'heatblast'],
      equippedHero: 'xlr8',
      upgrades: { jetpack: 2, magnet: 3, multiplier: 1, shield: 4 },
      boosters: { headstart: 2, startShield: 1 },
      totalRuns: 5,
    };
    safeSetItem('ben10run_progression_v1', JSON.stringify(legacyV1));

    const loaded = loadProgression(new Date('2026-12-15T10:00:00Z'));
    expect(loaded.version).toBe(PROGRESSION_VERSION);
    expect(loaded.coins).toBe(640);
    expect(loaded.unlockedHeroes).toEqual(['ben', 'xlr8', 'heatblast']);
    expect(loaded.equippedHero).toBe('xlr8');
    expect(loaded.upgrades.magnet).toBe(3);
    expect(loaded.boosters.headstart).toBe(2);
    expect(loaded.xp).toBe(200); // 5 legacy runs * 40 XP backfill
    expect(loaded.tutorialCompleted).toBe(true);
    expect(loaded.achievementsClaimed).toEqual([]);
    expect(loaded.bestRuns).toEqual([]);
  });

  it('migrateProgression clamps out-of-range v1-v5 fields safely', () => {
    const migrated = migrateProgression({
      version: 3,
      coins: 500,
      streakDay: 99,
      totalRuns: 2,
      achievementsClaimed: ['first_run', 'unknown_badge' as never],
    });
    expect(migrated.version).toBe(PROGRESSION_VERSION);
    expect(migrated.streakDay).toBe(7);
    expect(migrated.achievementsClaimed).toEqual(['first_run']);
    expect(migrated.unlockedCosmetics).toEqual([
      'skin_classic',
      'trail_omni_green',
      'train_standard',
    ]);
  });

  it('migrates v6 saves cleanly to v7 and supports all 9 heroes', () => {
    const v6 = {
      ...defaultProgressionState(new Date('2026-12-15T10:00:00Z')),
      version: 6,
      coins: 999,
      unlockedHeroes: ['ben', 'stinkfly', 'ghostfreak', 'upgrade', 'wildmutt'],
    };
    safeSetItem('ben10run_progression_v1', JSON.stringify(v6));
    const loaded = loadProgression(new Date('2026-12-15T10:00:00Z'));
    expect(loaded.version).toBe(7);
    expect(loaded.coins).toBe(999);
    expect(loaded.unlockedHeroes).toEqual([
      'ben',
      'stinkfly',
      'ghostfreak',
      'upgrade',
      'wildmutt',
    ]);
    expect(loaded.equippedCosmetics).toEqual({
      skin: 'skin_classic',
      trail: 'trail_omni_green',
      trainTheme: 'train_standard',
    });
    expect(HERO_CATALOG).toHaveLength(9);
  });
});

describe('daily missions & deterministic seeding', () => {
  it('seeds identical 4 missions for the same date key and level', () => {
    const a = createDailyMissions('2026-12-15', 4);
    const b = createDailyMissions('2026-12-15', 4);
    expect(a).toHaveLength(4);
    expect(a).toEqual(b);
  });

  it('rotates missions on a new date and resets progress cleanly on load', () => {
    const day1 = defaultProgressionState(new Date('2026-12-15T12:00:00Z'));
    day1.missions[0].progress = day1.missions[0].target;
    saveProgression(day1);

    const day2 = loadProgression(new Date('2026-12-16T12:00:00Z'));
    expect(day2.missionDate).toBe('2026-12-16');
    expect(day2.missions).toHaveLength(4);
    expect(day2.missions.every((m) => m.progress === 0 && !m.claimed)).toBe(true);
  });

  it('claims completed mission reward once and prevents double claims', () => {
    const now = new Date('2026-12-15T12:00:00Z');
    const state = defaultProgressionState(now);
    const targetMission = state.missions[0];
    targetMission.progress = targetMission.target;

    const claimed = applyMissionClaim(state, targetMission.id);
    expect(claimed).not.toBeNull();
    expect(claimed!.coins).toBeGreaterThanOrEqual(state.coins + targetMission.reward);
    expect(claimed!.missions[0].claimed).toBe(true);

    const doubleClaim = applyMissionClaim(claimed!, targetMission.id);
    expect(doubleClaim).toBeNull();
  });
});

describe('revive purchase cost escalation & wallet checks', () => {
  it('deducts escalating revive costs (50 -> 100 -> 200) and rejects insufficient orbs', () => {
    const now = new Date('2026-12-15T12:00:00Z');
    let state = { ...defaultProgressionState(now), coins: 340 };

    const after1 = recordRevivePurchase(state, 50, now);
    expect(after1).not.toBeNull();
    expect(after1!.coins).toBe(290);
    expect(after1!.totalRevives).toBe(1);

    const after2 = recordRevivePurchase(after1!, 100, now);
    expect(after2).not.toBeNull();
    expect(after2!.coins).toBe(190);

    // 190 < 200: third revive must be rejected without mutating wallet
    const rejected = recordRevivePurchase(after2!, 200, now);
    expect(rejected).toBeNull();

    state = { ...after2!, coins: 200 };
    const after3 = recordRevivePurchase(state, 200, now);
    expect(after3).not.toBeNull();
    expect(after3!.coins).toBe(0);
    expect(after3!.totalRevives).toBe(3);
  });
});

describe('daily streak rewards', () => {
  it('advances consecutive daily claims, blocks same-day double claims, and resets missed days', () => {
    const day1 = new Date(2026, 11, 10, 12, 0, 0);
    const day2 = new Date(2026, 11, 11, 12, 0, 0);
    const day4 = new Date(2026, 11, 13, 12, 0, 0); // skipped day 3

    const initial = defaultProgressionState(day1);
    expect(getDailyStreakStatus(initial, day1).nextDay).toBe(1);

    const claimed1 = claimDailyStreak(initial, day1)!;
    expect(claimed1.streakDay).toBe(1);
    expect(claimed1.coins).toBe(initial.coins + DAILY_STREAK_REWARDS[0]);
    expect(claimDailyStreak(claimed1, day1)).toBeNull();

    const claimed2 = claimDailyStreak(claimed1, day2)!;
    expect(claimed2.streakDay).toBe(2);
    expect(claimed2.coins).toBe(claimed1.coins + DAILY_STREAK_REWARDS[1]);

    const skippedStatus = getDailyStreakStatus(claimed2, day4);
    expect(skippedStatus.canClaim).toBe(true);
    expect(skippedStatus.currentStreak).toBe(0);
    expect(skippedStatus.nextDay).toBe(1);
  });
});

describe('achievements & top-5 best runs', () => {
  it('records lifetime stats, keeps top 5 runs sorted, and awards achievement rewards once', () => {
    let state = defaultProgressionState(new Date('2026-12-15T12:00:00Z'));

    const scores = [800, 3200, 1500, 4100, 2900, 1200];
    for (const s of scores) {
      state = recordRunCompletion(
        state,
        {
          coinsEarned: 15,
          distanceBonusCoins: 10,
          orbs: 20,
          distance: 520,
          score: s,
          pickups: 2,
          smashedCount: 4,
          nearMissesCount: 3,
          maxCombo: 12,
          slidesCount: 2,
          distanceAsXlr8: 0,
          orbsAsHeatblast: 0,
          sentryBossesDefeated: 1,
          hero: 'diamondhead',
        },
        new Date('2026-12-15T12:00:00Z')
      );
    }

    expect(state.bestRuns).toHaveLength(MAX_BEST_RUNS);
    expect(state.bestRuns.map((r) => r.score)).toEqual([4100, 3200, 2900, 1500, 1200]);
    expect(state.bestScore).toBe(4100);
    expect(state.bossesDefeated).toBe(6);

    const achievements = getAchievementList(state);
    const firstBoarding = achievements.find((a) => a.id === 'first_run')!;
    const bossBuster = achievements.find((a) => a.id === 'boss_1')!;
    expect(firstBoarding.completed).toBe(true);
    expect(bossBuster.completed).toBe(true);

    const coinsBefore = state.coins;
    const claimed = claimAchievement(state, 'boss_1')!;
    expect(claimed.coins).toBeGreaterThanOrEqual(coinsBefore + bossBuster.reward);
    expect(claimAchievement(claimed, 'boss_1')).toBeNull();
  });
});

describe('resilient storage & wave passability invariants', () => {
  it('falls back to in-memory storage and emits warning only once when localStorage throws', () => {
    const warnings: string[] = [];
    const unsubscribe = onStorageFallback((msg) => warnings.push(msg));

    globalThis.window = {
      localStorage: {
        getItem: () => {
          throw new Error('QuotaExceededError');
        },
        setItem: () => {
          throw new Error('QuotaExceededError');
        },
      },
    } as unknown as Window & typeof globalThis;

    const ok = safeSetItem('ben10run_test_key', '42');
    expect(ok).toBe(false);
    expect(safeGetItem('ben10run_test_key')).toBe('42');
    expect(hasStorageWarning()).toBe(true);

    const defaultLoaded = loadSettings();
    expect(DEFAULT_SETTINGS.controlMode).toBe('swipe');
    expect(defaultLoaded.controlMode).toBe('swipe');

    // Subsequent failing writes must not emit duplicate warnings
    saveSettings({
      ...DEFAULT_SETTINGS,
      musicVolume: 0.5,
      sfxVolume: 0.5,
      quality: 'low',
      controlMode: 'arrows',
      oneHandMode: 'right',
      colorblindMode: true,
    });
    const loadedSettings = loadSettings();
    expect(loadedSettings.controlMode).toBe('arrows');
    expect(loadedSettings.oneHandMode).toBe('right');
    expect(loadedSettings.colorblindMode).toBe(true);
    expect(warnings).toHaveLength(1);

    saveSettings({
      ...DEFAULT_SETTINGS,
      controlMode: 'both',
    });
    expect(loadSettings().controlMode).toBe('both');

    unsubscribe();
  });

  it('prefers in-memory values over stale localStorage entries when setItem or removeItem fails due to quota', () => {
    const store = new Map<string, string>([['ben10run_quota_key', 'old']]);
    let failWrites = true;

    globalThis.window = {
      localStorage: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => {
          if (failWrites) throw new Error('QuotaExceededError');
          store.set(key, value);
        },
        removeItem: (key: string) => {
          if (failWrites) throw new Error('QuotaExceededError');
          store.delete(key);
        },
      },
    } as unknown as Window & typeof globalThis;

    expect(safeGetItem('ben10run_quota_key')).toBe('old');

    // Failed write must still surface 'new' on subsequent reads instead of stale 'old'
    expect(safeSetItem('ben10run_quota_key', 'new')).toBe(false);
    expect(safeGetItem('ben10run_quota_key')).toBe('new');
    expect(store.get('ben10run_quota_key')).toBe('old');

    // Failed removal must surface null instead of stale 'old'
    expect(safeRemoveItem('ben10run_quota_key')).toBe(false);
    expect(safeGetItem('ben10run_quota_key')).toBeNull();
    expect(store.get('ben10run_quota_key')).toBe('old');

    // Once storage recovers and a write succeeds, localStorage takes over again
    failWrites = false;
    expect(safeSetItem('ben10run_quota_key', 'persisted')).toBe(true);
    expect(store.get('ben10run_quota_key')).toBe('persisted');
    expect(safeGetItem('ben10run_quota_key')).toBe('persisted');
  });

  it('does not return stale memory cache when localStorage keys are deleted or cleared externally', () => {
    const store = new Map<string, string>();
    globalThis.window = {
      localStorage: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => {
          store.set(key, value);
        },
        removeItem: (key: string) => {
          store.delete(key);
        },
      },
    } as unknown as Window & typeof globalThis;

    expect(safeSetItem('ben10run_ext_key', 'cached')).toBe(true);
    expect(safeGetItem('ben10run_ext_key')).toBe('cached');

    // Simulate another tab / DevTools deleting the key directly from localStorage
    store.delete('ben10run_ext_key');
    expect(safeGetItem('ben10run_ext_key')).toBeNull();

    // Simulate external localStorage.clear() storage event (e.key === null)
    expect(safeSetItem('ben10run_ext_key', 'cached_again')).toBe(true);
    store.clear();
    syncExternalStorageEvent(null);
    expect(safeGetItem('ben10run_ext_key')).toBeNull();
  });

  it('never generates moving_train below MOVING_TRAIN_MIN_DIST and always leaves at least one open lane', () => {
    const scratch: [number, number, number] = [0, 1, 2];
    for (const dist of [0, 150, 350, 500, 1200]) {
      const candidates = getCandidatePatterns(dist);
      if (dist < WAVE_TUNING.MOVING_TRAIN_MIN_DIST) {
        expect(candidates).not.toContain(7);
        expect(candidates).not.toContain(10);
      }
      for (let i = 0; i < 40; i++) {
        const pattern = pickNonRepeatingPattern(candidates, -1, -1);
        const wave = buildWaveSpecs(dist, shuffleLanesInto(scratch), pattern);
        const lanesAtZero = new Set(
          wave.obstacles.filter((o) => Math.abs(o.zOffset) < 2).map((o) => o.lane)
        );
        expect(lanesAtZero.size).toBeLessThan(LANE_COUNT);
      }
    }
    expect(getPowerUpDuration('jump_shoes', 0)).toBeGreaterThan(0);
    expect(getPowerUpDuration('jump_shoes', 2)).toBeGreaterThan(
      getPowerUpDuration('jump_shoes', 0)
    );
    expect(getPowerUpDuration('time_slow', 0)).toBeGreaterThan(0);
    expect(getPowerUpDuration('time_slow', 3)).toBeGreaterThan(
      getPowerUpDuration('time_slow', 0)
    );
    expect(getPowerUpDuration('hoverboard', 0)).toBeGreaterThan(0);
    expect(getPowerUpDuration('hoverboard', 3)).toBeGreaterThan(
      getPowerUpDuration('hoverboard', 0)
    );
    expect(getPowerUpDuration('laser_blaster', 0)).toBeGreaterThan(0);
    expect(getPowerUpDuration('laser_blaster', 3)).toBeGreaterThan(
      getPowerUpDuration('laser_blaster', 0)
    );
  });

  it('awards +50 Orb Coins per level-up and maintains sorted LocalLeaderboardProvider entries', async () => {
    const now = new Date('2026-12-15T12:00:00Z');
    const state = { ...defaultProgressionState(now), coins: 100, xp: 90 };
    // +100m/10 + 10 orbs = +20 XP -> crosses 100 XP threshold (Lv.1 -> Lv.2)
    const leveled = recordRunCompletion(
      state,
      {
        coinsEarned: 10,
        distanceBonusCoins: 5,
        orbs: 10,
        distance: 100,
        score: 1850,
        pickups: 1,
        smashedCount: 0,
        nearMissesCount: 0,
        maxCombo: 5,
        slidesCount: 1,
        distanceAsXlr8: 0,
        orbsAsHeatblast: 0,
        hero: 'ben',
      },
      now
    );
    expect(PROGRESSION_VERSION).toBe(7);
    expect(leveled.xp).toBe(110);
    expect(leveled.coins).toBe(100 + 10 + 5 + 50);

    const { LocalLeaderboardProvider } = await import('../leaderboard');
    const provider = new LocalLeaderboardProvider();
    await provider.submit({
      playerName: 'Runner A',
      score: 1200,
      distance: 400,
      hero: 'ben',
      date: '2026-12-15',
    });
    await provider.submit({
      playerName: 'Runner B',
      score: 4800,
      distance: 1400,
      hero: 'xlr8',
      date: '2026-12-15',
    });
    const top = await provider.top(1);
    expect(top).toHaveLength(1);
    expect(top[0].playerName).toBe('Runner B');
    expect(top[0].score).toBe(4800);
  });
});

describe('mid-run recovery, aborted pause-quit exploit prevention, welcome pack & cosmetics', () => {
  it('saves and recovers interrupted mid-run checkpoints once without double-crediting (Bug #2)', () => {
    const now = new Date('2026-12-15T12:00:00Z');
    const initial = { ...defaultProgressionState(now), coins: 100, xp: 0 };
    savePendingRun({
      runId: 'run-crash-1',
      timestamp: now.getTime(),
      coinsEarned: 35,
      orbs: 28,
      distance: 320,
      score: 2100,
      pickups: 2,
      smashedCount: 3,
      nearMissesCount: 1,
      maxCombo: 9,
      slidesCount: 2,
      distanceAsXlr8: 0,
      orbsAsHeatblast: 0,
      sentryBossesDefeated: 0,
      hero: 'ben',
    });

    expect(loadPendingRun()).not.toBeNull();
    const recovered = recoverPendingRun(initial, now);
    expect(recovered).not.toBeNull();
    expect(recovered!.recoveredCoins).toBe(35);
    expect(recovered!.recoveredDistance).toBe(320);
    expect(recovered!.nextState.coins).toBe(135);
    // Pending key must be cleared after recovery
    expect(loadPendingRun()).toBeNull();
    expect(recoverPendingRun(recovered!.nextState, now)).toBeNull();
  });

  it('forfeits distance bonus, records, and totalRuns increment on aborted pause-quit (Bug #4)', () => {
    const now = new Date('2026-12-15T12:00:00Z');
    const initial = { ...defaultProgressionState(now), coins: 50 };
    const afterAbort = recordRunCompletion(
      initial,
      {
        coinsEarned: 22,
        distanceBonusCoins: 25,
        orbs: 22,
        distance: 550,
        score: 9999,
        pickups: 3,
        smashedCount: 2,
        nearMissesCount: 1,
        maxCombo: 15,
        slidesCount: 0,
        distanceAsXlr8: 0,
        orbsAsHeatblast: 0,
        hero: 'stinkfly',
        aborted: true,
      },
      now
    );

    // Orbs earned & XP are banked, while distanceBonusCoins & records are withheld
    expect(afterAbort.coins).toBe(50 + 22);
    expect(afterAbort.totalRuns).toBe(0);
    expect(afterAbort.bestScore).toBe(0);
    expect(afterAbort.bestDistance).toBe(0);
    expect(afterAbort.bestCombo).toBe(0);
    expect(afterAbort.bestRuns).toEqual([]);
  });

  it('awards 7-day welcome pack once per calendar day with booster drops', () => {
    const day1 = new Date(2026, 11, 15, 10, 0, 0);
    const day2 = new Date(2026, 11, 16, 10, 0, 0);
    let state = defaultProgressionState(day1);

    const status1 = getWelcomeBonusStatus(state, day1);
    expect(status1.canClaimToday).toBe(true);
    expect(status1.nextDay).toBe(1);

    state = claimWelcomeBonus(state, day1)!;
    expect(state.coins).toBe(120 + WELCOME_BONUS_REWARDS[0].coins);
    expect(claimWelcomeBonus(state, day1)).toBeNull();

    state = claimWelcomeBonus(state, day2)!;
    expect(state.welcomeDay).toBe(2);
    expect(state.boosters.startShield).toBe(1);
  });

  it('unlocks and equips cosmetics while rejecting unaffordable purchases', () => {
    const now = new Date('2026-12-15T12:00:00Z');
    const poor = { ...defaultProgressionState(now), coins: 20 };
    expect(purchaseCosmetic(poor, 'skin_galvan_silver')).toBeNull();

    const rich = { ...defaultProgressionState(now), coins: 500 };
    const unlocked = purchaseCosmetic(rich, 'skin_galvan_silver')!;
    expect(unlocked.coins).toBe(320);
    expect(unlocked.equippedCosmetics.skin).toBe('skin_galvan_silver');

    const swappedBack = equipCosmetic(unlocked, 'skin_classic')!;
    expect(swappedBack.equippedCosmetics.skin).toBe('skin_classic');
  });

  it('preserves dailyChallengeDate in pending checkpoints and across midnight rollover', () => {
    const startDay = new Date('2026-12-15T23:59:30Z');
    const nextDay = new Date('2026-12-16T00:05:00Z');
    const state = defaultProgressionState(startDay);

    savePendingRun({
      runId: 'daily-midnight-1',
      timestamp: startDay.getTime(),
      coinsEarned: 15,
      orbs: 15,
      distance: 210,
      score: 1450,
      pickups: 1,
      smashedCount: 0,
      nearMissesCount: 0,
      maxCombo: 4,
      slidesCount: 1,
      distanceAsXlr8: 0,
      orbsAsHeatblast: 0,
      sentryBossesDefeated: 0,
      hero: 'ben',
      dailyChallenge: true,
      dailyChallengeDate: '2026-12-15',
    });

    const loaded = loadPendingRun();
    expect(loaded?.dailyChallenge).toBe(true);
    expect(loaded?.dailyChallengeDate).toBe('2026-12-15');
    clearPendingRun();

    const completed = recordRunCompletion(
      state,
      {
        coinsEarned: 40,
        distanceBonusCoins: 20,
        orbs: 40,
        distance: 800,
        score: 5200,
        pickups: 2,
        smashedCount: 1,
        nearMissesCount: 2,
        maxCombo: 12,
        slidesCount: 3,
        distanceAsXlr8: 0,
        orbsAsHeatblast: 0,
        hero: 'ben',
        dailyChallenge: true,
        dailyChallengeDate: '2026-12-15',
      },
      nextDay
    );

    expect(completed.bestRuns[0]?.mode).toBe('daily');
    expect(completed.bestRuns[0]?.challengeDate).toBe('2026-12-15');
  });

  it('prevents two-tab double-counting by respecting tabId staleness and runId settlement', () => {
    const startMs = new Date('2026-12-15T12:00:00Z').getTime();
    const initial = { ...defaultProgressionState(new Date(startMs)), coins: 100 };

    savePendingRun({
      runId: 'tab-a-run-1',
      tabId: 'tab-a',
      timestamp: startMs,
      coinsEarned: 40,
      orbs: 40,
      distance: 450,
      score: 3000,
      pickups: 2,
      smashedCount: 1,
      nearMissesCount: 1,
      maxCombo: 8,
      slidesCount: 1,
      distanceAsXlr8: 0,
      orbsAsHeatblast: 0,
      sentryBossesDefeated: 0,
      hero: 'ben',
    });

    // Tab B opens 3 seconds later: must NOT steal or clear Tab A's active checkpoint
    const tooFresh = recoverPendingRun(initial, new Date(startMs + 3_000), { tabId: 'tab-b' });
    expect(tooFresh).toBeNull();
    expect(loadPendingRun()?.runId).toBe('tab-a-run-1');

    // clearPendingRun with a mismatched runId must leave Tab A's checkpoint intact
    clearPendingRun('other-run-id');
    expect(loadPendingRun()?.runId).toBe('tab-a-run-1');

    // Tab B opens after >15s stale window: recovers once and marks runId settled
    const staleRecovered = recoverPendingRun(initial, new Date(startMs + 16_000), {
      tabId: 'tab-b',
    });
    expect(staleRecovered).not.toBeNull();
    expect(staleRecovered!.recoveredCoins).toBe(40);
    expect(staleRecovered!.nextState.coins).toBe(140);

    // If Tab A later finishes the already-settled runId, coins must NOT be credited a second time
    const afterLateFinish = recordRunCompletion(
      staleRecovered!.nextState,
      {
        runId: 'tab-a-run-1',
        coinsEarned: 40,
        distanceBonusCoins: 20,
        orbs: 40,
        distance: 450,
        score: 3000,
        pickups: 2,
        smashedCount: 1,
        nearMissesCount: 1,
        maxCombo: 8,
        slidesCount: 1,
        distanceAsXlr8: 0,
        orbsAsHeatblast: 0,
        hero: 'ben',
      },
      new Date(startMs + 20_000)
    );
    expect(afterLateFinish.coins).toBe(140);
  });

  it('prevents two-tab double claims on claimDailyStreak and claimWelcomeBonus before storage events arrive', () => {
    const store = new Map<string, string>();
    globalThis.window = {
      localStorage: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => {
          store.set(key, value);
        },
        removeItem: (key: string) => {
          store.delete(key);
        },
      },
    } as unknown as Window & typeof globalThis;

    const now = new Date(2026, 11, 16, 12, 0, 0);
    const tabAState = loadProgression(now);
    const tabBStaleState = { ...tabAState };

    const afterTabAStreak = claimDailyStreak(tabAState, now);
    expect(afterTabAStreak).not.toBeNull();
    expect(afterTabAStreak!.coins).toBe(120 + DAILY_STREAK_REWARDS[0]);

    // Tab B has not yet received the storage event and attempts to claim with stale state
    const afterTabBStreak = claimDailyStreak(tabBStaleState, now);
    expect(afterTabBStreak).toBeNull();
    expect(loadProgression(now).coins).toBe(120 + DAILY_STREAK_REWARDS[0]);

    // Repeat for welcome bonus: Tab A claims first, Tab B with stale state must be rejected
    const tabBStaleAfter = { ...tabBStaleState };
    const afterTabAWelcome = claimWelcomeBonus(afterTabAStreak!, now);
    expect(afterTabAWelcome).not.toBeNull();
    expect(afterTabAWelcome!.welcomeDay).toBe(1);
    expect(afterTabAWelcome!.coins).toBe(
      120 + DAILY_STREAK_REWARDS[0] + WELCOME_BONUS_REWARDS[0].coins
    );

    const afterTabBWelcome = claimWelcomeBonus(tabBStaleAfter, now);
    expect(afterTabBWelcome).toBeNull();
    expect(loadProgression(now).welcomeDay).toBe(1);
    expect(loadProgression(now).coins).toBe(
      120 + DAILY_STREAK_REWARDS[0] + WELCOME_BONUS_REWARDS[0].coins
    );
  });
});
