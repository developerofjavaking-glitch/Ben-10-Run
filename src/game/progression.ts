import { HeroForm } from './characterModels';
import { safeGetItem, safeRemoveItem, safeSetItem } from './storage';

export type PowerUpUpgradeKind =
  | 'jetpack'
  | 'magnet'
  | 'multiplier'
  | 'shield'
  | 'jump_shoes'
  | 'time_slow'
  | 'hoverboard'
  | 'laser_blaster';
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
    id: 'stinkfly',
    name: 'Stinkfly',
    shortName: 'Stinkfly',
    price: 300,
    perk: 'High Leap · Wing Hover Glide',
    abilityDetail: 'Soars higher with slowed air descent to glide cleanly over trains and rail gaps.',
    accent: '#84cc16',
    stats: { speed: 4, magnet: 2, shield: 2, special: 5 },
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
    id: 'ghostfreak',
    name: 'Ghostfreak',
    shortName: 'Ghostfreak',
    price: 450,
    perk: 'Spectral Phase (+180)',
    abilityDetail:
      'Phases through barriers, laser gates & drones (1.5s burst, 6.5s recharge when equipped).',
    accent: '#c084fc',
    stats: { speed: 4, magnet: 3, shield: 5, special: 5 },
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
  {
    id: 'upgrade',
    name: 'Upgrade',
    shortName: 'Upgrade',
    price: 600,
    perk: '3.8m Tech Pull · 1.5x Orb Score · +20% Tech',
    abilityDetail: 'Mechamorph circuit field boosts orb score by 50%, extends power-ups & pulls orbs.',
    accent: '#22d3ee',
    stats: { speed: 3, magnet: 5, shield: 3, special: 5 },
  },
  {
    id: 'wildmutt',
    name: 'Wildmutt',
    shortName: 'Wildmutt',
    price: 700,
    perk: '1.24x Feral Sprint · 2x Near-Miss & Surge',
    abilityDetail: 'Heightened radar widens near-miss dodges for double bonus points & faster Surge.',
    accent: '#f59e0b',
    stats: { speed: 5, magnet: 3, shield: 4, special: 4 },
  },
];

export const UPGRADE_COSTS = [90, 160, 250, 360, 500] as const;
export const MAX_UPGRADE_LEVEL = 5;
export const DISTANCE_BONUS_STEP_METERS = 100;
export const DISTANCE_BONUS_COINS_PER_STEP = 5;

export interface UpgradeTierPerk {
  tier: number;
  title: string;
  effect: string;
}

export const UPGRADE_TREE_PERKS: Record<
  PowerUpUpgradeKind,
  { tiers: readonly UpgradeTierPerk[] }
> = {
  jetpack: {
    tiers: [
      { tier: 1, title: 'Booster Thrusters', effect: '8.0s flight duration' },
      { tier: 2, title: 'Sky Stream', effect: '9.5s flight duration' },
      { tier: 3, title: 'Orb Cyclone (Milestone)', effect: '11.0s + 35% denser sky orb streams' },
      { tier: 4, title: 'Afterburner Jet', effect: '12.5s + faster climb altitude' },
      { tier: 5, title: 'Galvan Overflight (Mastery)', effect: '14.0s + 1.55x flight sprint speed' },
    ],
  },
  jump_shoes: {
    tiers: [
      { tier: 1, title: 'Spring Coils', effect: '11.3s duration' },
      { tier: 2, title: 'Vault Struts', effect: '13.1s duration' },
      { tier: 3, title: 'Gyro Leap (Milestone)', effect: '14.9s + higher train-clear vault' },
      { tier: 4, title: 'Kinetic Pads', effect: '16.7s + bonus jump style score' },
      { tier: 5, title: 'Anti-Grav Boots (Mastery)', effect: '18.5s + +10% air orb magnet' },
    ],
  },
  magnet: {
    tiers: [
      { tier: 1, title: 'Pulse Coil', effect: '9.8s magnetic pull' },
      { tier: 2, title: 'Wide Field', effect: '11.6s magnetic pull' },
      { tier: 3, title: 'Multi-Lane Arc (Milestone)', effect: '13.4s + +2.5m suction radius' },
      { tier: 4, title: 'High Flux', effect: '15.2s + faster orb snap velocity' },
      { tier: 5, title: 'Omnitrix Singularity (Mastery)', effect: '17.0s + pulls cross-track orbs' },
    ],
  },
  multiplier: {
    tiers: [
      { tier: 1, title: 'Dual Core', effect: '10.8s 2X score & orbs' },
      { tier: 2, title: 'Sync Amplifier', effect: '12.6s 2X score & orbs' },
      { tier: 3, title: 'Surge Capacitor (Milestone)', effect: '14.4s + +35% Surge gain on orbs' },
      { tier: 4, title: 'Overcharge Bus', effect: '16.2s + combo window buffer' },
      { tier: 5, title: 'Prime Matrix (Mastery)', effect: '18.0s + +25 bonus score per orb' },
    ],
  },
  shield: {
    tiers: [
      { tier: 1, title: 'Hex Lattice', effect: '16.5s crash shield' },
      { tier: 2, title: 'Reinforced Dome', effect: '19.0s crash shield' },
      { tier: 3, title: 'Shockwave Burst (Milestone)', effect: '21.5s + wider crash blast clear' },
      { tier: 4, title: 'Phase Buffer', effect: '24.0s + extended post-hit grace' },
      { tier: 5, title: 'Plumber Aegis (Mastery)', effect: '26.5s + +150 pts on shield absorb' },
    ],
  },
  time_slow: {
    tiers: [
      { tier: 1, title: 'Quartz Escapement', effect: '8.2s slow-motion field' },
      { tier: 2, title: 'Temporal Dampener', effect: '9.4s slow-motion field' },
      { tier: 3, title: 'Reflex Horizon (Milestone)', effect: '10.6s + wider near-miss dodge window' },
      { tier: 4, title: 'Phase Chronometer', effect: '11.8s + sharper lane snap control' },
      { tier: 5, title: 'Maltruant Lock (Mastery)', effect: '13.0s + +30% orb score during slow-mo' },
    ],
  },
  hoverboard: {
    tiers: [
      { tier: 1, title: 'Mag-Lev Deck', effect: '11.6s pit glide & 1 crash save' },
      { tier: 2, title: 'Ion Thrusters', effect: '13.2s pit glide & 1 crash save' },
      { tier: 3, title: 'Sonic Wake (Milestone)', effect: '14.8s + clears hazards on crash save' },
      { tier: 4, title: 'Turbo Rails', effect: '16.4s + +15% faster board sprint' },
      { tier: 5, title: 'Galvan Skimmer (Mastery)', effect: '18.0s + 1.22x speed & +120 save bonus' },
    ],
  },
  laser_blaster: {
    tiers: [
      { tier: 1, title: 'Pulse Emitter', effect: '9.2s auto-zapping shoulder cannons' },
      { tier: 2, title: 'Twin Capacitors', effect: '10.4s auto-zapping shoulder cannons' },
      { tier: 3, title: 'Rapid Cycling (Milestone)', effect: '11.6s + 30% faster fire rate & range' },
      { tier: 4, title: 'Overcharge Coils', effect: '12.8s + +150 pts per zapped trap' },
      { tier: 5, title: 'Magister Battery (Mastery)', effect: '14.0s + +4 Surge charge per trap zap' },
    ],
  },
};

export type SkinId =
  | 'skin_classic'
  | 'skin_galvan_silver'
  | 'skin_albedo_crimson'
  | 'skin_plumber_gold';
export type TrailId =
  | 'trail_omni_green'
  | 'trail_plasma_blue'
  | 'trail_hellfire_orange'
  | 'trail_void_violet';
export type TrainThemeId =
  | 'train_standard'
  | 'train_plumber_red'
  | 'train_galvan_cobalt'
  | 'train_gold_express';
export type CosmeticId = SkinId | TrailId | TrainThemeId;
export type CosmeticCategory = 'skin' | 'trail' | 'trainTheme';

export interface CosmeticCatalogEntry {
  id: CosmeticId;
  category: CosmeticCategory;
  name: string;
  desc: string;
  price: number;
  swatchHex: string;
  colorValue: number;
}

export const COSMETIC_CATALOG: readonly CosmeticCatalogEntry[] = [
  {
    id: 'skin_classic',
    category: 'skin',
    name: 'Classic Omni Green',
    desc: 'Standard Bellwood green Omnitrix dial & suit accents.',
    price: 0,
    swatchHex: '#4ade80',
    colorValue: 0x4ade80,
  },
  {
    id: 'skin_galvan_silver',
    category: 'skin',
    name: 'Galvan Titanium',
    desc: 'Polished Azmuth prototype cyan-silver dial finish.',
    price: 180,
    swatchHex: '#38bdf8',
    colorValue: 0x38bdf8,
  },
  {
    id: 'skin_albedo_crimson',
    category: 'skin',
    name: 'Albedo Crimson',
    desc: 'Ultimatrix red overdrive core & scarlet visor trim.',
    price: 320,
    swatchHex: '#f43f5e',
    colorValue: 0xf43f5e,
  },
  {
    id: 'skin_plumber_gold',
    category: 'skin',
    name: 'Magister Gold',
    desc: 'Elite Plumber Commander gold trim & amber watch glow.',
    price: 450,
    swatchHex: '#facc15',
    colorValue: 0xfacc15,
  },
  {
    id: 'trail_omni_green',
    category: 'trail',
    name: 'Omni Neon Trail',
    desc: 'Signature green Omnitrix sprint sparks.',
    price: 0,
    swatchHex: '#65ff2e',
    colorValue: 0x65ff2e,
  },
  {
    id: 'trail_plasma_blue',
    category: 'trail',
    name: 'Kineceleran Arc',
    desc: 'High-voltage electric cyan speed bursts.',
    price: 140,
    swatchHex: '#22d3ee',
    colorValue: 0x22d3ee,
  },
  {
    id: 'trail_hellfire_orange',
    category: 'trail',
    name: 'Pyronite Ember',
    desc: 'Blazing magma ember wake behind your boots.',
    price: 220,
    swatchHex: '#f97316',
    colorValue: 0xf97316,
  },
  {
    id: 'trail_void_violet',
    category: 'trail',
    name: 'Null Void Prism',
    desc: 'Ectonurite violet dimensional particle trail.',
    price: 300,
    swatchHex: '#c084fc',
    colorValue: 0xc084fc,
  },
  {
    id: 'train_standard',
    category: 'trainTheme',
    name: 'Bellwood Transit',
    desc: 'Original Bellwood Central metallic subway livery.',
    price: 0,
    swatchHex: '#64748b',
    colorValue: 0x94a3b8,
  },
  {
    id: 'train_plumber_red',
    category: 'trainTheme',
    name: 'Plumber Express Red',
    desc: 'Armored crimson transit fleet paint scheme.',
    price: 200,
    swatchHex: '#dc2626',
    colorValue: 0xef4444,
  },
  {
    id: 'train_galvan_cobalt',
    category: 'trainTheme',
    name: 'Galvan Prime Cobalt',
    desc: 'Sleek sapphire cyber-bullet rail livery.',
    price: 280,
    swatchHex: '#2563eb',
    colorValue: 0x3b82f6,
  },
  {
    id: 'train_gold_express',
    category: 'trainTheme',
    name: 'Golden Line 10',
    desc: 'Championship gold-plated express commuter cars.',
    price: 400,
    swatchHex: '#eab308',
    colorValue: 0xfacc15,
  },
];

export interface EquippedCosmetics {
  skin: SkinId;
  trail: TrailId;
  trainTheme: TrainThemeId;
}

export const DEFAULT_EQUIPPED_COSMETICS: EquippedCosmetics = {
  skin: 'skin_classic',
  trail: 'trail_omni_green',
  trainTheme: 'train_standard',
};

export interface WelcomeBonusReward {
  day: number;
  title: string;
  coins: number;
  booster?: BoosterKind;
  boosterCount?: number;
}

export const WELCOME_BONUS_REWARDS: readonly WelcomeBonusReward[] = [
  { day: 1, title: 'Cadet Ration', coins: 35 },
  { day: 2, title: 'Shield Pack', coins: 45, booster: 'startShield', boosterCount: 1 },
  { day: 3, title: 'Sky Fuel', coins: 65, booster: 'headstart', boosterCount: 1 },
  { day: 4, title: 'Plumber Grant', coins: 90 },
  { day: 5, title: 'Dual Gear Drop', coins: 110, booster: 'startShield', boosterCount: 2 },
  { day: 6, title: 'Turbo Reserve', coins: 150, booster: 'headstart', boosterCount: 2 },
  { day: 7, title: 'Omnitrix Vault', coins: 260, booster: 'headstart', boosterCount: 2 },
];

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
  mode?: 'standard' | 'daily';
  challengeDate?: string;
}

export const PROGRESSION_VERSION = 7;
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
    desc: 'Unlock all 9 heroes in Bellwood Station',
    target: 9,
    reward: 250,
    getProgress: (s) => s.unlockedHeroes.length,
  },
  {
    id: 'boss_1',
    title: 'Sentry Buster',
    desc: 'Survive 1 Boss wave at 1,500m+',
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
  unlockedCosmetics: CosmeticId[];
  equippedCosmetics: EquippedCosmetics;
  welcomeDay: number;
  welcomeLastClaimDate: string | null;
}

export const PROGRESSION_STORAGE_KEY = 'ben10run_progression_v1';
const STORAGE_KEY = PROGRESSION_STORAGE_KEY;
const PENDING_RUN_KEY = 'ben10run_pending_run_v1';
const SETTLED_RUNS_KEY = 'ben10run_settled_runs_v1';
const TAB_ID_SESSION_KEY = 'ben10run_tab_id_v1';
export const PENDING_RUN_STALE_MS = 15_000;
const MAX_SETTLED_RUN_IDS = 30;

let fallbackTabId: string | null = null;

export function getTabId(): string {
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      const existing = window.sessionStorage.getItem(TAB_ID_SESSION_KEY);
      if (existing) return existing;
      const created = `tab-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      window.sessionStorage.setItem(TAB_ID_SESSION_KEY, created);
      return created;
    }
  } catch {
    // sessionStorage unavailable (private mode / Node test)
  }
  if (!fallbackTabId) {
    fallbackTabId = `tab-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }
  return fallbackTabId;
}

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
const VALID_HERO_FORMS = new Set<HeroForm>([
  'ben',
  'xlr8',
  'diamondhead',
  'heatblast',
  'fourarms',
  'stinkfly',
  'ghostfreak',
  'upgrade',
  'wildmutt',
]);
const VALID_COSMETIC_IDS = new Set<CosmeticId>(COSMETIC_CATALOG.map((c) => c.id));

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
      time_slow: 0,
      hoverboard: 0,
      laser_blaster: 0,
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
    unlockedCosmetics: ['skin_classic', 'trail_omni_green', 'train_standard'],
    equippedCosmetics: { ...DEFAULT_EQUIPPED_COSMETICS },
    welcomeDay: 0,
    welcomeLastClaimDate: null,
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
  if (version < 7) {
    migrated.unlockedCosmetics = Array.isArray(raw.unlockedCosmetics)
      ? Array.from(
          new Set([
            'skin_classic',
            'trail_omni_green',
            'train_standard',
            ...raw.unlockedCosmetics.filter((id): id is CosmeticId =>
              VALID_COSMETIC_IDS.has(id as CosmeticId)
            ),
          ])
        )
      : ['skin_classic', 'trail_omni_green', 'train_standard'];
    migrated.equippedCosmetics = { ...DEFAULT_EQUIPPED_COSMETICS };
    migrated.welcomeDay = Math.min(7, toSafeNonNegInt(raw.welcomeDay, 0));
    migrated.welcomeLastClaimDate =
      typeof raw.welcomeLastClaimDate === 'string' ? raw.welcomeLastClaimDate : null;
    migrated.version = 7;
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
      ...(r.mode === 'daily' ? { mode: 'daily' as const } : {}),
      ...(typeof r.challengeDate === 'string' ? { challengeDate: r.challengeDate } : {}),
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
        time_slow: clampUpgrade(parsed.upgrades?.time_slow),
        hoverboard: clampUpgrade(parsed.upgrades?.hoverboard),
        laser_blaster: clampUpgrade(parsed.upgrades?.laser_blaster),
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
      unlockedCosmetics: Array.from(
        new Set<CosmeticId>([
          'skin_classic',
          'trail_omni_green',
          'train_standard',
          ...(Array.isArray(parsed.unlockedCosmetics)
            ? parsed.unlockedCosmetics.filter((id): id is CosmeticId =>
                VALID_COSMETIC_IDS.has(id as CosmeticId)
              )
            : []),
        ])
      ),
      equippedCosmetics: (() => {
        const unlockedCos = new Set<CosmeticId>([
          'skin_classic',
          'trail_omni_green',
          'train_standard',
          ...(Array.isArray(parsed.unlockedCosmetics)
            ? parsed.unlockedCosmetics.filter((id): id is CosmeticId =>
                VALID_COSMETIC_IDS.has(id as CosmeticId)
              )
            : []),
        ]);
        const eq = parsed.equippedCosmetics;
        return {
          skin: eq && unlockedCos.has(eq.skin) ? eq.skin : 'skin_classic',
          trail: eq && unlockedCos.has(eq.trail) ? eq.trail : 'trail_omni_green',
          trainTheme: eq && unlockedCos.has(eq.trainTheme) ? eq.trainTheme : 'train_standard',
        };
      })(),
      welcomeDay: Math.min(WELCOME_BONUS_REWARDS.length, toSafeNonNegInt(parsed.welcomeDay, 0)),
      welcomeLastClaimDate:
        typeof parsed.welcomeLastClaimDate === 'string' ? parsed.welcomeLastClaimDate : null,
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
    case 'time_slow':
      return 7.0 + lv * 1.2;
    case 'hoverboard':
      return 10.0 + lv * 1.6;
    case 'laser_blaster':
      return 8.0 + lv * 1.2;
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

function resolveLatestProgression(
  current: ProgressionState,
  now: Date = new Date()
): ProgressionState {
  const raw = safeGetItem(STORAGE_KEY);
  if (!raw) return current;
  try {
    JSON.parse(raw);
    return loadProgression(now);
  } catch {
    return current;
  }
}

export function claimDailyStreak(
  current: ProgressionState,
  now: Date = new Date()
): ProgressionState | null {
  const base = resolveLatestProgression(current, now);
  const status = getDailyStreakStatus(base, now);
  if (!status.canClaim) return null;
  const today = getTodayDateKey(now);
  const next: ProgressionState = {
    ...base,
    coins: base.coins + status.reward,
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

export interface WelcomeBonusStatus {
  completed: boolean;
  canClaimToday: boolean;
  claimedDays: number;
  nextDay: number;
  reward: WelcomeBonusReward | null;
}

export function getWelcomeBonusStatus(
  state: ProgressionState,
  now: Date = new Date()
): WelcomeBonusStatus {
  const claimedDays = Math.max(0, Math.min(WELCOME_BONUS_REWARDS.length, Math.floor(state.welcomeDay)));
  if (claimedDays >= WELCOME_BONUS_REWARDS.length) {
    return {
      completed: true,
      canClaimToday: false,
      claimedDays,
      nextDay: WELCOME_BONUS_REWARDS.length,
      reward: null,
    };
  }
  const today = getTodayDateKey(now);
  const canClaimToday = state.welcomeLastClaimDate !== today;
  const nextDay = claimedDays + 1;
  return {
    completed: false,
    canClaimToday,
    claimedDays,
    nextDay,
    reward: WELCOME_BONUS_REWARDS[nextDay - 1],
  };
}

export function claimWelcomeBonus(
  current: ProgressionState,
  now: Date = new Date()
): ProgressionState | null {
  const base = resolveLatestProgression(current, now);
  const status = getWelcomeBonusStatus(base, now);
  if (status.completed || !status.canClaimToday || !status.reward) return null;
  const today = getTodayDateKey(now);
  const nextBoosters = { ...base.boosters };
  if (status.reward.booster && status.reward.boosterCount) {
    nextBoosters[status.reward.booster] =
      (nextBoosters[status.reward.booster] ?? 0) + status.reward.boosterCount;
  }
  const next: ProgressionState = {
    ...base,
    coins: base.coins + status.reward.coins,
    boosters: nextBoosters,
    welcomeDay: status.nextDay,
    welcomeLastClaimDate: today,
  };
  saveProgression(next);
  return next;
}

export function purchaseCosmetic(
  current: ProgressionState,
  cosmeticId: CosmeticId
): ProgressionState | null {
  const entry = COSMETIC_CATALOG.find((c) => c.id === cosmeticId);
  if (!entry) return null;
  if (current.unlockedCosmetics.includes(cosmeticId)) {
    return equipCosmetic(current, cosmeticId);
  }
  if (current.coins < entry.price) return null;
  const nextEquipped: EquippedCosmetics = { ...current.equippedCosmetics };
  if (entry.category === 'skin') nextEquipped.skin = entry.id as SkinId;
  else if (entry.category === 'trail') nextEquipped.trail = entry.id as TrailId;
  else nextEquipped.trainTheme = entry.id as TrainThemeId;

  const next: ProgressionState = {
    ...current,
    coins: current.coins - entry.price,
    unlockedCosmetics: [...current.unlockedCosmetics, cosmeticId],
    equippedCosmetics: nextEquipped,
  };
  saveProgression(next);
  return next;
}

export function equipCosmetic(
  current: ProgressionState,
  cosmeticId: CosmeticId
): ProgressionState | null {
  if (!current.unlockedCosmetics.includes(cosmeticId)) return null;
  const entry = COSMETIC_CATALOG.find((c) => c.id === cosmeticId);
  if (!entry) return null;
  const nextEquipped: EquippedCosmetics = { ...current.equippedCosmetics };
  if (entry.category === 'skin') nextEquipped.skin = entry.id as SkinId;
  else if (entry.category === 'trail') nextEquipped.trail = entry.id as TrailId;
  else nextEquipped.trainTheme = entry.id as TrainThemeId;
  const next: ProgressionState = {
    ...current,
    equippedCosmetics: nextEquipped,
  };
  saveProgression(next);
  return next;
}

export interface PendingRunCheckpoint {
  runId: string;
  tabId?: string;
  timestamp: number;
  coinsEarned: number;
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
  sentryBossesDefeated: number;
  hero: HeroForm;
  dailyChallenge?: boolean;
  dailyChallengeDate?: string;
}

function loadSettledRunIds(): string[] {
  try {
    const raw = safeGetItem(SETTLED_RUNS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === 'string' && id.length > 0)
      : [];
  } catch {
    return [];
  }
}

export function isRunSettled(runId: string | undefined): boolean {
  if (!runId) return false;
  return loadSettledRunIds().includes(runId);
}

export function markRunSettled(runId: string | undefined): void {
  if (!runId) return;
  const ids = loadSettledRunIds();
  if (ids.includes(runId)) return;
  const next = [...ids, runId].slice(-MAX_SETTLED_RUN_IDS);
  try {
    safeSetItem(SETTLED_RUNS_KEY, JSON.stringify(next));
  } catch {
    // ignore storage failures
  }
}

export function savePendingRun(checkpoint: PendingRunCheckpoint): void {
  try {
    safeSetItem(PENDING_RUN_KEY, JSON.stringify(checkpoint));
  } catch {
    // ignore storage failures
  }
}

export function loadPendingRun(): PendingRunCheckpoint | null {
  try {
    const raw = safeGetItem(PENDING_RUN_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PendingRunCheckpoint>;
    if (!parsed || typeof parsed.runId !== 'string') return null;
    return {
      runId: parsed.runId,
      ...(typeof parsed.tabId === 'string' && parsed.tabId.length > 0
        ? { tabId: parsed.tabId }
        : {}),
      timestamp: toSafeNonNegInt(parsed.timestamp, 0),
      coinsEarned: toSafeNonNegInt(parsed.coinsEarned, 0),
      orbs: toSafeNonNegInt(parsed.orbs, 0),
      distance: toSafeNonNegInt(parsed.distance, 0),
      score: toSafeNonNegInt(parsed.score, 0),
      pickups: toSafeNonNegInt(parsed.pickups, 0),
      smashedCount: toSafeNonNegInt(parsed.smashedCount, 0),
      nearMissesCount: toSafeNonNegInt(parsed.nearMissesCount, 0),
      maxCombo: toSafeNonNegInt(parsed.maxCombo, 0),
      slidesCount: toSafeNonNegInt(parsed.slidesCount, 0),
      distanceAsXlr8: toSafeNonNegInt(parsed.distanceAsXlr8, 0),
      orbsAsHeatblast: toSafeNonNegInt(parsed.orbsAsHeatblast, 0),
      sentryBossesDefeated: toSafeNonNegInt(parsed.sentryBossesDefeated, 0),
      hero: VALID_HERO_FORMS.has(parsed.hero as HeroForm) ? (parsed.hero as HeroForm) : 'ben',
      dailyChallenge: Boolean(parsed.dailyChallenge),
      ...(typeof parsed.dailyChallengeDate === 'string' &&
      /^\d{4}-\d{2}-\d{2}$/.test(parsed.dailyChallengeDate)
        ? { dailyChallengeDate: parsed.dailyChallengeDate }
        : {}),
    };
  } catch {
    return null;
  }
}

export function clearPendingRun(expectedRunId?: string): void {
  if (expectedRunId) {
    const pending = loadPendingRun();
    if (pending && pending.runId !== expectedRunId) {
      return;
    }
  }
  safeRemoveItem(PENDING_RUN_KEY);
}

export function recoverPendingRun(
  current: ProgressionState,
  now: Date = new Date(),
  options?: { tabId?: string; staleMs?: number }
): {
  nextState: ProgressionState;
  recoveredCoins: number;
  recoveredDistance: number;
  recoveredOrbs: number;
} | null {
  const pending = loadPendingRun();
  if (!pending) return null;

  const currentTabId = options?.tabId;
  const staleMs = options?.staleMs ?? PENDING_RUN_STALE_MS;
  if (pending.tabId && currentTabId && pending.tabId !== currentTabId) {
    const ageMs = now.getTime() - pending.timestamp;
    if (ageMs >= 0 && ageMs < staleMs) {
      return null;
    }
  }

  if (isRunSettled(pending.runId)) {
    clearPendingRun(pending.runId);
    return null;
  }

  clearPendingRun(pending.runId);
  if (
    pending.coinsEarned <= 0 &&
    pending.orbs <= 0 &&
    pending.distance < 5 &&
    pending.score <= 0
  ) {
    return null;
  }
  const prevCoins = current.coins;
  const nextState = recordRunCompletion(
    current,
    {
      ...pending,
      distanceBonusCoins: 0,
      aborted: true,
    },
    now
  );
  return {
    nextState,
    recoveredCoins: Math.max(0, nextState.coins - prevCoins),
    recoveredDistance: pending.distance,
    recoveredOrbs: pending.orbs,
  };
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
    runId?: string;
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
    aborted?: boolean;
    dailyChallenge?: boolean;
    dailyChallengeDate?: string;
  },
  now: Date = new Date()
): ProgressionState {
  clearPendingRun(run.runId);
  if (run.runId && isRunSettled(run.runId)) {
    return current;
  }
  markRunSettled(run.runId);
  const aborted = Boolean(run.aborted);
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
        return aborted
          ? m
          : {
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
        return aborted
          ? m
          : {
              ...m,
              progress: Math.min(m.target, Math.max(m.progress, Math.floor(run.maxCombo))),
            };
      case 'no_slide_300':
        return !aborted && run.slidesCount === 0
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
  const effectiveDistanceBonus = aborted ? 0 : Math.max(0, Math.floor(run.distanceBonusCoins));
  const runTotalCoins =
    Math.max(0, Math.floor(run.coinsEarned)) + effectiveDistanceBonus;
  const totalRunCoins = runTotalCoins + levelUpBonus;

  const cleanScore = Math.max(0, Math.floor(run.score));
  const cleanDist = Math.max(0, Math.floor(run.distance));
  const cleanOrbs = Math.max(0, Math.floor(run.orbs));
  const cleanHero: HeroForm = run.hero ?? current.equippedHero;
  const hasMeaningfulProgress = cleanDist >= 5 || cleanOrbs > 0 || runTotalCoins > 0 || cleanScore > 0;

  const nextBestRuns: BestRunRecord[] =
    !aborted && cleanScore > 0
      ? [
          ...current.bestRuns,
          {
            id: `${now.getTime()}-${Math.floor(Math.random() * 10000)}`,
            score: cleanScore,
            distance: cleanDist,
            hero: cleanHero,
            coins: runTotalCoins,
            date: today,
            ...(run.dailyChallenge
              ? { mode: 'daily' as const, challengeDate: run.dailyChallengeDate || today }
              : {}),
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
    totalRuns: !aborted && hasMeaningfulProgress ? current.totalRuns + 1 : current.totalRuns,
    totalDistance: current.totalDistance + cleanDist,
    totalOrbs: current.totalOrbs + cleanOrbs,
    totalSmashes: current.totalSmashes + Math.max(0, Math.floor(run.smashedCount)),
    totalNearMisses: current.totalNearMisses + Math.max(0, Math.floor(run.nearMissesCount)),
    bestDistance: aborted ? current.bestDistance : Math.max(current.bestDistance, cleanDist),
    bestScore: aborted ? current.bestScore : Math.max(current.bestScore, cleanScore),
    bestCombo: aborted ? current.bestCombo : Math.max(current.bestCombo, Math.floor(run.maxCombo)),
    bossesDefeated:
      current.bossesDefeated + Math.max(0, Math.floor(run.sentryBossesDefeated ?? 0)),
    bestRuns: nextBestRuns,
  };
  saveProgression(next);
  return next;
}
