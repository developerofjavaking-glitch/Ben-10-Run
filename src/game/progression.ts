import { HeroForm } from './characterModels';

export type PowerUpUpgradeKind = 'jetpack' | 'magnet' | 'multiplier' | 'shield';
export type BoosterKind = 'headstart' | 'startShield';

export interface HeroCatalogEntry {
  id: HeroForm;
  name: string;
  shortName: string;
  price: number;
  perk: string;
  abilityDetail: string;
  accent: string;
}

export const HERO_CATALOG: HeroCatalogEntry[] = [
  {
    id: 'ben',
    name: 'Ben Tennyson',
    shortName: 'Ben 10',
    price: 0,
    perk: 'Balanced Runner',
    abilityDetail: 'Classic Bellwood runner ready for any Omnitrix Core.',
    accent: '#4ade80',
  },
  {
    id: 'xlr8',
    name: 'XLR8',
    shortName: 'XLR8',
    price: 150,
    perk: 'Turbo Speed · 4.4m Magnet',
    abilityDetail: '1.42x sprint speed, passive orb magnet, absorbs 1 hit.',
    accent: '#38bdf8',
  },
  {
    id: 'diamondhead',
    name: 'Diamondhead',
    shortName: 'Diamondhead',
    price: 250,
    perk: 'Crystal Smasher (+200)',
    abilityDetail: 'Shatters barriers, laser gates & drones for +200 pts.',
    accent: '#2dd4bf',
  },
  {
    id: 'heatblast',
    name: 'Heatblast',
    shortName: 'Heatblast',
    price: 400,
    perk: '2X Orb Coins · Flame Dash',
    abilityDetail: 'Every orb banks 2 Coins, 1.18x speed, absorbs 1 hit.',
    accent: '#f97316',
  },
  {
    id: 'fourarms',
    name: 'Four Arms',
    shortName: 'Four Arms',
    price: 550,
    perk: 'Titan Smash (+250) · 3.2m Pull',
    abilityDetail: 'Smashes obstacles for +250 pts, pulls orbs, absorbs 1 hit.',
    accent: '#ef4444',
  },
];

/**
 * ECONOMY BALANCE TABLE (Phase 6)
 * -------------------------------------------------------------------------
 * Avg early run (~350m, ~28 orbs):
 *   - Orbs:                    ~28 coins (56 as Heatblast)
 *   - Distance bonus (+5/100m): +15 coins (at 300-399m)
 *   - Total run earnings:       ~43 coins/run (3-4 runs ~= 150 coins -> XLR8)
 *
 * Hero Unlock Ladder:
 *   - XLR8:        150 coins (~3-4 runs)
 *   - Diamondhead: 250 coins (~5-6 runs)
 *   - Heatblast:   400 coins (~8-10 runs, boosts orb coins x2)
 *   - Four Arms:   550 coins (~11-13 runs)
 *
 * Upgrade Line Cost (5 tiers per power-up):
 *   - [90, 160, 250, 360, 500] = 1,360 coins total
 *   - At ~48 coins/run average (including occasional missions/level bonuses):
 *     ~25-30 runs to max out one full upgrade line.
 * -------------------------------------------------------------------------
 */
export const UPGRADE_COSTS = [90, 160, 250, 360, 500] as const;
export const MAX_UPGRADE_LEVEL = 5;
export const DISTANCE_BONUS_STEP_METERS = 100;
export const DISTANCE_BONUS_COINS_PER_STEP = 5;

export const BOOSTER_CATALOG: Record<
  BoosterKind,
  { name: string; price: number; desc: string; accent: string }
> = {
  headstart: {
    name: 'Sky Headstart',
    price: 75,
    desc: 'Launch run with Jetpack flight + 2X Score.',
    accent: '#facc15',
  },
  startShield: {
    name: 'Start Omni-Shield',
    price: 60,
    desc: 'Begin run protected by a crash-blocking forcefield.',
    accent: '#2dd4bf',
  },
};

export type MissionId =
  | 'distance'
  | 'orbs'
  | 'powerups'
  | 'highscore'
  | 'revives'
  | 'smashes'
  | 'xlr8_run'
  | 'heatblast_orbs'
  | 'no_slide_300'
  | 'near_misses'
  | 'combos';

export interface DailyMission {
  id: MissionId;
  title: string;
  desc: string;
  target: number;
  progress: number;
  reward: number;
  claimed: boolean;
}

export const PROGRESSION_VERSION = 5;

export const DAILY_STREAK_REWARDS = [20, 30, 40, 60, 80, 100, 200] as const;

export interface LevelInfo {
  level: number;
  currentXpInLevel: number;
  xpNeededForNext: number;
  progressPct: number;
}

export function getLevelInfo(xp: number): LevelInfo {
  const safeXp = Math.max(0, Math.floor(xp));
  let level = 1;
  let threshold = 0;
  while (true) {
    const step = 100 * level;
    if (safeXp < threshold + step) {
      const currentXpInLevel = safeXp - threshold;
      return {
        level,
        currentXpInLevel,
        xpNeededForNext: step,
        progressPct: Math.max(0, Math.min(100, (currentXpInLevel / step) * 100)),
      };
    }
    threshold += step;
    level += 1;
  }
}

export interface ProgressionState {
  version: number;
  coins: number;
  xp: number;
  unlockedHeroes: HeroForm[];
  equippedHero: HeroForm;
  upgrades: Record<PowerUpUpgradeKind, number>;
  boosters: Record<BoosterKind, number>;
  armedBoosters: Record<BoosterKind, boolean>;
  missionDate: string;
  missions: DailyMission[];
  totalRuns: number;
  totalRevives: number;
  streakDay: number;
  lastStreakClaimDate: string | null;
  tutorialCompleted: boolean;
}

const STORAGE_KEY = 'ben10run_progression_v1';

function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getTodayDateKey(): string {
  return formatDateKey(new Date());
}

function getYesterdayDateKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return formatDateKey(d);
}

interface MissionTemplate {
  id: MissionId;
  title: string;
  baseTarget: number;
  roundStep: number;
  baseReward: number;
  formatDesc: (target: number) => string;
  scaleWithLevel: boolean;
}

const MISSION_TEMPLATES: readonly MissionTemplate[] = [
  {
    id: 'distance',
    title: 'Line 10 Sprinter',
    baseTarget: 500,
    roundStep: 50,
    baseReward: 85,
    scaleWithLevel: true,
    formatDesc: (t) => `Run ${t.toLocaleString()}m total today`,
  },
  {
    id: 'orbs',
    title: 'Orb Collector',
    baseTarget: 30,
    roundStep: 5,
    baseReward: 95,
    scaleWithLevel: true,
    formatDesc: (t) => `Collect ${t} Orbs today`,
  },
  {
    id: 'powerups',
    title: 'Omnitrix Tech',
    baseTarget: 4,
    roundStep: 1,
    baseReward: 100,
    scaleWithLevel: true,
    formatDesc: (t) => `Pick up ${t} Power-Ups or Cores today`,
  },
  {
    id: 'highscore',
    title: 'Bellwood Express Ace',
    baseTarget: 2200,
    roundStep: 200,
    baseReward: 120,
    scaleWithLevel: true,
    formatDesc: (t) => `Score ${t.toLocaleString()} in a single run`,
  },
  {
    id: 'smashes',
    title: 'Titan Smasher',
    baseTarget: 6,
    roundStep: 1,
    baseReward: 110,
    scaleWithLevel: true,
    formatDesc: (t) => `Smash ${t} obstacles with alien power`,
  },
  {
    id: 'near_misses',
    title: 'Close Call Daredevil',
    baseTarget: 5,
    roundStep: 1,
    baseReward: 105,
    scaleWithLevel: true,
    formatDesc: (t) => `Trigger ${t} Close-Call near misses today`,
  },
  {
    id: 'combos',
    title: 'Orb Streak Ace',
    baseTarget: 10,
    roundStep: 5,
    baseReward: 115,
    scaleWithLevel: true,
    formatDesc: (t) => `Reach a ${t}+ Orb Combo in a run`,
  },
  {
    id: 'no_slide_300',
    title: 'Skyline Sprinter',
    baseTarget: 300,
    roundStep: 50,
    baseReward: 110,
    scaleWithLevel: false,
    formatDesc: (t) => `Reach ${t}m in one run without sliding`,
  },
  {
    id: 'xlr8_run',
    title: 'Kineceleran Turbo',
    baseTarget: 350,
    roundStep: 50,
    baseReward: 110,
    scaleWithLevel: true,
    formatDesc: (t) => `Run ${t}m as XLR8 today`,
  },
  {
    id: 'heatblast_orbs',
    title: 'Solar Orb Harvest',
    baseTarget: 20,
    roundStep: 5,
    baseReward: 115,
    scaleWithLevel: true,
    formatDesc: (t) => `Collect ${t} Orbs as Heatblast today`,
  },
  {
    id: 'revives',
    title: 'Second Wind',
    baseTarget: 1,
    roundStep: 1,
    baseReward: 90,
    scaleWithLevel: false,
    formatDesc: (t) => `Use a Second-Chance Revive ${t} time${t > 1 ? 's' : ''}`,
  },
];

const VALID_MISSION_IDS = new Set<MissionId>(MISSION_TEMPLATES.map((t) => t.id));

function hashDateSeed(dateKey: string): number {
  let h = 2166136261;
  for (let i = 0; i < dateKey.length; i++) {
    h ^= dateKey.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createDailyMissions(dateKey = getTodayDateKey(), level = 1): DailyMission[] {
  const rng = createSeededRng(hashDateSeed(dateKey));
  const pool = [...MISSION_TEMPLATES];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }

  const levelMult = 1 + Math.min(0.55, Math.max(0, level - 1) * 0.08);
  const rewardMult = 1 + Math.min(0.45, Math.max(0, level - 1) * 0.06);

  return pool.slice(0, 4).map((tpl) => {
    const rawTarget = tpl.scaleWithLevel ? tpl.baseTarget * levelMult : tpl.baseTarget;
    const target = Math.max(
      tpl.roundStep,
      Math.round(rawTarget / tpl.roundStep) * tpl.roundStep
    );
    const reward = Math.round((tpl.baseReward * rewardMult) / 5) * 5;
    return {
      id: tpl.id,
      title: tpl.title,
      desc: tpl.formatDesc(target),
      target,
      progress: 0,
      reward,
      claimed: false,
    };
  });
}

function defaultState(): ProgressionState {
  const today = getTodayDateKey();
  return {
    version: PROGRESSION_VERSION,
    coins: 120,
    xp: 0,
    unlockedHeroes: ['ben'],
    equippedHero: 'ben',
    upgrades: {
      jetpack: 0,
      magnet: 0,
      multiplier: 0,
      shield: 0,
    },
    boosters: {
      headstart: 1,
      startShield: 0,
    },
    armedBoosters: {
      headstart: false,
      startShield: false,
    },
    missionDate: today,
    missions: createDailyMissions(today, 1),
    totalRuns: 0,
    totalRevives: 0,
    streakDay: 0,
    lastStreakClaimDate: null,
    tutorialCompleted: false,
  };
}

function migrateProgression(raw: Partial<ProgressionState> & Record<string, unknown>): Partial<ProgressionState> {
  const version = typeof raw.version === 'number' ? raw.version : 1;
  const migrated: Partial<ProgressionState> = { ...raw };
  if (version < 2) {
    migrated.version = 2;
  }
  if (version < 3) {
    migrated.totalRevives = typeof raw.totalRevives === 'number' ? Math.max(0, Math.floor(raw.totalRevives)) : 0;
    migrated.version = 3;
  }
  if (version < 4) {
    const runs = typeof raw.totalRuns === 'number' ? Math.max(0, Math.floor(raw.totalRuns)) : 0;
    migrated.xp = typeof raw.xp === 'number' ? Math.max(0, Math.floor(raw.xp)) : runs * 40;
    migrated.streakDay = typeof raw.streakDay === 'number' ? Math.max(0, Math.min(7, Math.floor(raw.streakDay))) : 0;
    migrated.lastStreakClaimDate = typeof raw.lastStreakClaimDate === 'string' ? raw.lastStreakClaimDate : null;
    migrated.tutorialCompleted = typeof raw.tutorialCompleted === 'boolean' ? raw.tutorialCompleted : runs > 0;
    migrated.version = 4;
  }
  if (version < 5) {
    migrated.version = 5;
  }
  return migrated;
}

export function loadProgression(): ProgressionState {
  const today = getTodayDateKey();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const fresh = defaultState();
      saveProgression(fresh);
      return fresh;
    }
    const rawParsed = JSON.parse(raw) as Partial<ProgressionState> & Record<string, unknown>;
    const needsMigration = typeof rawParsed.version !== 'number' || rawParsed.version < PROGRESSION_VERSION;
    const parsed = migrateProgression(rawParsed);
    const base = defaultState();
    const unlocked = Array.isArray(parsed.unlockedHeroes) && parsed.unlockedHeroes.length > 0
      ? parsed.unlockedHeroes.filter((h): h is HeroForm =>
          ['ben', 'xlr8', 'diamondhead', 'heatblast', 'fourarms'].includes(h)
        )
      : base.unlockedHeroes;
    if (!unlocked.includes('ben')) unlocked.unshift('ben');

    const equipped: HeroForm =
      parsed.equippedHero && unlocked.includes(parsed.equippedHero) ? parsed.equippedHero : 'ben';

    const xp = typeof parsed.xp === 'number' && parsed.xp >= 0 ? Math.floor(parsed.xp) : base.xp;
    const playerLevel = getLevelInfo(xp).level;

    const validMissions =
      parsed.missionDate === today &&
      Array.isArray(parsed.missions) &&
      parsed.missions.length === 4 &&
      parsed.missions.every((m) => m && VALID_MISSION_IDS.has(m.id as MissionId));

    const merged: ProgressionState = {
      version: PROGRESSION_VERSION,
      coins: typeof parsed.coins === 'number' && parsed.coins >= 0 ? Math.floor(parsed.coins) : base.coins,
      xp,
      unlockedHeroes: unlocked,
      equippedHero: equipped,
      upgrades: {
        jetpack: clampUpgrade(parsed.upgrades?.jetpack),
        magnet: clampUpgrade(parsed.upgrades?.magnet),
        multiplier: clampUpgrade(parsed.upgrades?.multiplier),
        shield: clampUpgrade(parsed.upgrades?.shield),
      },
      boosters: {
        headstart: Math.max(0, Math.floor(parsed.boosters?.headstart ?? 0)),
        startShield: Math.max(0, Math.floor(parsed.boosters?.startShield ?? 0)),
      },
      armedBoosters: {
        headstart: Boolean(parsed.armedBoosters?.headstart) && (parsed.boosters?.headstart ?? 0) > 0,
        startShield: Boolean(parsed.armedBoosters?.startShield) && (parsed.boosters?.startShield ?? 0) > 0,
      },
      missionDate: today,
      missions: validMissions
        ? (parsed.missions as DailyMission[])
        : createDailyMissions(today, playerLevel),
      totalRuns: Math.max(0, Math.floor(parsed.totalRuns ?? 0)),
      totalRevives: Math.max(0, Math.floor(parsed.totalRevives ?? 0)),
      streakDay: Math.max(0, Math.min(7, Math.floor(parsed.streakDay ?? 0))),
      lastStreakClaimDate: typeof parsed.lastStreakClaimDate === 'string' ? parsed.lastStreakClaimDate : null,
      tutorialCompleted: Boolean(parsed.tutorialCompleted),
    };
    if (!validMissions || needsMigration) saveProgression(merged);
    return merged;
  } catch {
    return defaultState();
  }
}

function clampUpgrade(val: unknown): number {
  const n = typeof val === 'number' ? Math.floor(val) : 0;
  return Math.max(0, Math.min(MAX_UPGRADE_LEVEL, n));
}

export function saveProgression(state: ProgressionState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota issues
  }
}

export function getPowerUpDuration(kind: PowerUpUpgradeKind, level: number): number {
  const lv = clampUpgrade(level);
  switch (kind) {
    case 'jetpack':
      return 6.5 + lv * 1.5;
    case 'magnet':
      return 8.0 + lv * 1.8;
    case 'multiplier':
      return 9.0 + lv * 1.8;
    case 'shield':
      return 14.0 + lv * 2.5;
  }
}

export interface DailyStreakStatus {
  canClaim: boolean;
  nextDay: number;
  reward: number;
  currentStreak: number;
}

export function getDailyStreakStatus(state: ProgressionState): DailyStreakStatus {
  const today = getTodayDateKey();
  const yesterday = getYesterdayDateKey();
  if (state.lastStreakClaimDate === today) {
    const day = Math.max(1, state.streakDay);
    return {
      canClaim: false,
      nextDay: day,
      reward: DAILY_STREAK_REWARDS[day - 1],
      currentStreak: day,
    };
  }
  const consecutive = state.lastStreakClaimDate === yesterday && state.streakDay > 0;
  const nextDay = consecutive ? (state.streakDay % 7) + 1 : 1;
  return {
    canClaim: true,
    nextDay,
    reward: DAILY_STREAK_REWARDS[nextDay - 1],
    currentStreak: consecutive ? state.streakDay : 0,
  };
}

export function claimDailyStreak(current: ProgressionState): ProgressionState | null {
  const status = getDailyStreakStatus(current);
  if (!status.canClaim) return null;
  const today = getTodayDateKey();
  const next: ProgressionState = {
    ...current,
    coins: current.coins + status.reward,
    streakDay: status.nextDay,
    lastStreakClaimDate: today,
  };
  saveProgression(next);
  return next;
}

export function markTutorialCompleted(current: ProgressionState): ProgressionState {
  if (current.tutorialCompleted) return current;
  const next: ProgressionState = { ...current, tutorialCompleted: true };
  saveProgression(next);
  return next;
}

export function applyMissionClaim(
  current: ProgressionState,
  missionId: MissionId
): ProgressionState | null {
  const targetMission = current.missions.find((m) => m.id === missionId);
  if (!targetMission || targetMission.claimed || targetMission.progress < targetMission.target) {
    return null;
  }
  const prevLv = getLevelInfo(current.xp).level;
  const nextXp = current.xp + 25;
  const nextLv = getLevelInfo(nextXp).level;
  const levelUpBonus = Math.max(0, nextLv - prevLv) * 50;

  const next: ProgressionState = {
    ...current,
    coins: current.coins + targetMission.reward + levelUpBonus,
    xp: nextXp,
    missions: current.missions.map((m) => (m.id === missionId ? { ...m, claimed: true } : m)),
  };
  saveProgression(next);
  return next;
}

export function recordRevivePurchase(
  current: ProgressionState,
  cost: number
): ProgressionState | null {
  if (current.coins < cost) return null;
  const today = getTodayDateKey();
  const level = getLevelInfo(current.xp).level;
  const missionsBase =
    current.missionDate === today ? current.missions : createDailyMissions(today, level);
  const updatedMissions = missionsBase.map((m) =>
    m.id === 'revives' ? { ...m, progress: Math.min(m.target, m.progress + 1) } : m
  );
  const next: ProgressionState = {
    ...current,
    coins: current.coins - cost,
    totalRevives: current.totalRevives + 1,
    missionDate: today,
    missions: updatedMissions,
  };
  saveProgression(next);
  return next;
}

export function recordRunCompletion(
  current: ProgressionState,
  run: {
    coinsEarned: number;
    distanceBonusCoins: number;
    orbs: number;
    distance: number;
    score: number;
    pickups: number;
    smashedCount: number;
    nearMissesCount: number;
    maxCombo: number;
    slidesCount: number;
    distanceAsXlr8: number;
    orbsAsHeatblast: number;
  }
): ProgressionState {
  const today = getTodayDateKey();
  const prevLv = getLevelInfo(current.xp).level;
  const missionsBase =
    current.missionDate === today ? current.missions : createDailyMissions(today, prevLv);

  const updatedMissions = missionsBase.map((m) => {
    switch (m.id) {
      case 'distance':
        return { ...m, progress: Math.min(m.target, m.progress + Math.floor(run.distance)) };
      case 'orbs':
        return { ...m, progress: Math.min(m.target, m.progress + Math.floor(run.orbs)) };
      case 'powerups':
        return { ...m, progress: Math.min(m.target, m.progress + Math.floor(run.pickups)) };
      case 'highscore':
        return { ...m, progress: Math.min(m.target, Math.max(m.progress, Math.floor(run.score))) };
      case 'smashes':
        return { ...m, progress: Math.min(m.target, m.progress + Math.floor(run.smashedCount)) };
      case 'near_misses':
        return { ...m, progress: Math.min(m.target, m.progress + Math.floor(run.nearMissesCount)) };
      case 'combos':
        return { ...m, progress: Math.min(m.target, Math.max(m.progress, Math.floor(run.maxCombo))) };
      case 'no_slide_300':
        return run.slidesCount === 0
          ? { ...m, progress: Math.min(m.target, Math.max(m.progress, Math.floor(run.distance))) }
          : m;
      case 'xlr8_run':
        return { ...m, progress: Math.min(m.target, m.progress + Math.floor(run.distanceAsXlr8)) };
      case 'heatblast_orbs':
        return { ...m, progress: Math.min(m.target, m.progress + Math.floor(run.orbsAsHeatblast)) };
      default:
        return m;
    }
  });

  const earnedXp = Math.max(0, Math.floor(run.distance / 10 + run.orbs));
  const nextXp = current.xp + earnedXp;
  const nextLv = getLevelInfo(nextXp).level;
  const levelUpBonus = Math.max(0, nextLv - prevLv) * 50;
  const totalRunCoins =
    Math.max(0, Math.floor(run.coinsEarned)) +
    Math.max(0, Math.floor(run.distanceBonusCoins)) +
    levelUpBonus;

  const next: ProgressionState = {
    ...current,
    coins: current.coins + totalRunCoins,
    xp: nextXp,
    missionDate: today,
    missions: updatedMissions,
    totalRuns: current.totalRuns + 1,
  };
  saveProgression(next);
  return next;
}
