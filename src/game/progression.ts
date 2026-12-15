import { HeroForm } from './characterModels';
import { safeGetItem, safeSetItem } from './storage';

export type PowerUpUpgradeKind = 'jetpack' | 'magnet' | 'multiplier' | 'shield' | 'jump_shoes';
export type BoosterKind = 'headstart' | 'startShield';

export interface HeroStats {
  speed: number; // 1..5 bar segments
  magnet: number; // 1..5 bar segments
  shield: number; // 1..5 bar segments (hit absorption / smash durability)
  special: number; // 1..5 bar segments (coin / slow-mo / fire-aura perk)
}

export interface HeroCatalogEntry {
  id: HeroForm;
  name: string;
  shortName: string;
  price: number;
  perk: string;
  abilityDetail: string;
  accent: string;
  stats: HeroStats;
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
    stats: { speed: 3, magnet: 2, shield: 2, special: 3 },
  },
  {
    id: 'xlr8',
    name: 'XLR8',
    shortName: 'XLR8',
    price: 150,
    perk: 'Turbo Speed · 4.4m Magnet · Dodge Slow-Mo',
    abilityDetail: '1.42x sprint speed, 4.4m orb pull, absorbs 1 hit, 0.3s slow-mo on close calls.',
    accent: '#38bdf8',
    stats: { speed: 5, magnet: 5, shield: 3, special: 4 },
  },
  {
    id: 'diamondhead',
    name: 'Diamondhead',
    shortName: 'Diamondhead',
    price: 250,
    perk: 'Crystal Smasher (+200)',
    abilityDetail: 'Shatters barriers, laser gates & drones for +200 pts.',
    accent: '#2dd4bf',
    stats: { speed: 3, magnet: 2, shield: 5, special: 4 },
  },
  {
    id: 'heatblast',
    name: 'Heatblast',
    shortName: 'Heatblast',
    price: 400,
    perk: '2X Orb Coins · Drone Burn Aura',
    abilityDetail: 'Every orb banks 2 Coins, burns nearby drones, 1.18x speed.',
    accent: '#f97316',
    stats: { speed: 4, magnet: 2, shield: 3, special: 5 },
  },
  {
    id: 'fourarms',
    name: 'Four Arms',
    shortName: 'Four Arms',
    price: 550,
    perk: 'Titan Smash (+250) · Express Train Smash',
    abilityDetail: 'Smashes obstacles + 1 oncoming express train, 3.2m pull.',
    accent: '#ef4444',
    stats: { speed: 3, magnet: 4, shield: 5, special: 5 },
  },
];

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

export type AchievementId =
  | 'first_run'
  | 'runner_500'
  | 'runner_1500'
  | 'orbs_100'
  | 'orbs_1000'
  | 'score_10k'
  | 'smash_25'
  | 'close_20'
  | 'combo_25'
  | 'heroes_3'
  | 'heroes_all'
  | 'boss_1';

export interface AchievementDefinition {
  id: AchievementId;
  title: string;
  desc: string;
  target: number;
  reward: number;
  getProgress: (state: ProgressionState) => number;
}

export interface AchievementStatus {
  id: AchievementId;
  title: string;
  desc: string;
  target: number;
  progress: number;
  reward: number;
  completed: boolean;
  claimed: boolean;
}

export interface BestRunRecord {
  id: string;
  score: number;
  distance: number;
  hero: HeroForm;
  coins: number;
  date: string;
}

export const PROGRESSION_VERSION = 6;
export const MAX_BEST_RUNS = 5;
export const DAILY_STREAK_REWARDS = [20, 30, 40, 60, 80, 100, 200] as const;

export const ACHIEVEMENT_CATALOG: readonly AchievementDefinition[] = [
  {
    id: 'first_run',
    title: 'First Boarding',
    desc: 'Complete 1 Bellwood Express run',
    target: 1,
    reward: 40,
    getProgress: (s) => s.totalRuns,
  },
  {
    id: 'runner_500',
    title: 'Track Rookie',
    desc: 'Reach 500m in a single run',
    target: 500,
    reward: 50,
    getProgress: (s) => s.bestDistance,
  },
  {
    id: 'runner_1500',
    title: 'Galvan Sprinter',
    desc: 'Reach 1,500m in a single run',
    target: 1500,
    reward: 120,
    getProgress: (s) => s.bestDistance,
  },
  {
    id: 'orbs_100',
    title: 'Orb Gatherer',
    desc: 'Collect 100 Omnitrix Orbs across all runs',
    target: 100,
    reward: 60,
    getProgress: (s) => s.totalOrbs,
  },
  {
    id: 'orbs_1000',
    title: 'Omnitrix Vault',
    desc: 'Collect 1,000 Omnitrix Orbs across all runs',
    target: 1000,
    reward: 180,
    getProgress: (s) => s.totalOrbs,
  },
  {
    id: 'score_10k',
    title: 'Bellwood Ace',
    desc: 'Score 10,000 points in a single run',
    target: 10000,
    reward: 110,
    getProgress: (s) => s.bestScore,
  },
  {
    id: 'smash_25',
    title: 'Crystal Wrecking Crew',
    desc: 'Smash 25 obstacles with alien forms',
    target: 25,
    reward: 80,
    getProgress: (s) => s.totalSmashes,
  },
  {
    id: 'close_20',
    title: 'Razor Reflexes',
    desc: 'Earn 20 Close-Call near misses',
    target: 20,
    reward: 85,
    getProgress: (s) => s.totalNearMisses,
  },
  {
    id: 'combo_25',
    title: 'Combo Legend',
    desc: 'Hit a 25+ Orb Combo streak',
    target: 25,
    reward: 95,
    getProgress: (s) => s.bestCombo,
  },
  {
    id: 'heroes_3',
    title: 'Watch Master',
    desc: 'Unlock 3 playable runners in the Shop',
    target: 3,
    reward: 100,
    getProgress: (s) => s.unlockedHeroes.length,
  },
  {
    id: 'heroes_all',
    title: 'Full Omnitrix Playlist',
    desc: 'Unlock all 5 heroes in Bellwood Station',
    target: 5,
    reward: 200,
    getProgress: (s) => s.unlockedHeroes.length,
  },
  {
    id: 'boss_1',
    title: 'Sentry Buster',
    desc: 'Survive 1 Sentry Drone Boss wave at 1,500m+',
    target: 1,
    reward: 150,
    getProgress: (s) => s.bossesDefeated,
  },
];

export interface LevelInfo {
  level: number;
  currentXpInLevel: number;
  xpNeededForNext: number;
  progressPct: number;
}

export function getLevelInfo(xp: number): LevelInfo {
  const safeXp = typeof xp === 'number' && Number.isFinite(xp) ? Math.max(0, Math.floor(xp)) : 0;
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
  totalDistance: number;
  totalOrbs: number;
  totalSmashes: number;
  totalNearMisses: number;
  bestDistance: number;
  bestScore: number;
  bestCombo: number;
  bossesDefeated: number;
  achievementsClaimed: AchievementId[];
  bestRuns: BestRunRecord[];
  streakDay: number;
  lastStreakClaimDate: string | null;
  tutorialCompleted: boolean;
}

const STORAGE_KEY = 'ben10run_progression_v1';

export function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayDateKey(now: Date = new Date()): string {
  return formatDateKey(now);
}

export function getYesterdayDateKey(now: Date = new Date()): string {
  const d = new Date(now);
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
const VALID_ACHIEVEMENT_IDS = new Set<AchievementId>(ACHIEVEMENT_CATALOG.map((a) => a.id));
const VALID_HERO_FORMS = new Set<HeroForm>(['ben', 'xlr8', 'diamondhead', 'heatblast', 'fourarms']);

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

export function createDailyMissions(dateKey = getTodayDateKey(), level = 1): DailyMission[] {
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

export function defaultProgressionState(now: Date = new Date()): ProgressionState {
  const today = getTodayDateKey(now);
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
      jump_shoes: 0,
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
    totalDistance: 0,
    totalOrbs: 0,
    totalSmashes: 0,
    totalNearMisses: 0,
    bestDistance: 0,
    bestScore: 0,
    bestCombo: 0,
    bossesDefeated: 0,
    achievementsClaimed: [],
    bestRuns: [],
    streakDay: 0,
    lastStreakClaimDate: null,
    tutorialCompleted: false,
  };
}

function toSafeNonNegInt(val: unknown, fallback = 0): number {
  return typeof val === 'number' && Number.isFinite(val) && val >= 0
    ? Math.floor(val)
    : fallback;
}

export function migrateProgression(
  raw: Partial<ProgressionState> & Record<string, unknown>
): Partial<ProgressionState> {
  const version =
    typeof raw.version === 'number' && Number.isFinite(raw.version) ? raw.version : 1;
  const migrated: Partial<ProgressionState> = { ...raw };
  migrated.coins = toSafeNonNegInt(raw.coins, 0);
  migrated.totalRuns = toSafeNonNegInt(raw.totalRuns, 0);
  if (version < 2) {
    migrated.version = 2;
  }
  if (version < 3) {
    migrated.totalRevives = toSafeNonNegInt(raw.totalRevives, 0);
    migrated.version = 3;
  }
  if (version < 4) {
    const runs = toSafeNonNegInt(raw.totalRuns, 0);
    migrated.xp =
      typeof raw.xp === 'number' && Number.isFinite(raw.xp) && raw.xp >= 0
        ? Math.floor(raw.xp)
        : runs * 40;
    migrated.streakDay = Math.min(7, toSafeNonNegInt(raw.streakDay, 0));
    migrated.lastStreakClaimDate =
      typeof raw.lastStreakClaimDate === 'string' ? raw.lastStreakClaimDate : null;
    migrated.tutorialCompleted =
      typeof raw.tutorialCompleted === 'boolean' ? raw.tutorialCompleted : runs > 0;
    migrated.version = 4;
  }
  if (version < 5) {
    migrated.version = 5;
  }
  if (version < 6) {
    migrated.xp = toSafeNonNegInt(migrated.xp, 0);
    migrated.totalDistance = toSafeNonNegInt(raw.totalDistance, 0);
    migrated.totalOrbs = toSafeNonNegInt(raw.totalOrbs, 0);
    migrated.totalSmashes = toSafeNonNegInt(raw.totalSmashes, 0);
    migrated.totalNearMisses = toSafeNonNegInt(raw.totalNearMisses, 0);
    migrated.bestDistance = toSafeNonNegInt(raw.bestDistance, 0);
    migrated.bestScore = toSafeNonNegInt(raw.bestScore, 0);
    migrated.bestCombo = toSafeNonNegInt(raw.bestCombo, 0);
    migrated.bossesDefeated = toSafeNonNegInt(raw.bossesDefeated, 0);
    migrated.achievementsClaimed = Array.isArray(raw.achievementsClaimed)
      ? Array.from(
          new Set(
            raw.achievementsClaimed.filter((id): id is AchievementId =>
              VALID_ACHIEVEMENT_IDS.has(id as AchievementId)
            )
          )
        )
      : [];
    migrated.bestRuns = Array.isArray(raw.bestRuns) ? raw.bestRuns.slice(0, MAX_BEST_RUNS) : [];
    migrated.version = 6;
  }
  return migrated;
}

function sanitizeBestRuns(raw: unknown): BestRunRecord[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (r): r is BestRunRecord =>
        Boolean(r) &&
        typeof r === 'object' &&
        typeof (r as BestRunRecord).score === 'number' &&
        Number.isFinite((r as BestRunRecord).score) &&
        typeof (r as BestRunRecord).distance === 'number' &&
        Number.isFinite((r as BestRunRecord).distance)
    )
    .map((r, idx) => ({
      id: typeof r.id === 'string' ? r.id : `run-${idx}`,
      score: Math.max(0, Math.floor(r.score)),
      distance: Math.max(0, Math.floor(r.distance)),
      hero: VALID_HERO_FORMS.has(r.hero) ? r.hero : 'ben',
      coins: toSafeNonNegInt(r.coins, 0),
      date: typeof r.date === 'string' ? r.date : '',
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_BEST_RUNS);
}

export function loadProgression(now: Date = new Date()): ProgressionState {
  const today = getTodayDateKey(now);
  try {
    const raw = safeGetItem(STORAGE_KEY);
    if (!raw) {
      const fresh = defaultProgressionState(now);
      saveProgression(fresh);
      return fresh;
    }
    const rawParsed = JSON.parse(raw) as Partial<ProgressionState> & Record<string, unknown>;
    const needsMigration =
      typeof rawParsed.version !== 'number' ||
      !Number.isFinite(rawParsed.version) ||
      rawParsed.version < PROGRESSION_VERSION;
    const parsed = migrateProgression(rawParsed);
    const base = defaultProgressionState(now);
    const unlocked =
      Array.isArray(parsed.unlockedHeroes) && parsed.unlockedHeroes.length > 0
        ? Array.from(
            new Set(parsed.unlockedHeroes.filter((h): h is HeroForm => VALID_HERO_FORMS.has(h)))
          )
        : [...base.unlockedHeroes];
    if (!unlocked.includes('ben')) unlocked.unshift('ben');

    const equipped: HeroForm =
      parsed.equippedHero && unlocked.includes(parsed.equippedHero) ? parsed.equippedHero : 'ben';

    const xp = toSafeNonNegInt(parsed.xp, base.xp);
    const playerLevel = getLevelInfo(xp).level;

    const validMissions =
      parsed.missionDate === today &&
      Array.isArray(parsed.missions) &&
      parsed.missions.length === 4 &&
      parsed.missions.every(
        (m) =>
          m &&
          VALID_MISSION_IDS.has(m.id as MissionId) &&
          typeof m.target === 'number' &&
          Number.isFinite(m.target) &&
          m.target > 0 &&
          typeof m.progress === 'number' &&
          Number.isFinite(m.progress) &&
          typeof m.reward === 'number' &&
          Number.isFinite(m.reward)
      );

    const headstartCount = toSafeNonNegInt(parsed.boosters?.headstart, 0);
    const startShieldCount = toSafeNonNegInt(parsed.boosters?.startShield, 0);

    const merged: ProgressionState = {
      version: PROGRESSION_VERSION,
      coins: toSafeNonNegInt(parsed.coins, base.coins),
      xp,
      unlockedHeroes: unlocked,
      equippedHero: equipped,
      upgrades: {
        jetpack: clampUpgrade(parsed.upgrades?.jetpack),
        magnet: clampUpgrade(parsed.upgrades?.magnet),
        multiplier: clampUpgrade(parsed.upgrades?.multiplier),
        shield: clampUpgrade(parsed.upgrades?.shield),
        jump_shoes: clampUpgrade(parsed.upgrades?.jump_shoes),
      },
      boosters: {
        headstart: headstartCount,
        startShield: startShieldCount,
      },
      armedBoosters: {
        headstart: Boolean(parsed.armedBoosters?.headstart) && headstartCount > 0,
        startShield: Boolean(parsed.armedBoosters?.startShield) && startShieldCount > 0,
      },
      missionDate: today,
      missions: validMissions
        ? (parsed.missions as DailyMission[]).map((m) => ({
            ...m,
            target: Math.max(1, Math.floor(m.target)),
            progress: Math.max(0, Math.floor(m.progress)),
            reward: Math.max(0, Math.floor(m.reward)),
            claimed: Boolean(m.claimed),
          }))
        : createDailyMissions(today, playerLevel),
      totalRuns: toSafeNonNegInt(parsed.totalRuns, 0),
      totalRevives: toSafeNonNegInt(parsed.totalRevives, 0),
      totalDistance: toSafeNonNegInt(parsed.totalDistance, 0),
      totalOrbs: toSafeNonNegInt(parsed.totalOrbs, 0),
      totalSmashes: toSafeNonNegInt(parsed.totalSmashes, 0),
      totalNearMisses: toSafeNonNegInt(parsed.totalNearMisses, 0),
      bestDistance: toSafeNonNegInt(parsed.bestDistance, 0),
      bestScore: toSafeNonNegInt(parsed.bestScore, 0),
      bestCombo: toSafeNonNegInt(parsed.bestCombo, 0),
      bossesDefeated: toSafeNonNegInt(parsed.bossesDefeated, 0),
      achievementsClaimed: Array.isArray(parsed.achievementsClaimed)
        ? Array.from(
            new Set(
              parsed.achievementsClaimed.filter((id): id is AchievementId =>
                VALID_ACHIEVEMENT_IDS.has(id as AchievementId)
              )
            )
          )
        : [],
      bestRuns: sanitizeBestRuns(parsed.bestRuns),
      streakDay: Math.min(DAILY_STREAK_REWARDS.length, toSafeNonNegInt(parsed.streakDay, 0)),
      lastStreakClaimDate:
        typeof parsed.lastStreakClaimDate === 'string' ? parsed.lastStreakClaimDate : null,
      tutorialCompleted: Boolean(parsed.tutorialCompleted),
    };
    if (!validMissions || needsMigration) saveProgression(merged);
    return merged;
  } catch {
    return defaultProgressionState(now);
  }
}

function clampUpgrade(val: unknown): number {
  const n = typeof val === 'number' && Number.isFinite(val) ? Math.floor(val) : 0;
  return Math.max(0, Math.min(MAX_UPGRADE_LEVEL, n));
}

export function saveProgression(state: ProgressionState): void {
  try {
    safeSetItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore serialization issues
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
    case 'jump_shoes':
      return 9.5 + lv * 1.8;
  }
}

export interface DailyStreakStatus {
  canClaim: boolean;
  nextDay: number;
  reward: number;
  currentStreak: number;
}

export function getDailyStreakStatus(
  state: ProgressionState,
  now: Date = new Date()
): DailyStreakStatus {
  const today = getTodayDateKey(now);
  const yesterday = getYesterdayDateKey(now);
  if (state.lastStreakClaimDate === today) {
    const day = Math.max(1, Math.min(DAILY_STREAK_REWARDS.length, Math.floor(state.streakDay)));
    return {
      canClaim: false,
      nextDay: day,
      reward: DAILY_STREAK_REWARDS[day - 1],
      currentStreak: day,
    };
  }
  const consecutive = state.lastStreakClaimDate === yesterday && state.streakDay > 0;
  const clampedStreak = Math.max(0, Math.min(DAILY_STREAK_REWARDS.length, Math.floor(state.streakDay)));
  const nextDay = consecutive ? (clampedStreak % DAILY_STREAK_REWARDS.length) + 1 : 1;
  return {
    canClaim: true,
    nextDay,
    reward: DAILY_STREAK_REWARDS[nextDay - 1],
    currentStreak: consecutive ? clampedStreak : 0,
  };
}

export function claimDailyStreak(
  current: ProgressionState,
  now: Date = new Date()
): ProgressionState | null {
  const status = getDailyStreakStatus(current, now);
  if (!status.canClaim) return null;
  const today = getTodayDateKey(now);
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

export function getAchievementList(state: ProgressionState): AchievementStatus[] {
  const claimedSet = new Set(state.achievementsClaimed);
  return ACHIEVEMENT_CATALOG.map((def) => {
    const progress = Math.min(def.target, Math.max(0, Math.floor(def.getProgress(state))));
    return {
      id: def.id,
      title: def.title,
      desc: def.desc,
      target: def.target,
      progress,
      reward: def.reward,
      completed: progress >= def.target,
      claimed: claimedSet.has(def.id),
    };
  });
}

export function getClaimableAchievementsCount(state: ProgressionState): number {
  return getAchievementList(state).filter((a) => a.completed && !a.claimed).length;
}

export function claimAchievement(
  current: ProgressionState,
  id: AchievementId
): ProgressionState | null {
  const status = getAchievementList(current).find((a) => a.id === id);
  if (!status || !status.completed || status.claimed) return null;

  const prevLv = getLevelInfo(current.xp).level;
  const nextXp = current.xp + 35;
  const nextLv = getLevelInfo(nextXp).level;
  const levelUpBonus = Math.max(0, nextLv - prevLv) * 50;

  const next: ProgressionState = {
    ...current,
    coins: current.coins + status.reward + levelUpBonus,
    xp: nextXp,
    achievementsClaimed: [...current.achievementsClaimed, id],
  };
  saveProgression(next);
  return next;
}

export function recordRevivePurchase(
  current: ProgressionState,
  cost: number,
  now: Date = new Date()
): ProgressionState | null {
  if (!Number.isFinite(cost) || cost < 0 || current.coins < cost) return null;
  const today = getTodayDateKey(now);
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
    sentryBossesDefeated?: number;
    hero?: HeroForm;
  },
  now: Date = new Date()
): ProgressionState {
  const today = getTodayDateKey(now);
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
        return {
          ...m,
          progress: Math.min(m.target, Math.max(m.progress, Math.floor(run.score))),
        };
      case 'smashes':
        return { ...m, progress: Math.min(m.target, m.progress + Math.floor(run.smashedCount)) };
      case 'near_misses':
        return {
          ...m,
          progress: Math.min(m.target, m.progress + Math.floor(run.nearMissesCount)),
        };
      case 'combos':
        return {
          ...m,
          progress: Math.min(m.target, Math.max(m.progress, Math.floor(run.maxCombo))),
        };
      case 'no_slide_300':
        return run.slidesCount === 0
          ? { ...m, progress: Math.min(m.target, Math.max(m.progress, Math.floor(run.distance))) }
          : m;
      case 'xlr8_run':
        return { ...m, progress: Math.min(m.target, m.progress + Math.floor(run.distanceAsXlr8)) };
      case 'heatblast_orbs':
        return {
          ...m,
          progress: Math.min(m.target, m.progress + Math.floor(run.orbsAsHeatblast)),
        };
      default:
        return m;
    }
  });

  const earnedXp = Math.max(0, Math.floor(run.distance / 10 + run.orbs));
  const nextXp = current.xp + earnedXp;
  const nextLv = getLevelInfo(nextXp).level;
  const levelUpBonus = Math.max(0, nextLv - prevLv) * 50;
  const runTotalCoins =
    Math.max(0, Math.floor(run.coinsEarned)) +
    Math.max(0, Math.floor(run.distanceBonusCoins));
  const totalRunCoins = runTotalCoins + levelUpBonus;

  const cleanScore = Math.max(0, Math.floor(run.score));
  const cleanDist = Math.max(0, Math.floor(run.distance));
  const cleanHero: HeroForm = run.hero ?? current.equippedHero;

  const nextBestRuns: BestRunRecord[] =
    cleanScore > 0
      ? [
          ...current.bestRuns,
          {
            id: `${now.getTime()}-${Math.floor(Math.random() * 10000)}`,
            score: cleanScore,
            distance: cleanDist,
            hero: cleanHero,
            coins: runTotalCoins,
            date: today,
          },
        ]
          .sort((a, b) => b.score - a.score)
          .slice(0, MAX_BEST_RUNS)
      : current.bestRuns;

  const next: ProgressionState = {
    ...current,
    coins: current.coins + totalRunCoins,
    xp: nextXp,
    missionDate: today,
    missions: updatedMissions,
    totalRuns: current.totalRuns + 1,
    totalDistance: current.totalDistance + cleanDist,
    totalOrbs: current.totalOrbs + Math.max(0, Math.floor(run.orbs)),
    totalSmashes: current.totalSmashes + Math.max(0, Math.floor(run.smashedCount)),
    totalNearMisses: current.totalNearMisses + Math.max(0, Math.floor(run.nearMissesCount)),
    bestDistance: Math.max(current.bestDistance, cleanDist),
    bestScore: Math.max(current.bestScore, cleanScore),
    bestCombo: Math.max(current.bestCombo, Math.floor(run.maxCombo)),
    bossesDefeated: current.bossesDefeated + Math.max(0, Math.floor(run.sentryBossesDefeated ?? 0)),
    bestRuns: nextBestRuns,
  };
  saveProgression(next);
  return next;
}
