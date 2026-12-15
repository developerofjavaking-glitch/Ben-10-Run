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

export const UPGRADE_COSTS = [80, 140, 220, 320, 450] as const;
export const MAX_UPGRADE_LEVEL = 5;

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

export interface DailyMission {
  id: 'distance' | 'orbs' | 'powerups' | 'highscore';
  title: string;
  desc: string;
  target: number;
  progress: number;
  reward: number;
  claimed: boolean;
}

export interface ProgressionState {
  coins: number;
  unlockedHeroes: HeroForm[];
  equippedHero: HeroForm;
  upgrades: Record<PowerUpUpgradeKind, number>;
  boosters: Record<BoosterKind, number>;
  armedBoosters: Record<BoosterKind, boolean>;
  missionDate: string;
  missions: DailyMission[];
  totalRuns: number;
}

const STORAGE_KEY = 'ben10run_progression_v1';

function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function createDailyMissions(): DailyMission[] {
  return [
    {
      id: 'distance',
      title: 'Line 10 Sprinter',
      desc: 'Run 500m total today',
      target: 500,
      progress: 0,
      reward: 90,
      claimed: false,
    },
    {
      id: 'orbs',
      title: 'Orb Collector',
      desc: 'Collect 30 Orbs today',
      target: 30,
      progress: 0,
      reward: 110,
      claimed: false,
    },
    {
      id: 'powerups',
      title: 'Omnitrix Tech',
      desc: 'Pick up 4 Power-Ups or Cores today',
      target: 4,
      progress: 0,
      reward: 130,
      claimed: false,
    },
    {
      id: 'highscore',
      title: 'Bellwood Express Ace',
      desc: 'Reach 2,500 score in a single run',
      target: 2500,
      progress: 0,
      reward: 150,
      claimed: false,
    },
  ];
}

function defaultState(): ProgressionState {
  return {
    coins: 120,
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
    missionDate: getTodayDateKey(),
    missions: createDailyMissions(),
    totalRuns: 0,
  };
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
    const parsed = JSON.parse(raw) as Partial<ProgressionState>;
    const base = defaultState();
    const unlocked = Array.isArray(parsed.unlockedHeroes) && parsed.unlockedHeroes.length > 0
      ? parsed.unlockedHeroes.filter((h): h is HeroForm =>
          ['ben', 'xlr8', 'diamondhead', 'heatblast', 'fourarms'].includes(h)
        )
      : base.unlockedHeroes;
    if (!unlocked.includes('ben')) unlocked.unshift('ben');

    const equipped: HeroForm =
      parsed.equippedHero && unlocked.includes(parsed.equippedHero) ? parsed.equippedHero : 'ben';

    const sameDay = parsed.missionDate === today && Array.isArray(parsed.missions) && parsed.missions.length === 4;

    const merged: ProgressionState = {
      coins: typeof parsed.coins === 'number' && parsed.coins >= 0 ? Math.floor(parsed.coins) : base.coins,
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
      missions: sameDay ? (parsed.missions as DailyMission[]) : createDailyMissions(),
      totalRuns: Math.max(0, Math.floor(parsed.totalRuns ?? 0)),
    };
    if (!sameDay) saveProgression(merged);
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

export function recordRunCompletion(
  current: ProgressionState,
  run: { coinsEarned: number; orbs: number; distance: number; score: number; pickups: number }
): ProgressionState {
  const today = getTodayDateKey();
  const missionsBase =
    current.missionDate === today ? current.missions : createDailyMissions();

  const updatedMissions = missionsBase.map((m) => {
    if (m.id === 'distance') {
      return { ...m, progress: Math.min(m.target, m.progress + Math.floor(run.distance)) };
    }
    if (m.id === 'orbs') {
      return { ...m, progress: Math.min(m.target, m.progress + Math.floor(run.orbs)) };
    }
    if (m.id === 'powerups') {
      return { ...m, progress: Math.min(m.target, m.progress + Math.floor(run.pickups)) };
    }
    if (m.id === 'highscore') {
      return { ...m, progress: Math.min(m.target, Math.max(m.progress, Math.floor(run.score))) };
    }
    return m;
  });

  const next: ProgressionState = {
    ...current,
    coins: current.coins + Math.max(0, Math.floor(run.coinsEarned)),
    missionDate: today,
    missions: updatedMissions,
    totalRuns: current.totalRuns + 1,
  };
  saveProgression(next);
  return next;
}
