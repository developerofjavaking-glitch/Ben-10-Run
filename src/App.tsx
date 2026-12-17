import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Calendar,
  Check,
  ChevronUp,
  Pause,
  Play,
  RotateCcw,
  Share2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { AnimatedIcon, AnimatedIconName } from './components/AnimatedIcon';
import { DebugOverlay } from './components/DebugOverlay';
import {
  OfflineIndicator,
  PWAInstallButton,
  PWAUpdateToast,
} from './components/PwaStatus';
import {
  AchievementsModal,
  BestRunsModal,
  LoadoutDrawer,
  MissionsModal,
  SettingsModal,
  ShopModal,
  ShopTab,
  WelcomeBonusModal,
} from './components/StationOverlays';
import {
  Ben10TitleLockup,
  BOSS_SVGS,
  HeroAvatarIcon,
  MysteryBoxSvg,
  STATION_SIGN_SVG,
  TRAIN_FRONT_SVG,
  ZONE_SVGS,
} from './components/SvgIcons';
import { useAccessibleModal } from './components/useAccessibleModal';
import { soundManager } from './game/audio';
import { HeroForm } from './game/characterModels';
import { defaultLeaderboardProvider } from './game/leaderboard';
import {
  AchievementId,
  applyMissionClaim,
  BOOSTER_CATALOG,
  BoosterKind,
  claimAchievement,
  claimDailyStreak,
  claimWelcomeBonus,
  CosmeticId,
  DailyMission,
  getClaimableAchievementsCount,
  getDailyStreakStatus,
  getLevelInfo,
  getTabId,
  getTodayDateKey,
  getWelcomeBonusStatus,
  HERO_CATALOG,
  isRunSettled,
  loadProgression,
  markTutorialCompleted,
  MAX_UPGRADE_LEVEL,
  PowerUpUpgradeKind,
  PROGRESSION_STORAGE_KEY,
  ProgressionState,
  purchaseCosmetic,
  recordRevivePurchase,
  recordRunCompletion,
  recoverPendingRun,
  saveProgression,
  UPGRADE_COSTS,
} from './game/progression';
import type {
  EngineDebugStats,
  HudSnapshot,
  PowerUpKind,
  RunnerEngine,
} from './game/RunnerEngine';
import { GameSettings, loadSettings, saveSettings } from './game/settings';
import { onStorageFallback, syncExternalStorageEvent } from './game/storage';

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
  ghostPhaseActive: false,
  ghostPhaseTimer: 0,
  ghostPhaseDuration: 1.5,
  ghostPhaseCooldown: 0,
  ghostPhaseCooldownDuration: 6.5,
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
  jumpShoesTimer: 0,
  jumpShoesDuration: 9.5,
  timeSlowTimer: 0,
  timeSlowDuration: 7,
  hoverboardTimer: 0,
  hoverboardDuration: 10,
  laserBlasterTimer: 0,
  laserBlasterDuration: 8,
  turboTimer: 0,
  turboDuration: 2.2,
  scoreMultiplier: 1,
  comboCount: 0,
  comboMultiplier: 1,
  closeCall: null,
  styleCallout: null,
  recentPickup: null,
  hudNotice: null,
  revivesUsed: 0,
  reviveCost: 50,
  reviveTimer: 0,
  reviveDuration: 5,
  revivePaused: false,
  countdownText: '',
  trainWarningLane: null,
  bossActive: false,
  bossKind: 'sentry',
  bossName: 'SENTRY DRONE',
  bossWarningLanes: [false, false, false],
  bossFiring: false,
  surgeCharge: 0,
  surgeActive: false,
  surgeTimer: 0,
  surgeDuration: 2.8,
  zoneIndex: 0,
  zoneLabel: 'BELLWOOD CENTRAL',
  dailyChallenge: false,
  dailyChallengeDate: '',
};

const FORM_LABELS: Record<
  HeroForm,
  { name: string; shortName: string; perk: string; accent: string }
> = {
  ben: {
    name: 'Ben Tennyson',
    shortName: 'Ben 10',
    perk: 'Balanced Runner',
    accent: '#4ade80',
  },
  xlr8: {
    name: 'XLR8',
    shortName: 'XLR8',
    perk: '1.42x Speed · 4.4m Magnet',
    accent: '#38bdf8',
  },
  diamondhead: {
    name: 'Diamondhead',
    shortName: 'Diamondhead',
    perk: 'Crystal Smasher (+200)',
    accent: '#2dd4bf',
  },
  stinkfly: {
    name: 'Stinkfly',
    shortName: 'Stinkfly',
    perk: 'High Leap · Wing Hover Glide',
    accent: '#84cc16',
  },
  heatblast: {
    name: 'Heatblast',
    shortName: 'Heatblast',
    perk: '2X Orb Coins · Drone Burn Aura',
    accent: '#f97316',
  },
  ghostfreak: {
    name: 'Ghostfreak',
    shortName: 'Ghostfreak',
    perk: 'Spectral Phase (+180)',
    accent: '#c084fc',
  },
  fourarms: {
    name: 'Four Arms',
    shortName: 'Four Arms',
    perk: 'Titan Smash (+250) · Express Train Smash',
    accent: '#ef4444',
  },
  upgrade: {
    name: 'Upgrade',
    shortName: 'Upgrade',
    perk: '3.8m Tech Pull · 1.5x Orb Score',
    accent: '#22d3ee',
  },
  wildmutt: {
    name: 'Wildmutt',
    shortName: 'Wildmutt',
    perk: '1.24x Feral Sprint · 2x Near-Miss',
    accent: '#f59e0b',
  },
};

const POWERUP_META: Record<
  PowerUpKind | 'turbo',
  { label: string; shortLabel: string; desc: string; icon: AnimatedIconName; accent: string }
> = {
  jetpack: {
    label: 'Jetpack',
    shortLabel: 'Jetpack',
    desc: 'Sky Flight',
    icon: 'jetpack',
    accent: '#4ade80',
  },
  magnet: {
    label: 'Orb Magnet',
    shortLabel: 'Magnet',
    desc: 'Pulls Orbs',
    icon: 'magnet',
    accent: '#38bdf8',
  },
  multiplier: {
    label: '2X Boost',
    shortLabel: '2X Score',
    desc: 'Double Score',
    icon: 'multiplier',
    accent: '#facc15',
  },
  shield: {
    label: 'Omni-Shield',
    shortLabel: 'Shield',
    desc: 'Crash Guard',
    icon: 'shield',
    accent: '#2dd4bf',
  },
  jump_shoes: {
    label: 'Jump Shoes',
    shortLabel: 'Shoes',
    desc: 'Double Jump + High Leap',
    icon: 'jump_shoes',
    accent: '#a3ff33',
  },
  time_slow: {
    label: 'Chrono-Watch',
    shortLabel: 'Chrono',
    desc: 'Slows World Time',
    icon: 'time_slow',
    accent: '#818cf8',
  },
  hoverboard: {
    label: 'Hoverboard',
    shortLabel: 'Board',
    desc: 'Pit Glide + Shield',
    icon: 'hoverboard',
    accent: '#22d3ee',
  },
  laser_blaster: {
    label: 'Plumber Blaster',
    shortLabel: 'Blaster',
    desc: 'Auto-Zaps Traps',
    icon: 'laser_blaster',
    accent: '#f43f5e',
  },
  turbo: {
    label: 'Turbo Boost',
    shortLabel: 'Turbo',
    desc: 'High Speed',
    icon: 'speed',
    accent: '#39e600',
  },
};

type ArrowKeyId = 'left' | 'right' | 'down' | 'up';

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<RunnerEngine | null>(null);
  const pendingStartRef = useRef(false);
  const pendingDailyStartRef = useRef(false);
  const [engineReady, setEngineReady] = useState(false);
  const [engineError, setEngineError] = useState<string | null>(null);
  const [debugEnabled] = useState(
    () =>
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('debug') === '1'
  );
  const pointerHandledArrowRef = useRef<Record<ArrowKeyId, boolean>>({
    left: false,
    right: false,
    down: false,
    up: false,
  });
  const lastPointerArrowAtRef = useRef<Record<ArrowKeyId, number>>({
    left: 0,
    right: 0,
    down: 0,
    up: 0,
  });
  const arrowResetTimersRef = useRef<Record<ArrowKeyId, number | null>>({
    left: null,
    right: null,
    down: null,
    up: null,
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
  const [achievementsOpen, setAchievementsOpen] = useState(false);
  const [bestRunsOpen, setBestRunsOpen] = useState(false);
  const [welcomeOpen, setWelcomeOpen] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const shareTimeoutRef = useRef<number | null>(null);
  const [autoQualityToast, setAutoQualityToast] = useState(false);
  const [recoveryToast, setRecoveryToast] = useState<string | null>(null);
  const [storageNotice, setStorageNotice] = useState<string | null>(null);
  const [bootAntialias, setBootAntialias] = useState<boolean | undefined>(undefined);
  const pauseModalRef = useRef<HTMLDivElement | null>(null);
  const reviveModalRef = useRef<HTMLDivElement | null>(null);
  const gameOverModalRef = useRef<HTMLDivElement | null>(null);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [tutorialStep, setTutorialStep] = useState<0 | 1 | 2>(0);
  const progressionRef = useRef(progression);
  progressionRef.current = progression;
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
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
      (Object.keys(pointerHandledArrowRef.current) as ArrowKeyId[]).forEach((k) => {
        pointerHandledArrowRef.current[k] = false;
        lastPointerArrowAtRef.current[k] = 0;
        const tid = arrowResetTimersRef.current[k];
        if (tid !== null) {
          window.clearTimeout(tid);
          arrowResetTimersRef.current[k] = null;
        }
      });
    }
  }, [hud.phase]);

  useEffect(() => {
    return () => {
      (Object.keys(arrowResetTimersRef.current) as ArrowKeyId[]).forEach((k) => {
        const tid = arrowResetTimersRef.current[k];
        if (tid !== null) {
          window.clearTimeout(tid);
          arrowResetTimersRef.current[k] = null;
        }
      });
      if (shareTimeoutRef.current !== null) {
        window.clearTimeout(shareTimeoutRef.current);
        shareTimeoutRef.current = null;
      }
    };
  }, []);

  // Unlock Web Audio on the very first user gesture, even before the 3D chunk finishes loading
  useEffect(() => {
    const unlockOnGesture = () => {
      soundManager.unlock();
    };
    window.addEventListener('pointerdown', unlockOnGesture, { capture: true, passive: true });
    window.addEventListener('keydown', unlockOnGesture, { capture: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlockOnGesture, { capture: true });
      window.removeEventListener('keydown', unlockOnGesture, { capture: true });
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!autoQualityToast) return;
    const id = window.setTimeout(() => setAutoQualityToast(false), 5000);
    return () => window.clearTimeout(id);
  }, [autoQualityToast]);

  useEffect(() => {
    return onStorageFallback((msg) => {
      setStorageNotice(msg);
    });
  }, []);

  useEffect(() => {
    if (!storageNotice) return;
    const id = window.setTimeout(() => setStorageNotice(null), 6500);
    return () => window.clearTimeout(id);
  }, [storageNotice]);

  useEffect(() => {
    if (!recoveryToast) return;
    const id = window.setTimeout(() => setRecoveryToast(null), 6000);
    return () => window.clearTimeout(id);
  }, [recoveryToast]);

  // Recover any mid-run checkpoint from an unexpected tab close / mobile kill (Bug #2)
  useEffect(() => {
    const recovered = recoverPendingRun(progressionRef.current, new Date(), {
      tabId: getTabId(),
    });
    if (recovered) {
      progressionRef.current = recovered.nextState;
      setProgression(recovered.nextState);
      if (recovered.recoveredCoins > 0 || recovered.recoveredDistance >= 5) {
        setRecoveryToast(
          `Recovered +${recovered.recoveredCoins} Orbs (${recovered.recoveredDistance}m) from interrupted run · Distance bonus coins excluded`
        );
      }
    }
    soundManager.setHapticsEnabled(settingsRef.current.hapticsEnabled);

    const handleStorageSync = (e: StorageEvent) => {
      if (e.storageArea && e.storageArea !== window.localStorage) return;
      if (e.key === PROGRESSION_STORAGE_KEY || e.key === null) {
        syncExternalStorageEvent(e.key, e.newValue);
        const latest = loadProgression();
        progressionRef.current = latest;
        setProgression(latest);
      }
    };
    window.addEventListener('storage', handleStorageSync);
    return () => {
      window.removeEventListener('storage', handleStorageSync);
    };
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let active = true;
    let mountedEngine: RunnerEngine | null = null;

    void import('./game/RunnerEngine')
      .then(({ RunnerEngine: EngineCtor }) => {
        if (!active || !mountRef.current) return;

        let engine: RunnerEngine;
        try {
          engine = new EngineCtor(container, (snapshot) => {
            setHud(snapshot);
          });
        } catch (err) {
          console.error('3D station initialization failed:', err);
          setEngineError('WebGL 3D graphics are unavailable in this browser.');
          return;
        }

        engine.setRunCallbacks({
          onRunComplete: (summary) => {
            if (summary.runId && isRunSettled(summary.runId)) {
              const latest = loadProgression();
              progressionRef.current = latest;
              setProgression(latest);
              return;
            }
            const latestBase = loadProgression();
            const next = recordRunCompletion(latestBase, summary);
            progressionRef.current = next;
            setProgression(next);
            if (summary.score > 0 && !summary.aborted) {
              const today = getTodayDateKey();
              const challengeDate = summary.dailyChallengeDate || today;
              void defaultLeaderboardProvider.submit({
                playerName: 'Bellwood Runner',
                score: summary.score,
                distance: summary.distance,
                hero: summary.hero,
                date: today,
                mode: summary.dailyChallenge ? 'daily' : 'standard',
                ...(summary.dailyChallenge ? { challengeDate } : {}),
              });
            }
          },
          onBoostersConsumed: (used) => {
            const prev = progressionRef.current;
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
            progressionRef.current = next;
            saveProgression(next);
            setProgression(next);
          },
          onPlayerAction: (action) => {
            const cur = tutorialRef.current;
            if (cur.completed) return;
            if (cur.step === 0 && action === 'lane') {
              setTutorialStep(1);
            } else if (cur.step === 1 && action === 'jump') {
              setTutorialStep(2);
            } else if (cur.step === 2 && action === 'slide') {
              const next = markTutorialCompleted(progressionRef.current);
              progressionRef.current = next;
              setProgression(next);
            }
          },
          onAutoQualitySwitch: () => {
            const next: GameSettings = { ...settingsRef.current, quality: 'low' };
            settingsRef.current = next;
            saveSettings(next);
            setSettings(next);
            setAutoQualityToast(true);
          },
        });

        const currentProg = progressionRef.current;
        const currentSettings = settingsRef.current;
        engine.setQuality(currentSettings.quality);
        engine.setSwipeEnabled(currentSettings.controlMode !== 'arrows');
        engine.setControlTuning({
          swipeSensitivity: currentSettings.swipeSensitivity,
          inputBufferMs: currentSettings.inputBufferMs,
        });
        engine.setColorblindMode(currentSettings.colorblindMode);
        engine.syncLoadout({
          equippedHero: currentProg.equippedHero,
          upgrades: currentProg.upgrades,
          armedBoosters: currentProg.armedBoosters,
          equippedCosmetics: currentProg.equippedCosmetics,
          bestScore: currentProg.bestScore,
          bestDistance: currentProg.bestDistance,
        });
        engine.setLobbyPreviewForm(currentProg.equippedHero, true);

        mountedEngine = engine;
        engineRef.current = engine;
        setBootAntialias(engine.getBootAntialias());
        setEngineError(null);
        setEngineReady(true);

        if (pendingDailyStartRef.current) {
          pendingDailyStartRef.current = false;
          pendingStartRef.current = false;
          engine.startRun({ dailyChallenge: true, dateKey: getTodayDateKey() });
        } else if (pendingStartRef.current) {
          pendingStartRef.current = false;
          engine.startRun();
        }
      })
      .catch((err) => {
        if (!active) return;
        console.error('Failed to load 3D engine:', err);
        setEngineError('Failed to load the 3D station. Please reload and try again.');
      });

    return () => {
      active = false;
      mountedEngine?.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.syncLoadout({
      equippedHero: progression.equippedHero,
      upgrades: progression.upgrades,
      armedBoosters: progression.armedBoosters,
      equippedCosmetics: progression.equippedCosmetics,
      bestScore: progression.bestScore,
      bestDistance: progression.bestDistance,
    });
  }, [
    progression.equippedHero,
    progression.upgrades,
    progression.armedBoosters,
    progression.equippedCosmetics,
    progression.bestScore,
    progression.bestDistance,
  ]);

  useEffect(() => {
    engineRef.current?.setUiBlocked(
      shopOpen ||
        missionsOpen ||
        loadoutOpen ||
        settingsOpen ||
        achievementsOpen ||
        bestRunsOpen ||
        welcomeOpen
    );
  }, [
    shopOpen,
    missionsOpen,
    loadoutOpen,
    settingsOpen,
    achievementsOpen,
    bestRunsOpen,
    welcomeOpen,
    engineReady,
  ]);

  const handleUpdateSettings = useCallback((next: GameSettings) => {
    setSettings(next);
    saveSettings(next);
    soundManager.setMusicVolume(next.musicVolume);
    soundManager.setSfxVolume(next.sfxVolume);
    soundManager.setHapticsEnabled(next.hapticsEnabled);
    engineRef.current?.setQuality(next.quality);
    engineRef.current?.setSwipeEnabled(next.controlMode !== 'arrows');
    engineRef.current?.setControlTuning({
      swipeSensitivity: next.swipeSensitivity,
      inputBufferMs: next.inputBufferMs,
    });
    engineRef.current?.setColorblindMode(next.colorblindMode);
  }, []);

  const getDebugStats = useCallback((): EngineDebugStats | null => {
    return engineRef.current?.getDebugStats() ?? null;
  }, []);

  const closeAllModals = useCallback(() => {
    setShopOpen(false);
    setMissionsOpen(false);
    setLoadoutOpen(false);
    setSettingsOpen(false);
    setAchievementsOpen(false);
    setBestRunsOpen(false);
    setWelcomeOpen(false);
  }, []);

  const handleStart = useCallback(() => {
    soundManager.unlock();
    closeAllModals();
    setShareCopied(false);
    setTutorialStep(0);
    if (engineRef.current) {
      engineRef.current.startRun({ dailyChallenge: false });
    } else {
      pendingDailyStartRef.current = false;
      pendingStartRef.current = true;
    }
  }, [closeAllModals]);

  const handleDailyStart = useCallback(() => {
    soundManager.unlock();
    closeAllModals();
    setShareCopied(false);
    setTutorialStep(0);
    if (engineRef.current) {
      engineRef.current.startRun({ dailyChallenge: true, dateKey: getTodayDateKey() });
    } else {
      pendingStartRef.current = false;
      pendingDailyStartRef.current = true;
    }
  }, [closeAllModals]);

  const handleRestartCurrentMode = useCallback(() => {
    if (hud.dailyChallenge) {
      handleDailyStart();
    } else {
      handleStart();
    }
  }, [hud.dailyChallenge, handleDailyStart, handleStart]);

  const handlePauseToggle = useCallback(() => {
    soundManager.unlock();
    setSettingsOpen(false);
    engineRef.current?.togglePause();
  }, []);

  const handleReturnTitle = useCallback(() => {
    soundManager.unlock();
    closeAllModals();
    setShareCopied(false);
    engineRef.current?.returnToTitle();
  }, [closeAllModals]);

  // Bug #1 fix: deduct revive cost BEFORE calling engine.reviveRun(), using engine's authoritative cost
  const handleRevive = useCallback(() => {
    soundManager.unlock();
    const engine = engineRef.current;
    if (!engine || !engine.canRevive()) return;
    const cost = engine.getReviveCost();
    const prev = progressionRef.current;
    const next = recordRevivePurchase(prev, cost);
    if (!next) return;
    const revived = engine.reviveRun();
    if (!revived) {
      progressionRef.current = prev;
      saveProgression(prev);
      setProgression(prev);
      return;
    }
    progressionRef.current = next;
    setProgression(next);
  }, []);

  const handleDeclineRevive = useCallback(() => {
    soundManager.unlock();
    engineRef.current?.declineRevive();
  }, []);

  useAccessibleModal(hud.phase === 'paused' && !settingsOpen, pauseModalRef, handlePauseToggle);
  useAccessibleModal(hud.phase === 'revivePrompt', reviveModalRef);
  useAccessibleModal(hud.phase === 'gameover', gameOverModalRef, handleReturnTitle);

  const handleToggleMute = useCallback(() => {
    const next = soundManager.toggleMute();
    setMuted(next);
  }, []);

  const handleClaimDailyStreak = useCallback(() => {
    soundManager.unlock();
    const next = claimDailyStreak(progressionRef.current);
    if (!next) {
      const latest = loadProgression();
      progressionRef.current = latest;
      setProgression(latest);
      return;
    }
    progressionRef.current = next;
    setProgression(next);
    soundManager.playReward();
  }, []);

  const handleSkipTutorial = useCallback(() => {
    soundManager.unlock();
    const next = markTutorialCompleted(progressionRef.current);
    progressionRef.current = next;
    setProgression(next);
  }, []);

  const handlePreviewOrSelectHero = useCallback((form: HeroForm) => {
    soundManager.unlock();
    const prev = progressionRef.current;
    const isUnlocked = prev.unlockedHeroes.includes(form);
    if (isUnlocked && prev.equippedHero !== form) {
      const next: ProgressionState = { ...prev, equippedHero: form };
      progressionRef.current = next;
      saveProgression(next);
      setProgression(next);
    }
    engineRef.current?.setLobbyPreviewForm(form);
  }, []);

  const handlePreviewOnly = useCallback((form: HeroForm) => {
    soundManager.unlock();
    engineRef.current?.setLobbyPreviewForm(form);
  }, []);

  const handleBuyOrEquipHero = useCallback((form: HeroForm) => {
    soundManager.unlock();
    const entry = HERO_CATALOG.find((h) => h.id === form);
    if (!entry) return;

    const prev = progressionRef.current;
    if (prev.unlockedHeroes.includes(form)) {
      const next: ProgressionState = { ...prev, equippedHero: form };
      progressionRef.current = next;
      saveProgression(next);
      setProgression(next);
      engineRef.current?.setLobbyPreviewForm(form);
      soundManager.play('lane', 1.15);
      return;
    }
    if (prev.coins < entry.price) return;

    const next: ProgressionState = {
      ...prev,
      coins: prev.coins - entry.price,
      unlockedHeroes: [...prev.unlockedHeroes, form],
      equippedHero: form,
    };
    progressionRef.current = next;
    saveProgression(next);
    setProgression(next);
    engineRef.current?.setLobbyPreviewForm(form);
    soundManager.playPurchase();
  }, []);

  const handleUpgradePowerUp = useCallback((kind: PowerUpUpgradeKind) => {
    soundManager.unlock();
    const prev = progressionRef.current;
    const level = prev.upgrades[kind];
    if (level >= MAX_UPGRADE_LEVEL) return;
    const cost = UPGRADE_COSTS[level];
    if (prev.coins < cost) return;

    const next: ProgressionState = {
      ...prev,
      coins: prev.coins - cost,
      upgrades: {
        ...prev.upgrades,
        [kind]: level + 1,
      },
    };
    progressionRef.current = next;
    saveProgression(next);
    setProgression(next);
    soundManager.playPurchase();
  }, []);

  const handleBuyBooster = useCallback((kind: BoosterKind) => {
    soundManager.unlock();
    const meta = BOOSTER_CATALOG[kind];
    const prev = progressionRef.current;
    if (prev.coins < meta.price) return;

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
    progressionRef.current = next;
    saveProgression(next);
    setProgression(next);
    soundManager.playPurchase();
  }, []);

  const handleToggleArmBooster = useCallback((kind: BoosterKind) => {
    soundManager.unlock();
    const prev = progressionRef.current;
    if (prev.boosters[kind] <= 0) return;

    const next: ProgressionState = {
      ...prev,
      armedBoosters: {
        ...prev.armedBoosters,
        [kind]: !prev.armedBoosters[kind],
      },
    };
    progressionRef.current = next;
    saveProgression(next);
    setProgression(next);
    soundManager.play('lane');
  }, []);

  const handleClaimMission = useCallback((missionId: DailyMission['id']) => {
    soundManager.unlock();
    const next = applyMissionClaim(progressionRef.current, missionId);
    if (!next) return;
    progressionRef.current = next;
    setProgression(next);
    soundManager.playReward();
  }, []);

  const handleClaimAchievement = useCallback((id: AchievementId) => {
    soundManager.unlock();
    const next = claimAchievement(progressionRef.current, id);
    if (!next) return;
    progressionRef.current = next;
    setProgression(next);
    soundManager.playReward();
  }, []);

  const handleClaimWelcomeBonus = useCallback(() => {
    soundManager.unlock();
    const next = claimWelcomeBonus(progressionRef.current);
    if (!next) {
      const latest = loadProgression();
      progressionRef.current = latest;
      setProgression(latest);
      return;
    }
    progressionRef.current = next;
    setProgression(next);
    soundManager.playReward();
  }, []);

  const handleBuyOrEquipCosmetic = useCallback((id: CosmeticId) => {
    soundManager.unlock();
    const wasUnlocked = progressionRef.current.unlockedCosmetics.includes(id);
    const next = purchaseCosmetic(progressionRef.current, id);
    if (!next) return;
    progressionRef.current = next;
    setProgression(next);
    if (wasUnlocked) {
      soundManager.play('lane', 1.15);
    } else {
      soundManager.playPurchase();
    }
  }, []);

  const handleShareScore = useCallback(async () => {
    const shareText = `I ran ${hud.distance.toLocaleString()}m and scored ${hud.score.toLocaleString()} in Ben 10 Run! Can you beat me?`;
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share({
          title: 'Ben 10 Run',
          text: shareText,
          url: window.location.href,
        });
        return;
      }
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText);
        setShareCopied(true);
        if (shareTimeoutRef.current !== null) {
          window.clearTimeout(shareTimeoutRef.current);
        }
        shareTimeoutRef.current = window.setTimeout(() => {
          shareTimeoutRef.current = null;
          setShareCopied(false);
        }, 2200);
      }
    } catch {
      // User dismissed share sheet or clipboard unavailable
    }
  }, [hud.distance, hud.score]);

  const openShop = useCallback(
    (tab: ShopTab = 'heroes') => {
      soundManager.unlock();
      closeAllModals();
      setShopTab(tab);
      setShopOpen(true);
    },
    [closeAllModals]
  );

  const openMissions = useCallback(() => {
    soundManager.unlock();
    closeAllModals();
    setMissionsOpen(true);
  }, [closeAllModals]);

  const openLoadout = useCallback(() => {
    soundManager.unlock();
    closeAllModals();
    setLoadoutOpen(true);
  }, [closeAllModals]);

  const openSettings = useCallback(() => {
    soundManager.unlock();
    closeAllModals();
    setSettingsOpen(true);
  }, [closeAllModals]);

  const openAchievements = useCallback(() => {
    soundManager.unlock();
    closeAllModals();
    setAchievementsOpen(true);
  }, [closeAllModals]);

  const openBestRuns = useCallback(() => {
    soundManager.unlock();
    closeAllModals();
    setBestRunsOpen(true);
  }, [closeAllModals]);

  const openWelcome = useCallback(() => {
    soundManager.unlock();
    closeAllModals();
    setWelcomeOpen(true);
  }, [closeAllModals]);

  const closeShop = useCallback(() => {
    setShopOpen(false);
    engineRef.current?.setLobbyPreviewForm(progressionRef.current.equippedHero, true);
  }, []);

  const closeLoadout = useCallback(() => {
    setLoadoutOpen(false);
    engineRef.current?.setLobbyPreviewForm(progressionRef.current.equippedHero, true);
  }, []);

  const closeSettings = useCallback(() => {
    setSettingsOpen(false);
  }, []);

  const closeMissions = useCallback(() => {
    setMissionsOpen(false);
  }, []);

  const closeAchievements = useCallback(() => {
    setAchievementsOpen(false);
  }, []);

  const closeBestRuns = useCallback(() => {
    setBestRunsOpen(false);
  }, []);

  const closeWelcome = useCallback(() => {
    setWelcomeOpen(false);
  }, []);

  const triggerArrowAction = useCallback(
    (key: ArrowKeyId, action: () => void, fromPointerDown: boolean) => {
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      if (fromPointerDown) {
        const existingTimer = arrowResetTimersRef.current[key];
        if (existingTimer !== null) {
          window.clearTimeout(existingTimer);
          arrowResetTimersRef.current[key] = null;
        }
        pointerHandledArrowRef.current[key] = true;
        lastPointerArrowAtRef.current[key] = now;
        soundManager.unlock();
        setPressedArrows((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
        action();
      } else {
        const recentPointer =
          pointerHandledArrowRef.current[key] || now - lastPointerArrowAtRef.current[key] < 450;
        if (recentPointer) {
          pointerHandledArrowRef.current[key] = false;
          lastPointerArrowAtRef.current[key] = 0;
          const existingTimer = arrowResetTimersRef.current[key];
          if (existingTimer !== null) {
            window.clearTimeout(existingTimer);
            arrowResetTimersRef.current[key] = null;
          }
          return;
        }
        soundManager.unlock();
        action();
      }
    },
    []
  );

  const releaseArrowVisual = useCallback((key: ArrowKeyId) => {
    setPressedArrows((prev) => (!prev[key] ? prev : { ...prev, [key]: false }));
    if (pointerHandledArrowRef.current[key]) {
      lastPointerArrowAtRef.current[key] =
        typeof performance !== 'undefined' ? performance.now() : Date.now();
      const existingTimer = arrowResetTimersRef.current[key];
      if (existingTimer !== null) {
        window.clearTimeout(existingTimer);
      }
      arrowResetTimersRef.current[key] = window.setTimeout(() => {
        pointerHandledArrowRef.current[key] = false;
        arrowResetTimersRef.current[key] = null;
      }, 450);
    }
  }, []);

  const formMeta = FORM_LABELS[hud.form];
  const equippedMeta = FORM_LABELS[progression.equippedHero];
  const isPermGhostfreak = hud.form === 'ghostfreak' && hud.formPermanent;
  const formProgressPct = isPermGhostfreak
    ? hud.ghostPhaseActive
      ? Math.max(0, Math.min(100, (hud.ghostPhaseTimer / hud.ghostPhaseDuration) * 100))
      : hud.ghostPhaseCooldown > 0
        ? Math.max(
            0,
            Math.min(100, (1 - hud.ghostPhaseCooldown / hud.ghostPhaseCooldownDuration) * 100)
          )
        : 100
    : hud.formPermanent
      ? 100
      : hud.form !== 'ben'
        ? Math.max(0, Math.min(100, (hud.formTimer / hud.formDuration) * 100))
        : 0;
  const formStatusLabel = isPermGhostfreak
    ? hud.ghostPhaseActive
      ? `Phase ${hud.ghostPhaseTimer.toFixed(1)}s`
      : hud.ghostPhaseCooldown > 0
        ? `Charge ${hud.ghostPhaseCooldown.toFixed(1)}s`
        : 'Phase Ready'
    : hud.formPermanent
      ? 'Equipped'
      : `${hud.formTimer.toFixed(1)}s`;
  const formBarColor =
    isPermGhostfreak && hud.ghostPhaseCooldown > 0 && !hud.ghostPhaseActive
      ? '#64748b'
      : formMeta.accent;

  const levelInfo = useMemo(() => getLevelInfo(progression.xp), [progression.xp]);
  const streakStatus = useMemo(() => getDailyStreakStatus(progression), [progression]);
  const welcomeStatus = useMemo(() => getWelcomeBonusStatus(progression), [progression]);
  const armedBoostersCount =
    (progression.armedBoosters.headstart ? 1 : 0) +
    (progression.armedBoosters.startShield ? 1 : 0);
  const claimableMissionsCount = useMemo(
    () => progression.missions.filter((m) => !m.claimed && m.progress >= m.target).length,
    [progression.missions]
  );
  const claimableAchievementsCount = useMemo(
    () => getClaimableAchievementsCount(progression),
    [progression]
  );
  const completedMissionsCount = useMemo(
    () => progression.missions.filter((m) => m.progress >= m.target).length,
    [progression.missions]
  );

  const splitBtnSize =
    settings.buttonScale === 'compact'
      ? 'w-12 h-12 sm:w-14 sm:h-14'
      : settings.buttonScale === 'large'
        ? 'w-16 h-16 [@media(min-height:520px)]:w-[74px] [@media(min-height:520px)]:h-[74px] [@media(min-height:520px)]:sm:w-20 [@media(min-height:520px)]:sm:h-20'
        : 'w-14 h-14 [@media(min-height:520px)]:w-16 [@media(min-height:520px)]:h-16 [@media(min-height:520px)]:sm:w-[72px] [@media(min-height:520px)]:sm:h-[72px]';
  const oneHandBtnSize =
    settings.buttonScale === 'compact'
      ? 'w-11 h-11 sm:w-13 sm:h-13'
      : settings.buttonScale === 'large'
        ? 'w-14 h-14 [@media(min-height:520px)]:w-16 [@media(min-height:520px)]:h-16 [@media(min-height:520px)]:sm:w-[72px] [@media(min-height:520px)]:sm:h-[72px]'
        : 'w-12 h-12 [@media(min-height:520px)]:w-14 [@media(min-height:520px)]:h-14 [@media(min-height:520px)]:sm:w-16 [@media(min-height:520px)]:sm:h-16';

  const activePowerUps: {
    kind: PowerUpKind | 'turbo';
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
  if (hud.jumpShoesTimer > 0) {
    activePowerUps.push({
      kind: 'jump_shoes',
      timer: hud.jumpShoesTimer,
      duration: hud.jumpShoesDuration,
    });
  }
  if (hud.timeSlowTimer > 0) {
    activePowerUps.push({
      kind: 'time_slow',
      timer: hud.timeSlowTimer,
      duration: hud.timeSlowDuration,
    });
  }
  if (hud.hoverboardTimer > 0) {
    activePowerUps.push({
      kind: 'hoverboard',
      timer: hud.hoverboardTimer,
      duration: hud.hoverboardDuration,
    });
  }
  if (hud.laserBlasterTimer > 0) {
    activePowerUps.push({
      kind: 'laser_blaster',
      timer: hud.laserBlasterTimer,
      duration: hud.laserBlasterDuration,
    });
  }
  if (hud.turboTimer > 0) {
    activePowerUps.push({ kind: 'turbo', timer: hud.turboTimer, duration: hud.turboDuration });
  }

  const renderHudNotifications = (compactId: string) => {
    if (!hud.recentPickup && !hud.hudNotice) return null;
    const isCompact = compactId === 'mob';
    return (
      <div className="pointer-events-none flex flex-nowrap sm:flex-wrap items-center justify-center gap-1 max-w-full overflow-hidden">
        <AnimatePresence mode="wait">
          {hud.recentPickup && (
            <motion.div
              key={`${compactId}-pickup-${hud.recentPickup.id}`}
              initial={{ opacity: 0, y: -4, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -3, scale: 0.96 }}
              transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none inline-flex items-center gap-1 bg-[#081018]/74 backdrop-blur-[2px] border rounded-md sm:rounded-lg px-1.5 py-0.5 sm:px-2.5 sm:py-1 shadow-sm max-w-full min-w-0 shrink"
              style={{ borderColor: `${POWERUP_META[hud.recentPickup.kind].accent}55` }}
            >
              <AnimatedIcon
                name={POWERUP_META[hud.recentPickup.kind].icon}
                alt={POWERUP_META[hud.recentPickup.kind].label}
                lazy
                className="w-3 h-3 sm:w-4 sm:h-4 shrink-0 object-contain"
              />
              <div className="flex items-center gap-1 text-[9.5px] sm:text-xs leading-none sm:leading-tight whitespace-nowrap min-w-0">
                <span
                  className="font-display font-bold truncate"
                  style={{ color: POWERUP_META[hud.recentPickup.kind].accent }}
                >
                  {isCompact
                    ? POWERUP_META[hud.recentPickup.kind].shortLabel
                    : POWERUP_META[hud.recentPickup.kind].label}
                </span>
                {(!isCompact || !hud.hudNotice) && (
                  <>
                    <span aria-hidden="true" className="text-slate-500">
                      ·
                    </span>
                    <span className="text-[9.5px] sm:text-[11px] font-medium text-slate-200 truncate">
                      {hud.recentPickup.extended
                        ? 'Refreshed'
                        : POWERUP_META[hud.recentPickup.kind].desc}
                    </span>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {hud.hudNotice && (
            <motion.div
              key={`${compactId}-notice-${hud.hudNotice.id}`}
              initial={{ opacity: 0, y: -4, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -3, scale: 0.96 }}
              transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none inline-flex items-center gap-1 sm:gap-1.5 bg-[#081018]/74 backdrop-blur-[2px] border rounded-md sm:rounded-lg px-1.5 py-0.5 sm:px-2.5 sm:py-1 shadow-sm max-w-full min-w-0 shrink"
              style={{ borderColor: `${hud.hudNotice.accent}55` }}
            >
              {hud.hudNotice.text.includes('MYSTERY') ? (
                <MysteryBoxSvg className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              ) : hud.hudNotice.text.startsWith('ZONE ') ? (
                <img
                  src={ZONE_SVGS[hud.zoneIndex % ZONE_SVGS.length]}
                  alt=""
                  aria-hidden="true"
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 object-contain"
                />
              ) : hud.hudNotice.text.includes('DEFEATED') ||
                hud.hudNotice.text.includes('INCOMING') ||
                hud.hudNotice.text.includes('DANGER!') ? (
                <img
                  src={BOSS_SVGS[hud.bossKind]}
                  alt=""
                  aria-hidden="true"
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 object-contain"
                />
              ) : hud.hudNotice.text.includes('ORB RUSH') ? (
                <AnimatedIcon
                  name="orb"
                  alt=""
                  lazy={false}
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 object-contain"
                />
              ) : hud.hudNotice.text.includes('HEADSTART') ? (
                <AnimatedIcon
                  name="headstart"
                  alt=""
                  lazy={false}
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 object-contain"
                />
              ) : hud.hudNotice.text.includes('SHIELD') || hud.hudNotice.text.includes('REVIVED') ? (
                <AnimatedIcon
                  name="shield"
                  alt=""
                  lazy={false}
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 object-contain"
                />
              ) : hud.hudNotice.text.includes('TURBO') ? (
                <AnimatedIcon
                  name="speed"
                  alt=""
                  lazy={false}
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 object-contain"
                />
              ) : hud.hudNotice.text.includes('SURGE') || hud.hudNotice.text.includes('TIMEOUT') ? (
                <AnimatedIcon
                  name="sparkle"
                  alt=""
                  lazy={false}
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 object-contain"
                />
              ) : (
                <AnimatedIcon
                  name="omnitrix"
                  alt=""
                  lazy={false}
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 object-contain"
                />
              )}
              <span
                className="font-display text-[9.5px] sm:text-xs font-bold tracking-wide sm:tracking-wider uppercase leading-none sm:leading-tight whitespace-nowrap truncate"
                style={{ color: hud.hudNotice.accent }}
              >
                {hud.hudNotice.text}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  const renderHazardWarning = (slotId: string, visibilityClass = 'inline-flex') => {
    const active = hud.trainWarningLane !== null || hud.bossActive;
    const laneNames = ['Left', 'Center', 'Right'] as const;
    const dangerSummary = hud.bossActive
      ? hud.bossFiring
        ? `${hud.bossName} firing`
        : `${hud.bossName} targeting lanes`
      : hud.trainWarningLane !== null
        ? `Express train incoming in ${laneNames[hud.trainWarningLane]} lane`
        : '';

    return (
      <AnimatePresence>
        {active && (
          <motion.div
            key={`${slotId}-${hud.bossActive ? 'boss-warn' : 'train-warn'}`}
            initial={{ opacity: 0, y: -4, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.96 }}
            transition={{ duration: 0.14 }}
            role="status"
            aria-live="assertive"
            aria-label={dangerSummary}
            className={`${visibilityClass} pointer-events-none items-center gap-1.5 sm:gap-2 w-auto max-w-full rounded-lg px-2 sm:px-2.5 py-1 shadow-lg border backdrop-blur-xs ${
              settings.colorblindMode
                ? 'bg-[#1a1106]/88 border-orange-400/85'
                : 'bg-[#1a0b0e]/88 border-red-500/75'
            }`}
          >
            <img
              src={hud.bossActive ? BOSS_SVGS[hud.bossKind] : TRAIN_FRONT_SVG}
              alt=""
              aria-hidden="true"
              className="w-4 h-4 sm:w-5 sm:h-5 shrink-0 object-contain"
            />
            <span
              className={`font-display text-[10px] sm:text-[11px] font-bold uppercase tracking-wider whitespace-nowrap ${
                settings.colorblindMode ? 'text-orange-300' : 'text-red-300'
              }`}
            >
              {hud.bossActive
                ? hud.bossFiring
                  ? 'LASER FIRE!'
                  : hud.bossName
                : 'EXPRESS'}
            </span>
            <div className="flex items-center gap-1 text-[10px] font-display font-bold leading-none shrink-0">
              {([0, 1, 2] as const).map((laneIdx) => {
                const danger = hud.bossActive
                  ? hud.bossWarningLanes[laneIdx]
                  : hud.trainWarningLane === laneIdx;
                const shortLabel = laneIdx === 0 ? 'L' : laneIdx === 1 ? 'C' : 'R';
                return (
                  <span
                    key={laneIdx}
                    className={`inline-flex items-center justify-center min-w-[24px] sm:min-w-[28px] px-1 py-0.5 rounded border ${
                      settings.colorblindMode
                        ? danger
                          ? 'bg-orange-500/40 border-orange-400 text-orange-100'
                          : 'bg-sky-500/20 border-sky-400/60 text-sky-100'
                        : danger
                          ? 'bg-red-500/40 border-red-400 text-red-50'
                          : 'bg-emerald-500/18 border-emerald-400/45 text-emerald-200'
                    }`}
                  >
                    {danger
                      ? `▲${shortLabel}`
                      : settings.colorblindMode
                        ? `●${shortLabel}`
                        : shortLabel}
                  </span>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  };

  return (
    <MotionConfig reducedMotion="user">
    <div className="relative w-screen h-[100dvh] overflow-hidden bg-[#070d12] text-slate-100 touch-none select-none">
      <div className="fixed top-2.5 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center gap-1.5 w-max max-w-[92vw] pointer-events-none">
        <OfflineIndicator inline />
        {autoQualityToast && (
          <div
            role="status"
            aria-live="polite"
            data-no-swipe
            className="pointer-events-auto flex items-center gap-2 rounded-xl bg-[#0a131c]/96 border border-sky-400/55 px-3.5 py-2 text-xs font-semibold text-sky-200 shadow-2xl max-w-full"
          >
            <span>Switched to Low graphics for smoother play</span>
            <button
              type="button"
              onClick={() => setAutoQualityToast(false)}
              aria-label="Dismiss graphics notice"
              className="min-h-[34px] px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer shrink-0"
            >
              OK
            </button>
          </div>
        )}
        {recoveryToast && (
          <div
            role="status"
            aria-live="polite"
            data-no-swipe
            className="pointer-events-auto flex items-center gap-2 rounded-xl bg-[#0d2216]/96 border border-[#39e600]/60 px-3.5 py-2 text-xs font-semibold text-[#84ff4d] shadow-2xl max-w-full"
          >
            <span>{recoveryToast}</span>
            <button
              type="button"
              onClick={() => setRecoveryToast(null)}
              aria-label="Dismiss recovery notice"
              className="min-h-[34px] px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer shrink-0"
            >
              OK
            </button>
          </div>
        )}
        {storageNotice && (
          <div
            role="status"
            aria-live="polite"
            data-no-swipe
            className="pointer-events-auto flex items-center gap-2 rounded-xl bg-[#1f1708]/96 border border-amber-400/65 px-3.5 py-2 text-xs font-semibold text-amber-200 shadow-2xl max-w-full"
          >
            <span>{storageNotice}</span>
            <button
              type="button"
              onClick={() => setStorageNotice(null)}
              aria-label="Dismiss storage notice"
              className="min-h-[34px] px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer shrink-0"
            >
              OK
            </button>
          </div>
        )}
      </div>
      <PWAUpdateToast />
      {debugEnabled && <DebugOverlay getStats={getDebugStats} />}
      {/* Isolated WebGL Viewport */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full touch-none" />
      {!engineReady && (
        <div className="pointer-events-none absolute inset-0 z-0 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_center,#10251c_0%,#070d12_68%)] px-6 text-center">
          {engineError ? (
            <div className="max-w-sm rounded-2xl border border-amber-400/35 bg-[#091218]/90 px-5 py-4 text-sm text-amber-100 shadow-[0_12px_32px_rgba(0,0,0,0.45)]">
              <p className="font-display text-xs uppercase tracking-[0.18em] text-amber-300">
                3D Renderer Unavailable
              </p>
              <p className="mt-1.5 text-slate-200">{engineError}</p>
            </div>
          ) : (
            <>
              <div className="relative w-16 h-16 flex items-center justify-center">
                <div className="absolute inset-0 rounded-full border-4 border-[#39e600]/25 border-t-[#39e600] animate-spin shadow-[0_0_24px_rgba(57,230,0,0.3)]" />
                <img
                  src={`${import.meta.env.BASE_URL}icon.svg`}
                  alt=""
                  aria-hidden="true"
                  className="w-9 h-9 object-contain"
                />
              </div>
              <p className="mt-3 font-display text-xs uppercase tracking-[0.2em] text-[#84ff4d]/85">
                Charging 3D Station...
              </p>
            </>
          )}
        </div>
      )}

      {/* SUBWAY STATION WAITING LOBBY (HOME SCREEN - CENTER 3D HERO UNOBSTRUCTED) */}
      <AnimatePresence>
        {hud.phase === 'title' && (
          <motion.div
            key="title-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            className="absolute inset-0 z-10 flex flex-col justify-between p-3.5 sm:p-6 md:p-7 pointer-events-none bg-gradient-to-b from-[#060c12]/78 via-transparent to-[#060c12]/88"
          >
            {/* Top Header: Title + Unboxed Stat Strip + Coin Wallet + Settings/Mute */}
            <div className="flex items-start justify-between gap-2 sm:gap-4">
              <motion.div
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
                className="flex-1 max-w-md pointer-events-auto min-w-0"
              >
                <div className="flex items-center gap-1.5 sm:gap-3 animate-title-float min-w-0">
                  <AnimatedIcon
                    name="omnitrix"
                    alt="Omnitrix Core"
                    lazy={false}
                    className="w-9 h-9 sm:w-14 sm:h-14 shrink-0 object-contain drop-shadow-[0_4px_14px_rgba(57,230,0,0.45)]"
                  />
                  <div className="min-w-0 flex-1 max-w-[138px] sm:max-w-[260px]">
                    <Ben10TitleLockup />
                  </div>
                </div>

                {/* Unboxed Station Telemetry Strip */}
                <div className="mt-1 sm:mt-1.5 flex flex-wrap items-center gap-x-1.5 sm:gap-x-2 gap-y-1 text-[11px] sm:text-xs font-mono-num">
                  <div className="inline-flex items-center gap-2 py-1 pr-1">
                    <span className="font-display font-bold text-[#84ff4d]">
                      Lv.{levelInfo.level}
                    </span>
                    <div className="w-14 sm:w-20 h-1.5 rounded-full bg-slate-800/90 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#39e600] transition-[width] duration-300"
                        style={{ width: `${levelInfo.progressPct}%` }}
                      />
                    </div>
                  </div>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <button
                    type="button"
                    data-no-swipe
                    onClick={openBestRuns}
                    aria-label="Open Top 5 Best Runs"
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-2 rounded-lg hover:bg-white/8 text-amber-300 font-semibold cursor-pointer transition-colors"
                  >
                    <AnimatedIcon
                      name="trophy"
                      alt=""
                      lazy={false}
                      className="w-4 h-4 shrink-0 object-contain"
                    />
                    <span>{hud.bestScore > 0 ? hud.bestScore.toLocaleString() : 'Top 5'}</span>
                  </button>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <button
                    type="button"
                    data-no-swipe
                    onClick={openAchievements}
                    aria-label="Open Achievements"
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-2 rounded-lg hover:bg-white/8 text-slate-200 font-semibold cursor-pointer transition-colors"
                  >
                    <AnimatedIcon
                      name="badge"
                      alt=""
                      lazy={false}
                      className="w-4 h-4 shrink-0 object-contain"
                    />
                    <span className="font-display text-xs">
                      Badges
                      {claimableAchievementsCount > 0 && (
                        <span className="ml-1 text-[#84ff4d] font-mono-num">
                          +{claimableAchievementsCount}
                        </span>
                      )}
                    </span>
                  </button>
                </div>
              </motion.div>

              {/* Top-Right Coin Wallet + Settings + Audio Mute */}
              <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 shrink-0">
                <button
                  type="button"
                  data-no-swipe
                  onClick={() => openShop('heroes')}
                  aria-label="Open shop with Orb Coin balance"
                  className="inline-flex items-center gap-1.5 sm:gap-2 min-h-[44px] px-2.5 sm:px-3.5 rounded-xl bg-[#09121b]/95 hover:bg-[#122431] active:scale-95 border border-[#39e600]/45 text-left transition-transform cursor-pointer"
                >
                  <AnimatedIcon
                    name="orb"
                    alt="Orb Coins"
                    lazy={false}
                    className="w-5 h-5 sm:w-6 sm:h-6 shrink-0 object-contain"
                  />
                  <div className="leading-tight">
                    <div className="font-mono-num text-sm sm:text-base font-bold text-[#84ff4d]">
                      {progression.coins.toLocaleString()}
                    </div>
                    <div className="hidden sm:block text-[9px] uppercase tracking-wider text-slate-400 font-semibold">
                      Orbs
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  data-no-swipe
                  onClick={openSettings}
                  aria-label="Open station settings"
                  className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl bg-[#09121b]/95 hover:bg-[#132230] active:scale-95 border border-white/15 text-slate-200 transition-transform cursor-pointer"
                >
                  <AnimatedIcon
                    name="settings"
                    alt=""
                    lazy={false}
                    className="w-6 h-6 object-contain"
                  />
                </button>

                <button
                  type="button"
                  data-no-swipe
                  onClick={handleToggleMute}
                  aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
                  className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl bg-[#09121b]/95 hover:bg-[#132230] active:scale-95 border border-white/15 text-slate-200 transition-transform cursor-pointer"
                >
                  {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                </button>

                <PWAInstallButton compact />
              </div>
            </div>

            {/* Bottom Station Command Dock (Center 3D Hero Remains Unobstructed) */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.36, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col gap-2 max-w-2xl w-full mx-auto pb-[env(safe-area-inset-bottom,2px)]"
            >
              <div className="hidden [@media(min-height:500px)]:block text-center text-[11px] font-medium tracking-wide text-slate-300/75">
                Drag hero to inspect · Tap to pose
              </div>

              {/* Conditional 7-Day Welcome Supply Pack Card */}
              {!welcomeStatus.completed && welcomeStatus.canClaimToday && welcomeStatus.reward && (
                <div className="pointer-events-auto flex items-center justify-between gap-2.5 rounded-xl bg-[#111e33]/95 border border-sky-400/55 px-3 py-2 shadow-lg">
                  <button
                    type="button"
                    data-no-swipe
                    onClick={openWelcome}
                    className="flex items-center gap-2 min-w-0 text-left cursor-pointer"
                  >
                    <div className="w-8 h-8 rounded-lg bg-[#162d47] border border-sky-400/45 flex items-center justify-center shrink-0">
                      <AnimatedIcon
                        name="gift"
                        alt=""
                        lazy={false}
                        className="w-6 h-6 object-contain"
                      />
                    </div>
                    <div className="min-w-0 leading-tight">
                      <div className="font-display text-xs sm:text-sm font-bold text-white truncate">
                        7-Day Welcome Pack · Day {welcomeStatus.nextDay}/7
                      </div>
                      <div className="text-[11px] text-sky-200/85 truncate">
                        {welcomeStatus.reward.title} · Tap to view calendar
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    data-no-swipe
                    onClick={handleClaimWelcomeBonus}
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-sky-400 hover:bg-sky-300 active:scale-95 text-slate-950 font-display font-bold text-xs sm:text-sm cursor-pointer shrink-0"
                  >
                    <AnimatedIcon name="orb" alt="" lazy={false} className="w-4 h-4 object-contain" />
                    <span>Claim +{welcomeStatus.reward.coins}</span>
                  </button>
                </div>
              )}

              {/* Conditional Daily Login Streak Reward Card */}
              {streakStatus.canClaim && (
                <div className="pointer-events-auto flex items-center justify-between gap-2.5 rounded-xl bg-[#102419]/95 border border-[#39e600]/60 px-3 py-2 shadow-lg">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-[#173624] border border-[#39e600]/45 flex items-center justify-center shrink-0">
                      <AnimatedIcon
                        name="gift"
                        alt=""
                        lazy={false}
                        className="w-6 h-6 object-contain"
                      />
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
                    <AnimatedIcon name="orb" alt="" lazy={false} className="w-4 h-4 object-contain" />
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
                  className="flex items-center justify-between gap-2.5 min-h-[48px] px-3 py-2 rounded-xl bg-[#09121b]/95 hover:bg-[#12202e] active:scale-[0.99] border border-white/15 text-left cursor-pointer sm:flex-1"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <HeroAvatarIcon
                      form={progression.equippedHero}
                      alt={equippedMeta.name}
                      lazy={false}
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
                  <span className="inline-flex items-center gap-1 text-[11px] font-display font-bold text-slate-300 shrink-0">
                    <span>Loadout</span>
                    <ChevronUp className="w-3.5 h-3.5" />
                  </span>
                </button>

                <div className="grid grid-cols-3 sm:flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    data-no-swipe
                    onClick={() => openShop('heroes')}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[48px] px-3 py-2 rounded-xl bg-[#09121b]/95 hover:bg-[#132436] active:scale-95 border border-white/16 text-left transition-transform cursor-pointer"
                  >
                    <AnimatedIcon
                      name="shop"
                      alt="Shop"
                      lazy={false}
                      className="w-5 h-5 sm:w-6 sm:h-6 shrink-0 object-contain"
                    />
                    <span className="font-display text-xs sm:text-sm font-bold text-white">Shop</span>
                  </button>

                  <button
                    type="button"
                    data-no-swipe
                    onClick={openMissions}
                    className={`relative inline-flex items-center justify-center gap-1.5 min-h-[48px] px-3 py-2 rounded-xl active:scale-95 border text-left transition-transform cursor-pointer ${
                      claimableMissionsCount > 0
                        ? 'bg-[#142b1c]/95 hover:bg-[#193623] border-[#39e600]/80'
                        : 'bg-[#09121b]/95 hover:bg-[#132436] border-white/16'
                    }`}
                  >
                    <AnimatedIcon
                      name="mission"
                      alt="Missions"
                      lazy={false}
                      className="w-5 h-5 sm:w-6 sm:h-6 shrink-0 object-contain"
                    />
                    <span className="leading-tight">
                      <span className="block font-display text-xs sm:text-sm font-bold text-white">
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

                  <button
                    type="button"
                    data-no-swipe
                    onClick={handleDailyStart}
                    title={`Play Today's Seeded Daily Challenge (${getTodayDateKey()})`}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[48px] px-3 py-2 rounded-xl bg-[#0d1d2d]/95 hover:bg-[#142d46] active:scale-95 border border-sky-400/55 text-left transition-transform cursor-pointer"
                  >
                    <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-sky-300 shrink-0" />
                    <span className="leading-tight">
                      <span className="block font-display text-xs sm:text-sm font-bold text-sky-200">
                        Daily
                      </span>
                      <span className="block text-[9px] font-mono-num text-sky-300/80">
                        Seeded
                      </span>
                    </span>
                  </button>

                  <motion.button
                    type="button"
                    data-no-swipe
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={handleStart}
                    className="col-span-3 sm:col-span-1 inline-flex items-center justify-center gap-2 px-5 min-h-[52px] py-3 rounded-xl bg-[#39e600] hover:bg-[#52ff1a] text-[#07110a] font-display font-bold text-base sm:text-lg tracking-wide transition-colors cursor-pointer animate-cta-glow whitespace-nowrap shrink-0"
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
        {hud.phase === 'dying' && !reducedMotion && (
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
        onClose={closeLoadout}
        progression={progression}
        previewForm={hud.phase === 'title' ? hud.form : progression.equippedHero}
        onPreviewOrSelectHero={handlePreviewOrSelectHero}
        onBuyOrEquipHero={handleBuyOrEquipHero}
        onToggleArmBooster={handleToggleArmBooster}
        onOpenShop={openShop}
      />

      <SettingsModal
        open={settingsOpen}
        onClose={closeSettings}
        settings={settings}
        bootAntialias={bootAntialias}
        onUpdateSettings={handleUpdateSettings}
      />

      <ShopModal
        open={hud.phase === 'title' && shopOpen}
        activeTab={shopTab}
        onTabChange={setShopTab}
        onClose={closeShop}
        progression={progression}
        previewForm={hud.phase === 'title' ? hud.form : progression.equippedHero}
        onPreviewHero={handlePreviewOnly}
        onBuyOrEquipHero={handleBuyOrEquipHero}
        onUpgradePowerUp={handleUpgradePowerUp}
        onBuyBooster={handleBuyBooster}
        onToggleArmBooster={handleToggleArmBooster}
        onBuyOrEquipCosmetic={handleBuyOrEquipCosmetic}
      />

      <MissionsModal
        open={hud.phase === 'title' && missionsOpen}
        onClose={closeMissions}
        progression={progression}
        onClaimMission={handleClaimMission}
      />

      <WelcomeBonusModal
        open={hud.phase === 'title' && welcomeOpen}
        onClose={closeWelcome}
        progression={progression}
        onClaimWelcomeBonus={handleClaimWelcomeBonus}
      />

      <AchievementsModal
        open={hud.phase === 'title' && achievementsOpen}
        onClose={closeAchievements}
        progression={progression}
        onClaimAchievement={handleClaimAchievement}
      />

      <BestRunsModal
        open={hud.phase === 'title' && bestRunsOpen}
        onClose={closeBestRuns}
        progression={progression}
      />

      {/* ACTIVE GAMEPLAY HUD + TOUCHABLE ON-SCREEN ARROWS */}
      {(hud.phase === 'playing' || hud.phase === 'paused') && (
        <div className="absolute inset-0 z-10 pointer-events-none flex flex-col justify-between p-3 sm:p-4 md:p-6">
          {/* Top Perimeter Row + Compact Horizontal Power-Up Bar & Non-Blocking Notices */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-start justify-between gap-2 sm:gap-3">
              {/* Top-Left Score, Hero Icon, Distance, Speed & Zone */}
              <div className="flex items-center gap-2 sm:gap-3 bg-[#081018]/94 border border-white/14 rounded-xl px-2.5 py-1.5 sm:px-3.5 sm:py-2.5 min-w-0">
                <HeroAvatarIcon
                  form={hud.form}
                  alt={formMeta.name}
                  lazy
                  className="w-8 h-8 sm:w-11 sm:h-11 shrink-0 object-contain"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <span className="font-mono-num text-lg sm:text-2xl md:text-3xl font-bold leading-none text-white truncate">
                      {hud.score.toLocaleString()}
                    </span>
                    {hud.scoreMultiplier > 1 && (
                      <motion.span
                        initial={{ scale: 0.7, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="inline-flex items-center gap-1 font-display text-xs sm:text-sm font-bold animate-gold-shimmer"
                      >
                        <AnimatedIcon
                          name="multiplier"
                          alt="Score Multiplier Active"
                          lazy
                          className="w-4 h-4 object-contain"
                        />
                        <span>{hud.scoreMultiplier}X</span>
                      </motion.span>
                    )}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] sm:text-xs text-slate-300 font-mono-num">
                    <span>{hud.distance}m</span>
                    <span aria-hidden="true" className="text-slate-600">·</span>
                    <span className="text-sky-300">{hud.speedKmh} km/h</span>
                    <span aria-hidden="true" className="text-slate-600">·</span>
                    <span className="inline-flex items-center gap-1">
                      <img
                        src={ZONE_SVGS[hud.zoneIndex % ZONE_SVGS.length]}
                        alt={hud.zoneLabel}
                        className="w-3.5 h-3.5 shrink-0 object-contain"
                      />
                      <span className="hidden sm:inline text-[10px] font-display font-semibold tracking-wider text-slate-400">
                        {hud.zoneLabel}
                      </span>
                    </span>
                    {hud.dailyChallenge && (
                      <span className="rounded bg-sky-500/20 border border-sky-400/50 px-1.5 py-0.2 text-[9px] font-display font-bold text-sky-300 uppercase tracking-wider">
                        DAILY
                      </span>
                    )}
                  </div>
                  {hud.comboMultiplier >= 2 && (
                    <div className="mt-0.5 text-[10px] font-display font-bold text-amber-300 tracking-wide">
                      COMBO x{hud.comboMultiplier}{' '}
                      <span className="font-mono-num text-amber-200/85">({hud.comboCount})</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Desktop/Tablet Top-Center Hazard Alert & Power-Up/Event Toast (0px Extra Vertical Height) */}
              <div className="hidden md:flex flex-1 flex-col items-center gap-1 min-w-0 px-2 pt-0.5">
                {renderHazardWarning('desk')}
                {renderHudNotifications('desk')}
              </div>

              {/* Top-Right Orbs & Coins Counter + Utility Controls + Compact Corner Surge */}
              <div className="flex flex-col items-end gap-1.5 shrink-0">
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <div className="flex items-center gap-1.5 sm:gap-2 bg-[#081018]/94 border border-white/14 rounded-xl px-2.5 sm:px-3.5 min-h-[44px]">
                    <AnimatedIcon
                      name="orb"
                      alt="Orb Coins"
                      lazy
                      className="w-5 h-5 sm:w-6 sm:h-6 shrink-0 object-contain"
                    />
                    <span className="font-mono-num text-base sm:text-lg font-bold text-[#84ff4d]">
                      {hud.coinsEarned}
                    </span>
                  </div>

                  {hud.smashedCount > 0 && (
                    <div className="hidden sm:flex items-center gap-1.5 bg-[#081018]/94 border border-white/14 rounded-xl px-3 min-h-[44px]">
                      <AnimatedIcon
                        name="smash"
                        alt="Smashed Obstacles"
                        lazy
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
                    className="pointer-events-auto inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl bg-[#081018]/94 hover:bg-[#132230] active:scale-95 border border-white/14 text-slate-200 transition-transform cursor-pointer"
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
                    className="pointer-events-auto inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl bg-[#081018]/94 hover:bg-[#132230] active:scale-95 border border-white/14 text-slate-200 transition-transform cursor-pointer"
                  >
                    <Pause className="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>
                </div>

                {/* Compact Top-Right Corner Surge Micro-Meter / Trigger */}
                {hud.surgeActive ? (
                  <div className="w-[104px] sm:w-[116px] rounded-lg bg-[#182811]/92 border border-amber-300/60 px-2 py-1">
                    <div className="flex items-center justify-between text-[10px] font-display font-bold text-amber-300 leading-none">
                      <span className="inline-flex items-center gap-1">
                        <AnimatedIcon
                          name="surge"
                          alt=""
                          lazy={false}
                          className="w-3.5 h-3.5 shrink-0 object-contain"
                        />
                        <span>SURGE</span>
                      </span>
                      <span className="font-mono-num">{hud.surgeTimer.toFixed(1)}s</span>
                    </div>
                    <div className="mt-1 h-[3px] w-full rounded-full bg-slate-900 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-amber-400 transition-[width] duration-75"
                        style={{
                          width: `${Math.max(0, Math.min(100, (hud.surgeTimer / hud.surgeDuration) * 100))}%`,
                        }}
                      />
                    </div>
                  </div>
                ) : hud.surgeCharge >= 100 ? (
                  <button
                    type="button"
                    data-no-swipe
                    onClick={() => engineRef.current?.triggerOverdrive()}
                    className="pointer-events-auto touch-none inline-flex items-center justify-center gap-1.5 min-h-[36px] sm:min-h-[40px] px-2.5 py-1 rounded-lg bg-[#39e600] hover:bg-[#52ff1a] active:scale-95 text-[#07110a] font-display font-bold text-[10px] sm:text-[11px] tracking-wide cursor-pointer whitespace-nowrap"
                  >
                    <AnimatedIcon
                      name="surge"
                      alt=""
                      lazy={false}
                      className="w-4 h-4 shrink-0 object-contain"
                    />
                    <span>SURGE [E]</span>
                  </button>
                ) : (
                  <div className="w-[104px] sm:w-[116px] rounded-lg bg-[#081018]/88 border border-white/10 px-2 py-1">
                    <div className="flex items-center justify-between text-[10px] font-display font-bold text-slate-300 leading-none">
                      <span className="inline-flex items-center gap-1 text-[#84ff4d]">
                        <AnimatedIcon
                          name="surge"
                          alt=""
                          lazy={false}
                          className="w-3.5 h-3.5 shrink-0 object-contain"
                        />
                        <span>SURGE</span>
                      </span>
                      <span className="font-mono-num text-slate-300">{hud.surgeCharge}%</span>
                    </div>
                    <div className="mt-1 h-[3px] w-full rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#39e600] transition-[width] duration-150"
                        style={{ width: `${hud.surgeCharge}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Mobile Compact Single-Line Notifications & Hazard Warning (Pinned high in upper sky well above track horizon) */}
            {(hud.recentPickup || hud.hudNotice) && (
              <div className="flex md:hidden justify-center">
                {renderHudNotifications('mob')}
              </div>
            )}
            {renderHazardWarning('mob', 'inline-flex md:hidden mx-auto')}

            {/* Compact Horizontal Active Power-Ups Row (Left) + Near-Miss / Style Callout (Right) */}
            {(activePowerUps.length > 0 || hud.closeCall || hud.styleCallout) && (
              <div className="flex items-start justify-between gap-2">
                {activePowerUps.length > 0 ? (
                  <div className="flex flex-1 min-w-0 flex-wrap items-center gap-1.5">
                    <AnimatePresence>
                      {activePowerUps.map(({ kind, timer, duration }) => {
                        const meta = POWERUP_META[kind];
                        const pct = Math.max(0, Math.min(100, (timer / duration) * 100));
                        return (
                          <motion.div
                            key={kind}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            transition={{ duration: 0.14 }}
                            className="flex flex-col bg-[#081018]/92 border rounded-lg px-2 py-1 min-w-[60px] sm:min-w-[84px]"
                            style={{ borderColor: `${meta.accent}45` }}
                          >
                            <div className="flex items-center justify-between gap-1.5">
                              <AnimatedIcon
                                name={meta.icon}
                                alt={meta.label}
                                lazy
                                className="w-4 h-4 sm:w-5 sm:h-5 shrink-0 object-contain"
                              />
                              <span
                                className="hidden sm:inline text-[10px] font-display font-bold truncate"
                                style={{ color: meta.accent }}
                              >
                                {meta.shortLabel}
                              </span>
                              <span className="text-[11px] font-bold text-slate-100 font-mono-num">
                                {timer.toFixed(1)}s
                              </span>
                            </div>
                            <div className="mt-1 h-[3px] w-full rounded-full bg-slate-800 overflow-hidden">
                              <div
                                className="h-full rounded-full transition-[width] duration-75"
                                style={{ width: `${pct}%`, backgroundColor: meta.accent }}
                              />
                            </div>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  </div>
                ) : (
                  <div />
                )}

                <div className="flex flex-col items-end gap-1 shrink-0">
                  <AnimatePresence>
                    {hud.styleCallout && (
                      <motion.div
                        key={`style-${hud.styleCallout.id}`}
                        initial={{ opacity: 0, y: 6, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -4, scale: 0.92 }}
                        transition={{ duration: 0.15 }}
                        className="inline-flex items-center gap-1 rounded-md sm:rounded-lg bg-[#081018]/82 border px-2 py-0.5 sm:px-2.5 sm:py-1 shadow-md whitespace-nowrap"
                        style={{ borderColor: `${hud.styleCallout.accent}88` }}
                      >
                        <AnimatedIcon
                          name="sparkle"
                          alt=""
                          lazy={false}
                          className="w-3.5 h-3.5 shrink-0 object-contain"
                        />
                        <span
                          className="font-display text-[10px] sm:text-xs font-bold tracking-wider"
                          style={{ color: hud.styleCallout.accent }}
                        >
                          {hud.styleCallout.label} +{hud.styleCallout.points}
                        </span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  <AnimatePresence>
                    {hud.closeCall && (
                      <motion.div
                        key={`close-${hud.closeCall.id}`}
                        initial={{ opacity: 0, y: 6, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -4, scale: 0.92 }}
                        transition={{ duration: 0.15 }}
                        className="rounded-md sm:rounded-lg bg-[#081018]/82 border border-amber-400/70 px-2 py-0.5 sm:px-2.5 sm:py-1 shadow-md whitespace-nowrap"
                      >
                        <span className="font-display text-[10px] sm:text-xs font-bold text-amber-300 tracking-wider">
                          CLOSE! +50
                        </span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Perimeter Zone: Alien Form (when active) & Arrow Controls */}
          <div className="flex flex-col gap-2 pb-[env(safe-area-inset-bottom,4px)]">
            <AnimatePresence>
              {hud.form !== 'ben' && (
                <motion.div
                  key={`form-${hud.form}-${hud.formPermanent ? 'perm' : 'core'}`}
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.95 }}
                  transition={{ duration: 0.18 }}
                  className="mx-auto w-[185px] sm:w-[225px] bg-[#081018]/92 border border-white/16 rounded-xl px-2.5 py-1.5"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                    <span className="inline-flex items-center gap-1.5 min-w-0" style={{ color: formMeta.accent }}>
                      <AnimatedIcon
                        name="omnitrix"
                        alt="Omnitrix Active"
                        lazy
                        className="w-3.5 h-3.5 shrink-0 object-contain"
                      />
                      <span className="font-display tracking-wide truncate">{formMeta.shortName}</span>
                    </span>
                    <span className="text-slate-200 font-mono-num shrink-0">
                      {formStatusLabel}
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-[width] duration-75"
                      style={{
                        width: `${formProgressPct}%`,
                        backgroundColor: formBarColor,
                      }}
                    />
                  </div>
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
                  className="pointer-events-auto mx-auto mb-1 flex items-center gap-3 rounded-xl bg-[#08111a]/95 border border-[#39e600]/65 px-3.5 py-2 shadow-xl max-w-md"
                >
                  <div className="text-xs sm:text-sm leading-tight">
                    <span className="font-mono-num font-bold text-[#84ff4d] mr-1.5">
                      {tutorialStep + 1}/3
                    </span>
                    <span className="font-semibold text-white">
                      {tutorialStep === 0
                        ? settings.controlMode === 'arrows'
                          ? 'Tap Left or Right arrows to change lanes'
                          : settings.controlMode === 'swipe'
                            ? 'Swipe Left or Right to change lanes'
                            : 'Swipe Left or Right (or tap arrows) to change lanes'
                        : tutorialStep === 1
                          ? settings.controlMode === 'arrows'
                            ? 'Tap Jump to leap obstacles (Jump Shoes grant Double Jump)'
                            : settings.controlMode === 'swipe'
                              ? 'Swipe Up to Jump (Jump Shoes grant Double Jump)'
                              : 'Swipe Up or tap Jump (Jump Shoes grant Double Jump)'
                          : settings.controlMode === 'arrows'
                            ? 'Tap Slide to duck under laser gates'
                            : settings.controlMode === 'swipe'
                              ? 'Swipe Down to slide under laser gates'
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

            {hud.phase === 'playing' &&
              settings.controlMode !== 'swipe' &&
              (settings.oneHandMode === 'off' ? (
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
                      className={`touch-none inline-flex flex-col items-center justify-center ${splitBtnSize} rounded-2xl border transition-all cursor-pointer ${
                        pressedArrows.left
                          ? 'scale-90 bg-[#193524] border-[#4ade80] text-[#84ff4d] shadow-[0_0_20px_rgba(74,222,128,0.4)]'
                          : 'bg-[#091118]/90 hover:bg-[#132230] border-white/22 text-slate-100'
                      }`}
                    >
                      <ArrowLeft className="w-6 h-6 [@media(min-height:520px)]:w-7 [@media(min-height:520px)]:h-7 [@media(min-height:520px)]:sm:w-8 [@media(min-height:520px)]:sm:h-8" />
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
                      className={`touch-none inline-flex flex-col items-center justify-center ${splitBtnSize} rounded-2xl border transition-all cursor-pointer ${
                        pressedArrows.right
                          ? 'scale-90 bg-[#193524] border-[#4ade80] text-[#84ff4d] shadow-[0_0_20px_rgba(74,222,128,0.4)]'
                          : 'bg-[#091118]/90 hover:bg-[#132230] border-white/22 text-slate-100'
                      }`}
                    >
                      <ArrowRight className="w-6 h-6 [@media(min-height:520px)]:w-7 [@media(min-height:520px)]:h-7 [@media(min-height:520px)]:sm:w-8 [@media(min-height:520px)]:sm:h-8" />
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
                      className={`touch-none inline-flex flex-col items-center justify-center ${splitBtnSize} rounded-2xl border transition-all cursor-pointer ${
                        pressedArrows.down
                          ? 'scale-90 bg-[#2d2111] border-amber-400 text-amber-300 shadow-[0_0_20px_rgba(251,191,36,0.4)]'
                          : 'bg-[#091118]/90 hover:bg-[#132230] border-white/22 text-slate-100'
                      }`}
                    >
                      <ArrowDown className="w-6 h-6 [@media(min-height:520px)]:w-7 [@media(min-height:520px)]:h-7 [@media(min-height:520px)]:sm:w-8 [@media(min-height:520px)]:sm:h-8" />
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
                      className={`touch-none inline-flex flex-col items-center justify-center ${splitBtnSize} rounded-2xl border transition-all cursor-pointer ${
                        pressedArrows.up
                          ? 'scale-90 bg-[#39e600] border-[#84ff4d] text-[#07110a] shadow-[0_0_22px_rgba(57,230,0,0.6)]'
                          : 'bg-[#11261a]/94 hover:bg-[#173524] border-[#39e600]/65 text-[#84ff4d]'
                      }`}
                    >
                      <ArrowUp className="w-6 h-6 [@media(min-height:520px)]:w-7 [@media(min-height:520px)]:h-7 [@media(min-height:520px)]:sm:w-8 [@media(min-height:520px)]:sm:h-8" />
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
              ) : (
                <div
                  className={`flex items-end ${
                    settings.oneHandMode === 'left' ? 'justify-start' : 'justify-end'
                  }`}
                >
                  <div
                    data-no-swipe
                    className="pointer-events-auto grid grid-cols-3 gap-1.5 [@media(min-height:520px)]:gap-2"
                  >
                    <div />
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
                      className={`touch-none inline-flex flex-col items-center justify-center ${oneHandBtnSize} rounded-2xl border transition-all cursor-pointer ${
                        pressedArrows.up
                          ? 'scale-90 bg-[#39e600] border-[#84ff4d] text-[#07110a]'
                          : 'bg-[#11261a]/94 hover:bg-[#173524] border-[#39e600]/65 text-[#84ff4d]'
                      }`}
                    >
                      <ArrowUp className="w-5 h-5 [@media(min-height:520px)]:w-6 [@media(min-height:520px)]:h-6" />
                      <span className="text-[8px] font-bold uppercase">Jump</span>
                    </button>
                    <div />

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
                      className={`touch-none inline-flex flex-col items-center justify-center ${oneHandBtnSize} rounded-2xl border transition-all cursor-pointer ${
                        pressedArrows.left
                          ? 'scale-90 bg-[#193524] border-[#4ade80] text-[#84ff4d]'
                          : 'bg-[#091118]/90 hover:bg-[#132230] border-white/22 text-slate-100'
                      }`}
                    >
                      <ArrowLeft className="w-5 h-5 [@media(min-height:520px)]:w-6 [@media(min-height:520px)]:h-6" />
                      <span className="text-[8px] font-bold uppercase text-slate-400">Left</span>
                    </button>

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
                      className={`touch-none inline-flex flex-col items-center justify-center ${oneHandBtnSize} rounded-2xl border transition-all cursor-pointer ${
                        pressedArrows.down
                          ? 'scale-90 bg-[#2d2111] border-amber-400 text-amber-300'
                          : 'bg-[#091118]/90 hover:bg-[#132230] border-white/22 text-slate-100'
                      }`}
                    >
                      <ArrowDown className="w-5 h-5 [@media(min-height:520px)]:w-6 [@media(min-height:520px)]:h-6" />
                      <span className="text-[8px] font-bold uppercase text-slate-400">Slide</span>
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
                      className={`touch-none inline-flex flex-col items-center justify-center ${oneHandBtnSize} rounded-2xl border transition-all cursor-pointer ${
                        pressedArrows.right
                          ? 'scale-90 bg-[#193524] border-[#4ade80] text-[#84ff4d]'
                          : 'bg-[#091118]/90 hover:bg-[#132230] border-white/22 text-slate-100'
                      }`}
                    >
                      <ArrowRight className="w-5 h-5 [@media(min-height:520px)]:w-6 [@media(min-height:520px)]:h-6" />
                      <span className="text-[8px] font-bold uppercase text-slate-400">Right</span>
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* PAUSE MODAL */}
      <AnimatePresence>
        {hud.phase === 'paused' && (
          <motion.div
            key="pause-modal"
            data-no-swipe
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="absolute inset-0 z-20 flex items-center justify-center bg-black/75 p-4"
          >
            <motion.div
              ref={pauseModalRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="pause-modal-title"
              tabIndex={-1}
              data-no-swipe
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-sm max-h-[92dvh] overflow-y-auto touch-pan-y rounded-2xl bg-[#09121b] border border-white/15 p-6 shadow-2xl"
            >
              <div className="flex items-center gap-3">
                <AnimatedIcon
                  name="omnitrix"
                  alt="Paused"
                  lazy
                  className="w-10 h-10 shrink-0 object-contain"
                />
                <div className="min-w-0">
                  <h2 id="pause-modal-title" className="font-display text-2xl font-bold animate-text-shimmer">
                    Game Paused
                  </h2>
                  <p className="text-xs text-slate-400">Bellwood Line 10 Express</p>
                </div>
              </div>
              <img
                src={STATION_SIGN_SVG}
                alt="Bellwood Central Station"
                loading="lazy"
                decoding="async"
                className="mt-3 h-6 w-auto rounded object-contain opacity-90"
              />

              <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-slate-200 font-mono-num">
                <span>Score {hud.score.toLocaleString()}</span>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span>{hud.distance}m</span>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span className="inline-flex items-center gap-1.5 text-[#84ff4d]">
                  <AnimatedIcon
                    name="orb"
                    alt="Orbs"
                    lazy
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
                  <AnimatedIcon
                    name="settings"
                    alt=""
                    lazy
                    className="w-5 h-5 shrink-0 object-contain"
                  />
                  <span>Settings</span>
                </button>
                <button
                  type="button"
                  onClick={handleRestartCurrentMode}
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
            data-no-swipe
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="absolute inset-0 z-[25] flex items-center justify-center bg-black/78 p-4"
          >
            <motion.div
              ref={reviveModalRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="revive-modal-title"
              tabIndex={-1}
              data-no-swipe
              initial={{ opacity: 0, scale: 0.94, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-sm max-h-[92dvh] overflow-y-auto touch-pan-y rounded-2xl bg-[#09121b] border border-[#39e600]/45 p-5 sm:p-6 shadow-2xl text-center"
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

              <h2 id="revive-modal-title" className="mt-4 font-display text-2xl font-bold text-white">
                Continue?
              </h2>
              {hud.revivePaused && (
                <div className="mt-1.5 inline-flex items-center rounded-md bg-amber-500/20 border border-amber-400/50 px-2.5 py-0.5 text-[10px] font-display font-bold uppercase tracking-wider text-amber-300">
                  Countdown Paused While Away
                </div>
              )}
              <p className="mt-1 text-sm text-slate-300">
                Cost{' '}
                <span className="font-mono-num font-bold text-[#84ff4d]">{hud.reviveCost}</span>{' '}
                orbs from wallet
              </p>
              <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-[#081018] border border-white/10 px-3 py-1 text-xs text-slate-300">
                <AnimatedIcon
                  name="orb"
                  alt="Wallet"
                  lazy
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
                  <AnimatedIcon
                    name="orb"
                    alt=""
                    lazy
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
            data-no-swipe
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 z-20 flex items-center justify-center bg-black/78 p-4"
          >
            <motion.div
              ref={gameOverModalRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="gameover-modal-title"
              tabIndex={-1}
              data-no-swipe
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-md max-h-[92dvh] flex flex-col rounded-2xl bg-[#09121b] border border-white/15 shadow-2xl overflow-hidden"
            >
              {/* Pinned Header (Never clips on small viewports) */}
              <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 sm:py-4 border-b border-white/10 bg-[#070e16] shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  <AnimatedIcon
                    name={hud.isNewBest ? 'trophy' : 'omnitrix'}
                    alt="Run Summary"
                    lazy
                    className="w-10 h-10 shrink-0 object-contain"
                  />
                  <div className="min-w-0">
                    <h2
                      id="gameover-modal-title"
                      className="font-display text-xl sm:text-2xl font-bold text-white leading-tight truncate"
                    >
                      Run Ended
                    </h2>
                    <p
                      className={`text-xs font-semibold truncate ${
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

                <div className="inline-flex items-center gap-1.5 rounded-xl bg-[#102418] border border-[#39e600]/45 px-2.5 py-1.5 shrink-0">
                  <AnimatedIcon
                    name="orb"
                    alt="Bank"
                    lazy
                    className="w-4 h-4 object-contain"
                  />
                  <span className="font-mono-num text-sm font-bold text-[#84ff4d]">
                    {progression.coins.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Scrollable Body */}
              <div className="flex-1 overflow-y-auto touch-pan-y p-4 sm:p-6 space-y-3">
                <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                  <div className="rounded-xl bg-[#070e16] border border-white/10 p-3">
                    <div className="flex items-center gap-1.5 text-xs text-slate-400">
                      <AnimatedIcon
                        name="omnitrix"
                        alt="Score"
                        lazy
                        className="w-4 h-4 object-contain"
                      />
                      <span>Final Score</span>
                    </div>
                    <div className="mt-1 font-mono-num text-xl sm:text-2xl font-bold animate-text-shimmer">
                      {hud.score.toLocaleString()}
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#070e16] border border-white/10 p-3">
                    <div className="flex items-center gap-1.5 text-xs text-slate-400">
                      <AnimatedIcon
                        name="speed"
                        alt="Distance"
                        lazy
                        className="w-4 h-4 object-contain"
                      />
                      <span>Distance</span>
                    </div>
                    <div className="mt-1 font-mono-num text-xl sm:text-2xl font-bold text-white">
                      {hud.distance.toLocaleString()}m
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#070e16] border border-[#39e600]/30 p-3">
                    <div className="flex items-center gap-1.5 text-xs text-slate-400">
                      <AnimatedIcon
                        name="orb"
                        alt="Coins Banked"
                        lazy
                        className="w-4 h-4 object-contain"
                      />
                      <span>Coins Banked</span>
                    </div>
                    <div className="mt-1 font-mono-num text-lg sm:text-xl font-bold text-[#84ff4d]">
                      +{(hud.coinsEarned + hud.distanceBonusCoins).toLocaleString()}
                    </div>
                    <div className="mt-0.5 text-[11px] font-mono-num text-slate-300">
                      Distance bonus +{hud.distanceBonusCoins}
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#070e16] border border-white/10 p-3">
                    <div className="flex items-center gap-1.5 text-xs text-slate-400">
                      <AnimatedIcon
                        name="trophy"
                        alt="Best Score"
                        lazy
                        className="w-4 h-4 object-contain"
                      />
                      <span>Best Score</span>
                    </div>
                    <div className="mt-1 font-mono-num text-lg sm:text-xl font-bold text-amber-300">
                      {hud.bestScore.toLocaleString()}
                    </div>
                  </div>
                </div>

                {hud.smashedCount > 0 && (
                  <div className="flex items-center justify-between rounded-xl bg-[#070e16] border border-white/10 px-3.5 py-2.5">
                    <span className="inline-flex items-center gap-2 text-xs text-slate-300">
                      <AnimatedIcon
                        name="smash"
                        alt="Smashes"
                        lazy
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
                    className="w-full flex items-center justify-between gap-3 rounded-xl bg-[#132c1d] hover:bg-[#193a27] border border-[#39e600]/65 px-3.5 py-2.5 cursor-pointer transition-colors text-left"
                  >
                    <span className="inline-flex items-center gap-2 text-xs font-display font-bold text-[#84ff4d] min-w-0">
                      <AnimatedIcon
                        name="sparkle"
                        alt=""
                        lazy
                        className="w-5 h-5 shrink-0 object-contain"
                      />
                      <span className="truncate">
                        {claimableMissionsCount} Daily Mission{claimableMissionsCount > 1 ? 's' : ''} Ready!
                      </span>
                    </span>
                    <span className="text-xs font-bold text-white shrink-0 whitespace-nowrap">
                      Claim →
                    </span>
                  </button>
                )}

                <div className="pt-1 space-y-2">
                  <button
                    type="button"
                    onClick={handleRestartCurrentMode}
                    className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#39e600] hover:bg-[#52ff1a] active:scale-[0.98] text-[#07110a] font-display font-bold text-base transition-transform cursor-pointer animate-cta-glow whitespace-nowrap"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>{hud.dailyChallenge ? 'Retry Daily Seed' : 'Play Again'}</span>
                  </button>

                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => void handleShareScore()}
                      className="min-h-[46px] inline-flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl bg-[#112638] hover:bg-[#19354d] active:scale-[0.98] border border-sky-400/35 text-sky-200 font-medium text-xs sm:text-sm transition-transform cursor-pointer whitespace-nowrap"
                    >
                      {shareCopied ? (
                        <Check className="w-4 h-4 text-[#84ff4d] shrink-0" />
                      ) : (
                        <Share2 className="w-4 h-4 shrink-0" />
                      )}
                      <span>{shareCopied ? 'Copied!' : 'Share'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleReturnTitle();
                        openShop('heroes');
                      }}
                      className="min-h-[46px] inline-flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl bg-[#162433] hover:bg-[#1e3145] active:scale-[0.98] border border-white/10 text-slate-100 font-medium text-xs sm:text-sm transition-transform cursor-pointer whitespace-nowrap"
                    >
                      <AnimatedIcon
                        name="shop"
                        alt=""
                        lazy
                        className="w-4 h-4 object-contain shrink-0"
                      />
                      <span>Shop</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleReturnTitle}
                      className="min-h-[46px] inline-flex items-center justify-center py-2.5 px-2 rounded-xl bg-[#162433] hover:bg-[#1e3145] active:scale-[0.98] border border-white/10 text-slate-200 font-medium text-xs sm:text-sm transition-transform cursor-pointer whitespace-nowrap"
                    >
                      Station
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
    </MotionConfig>
  );
}
