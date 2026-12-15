import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronUp,
  Gift,
  Pause,
  Play,
  RotateCcw,
  Settings,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import benGif from './assets/gif/ben.gif';
import diamondheadGif from './assets/gif/diamondhead.gif';
import fourarmsGif from './assets/gif/fourarms.gif';
import headstartGif from './assets/gif/headstart.gif';
import heatblastGif from './assets/gif/heatblast.gif';
import jetpackGif from './assets/gif/jetpack.gif';
import magnetGif from './assets/gif/magnet.gif';
import missionGif from './assets/gif/mission.gif';
import multiplierGif from './assets/gif/multiplier.gif';
import omnitrixGif from './assets/gif/omnitrix.gif';
import orbGif from './assets/gif/orb.gif';
import shieldGif from './assets/gif/shield.gif';
import shopGif from './assets/gif/shop.gif';
import smashGif from './assets/gif/smash.gif';
import speedGif from './assets/gif/speed.gif';
import trophyGif from './assets/gif/trophy.gif';
import xlr8Gif from './assets/gif/xlr8.gif';
import {
  LoadoutDrawer,
  MissionsModal,
  SettingsModal,
  ShopModal,
  ShopTab,
} from './components/StationOverlays';
import { OfflineIndicator, PWAInstallButton } from './components/PwaStatus';
import { Ben10TitleLockup } from './components/SvgIcons';
import { soundManager } from './game/audio';
import { HeroForm } from './game/characterModels';
import {
  applyMissionClaim,
  BOOSTER_CATALOG,
  BoosterKind,
  claimDailyStreak,
  DailyMission,
  getDailyStreakStatus,
  getLevelInfo,
  HERO_CATALOG,
  loadProgression,
  markTutorialCompleted,
  MAX_UPGRADE_LEVEL,
  PowerUpUpgradeKind,
  ProgressionState,
  recordRevivePurchase,
  recordRunCompletion,
  saveProgression,
  UPGRADE_COSTS,
} from './game/progression';
import { HudSnapshot, PowerUpKind, RunnerEngine } from './game/RunnerEngine';
import { GameSettings, loadSettings, saveSettings } from './game/settings';

const INITIAL_HUD: HudSnapshot = {
  phase: 'title',
  score: 0,
  distance: 0,
  orbs: 0,
  coinsEarned: 0,
  distanceBonusCoins: 0,
  bestScore: 0,
  bestDistance: 0,
  isNewBest: false,
  form: 'ben',
  formTimer: 0,
  formDuration: 9,
  formPermanent: false,
  speedKmh: 70,
  smashedCount: 0,
  jetpackTimer: 0,
  jetpackDuration: 6.5,
  magnetTimer: 0,
  magnetDuration: 8,
  multiplierTimer: 0,
  multiplierDuration: 9,
  shieldTimer: 0,
  shieldDuration: 14,
  scoreMultiplier: 1,
  comboCount: 0,
  comboMultiplier: 1,
  closeCall: null,
  recentPickup: null,
  hudNotice: null,
  revivesUsed: 0,
  reviveCost: 50,
  reviveTimer: 0,
  reviveDuration: 5,
  countdownText: '',
};

const FORM_LABELS: Record<
  HeroForm,
  { name: string; shortName: string; perk: string; accent: string; gif: string }
> = {
  ben: {
    name: 'Ben Tennyson',
    shortName: 'Ben 10',
    perk: 'Balanced Runner',
    accent: '#4ade80',
    gif: benGif,
  },
  xlr8: {
    name: 'XLR8',
    shortName: 'XLR8',
    perk: '1.42x Speed · 4.4m Magnet',
    accent: '#38bdf8',
    gif: xlr8Gif,
  },
  diamondhead: {
    name: 'Diamondhead',
    shortName: 'Diamondhead',
    perk: 'Crystal Smasher (+200)',
    accent: '#2dd4bf',
    gif: diamondheadGif,
  },
  heatblast: {
    name: 'Heatblast',
    shortName: 'Heatblast',
    perk: '2X Orb Coins · Flame Dash',
    accent: '#f97316',
    gif: heatblastGif,
  },
  fourarms: {
    name: 'Four Arms',
    shortName: 'Four Arms',
    perk: 'Titan Smash (+250) · 3.2m Pull',
    accent: '#ef4444',
    gif: fourarmsGif,
  },
};

const POWERUP_META: Record<
  PowerUpKind,
  { label: string; desc: string; gif: string; accent: string }
> = {
  jetpack: {
    label: 'Jetpack',
    desc: 'Sky Flight + Orbs',
    gif: jetpackGif,
    accent: '#4ade80',
  },
  magnet: {
    label: 'Orb Magnet',
    desc: 'Pulls All Lanes',
    gif: magnetGif,
    accent: '#38bdf8',
  },
  multiplier: {
    label: '2X Boost',
    desc: 'Double Score',
    gif: multiplierGif,
    accent: '#facc15',
  },
  shield: {
    label: 'Omni-Shield',
    desc: 'Blocks 1 Crash',
    gif: shieldGif,
    accent: '#2dd4bf',
  },
};

type ArrowKeyId = 'left' | 'right' | 'down' | 'up';

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<RunnerEngine | null>(null);
  const lastArrowAtRef = useRef<Record<ArrowKeyId, number>>({
    left: 0,
    right: 0,
    down: 0,
    up: 0,
  });

  const [progression, setProgression] = useState<ProgressionState>(() => loadProgression());
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [muted, setMuted] = useState<boolean>(() => soundManager.isMuted());
  const [shopOpen, setShopOpen] = useState(false);
  const [shopTab, setShopTab] = useState<ShopTab>('heroes');
  const [missionsOpen, setMissionsOpen] = useState(false);
  const [loadoutOpen, setLoadoutOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [tutorialStep, setTutorialStep] = useState<0 | 1 | 2>(0);
  const tutorialRef = useRef<{ step: 0 | 1 | 2; completed: boolean }>({
    step: 0,
    completed: progression.tutorialCompleted,
  });
  const [pressedArrows, setPressedArrows] = useState<Record<ArrowKeyId, boolean>>({
    left: false,
    right: false,
    down: false,
    up: false,
  });

  useEffect(() => {
    tutorialRef.current = { step: tutorialStep, completed: progression.tutorialCompleted };
  }, [tutorialStep, progression.tutorialCompleted]);

  useEffect(() => {
    if (hud.phase !== 'playing') {
      setPressedArrows({ left: false, right: false, down: false, up: false });
    }
  }, [hud.phase]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const engine = new RunnerEngine(container, (snapshot) => {
      setHud(snapshot);
    });

    engine.setRunCallbacks({
      onRunComplete: (summary) => {
        setProgression((prev) => recordRunCompletion(prev, summary));
      },
      onBoostersConsumed: (used) => {
        setProgression((prev) => {
          const nextBoosters = { ...prev.boosters };
          const nextArmed = { ...prev.armedBoosters };
          used.forEach((b) => {
            nextBoosters[b] = Math.max(0, nextBoosters[b] - 1);
            nextArmed[b] = false;
          });
          const next: ProgressionState = {
            ...prev,
            boosters: nextBoosters,
            armedBoosters: nextArmed,
          };
          saveProgression(next);
          return next;
        });
      },
      onPlayerAction: (action) => {
        const cur = tutorialRef.current;
        if (cur.completed) return;
        if (cur.step === 0 && action === 'lane') {
          setTutorialStep(1);
        } else if (cur.step === 1 && action === 'jump') {
          setTutorialStep(2);
        } else if (cur.step === 2 && action === 'slide') {
          setProgression((prev) => markTutorialCompleted(prev));
        }
      },
    });

    const initialProg = loadProgression();
    const initialSettings = loadSettings();
    engine.setQuality(initialSettings.quality);
    engine.setSwipeEnabled(initialSettings.controlMode !== 'arrows');
    engine.syncLoadout({
      equippedHero: initialProg.equippedHero,
      upgrades: initialProg.upgrades,
      armedBoosters: initialProg.armedBoosters,
    });
    engine.setLobbyPreviewForm(initialProg.equippedHero, true);

    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.syncLoadout({
      equippedHero: progression.equippedHero,
      upgrades: progression.upgrades,
      armedBoosters: progression.armedBoosters,
    });
  }, [progression.equippedHero, progression.upgrades, progression.armedBoosters]);

  const handleUpdateSettings = useCallback((next: GameSettings) => {
    setSettings(next);
    saveSettings(next);
    soundManager.setMusicVolume(next.musicVolume);
    soundManager.setSfxVolume(next.sfxVolume);
    engineRef.current?.setQuality(next.quality);
    engineRef.current?.setSwipeEnabled(next.controlMode !== 'arrows');
  }, []);

  const handleStart = useCallback(() => {
    soundManager.unlock();
    setShopOpen(false);
    setMissionsOpen(false);
    setLoadoutOpen(false);
    setSettingsOpen(false);
    setTutorialStep(0);
    engineRef.current?.startRun();
  }, []);

  const handlePauseToggle = useCallback(() => {
    soundManager.unlock();
    setSettingsOpen(false);
    engineRef.current?.togglePause();
  }, []);

  const handleReturnTitle = useCallback(() => {
    soundManager.unlock();
    setShopOpen(false);
    setMissionsOpen(false);
    setLoadoutOpen(false);
    setSettingsOpen(false);
    engineRef.current?.returnToTitle();
  }, []);

  const handleRevive = useCallback(() => {
    soundManager.unlock();
    setProgression((prev) => {
      const next = recordRevivePurchase(prev, hud.reviveCost);
      if (!next) return prev;
      engineRef.current?.reviveRun();
      return next;
    });
  }, [hud.reviveCost]);

  const handleDeclineRevive = useCallback(() => {
    soundManager.unlock();
    engineRef.current?.declineRevive();
  }, []);

  const handleToggleMute = useCallback(() => {
    const next = soundManager.toggleMute();
    setMuted(next);
  }, []);

  const handleClaimDailyStreak = useCallback(() => {
    soundManager.unlock();
    setProgression((prev) => {
      const next = claimDailyStreak(prev);
      if (!next) return prev;
      soundManager.play('transform');
      return next;
    });
  }, []);

  const handleSkipTutorial = useCallback(() => {
    soundManager.unlock();
    setProgression((prev) => markTutorialCompleted(prev));
  }, []);

  const handlePreviewOrSelectHero = useCallback((form: HeroForm) => {
    soundManager.unlock();
    setProgression((prev) => {
      const isUnlocked = prev.unlockedHeroes.includes(form);
      if (isUnlocked && prev.equippedHero !== form) {
        const next: ProgressionState = { ...prev, equippedHero: form };
        saveProgression(next);
        engineRef.current?.setLobbyPreviewForm(form);
        return next;
      }
      engineRef.current?.setLobbyPreviewForm(form);
      return prev;
    });
  }, []);

  const handlePreviewOnly = useCallback((form: HeroForm) => {
    soundManager.unlock();
    engineRef.current?.setLobbyPreviewForm(form);
  }, []);

  const handleBuyOrEquipHero = useCallback((form: HeroForm) => {
    soundManager.unlock();
    const entry = HERO_CATALOG.find((h) => h.id === form);
    if (!entry) return;

    setProgression((prev) => {
      if (prev.unlockedHeroes.includes(form)) {
        const next: ProgressionState = { ...prev, equippedHero: form };
        saveProgression(next);
        engineRef.current?.setLobbyPreviewForm(form);
        return next;
      }
      if (prev.coins < entry.price) return prev;

      const next: ProgressionState = {
        ...prev,
        coins: prev.coins - entry.price,
        unlockedHeroes: [...prev.unlockedHeroes, form],
        equippedHero: form,
      };
      saveProgression(next);
      engineRef.current?.setLobbyPreviewForm(form);
      return next;
    });
  }, []);

  const handleUpgradePowerUp = useCallback((kind: PowerUpUpgradeKind) => {
    soundManager.unlock();
    setProgression((prev) => {
      const level = prev.upgrades[kind];
      if (level >= MAX_UPGRADE_LEVEL) return prev;
      const cost = UPGRADE_COSTS[level];
      if (prev.coins < cost) return prev;

      soundManager.play('transform');
      const next: ProgressionState = {
        ...prev,
        coins: prev.coins - cost,
        upgrades: {
          ...prev.upgrades,
          [kind]: level + 1,
        },
      };
      saveProgression(next);
      return next;
    });
  }, []);

  const handleBuyBooster = useCallback((kind: BoosterKind) => {
    soundManager.unlock();
    const meta = BOOSTER_CATALOG[kind];
    setProgression((prev) => {
      if (prev.coins < meta.price) return prev;
      soundManager.play('orb');
      const next: ProgressionState = {
        ...prev,
        coins: prev.coins - meta.price,
        boosters: {
          ...prev.boosters,
          [kind]: prev.boosters[kind] + 1,
        },
        armedBoosters: {
          ...prev.armedBoosters,
          [kind]: true,
        },
      };
      saveProgression(next);
      return next;
    });
  }, []);

  const handleToggleArmBooster = useCallback((kind: BoosterKind) => {
    soundManager.unlock();
    setProgression((prev) => {
      if (prev.boosters[kind] <= 0) return prev;
      soundManager.play('lane');
      const next: ProgressionState = {
        ...prev,
        armedBoosters: {
          ...prev.armedBoosters,
          [kind]: !prev.armedBoosters[kind],
        },
      };
      saveProgression(next);
      return next;
    });
  }, []);

  const handleClaimMission = useCallback((missionId: DailyMission['id']) => {
    soundManager.unlock();
    setProgression((prev) => {
      const next = applyMissionClaim(prev, missionId);
      if (!next) return prev;
      soundManager.play('transform');
      return next;
    });
  }, []);

  const openShop = useCallback((tab: ShopTab = 'heroes') => {
    soundManager.unlock();
    setMissionsOpen(false);
    setLoadoutOpen(false);
    setSettingsOpen(false);
    setShopTab(tab);
    setShopOpen(true);
  }, []);

  const openMissions = useCallback(() => {
    soundManager.unlock();
    setShopOpen(false);
    setLoadoutOpen(false);
    setSettingsOpen(false);
    setMissionsOpen(true);
  }, []);

  const openLoadout = useCallback(() => {
    soundManager.unlock();
    setShopOpen(false);
    setMissionsOpen(false);
    setSettingsOpen(false);
    setLoadoutOpen(true);
  }, []);

  const openSettings = useCallback(() => {
    soundManager.unlock();
    setShopOpen(false);
    setMissionsOpen(false);
    setLoadoutOpen(false);
    setSettingsOpen(true);
  }, []);

  const closeShop = useCallback(() => {
    setShopOpen(false);
    engineRef.current?.setLobbyPreviewForm(progression.equippedHero, true);
  }, [progression.equippedHero]);

  const triggerArrowAction = useCallback(
    (key: ArrowKeyId, action: () => void, fromPointerDown: boolean) => {
      const now = performance.now();
      if (fromPointerDown) {
        lastArrowAtRef.current[key] = now;
        soundManager.unlock();
        setPressedArrows((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
        action();
      } else if (now - lastArrowAtRef.current[key] > 350) {
        soundManager.unlock();
        action();
      }
    },
    []
  );

  const releaseArrowVisual = useCallback((key: ArrowKeyId) => {
    setPressedArrows((prev) => (!prev[key] ? prev : { ...prev, [key]: false }));
  }, []);

  const formMeta = FORM_LABELS[hud.form];
  const equippedMeta = FORM_LABELS[progression.equippedHero];
  const formProgressPct = hud.formPermanent
    ? 100
    : hud.form !== 'ben'
      ? Math.max(0, Math.min(100, (hud.formTimer / hud.formDuration) * 100))
      : 0;

  const levelInfo = getLevelInfo(progression.xp);
  const streakStatus = getDailyStreakStatus(progression);
  const armedBoostersCount =
    (progression.armedBoosters.headstart ? 1 : 0) +
    (progression.armedBoosters.startShield ? 1 : 0);
  const claimableMissionsCount = progression.missions.filter(
    (m) => !m.claimed && m.progress >= m.target
  ).length;
  const completedMissionsCount = progression.missions.filter((m) => m.progress >= m.target).length;

  const activePowerUps: {
    kind: PowerUpKind;
    timer: number;
    duration: number;
  }[] = [];
  if (hud.jetpackTimer > 0) {
    activePowerUps.push({ kind: 'jetpack', timer: hud.jetpackTimer, duration: hud.jetpackDuration });
  }
  if (hud.magnetTimer > 0) {
    activePowerUps.push({ kind: 'magnet', timer: hud.magnetTimer, duration: hud.magnetDuration });
  }
  if (hud.multiplierTimer > 0) {
    activePowerUps.push({
      kind: 'multiplier',
      timer: hud.multiplierTimer,
      duration: hud.multiplierDuration,
    });
  }
  if (hud.shieldTimer > 0) {
    activePowerUps.push({ kind: 'shield', timer: hud.shieldTimer, duration: hud.shieldDuration });
  }

  return (
    <div className="relative w-screen h-[100dvh] overflow-hidden bg-[#070d12] text-slate-100 touch-none select-none">
      <OfflineIndicator />
      {/* Isolated WebGL Viewport */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full touch-none" />

      {/* SUBWAY STATION WAITING LOBBY (HOME SCREEN - CENTER 3D HERO UNOBSTRUCTED) */}
      <AnimatePresence>
        {hud.phase === 'title' && (
          <motion.div
            key="title-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="absolute inset-0 z-10 flex flex-col justify-between p-3.5 sm:p-6 md:p-7 pointer-events-none bg-gradient-to-b from-[#060c12]/72 via-transparent to-[#060c12]/82"
          >
            {/* Top Header: Title + Level/XP + Coin Wallet + Settings/Mute */}
            <div className="flex items-start justify-between gap-2 sm:gap-4">
              <motion.div
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="max-w-md pointer-events-auto min-w-0"
              >
                <div className="flex items-center gap-2 sm:gap-3 animate-title-float">
                  <img
                    src={omnitrixGif}
                    alt="Omnitrix Core"
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 sm:w-14 sm:h-14 shrink-0 object-contain drop-shadow-[0_4px_14px_rgba(57,230,0,0.45)]"
                  />
                  <div className="max-w-[165px] sm:max-w-[270px]">
                    <Ben10TitleLockup />
                  </div>
                </div>

                {/* Level & XP Bar + Best Record */}
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] sm:text-xs font-mono-num">
                  <div className="inline-flex items-center gap-2 rounded-lg bg-[#09121b]/90 border border-white/12 px-2.5 py-1">
                    <span className="font-display font-bold text-[#84ff4d]">
                      Lv.{levelInfo.level}
                    </span>
                    <div className="w-14 sm:w-20 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#39e600] transition-[width] duration-300"
                        style={{ width: `${levelInfo.progressPct}%` }}
                      />
                    </div>
                  </div>
                  {hud.bestScore > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-[#09121b]/90 border border-white/12 px-2 py-1 text-amber-300 font-semibold">
                      <img
                        src={trophyGif}
                        alt="Best Record"
                        referrerPolicy="no-referrer"
                        className="w-3.5 h-3.5 object-contain"
                      />
                      <span>{hud.bestScore.toLocaleString()}</span>
                    </span>
                  )}
                </div>
              </motion.div>

              {/* Top-Right Coin Wallet + Settings + Audio Mute */}
              <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 shrink-0">
                <button
                  type="button"
                  data-no-swipe
                  onClick={() => openShop('heroes')}
                  aria-label="Open shop with Orb Coin balance"
                  className="inline-flex items-center gap-1.5 sm:gap-2 min-h-[44px] px-2.5 sm:px-3.5 rounded-xl bg-[#09121b]/92 hover:bg-[#122431] active:scale-95 border border-[#39e600]/45 text-left transition-transform cursor-pointer"
                >
                  <img
                    src={orbGif}
                    alt="Orb Coins"
                    referrerPolicy="no-referrer"
                    className="w-5 h-5 sm:w-6 sm:h-6 shrink-0 object-contain"
                  />
                  <div className="leading-tight">
                    <div className="font-mono-num text-sm sm:text-base font-bold text-[#84ff4d]">
                      {progression.coins.toLocaleString()}
                    </div>
                    <div className="text-[9px] uppercase tracking-wider text-slate-400 font-semibold">
                      Orbs
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  data-no-swipe
                  onClick={openSettings}
                  aria-label="Open station settings"
                  className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl bg-[#09121b]/92 hover:bg-[#132230] active:scale-95 border border-white/15 text-slate-200 transition-transform cursor-pointer"
                >
                  <Settings className="w-5 h-5" />
                </button>

                <button
                  type="button"
                  data-no-swipe
                  onClick={handleToggleMute}
                  aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
                  className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl bg-[#09121b]/92 hover:bg-[#132230] active:scale-95 border border-white/15 text-slate-200 transition-transform cursor-pointer"
                >
                  {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                </button>

                <PWAInstallButton compact />
              </div>
            </div>

            {/* Bottom Station Deck (Compact so center hero stays unobstructed) */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col gap-2.5 max-w-2xl w-full mx-auto pb-[env(safe-area-inset-bottom,2px)]"
            >
              {/* Conditional Daily Login Streak Reward Card */}
              {streakStatus.canClaim && (
                <div className="pointer-events-auto flex items-center justify-between gap-2.5 rounded-xl bg-[#11241a]/95 border border-[#39e600]/60 px-3 py-2 shadow-lg">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-[#173624] border border-[#39e600]/45 flex items-center justify-center text-[#84ff4d] shrink-0">
                      <Gift className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 leading-tight">
                      <div className="font-display text-xs sm:text-sm font-bold text-white truncate">
                        Daily Reward · Day {streakStatus.nextDay}/7
                      </div>
                      <div className="text-[11px] text-slate-300 truncate">
                        Keep your Bellwood streak alive
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    data-no-swipe
                    onClick={handleClaimDailyStreak}
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#39e600] hover:bg-[#52ff1a] active:scale-95 text-[#07110a] font-display font-bold text-xs sm:text-sm cursor-pointer shrink-0"
                  >
                    <img src={orbGif} alt="" referrerPolicy="no-referrer" className="w-4 h-4 object-contain" />
                    <span>Claim +{streakStatus.reward}</span>
                  </button>
                </div>
              )}

              {/* Active Loadout Strip + Action Row */}
              <div className="pointer-events-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <button
                  type="button"
                  data-no-swipe
                  onClick={openLoadout}
                  className="flex items-center justify-between gap-2.5 min-h-[48px] px-3 py-2 rounded-xl bg-[#09121b]/92 hover:bg-[#12202e] active:scale-[0.99] border border-white/15 text-left cursor-pointer sm:flex-1"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={equippedMeta.gif}
                      alt={equippedMeta.name}
                      referrerPolicy="no-referrer"
                      className="w-7 h-7 shrink-0 object-contain"
                    />
                    <span className="min-w-0 leading-tight">
                      <span
                        className="block font-display text-xs sm:text-sm font-bold truncate"
                        style={{ color: equippedMeta.accent }}
                      >
                        {equippedMeta.shortName}
                      </span>
                      <span className="block text-[10px] text-slate-400 truncate">
                        {armedBoostersCount > 0
                          ? `${armedBoostersCount} Booster${armedBoostersCount > 1 ? 's' : ''} Armed`
                          : equippedMeta.perk}
                      </span>
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-[#132230] border border-white/12 px-2 py-1 text-[11px] font-display font-bold text-slate-200 shrink-0">
                    <span>Loadout</span>
                    <ChevronUp className="w-3.5 h-3.5" />
                  </span>
                </button>

                <div className="grid grid-cols-2 sm:flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    data-no-swipe
                    onClick={() => openShop('heroes')}
                    className="inline-flex items-center justify-center gap-2 min-h-[48px] px-3.5 py-2 rounded-xl bg-[#09121b]/92 hover:bg-[#132436] active:scale-95 border border-white/16 text-left transition-transform cursor-pointer"
                  >
                    <img
                      src={shopGif}
                      alt="Shop"
                      referrerPolicy="no-referrer"
                      className="w-6 h-6 shrink-0 object-contain"
                    />
                    <span className="font-display text-sm font-bold text-white">Shop</span>
                  </button>

                  <button
                    type="button"
                    data-no-swipe
                    onClick={openMissions}
                    className={`relative inline-flex items-center justify-center gap-2 min-h-[48px] px-3.5 py-2 rounded-xl active:scale-95 border text-left transition-transform cursor-pointer ${
                      claimableMissionsCount > 0
                        ? 'bg-[#142b1c]/95 hover:bg-[#193623] border-[#39e600]/80'
                        : 'bg-[#09121b]/92 hover:bg-[#132436] border-white/16'
                    }`}
                  >
                    <img
                      src={missionGif}
                      alt="Missions"
                      referrerPolicy="no-referrer"
                      className="w-6 h-6 shrink-0 object-contain"
                    />
                    <span className="leading-tight">
                      <span className="block font-display text-sm font-bold text-white">
                        Missions
                      </span>
                      <span
                        className={`block text-[10px] font-mono-num ${
                          claimableMissionsCount > 0 ? 'text-[#84ff4d] font-bold' : 'text-slate-400'
                        }`}
                      >
                        {claimableMissionsCount > 0
                          ? `Claim ${claimableMissionsCount}!`
                          : `${completedMissionsCount}/${progression.missions.length}`}
                      </span>
                    </span>
                  </button>

                  <motion.button
                    type="button"
                    data-no-swipe
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={handleStart}
                    className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-2 px-6 min-h-[52px] py-3 rounded-xl bg-[#39e600] hover:bg-[#52ff1a] text-[#07110a] font-display font-bold text-base sm:text-lg tracking-wide transition-colors cursor-pointer animate-cta-glow whitespace-nowrap shrink-0"
                  >
                    <Play className="w-5 h-5 fill-current" />
                    <span className="animate-letter-bounce">Board &amp; Run</span>
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* DEPARTURE COUNTDOWN OVERLAY (3-2-1-GO!) */}
      <AnimatePresence>
        {hud.phase === 'countdown' && hud.countdownText && (
          <motion.div
            key={`cd-${hud.countdownText}`}
            initial={{ opacity: 0, scale: 0.65 }}
            animate={{ opacity: 1, scale: 1.05 }}
            exit={{ opacity: 0, scale: 1.3 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 z-20 pointer-events-none flex items-center justify-center"
          >
            <span className="font-display text-6xl sm:text-7xl font-bold tracking-wider text-[#84ff4d] drop-shadow-[0_6px_28px_rgba(57,230,0,0.65)]">
              {hud.countdownText}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CRASH IMPACT VIGNETTE DURING DEATH ANIMATION */}
      <AnimatePresence>
        {hud.phase === 'dying' && (
          <motion.div
            key="death-impact-vignette"
            initial={{ opacity: 0.85 }}
            animate={{ opacity: 0.25 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.85, ease: 'easeOut' }}
            className="absolute inset-0 z-20 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_38%,rgba(239,68,68,0.72)_100%)]"
          />
        )}
      </AnimatePresence>

      {/* LOADOUT DRAWER, SETTINGS, SHOP & DAILY MISSIONS MODALS */}
      <LoadoutDrawer
        open={hud.phase === 'title' && loadoutOpen}
        onClose={() => setLoadoutOpen(false)}
        progression={progression}
        previewForm={hud.form}
        onPreviewOrSelectHero={handlePreviewOrSelectHero}
        onBuyOrEquipHero={handleBuyOrEquipHero}
        onToggleArmBooster={handleToggleArmBooster}
        onOpenShop={openShop}
      />

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
      />

      <ShopModal
        open={hud.phase === 'title' && shopOpen}
        activeTab={shopTab}
        onTabChange={setShopTab}
        onClose={closeShop}
        progression={progression}
        previewForm={hud.form}
        onPreviewHero={handlePreviewOnly}
        onBuyOrEquipHero={handleBuyOrEquipHero}
        onUpgradePowerUp={handleUpgradePowerUp}
        onBuyBooster={handleBuyBooster}
        onToggleArmBooster={handleToggleArmBooster}
      />

      <MissionsModal
        open={hud.phase === 'title' && missionsOpen}
        onClose={() => setMissionsOpen(false)}
        progression={progression}
        onClaimMission={handleClaimMission}
      />

      {/* ACTIVE GAMEPLAY HUD + TOUCHABLE ON-SCREEN ARROWS */}
      {(hud.phase === 'playing' || hud.phase === 'paused') && (
        <div className="absolute inset-0 z-10 pointer-events-none flex flex-col justify-between p-3 sm:p-4 md:p-6">
          {/* Top Perimeter Row + Top-Center Pickup Toast + Top-Left Power-Up Stack */}
          <div className="flex flex-col gap-2">
            <div className="flex items-start justify-between gap-2 sm:gap-4">
              {/* Top-Left Score, Hero GIF & Speed Readout */}
              <div className="flex items-center gap-2.5 sm:gap-3 bg-[#091118]/90 border border-white/14 rounded-xl px-3 py-2 sm:px-3.5 sm:py-2.5">
                <img
                  src={formMeta.gif}
                  alt={formMeta.name}
                  referrerPolicy="no-referrer"
                  className="w-9 h-9 sm:w-11 sm:h-11 shrink-0 object-contain"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono-num text-xl sm:text-2xl md:text-3xl font-bold leading-none text-white">
                      {hud.score.toLocaleString()}
                    </span>
                    {hud.scoreMultiplier > 1 && (
                      <motion.span
                        initial={{ scale: 0.7, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="inline-flex items-center gap-1 font-display text-xs sm:text-sm font-bold animate-gold-shimmer"
                      >
                        <img
                          src={multiplierGif}
                          alt="2X Active"
                          referrerPolicy="no-referrer"
                          className="w-4 h-4 object-contain"
                        />
                        <span>2X</span>
                      </motion.span>
                    )}
                  </div>
                  <div className="mt-1 flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs text-slate-300 font-mono-num">
                    <span>{hud.distance}m</span>
                    <span aria-hidden="true" className="text-slate-500">·</span>
                    <span className="inline-flex items-center gap-1 text-sky-300">
                      <img
                        src={speedGif}
                        alt="Speed"
                        referrerPolicy="no-referrer"
                        className="w-3.5 h-3.5 object-contain"
                      />
                      <span>{hud.speedKmh} km/h</span>
                    </span>
                  </div>
                  {hud.comboMultiplier >= 2 && (
                    <div className="mt-1 inline-flex items-center gap-1 rounded-md bg-amber-400/18 border border-amber-400/55 px-1.5 py-0.5 text-[10px] font-display font-bold text-amber-300 tracking-wide">
                      <span>COMBO x{hud.comboMultiplier}</span>
                      <span className="font-mono-num text-amber-200/90">({hud.comboCount})</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Top-Right Orbs & Coins GIF Counter + Utility Controls */}
              <div className="flex items-center gap-1.5 sm:gap-2.5">
                <div className="flex items-center gap-1.5 sm:gap-2 bg-[#091118]/90 border border-white/14 rounded-xl px-2.5 sm:px-3.5 min-h-[46px]">
                  <img
                    src={orbGif}
                    alt="Orb Coins"
                    referrerPolicy="no-referrer"
                    className="w-5 h-5 sm:w-6 sm:h-6 shrink-0 object-contain"
                  />
                  <span className="font-mono-num text-base sm:text-lg font-bold text-[#84ff4d]">
                    {hud.coinsEarned}
                  </span>
                </div>

                {hud.smashedCount > 0 && (
                  <div className="hidden sm:flex items-center gap-1.5 bg-[#091118]/90 border border-white/14 rounded-xl px-3 min-h-[46px]">
                    <img
                      src={smashGif}
                      alt="Smashed Obstacles"
                      referrerPolicy="no-referrer"
                      className="w-5 h-5 shrink-0 object-contain"
                    />
                    <span className="font-mono-num text-base font-bold text-teal-300">
                      {hud.smashedCount}
                    </span>
                  </div>
                )}

                <button
                  type="button"
                  data-no-swipe
                  onClick={handleToggleMute}
                  aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
                  className="pointer-events-auto inline-flex items-center justify-center min-w-[46px] min-h-[46px] rounded-xl bg-[#091118]/90 hover:bg-[#132230] active:scale-95 border border-white/14 text-slate-200 transition-transform cursor-pointer"
                >
                  {muted ? (
                    <VolumeX className="w-4 h-4 sm:w-5 sm:h-5" />
                  ) : (
                    <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" />
                  )}
                </button>

                <button
                  type="button"
                  data-no-swipe
                  onClick={handlePauseToggle}
                  aria-label="Pause game"
                  className="pointer-events-auto inline-flex items-center justify-center min-w-[46px] min-h-[46px] rounded-xl bg-[#091118]/90 hover:bg-[#132230] active:scale-95 border border-white/14 text-slate-200 transition-transform cursor-pointer"
                >
                  <Pause className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              </div>
            </div>

            {/* Active Animated GIF Power-Up Timers (Top-Left) + Recent Pickup Toast (Top-Center) */}
            <div className="flex items-start justify-between gap-2">
              {activePowerUps.length > 0 ? (
                <div className="flex flex-col gap-1.5 max-w-[175px] sm:max-w-[215px]">
                  <AnimatePresence>
                    {activePowerUps.map(({ kind, timer, duration }) => {
                      const meta = POWERUP_META[kind];
                      const pct = Math.max(0, Math.min(100, (timer / duration) * 100));
                      return (
                        <motion.div
                          key={kind}
                          initial={{ opacity: 0, x: -12 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -12 }}
                          transition={{ duration: 0.18 }}
                          className="flex items-center gap-2 bg-[#091118]/90 border border-white/14 rounded-xl px-2.5 py-1.5"
                        >
                          <img
                            src={meta.gif}
                            alt={meta.label}
                            referrerPolicy="no-referrer"
                            className="w-7 h-7 sm:w-8 sm:h-8 shrink-0 object-contain"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between text-[11px] font-bold">
                              <span className="truncate" style={{ color: meta.accent }}>
                                {meta.label}
                              </span>
                              <span className="text-slate-200 font-mono-num ml-1.5">
                                {timer.toFixed(1)}s
                              </span>
                            </div>
                            <div className="mt-1 h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                              <div
                                className="h-full rounded-full transition-[width] duration-75"
                                style={{ width: `${pct}%`, backgroundColor: meta.accent }}
                              />
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              ) : (
                <div />
              )}

              <AnimatePresence>
                {hud.hudNotice ? (
                  <motion.div
                    key={`notice-${hud.hudNotice.id}`}
                    initial={{ opacity: 0, y: -12, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.92 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="mx-auto inline-flex items-center gap-2 bg-[#091118]/94 border border-white/20 rounded-xl px-4 py-2 shadow-xl"
                  >
                    <span
                      className="font-display text-sm sm:text-base font-bold tracking-wider uppercase animate-letter-bounce"
                      style={{ color: hud.hudNotice.accent }}
                    >
                      {hud.hudNotice.text}
                    </span>
                  </motion.div>
                ) : (
                  hud.recentPickup && (
                    <motion.div
                      key={hud.recentPickup.id}
                      initial={{ opacity: 0, y: -12, scale: 0.9 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.92 }}
                      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                      className="mx-auto inline-flex items-center gap-2.5 bg-[#091118]/94 border border-white/18 rounded-xl px-3.5 py-2 shadow-xl"
                    >
                      <img
                        src={POWERUP_META[hud.recentPickup.kind].gif}
                        alt={POWERUP_META[hud.recentPickup.kind].label}
                        referrerPolicy="no-referrer"
                        className="w-8 h-8 shrink-0 object-contain"
                      />
                      <div className="leading-tight">
                        <div
                          className="font-display text-xs sm:text-sm font-bold animate-letter-bounce"
                          style={{ color: POWERUP_META[hud.recentPickup.kind].accent }}
                        >
                          {POWERUP_META[hud.recentPickup.kind].label} Activated!
                        </div>
                        <div className="text-[10px] sm:text-[11px] text-slate-300">
                          {POWERUP_META[hud.recentPickup.kind].desc}
                        </div>
                      </div>
                    </motion.div>
                  )
                )}
              </AnimatePresence>

              <div className="w-0 sm:w-12 flex justify-end">
                <AnimatePresence>
                  {hud.closeCall && (
                    <motion.div
                      key={`close-${hud.closeCall.id}`}
                      initial={{ opacity: 0, y: 8, scale: 0.85 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -8, scale: 0.9 }}
                      transition={{ duration: 0.18 }}
                      className="rounded-lg bg-[#091118]/94 border border-amber-400/75 px-2.5 py-1 shadow-lg whitespace-nowrap"
                    >
                      <span className="font-display text-xs sm:text-sm font-bold text-amber-300 tracking-wider">
                        CLOSE! +50
                      </span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Bottom Perimeter Zone: Alien Form Timer & Touchable On-Screen Arrow Controls */}
          <div className="flex flex-col gap-2.5 pb-[env(safe-area-inset-bottom,4px)]">
            <AnimatePresence>
              {hud.form !== 'ben' && (
                <motion.div
                  key={`form-${hud.form}-${hud.formPermanent ? 'perm' : 'core'}`}
                  initial={{ opacity: 0, y: 12, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.94 }}
                  transition={{ duration: 0.22 }}
                  className="mx-auto w-full max-w-[270px] sm:max-w-xs bg-[#091118]/92 border border-white/16 rounded-xl px-3.5 py-2"
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-bold">
                    <span className="inline-flex items-center gap-1.5" style={{ color: formMeta.accent }}>
                      <img
                        src={omnitrixGif}
                        alt="Omnitrix Active"
                        referrerPolicy="no-referrer"
                        className="w-4 h-4 object-contain"
                      />
                      <span className="font-display tracking-wide">{formMeta.name}</span>
                    </span>
                    <span className="text-slate-200 font-mono-num">
                      {hud.formPermanent ? 'Equipped' : `${hud.formTimer.toFixed(1)}s`}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-[width] duration-75"
                      style={{
                        width: `${formProgressPct}%`,
                        backgroundColor: formMeta.accent,
                      }}
                    />
                  </div>
                  <div className="mt-1 text-[10px] sm:text-[11px] text-slate-300">{formMeta.perk}</div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* First-Run Interactive 3-Step Tutorial Hint */}
            <AnimatePresence>
              {hud.phase === 'playing' && !progression.tutorialCompleted && (
                <motion.div
                  key={`tut-${tutorialStep}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="pointer-events-auto mx-auto mb-1 flex items-center gap-3 rounded-xl bg-[#09121b]/95 border border-[#39e600]/65 px-3.5 py-2 shadow-xl max-w-md"
                >
                  <div className="text-xs sm:text-sm leading-tight">
                    <span className="font-mono-num font-bold text-[#84ff4d] mr-1.5">
                      {tutorialStep + 1}/3
                    </span>
                    <span className="font-semibold text-white">
                      {tutorialStep === 0
                        ? 'Swipe Left or Right (or tap arrows) to change lanes'
                        : tutorialStep === 1
                          ? 'Swipe Up (or tap Jump) to leap over barriers'
                          : 'Swipe Down (or tap Slide) under laser gates'}
                    </span>
                  </div>
                  <button
                    type="button"
                    data-no-swipe
                    onClick={handleSkipTutorial}
                    className="min-h-[44px] px-3 rounded-lg bg-[#162433] hover:bg-[#1e3145] border border-white/12 text-xs font-bold text-slate-200 cursor-pointer shrink-0"
                  >
                    Skip
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {hud.phase === 'playing' && settings.controlMode !== 'swipe' && (
              <div className="flex items-end justify-between gap-3 sm:gap-6">
                {/* Bottom-Left Touchable Arrow Steering */}
                <div data-no-swipe className="pointer-events-auto flex items-center gap-2.5 sm:gap-3">
                  <button
                    type="button"
                    data-no-swipe
                    aria-label="Move left lane"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      triggerArrowAction('left', () => engineRef.current?.queueLaneChange(-1), true);
                    }}
                    onPointerUp={() => releaseArrowVisual('left')}
                    onPointerLeave={() => releaseArrowVisual('left')}
                    onPointerCancel={() => releaseArrowVisual('left')}
                    onClick={() =>
                      triggerArrowAction('left', () => engineRef.current?.queueLaneChange(-1), false)
                    }
                    className={`touch-none inline-flex flex-col items-center justify-center w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-2xl border transition-all cursor-pointer ${
                      pressedArrows.left
                        ? 'scale-90 bg-[#193524] border-[#4ade80] text-[#84ff4d] shadow-[0_0_20px_rgba(74,222,128,0.4)]'
                        : 'bg-[#091118]/90 hover:bg-[#132230] border-white/22 text-slate-100'
                    }`}
                  >
                    <ArrowLeft className="w-7 h-7 sm:w-8 sm:h-8" />
                    <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                      Left
                    </span>
                  </button>

                  <button
                    type="button"
                    data-no-swipe
                    aria-label="Move right lane"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      triggerArrowAction('right', () => engineRef.current?.queueLaneChange(1), true);
                    }}
                    onPointerUp={() => releaseArrowVisual('right')}
                    onPointerLeave={() => releaseArrowVisual('right')}
                    onPointerCancel={() => releaseArrowVisual('right')}
                    onClick={() =>
                      triggerArrowAction('right', () => engineRef.current?.queueLaneChange(1), false)
                    }
                    className={`touch-none inline-flex flex-col items-center justify-center w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-2xl border transition-all cursor-pointer ${
                      pressedArrows.right
                        ? 'scale-90 bg-[#193524] border-[#4ade80] text-[#84ff4d] shadow-[0_0_20px_rgba(74,222,128,0.4)]'
                        : 'bg-[#091118]/90 hover:bg-[#132230] border-white/22 text-slate-100'
                    }`}
                  >
                    <ArrowRight className="w-7 h-7 sm:w-8 sm:h-8" />
                    <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                      Right
                    </span>
                  </button>
                </div>

                {/* Bottom-Right Touchable Slide & Jump Controls */}
                <div data-no-swipe className="pointer-events-auto flex items-center gap-2.5 sm:gap-3">
                  <button
                    type="button"
                    data-no-swipe
                    aria-label="Slide or fast fall"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      triggerArrowAction('down', () => engineRef.current?.queueSlide(), true);
                    }}
                    onPointerUp={() => releaseArrowVisual('down')}
                    onPointerLeave={() => releaseArrowVisual('down')}
                    onPointerCancel={() => releaseArrowVisual('down')}
                    onClick={() =>
                      triggerArrowAction('down', () => engineRef.current?.queueSlide(), false)
                    }
                    className={`touch-none inline-flex flex-col items-center justify-center w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-2xl border transition-all cursor-pointer ${
                      pressedArrows.down
                        ? 'scale-90 bg-[#2d2111] border-amber-400 text-amber-300 shadow-[0_0_20px_rgba(251,191,36,0.4)]'
                        : 'bg-[#091118]/90 hover:bg-[#132230] border-white/22 text-slate-100'
                    }`}
                  >
                    <ArrowDown className="w-7 h-7 sm:w-8 sm:h-8" />
                    <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                      Slide
                    </span>
                  </button>

                  <button
                    type="button"
                    data-no-swipe
                    aria-label="Jump"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      triggerArrowAction('up', () => engineRef.current?.queueJump(), true);
                    }}
                    onPointerUp={() => releaseArrowVisual('up')}
                    onPointerLeave={() => releaseArrowVisual('up')}
                    onPointerCancel={() => releaseArrowVisual('up')}
                    onClick={() =>
                      triggerArrowAction('up', () => engineRef.current?.queueJump(), false)
                    }
                    className={`touch-none inline-flex flex-col items-center justify-center w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-2xl border transition-all cursor-pointer ${
                      pressedArrows.up
                        ? 'scale-90 bg-[#39e600] border-[#84ff4d] text-[#07110a] shadow-[0_0_22px_rgba(57,230,0,0.6)]'
                        : 'bg-[#11261a]/94 hover:bg-[#173524] border-[#39e600]/65 text-[#84ff4d]'
                    }`}
                  >
                    <ArrowUp className="w-7 h-7 sm:w-8 sm:h-8" />
                    <span
                      className={`text-[9px] font-bold uppercase tracking-wider ${
                        pressedArrows.up ? 'text-[#07110a]' : 'text-[#84ff4d]/90'
                      }`}
                    >
                      Jump
                    </span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* PAUSE MODAL */}
      <AnimatePresence>
        {hud.phase === 'paused' && (
          <motion.div
            key="pause-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="absolute inset-0 z-20 flex items-center justify-center bg-black/70 p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.93, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 8 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-sm max-h-[92dvh] overflow-y-auto touch-pan-y rounded-2xl bg-[#0c1620] border border-white/15 p-6 shadow-2xl"
            >
              <div className="flex items-center gap-3">
                <img
                  src={omnitrixGif}
                  alt="Paused"
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 shrink-0 object-contain"
                />
                <div>
                  <h2 className="font-display text-2xl font-bold animate-text-shimmer">
                    Game Paused
                  </h2>
                  <p className="text-xs text-slate-400">Bellwood Line 10 Express</p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-slate-200 font-mono-num">
                <span>Score {hud.score.toLocaleString()}</span>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span>{hud.distance}m</span>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span className="inline-flex items-center gap-1.5 text-[#84ff4d]">
                  <img
                    src={orbGif}
                    alt="Orbs"
                    referrerPolicy="no-referrer"
                    className="w-4 h-4 object-contain"
                  />
                  <span>+{hud.coinsEarned}</span>
                </span>
              </div>

              <div className="mt-6 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={handlePauseToggle}
                  className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#39e600] hover:bg-[#52ff1a] active:scale-[0.98] text-[#07110a] font-display font-bold text-base transition-transform cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Resume Run</span>
                </button>
                <button
                  type="button"
                  onClick={openSettings}
                  className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#162433] hover:bg-[#1e3145] active:scale-[0.98] border border-white/10 text-slate-100 font-medium text-sm transition-transform cursor-pointer whitespace-nowrap"
                >
                  <Settings className="w-4 h-4" />
                  <span>Settings</span>
                </button>
                <button
                  type="button"
                  onClick={handleStart}
                  className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#162433] hover:bg-[#1e3145] active:scale-[0.98] border border-white/10 text-slate-100 font-medium text-sm transition-transform cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Restart</span>
                </button>
                <button
                  type="button"
                  onClick={handleReturnTitle}
                  className="w-full min-h-[44px] py-2.5 px-4 rounded-xl text-slate-300 hover:text-white hover:bg-white/5 text-sm cursor-pointer whitespace-nowrap"
                >
                  Return to Station
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* REVIVE SECOND-CHANCE MODAL */}
      <AnimatePresence>
        {hud.phase === 'revivePrompt' && (
          <motion.div
            key="revive-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="absolute inset-0 z-25 flex items-center justify-center bg-black/75 p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 8 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-sm rounded-2xl bg-[#0c1620] border border-[#39e600]/45 p-6 shadow-2xl text-center"
            >
              {/* 5-second Countdown Ring */}
              <div className="mx-auto relative w-24 h-24 flex items-center justify-center">
                <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
                  <circle
                    cx="50"
                    cy="50"
                    r="42"
                    fill="none"
                    stroke="rgba(148,163,184,0.2)"
                    strokeWidth="8"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="42"
                    fill="none"
                    stroke="#39e600"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={2 * Math.PI * 42}
                    strokeDashoffset={
                      2 *
                      Math.PI *
                      42 *
                      (1 - Math.max(0, Math.min(1, hud.reviveTimer / Math.max(1, hud.reviveDuration))))
                    }
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-mono-num text-2xl font-bold text-white leading-none">
                    {Math.ceil(hud.reviveTimer)}
                  </span>
                  <span className="text-[10px] uppercase tracking-wider text-slate-400 mt-0.5">
                    sec
                  </span>
                </div>
              </div>

              <h2 className="mt-4 font-display text-2xl font-bold text-white">Continue?</h2>
              <p className="mt-1 text-sm text-slate-300">
                Cost{' '}
                <span className="font-mono-num font-bold text-[#84ff4d]">{hud.reviveCost}</span>{' '}
                orbs from wallet
              </p>
              <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-[#081018] border border-white/10 px-3 py-1 text-xs text-slate-300">
                <img
                  src={orbGif}
                  alt="Wallet"
                  referrerPolicy="no-referrer"
                  className="w-4 h-4 object-contain"
                />
                <span>Wallet:</span>
                <span className="font-mono-num font-bold text-[#84ff4d]">
                  {progression.coins.toLocaleString()}
                </span>
              </div>

              <div className="mt-6 flex flex-col gap-2.5">
                <button
                  type="button"
                  disabled={progression.coins < hud.reviveCost}
                  onClick={handleRevive}
                  className={`w-full min-h-[48px] inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-display font-bold text-base transition-transform ${
                    progression.coins >= hud.reviveCost
                      ? 'bg-[#39e600] hover:bg-[#52ff1a] active:scale-[0.98] text-[#07110a] cursor-pointer animate-cta-glow'
                      : 'bg-slate-800/80 border border-white/10 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <img
                    src={orbGif}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="w-5 h-5 object-contain"
                  />
                  <span>
                    {progression.coins >= hud.reviveCost
                      ? `Revive (${hud.reviveCost})`
                      : `Need ${hud.reviveCost - progression.coins} more`}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleDeclineRevive}
                  className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-[#162433] hover:bg-[#1e3145] border border-white/10 text-slate-300 hover:text-white text-sm font-medium cursor-pointer"
                >
                  No thanks
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* GAME OVER MODAL */}
      <AnimatePresence>
        {hud.phase === 'gameover' && (
          <motion.div
            key="gameover-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 z-20 flex items-center justify-center bg-black/75 p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 10 }}
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-md max-h-[92dvh] overflow-y-auto touch-pan-y rounded-2xl bg-[#0c1620] border border-white/15 p-5 sm:p-7 shadow-2xl"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={hud.isNewBest ? trophyGif : omnitrixGif}
                    alt="Run Summary"
                    referrerPolicy="no-referrer"
                    className="w-11 h-11 shrink-0 object-contain"
                  />
                  <div>
                    <h2 className="font-display text-2xl font-bold text-white">Run Ended</h2>
                    <p
                      className={`text-xs font-semibold ${
                        hud.isNewBest
                          ? 'animate-gold-shimmer'
                          : 'text-slate-400'
                      }`}
                    >
                      {hud.isNewBest
                        ? 'New Personal Best!'
                        : 'Orbs Banked to Station Wallet'}
                    </p>
                  </div>
                </div>

                <div className="inline-flex items-center gap-1.5 rounded-xl bg-[#102418] border border-[#39e600]/45 px-2.5 py-1.5">
                  <img
                    src={orbGif}
                    alt="Bank"
                    referrerPolicy="no-referrer"
                    className="w-4 h-4 object-contain"
                  />
                  <span className="font-mono-num text-sm font-bold text-[#84ff4d]">
                    {progression.coins.toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-[#081018] border border-white/10 p-3.5">
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <img
                      src={omnitrixGif}
                      alt="Score"
                      referrerPolicy="no-referrer"
                      className="w-4 h-4 object-contain"
                    />
                    <span>Final Score</span>
                  </div>
                  <div className="mt-1 font-mono-num text-2xl font-bold animate-text-shimmer">
                    {hud.score.toLocaleString()}
                  </div>
                </div>

                <div className="rounded-xl bg-[#081018] border border-white/10 p-3.5">
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <img
                      src={speedGif}
                      alt="Distance"
                      referrerPolicy="no-referrer"
                      className="w-4 h-4 object-contain"
                    />
                    <span>Distance</span>
                  </div>
                  <div className="mt-1 font-mono-num text-2xl font-bold text-white">
                    {hud.distance.toLocaleString()}m
                  </div>
                </div>

                <div className="rounded-xl bg-[#081018] border border-[#39e600]/30 p-3.5">
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <img
                      src={orbGif}
                      alt="Coins Banked"
                      referrerPolicy="no-referrer"
                      className="w-4 h-4 object-contain"
                    />
                    <span>Coins Banked</span>
                  </div>
                  <div className="mt-1 font-mono-num text-xl font-bold text-[#84ff4d]">
                    +{(hud.coinsEarned + hud.distanceBonusCoins).toLocaleString()}
                  </div>
                  <div className="mt-1 text-[11px] font-mono-num text-slate-300">
                    Distance bonus +{hud.distanceBonusCoins}
                  </div>
                </div>

                <div className="rounded-xl bg-[#081018] border border-white/10 p-3.5">
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <img
                      src={trophyGif}
                      alt="Best Score"
                      referrerPolicy="no-referrer"
                      className="w-4 h-4 object-contain"
                    />
                    <span>Best Score</span>
                  </div>
                  <div className="mt-1 font-mono-num text-xl font-bold text-amber-300">
                    {hud.bestScore.toLocaleString()}
                  </div>
                </div>
              </div>

              {hud.smashedCount > 0 && (
                <div className="mt-3 flex items-center justify-between rounded-xl bg-[#081018] border border-white/10 px-3.5 py-2.5">
                  <span className="inline-flex items-center gap-2 text-xs text-slate-300">
                    <img
                      src={smashGif}
                      alt="Smashes"
                      referrerPolicy="no-referrer"
                      className="w-4 h-4 object-contain"
                    />
                    <span>Obstacles Smashed</span>
                  </span>
                  <span className="font-mono-num text-sm font-bold text-teal-300">
                    {hud.smashedCount}
                  </span>
                </div>
              )}

              {claimableMissionsCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    handleReturnTitle();
                    openMissions();
                  }}
                  className="mt-3 w-full flex items-center justify-between rounded-xl bg-[#132c1d] hover:bg-[#193a27] border border-[#39e600]/65 px-3.5 py-2.5 cursor-pointer transition-colors"
                >
                  <span className="inline-flex items-center gap-2 text-xs font-display font-bold text-[#84ff4d]">
                    <Sparkles className="w-4 h-4" />
                    <span>
                      {claimableMissionsCount} Daily Mission{claimableMissionsCount > 1 ? 's' : ''} Ready to Claim!
                    </span>
                  </span>
                  <span className="text-xs font-bold text-white">Claim →</span>
                </button>
              )}

              <div className="mt-5 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleStart}
                  className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#39e600] hover:bg-[#52ff1a] active:scale-[0.98] text-[#07110a] font-display font-bold text-base transition-transform cursor-pointer animate-cta-glow whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Play Again</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleReturnTitle();
                    openShop('heroes');
                  }}
                  className="min-h-[48px] inline-flex items-center justify-center gap-1.5 py-3 px-3.5 rounded-xl bg-[#162433] hover:bg-[#1e3145] active:scale-[0.98] border border-white/10 text-slate-100 font-medium text-sm transition-transform cursor-pointer whitespace-nowrap"
                >
                  <img
                    src={shopGif}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="w-4 h-4 object-contain"
                  />
                  <span>Shop</span>
                </button>
                <button
                  type="button"
                  onClick={handleReturnTitle}
                  className="min-h-[48px] py-3 px-3.5 rounded-xl bg-[#162433] hover:bg-[#1e3145] active:scale-[0.98] border border-white/10 text-slate-200 font-medium text-sm transition-transform cursor-pointer whitespace-nowrap"
                >
                  Station
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
