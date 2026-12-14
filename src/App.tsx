import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import benGif from './assets/gif/ben.gif';
import diamondheadGif from './assets/gif/diamondhead.gif';
import jetpackGif from './assets/gif/jetpack.gif';
import magnetGif from './assets/gif/magnet.gif';
import multiplierGif from './assets/gif/multiplier.gif';
import omnitrixGif from './assets/gif/omnitrix.gif';
import orbGif from './assets/gif/orb.gif';
import shieldGif from './assets/gif/shield.gif';
import smashGif from './assets/gif/smash.gif';
import speedGif from './assets/gif/speed.gif';
import trophyGif from './assets/gif/trophy.gif';
import xlr8Gif from './assets/gif/xlr8.gif';
import { Ben10TitleLockup } from './components/SvgIcons';
import { soundManager } from './game/audio';
import { HeroForm } from './game/characterModels';
import { HudSnapshot, PowerUpKind, RunnerEngine } from './game/RunnerEngine';

const INITIAL_HUD: HudSnapshot = {
  phase: 'title',
  score: 0,
  distance: 0,
  orbs: 0,
  bestScore: 0,
  bestDistance: 0,
  form: 'ben',
  formTimer: 0,
  formDuration: 9,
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
  recentPickup: null,
};

const FORM_LABELS: Record<
  HeroForm,
  { name: string; shortName: string; perk: string; accent: string; gif: string }
> = {
  ben: {
    name: 'Ben Tennyson',
    shortName: 'Ben 10',
    perk: 'Standard Runner',
    accent: '#4ade80',
    gif: benGif,
  },
  xlr8: {
    name: 'XLR8',
    shortName: 'XLR8',
    perk: 'Turbo Speed · Orb Magnet',
    accent: '#38bdf8',
    gif: xlr8Gif,
  },
  diamondhead: {
    name: 'Diamondhead',
    shortName: 'Diamondhead',
    perk: 'Crystal Smasher Shield',
    accent: '#2dd4bf',
    gif: diamondheadGif,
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

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [muted, setMuted] = useState<boolean>(() => soundManager.isMuted());
  const [pressedArrows, setPressedArrows] = useState<Record<ArrowKeyId, boolean>>({
    left: false,
    right: false,
    down: false,
    up: false,
  });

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
    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  const handleStart = useCallback(() => {
    soundManager.unlock();
    engineRef.current?.startRun();
  }, []);

  const handlePauseToggle = useCallback(() => {
    soundManager.unlock();
    engineRef.current?.togglePause();
  }, []);

  const handleReturnTitle = useCallback(() => {
    soundManager.unlock();
    engineRef.current?.returnToTitle();
  }, []);

  const handleToggleMute = useCallback(() => {
    const next = soundManager.toggleMute();
    setMuted(next);
  }, []);

  const handlePreviewForm = useCallback((form: HeroForm) => {
    engineRef.current?.setLobbyPreviewForm(form);
  }, []);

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
  const formProgressPct =
    hud.form !== 'ben' ? Math.max(0, Math.min(100, (hud.formTimer / hud.formDuration) * 100)) : 0;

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
      {/* Isolated WebGL Viewport */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full touch-none" />

      {/* SUBWAY STATION WAITING LOBBY (TITLE SCREEN) */}
      <AnimatePresence>
        {hud.phase === 'title' && (
          <motion.div
            key="title-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="absolute inset-0 z-10 flex flex-col justify-between p-4 sm:p-6 md:p-8 pointer-events-none bg-gradient-to-b from-[#060c12]/80 via-transparent to-[#060c12]/88"
          >
            {/* Top Subway Station Header & Utility Controls */}
            <div className="flex items-start justify-between gap-3">
              <motion.div
                initial={{ opacity: 0, y: -14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="max-w-lg pointer-events-auto"
              >
                <div className="flex items-center gap-2.5 sm:gap-3.5 animate-title-float">
                  <img
                    src={omnitrixGif}
                    alt="Omnitrix Core"
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 sm:w-16 sm:h-16 shrink-0 object-contain drop-shadow-[0_4px_14px_rgba(57,230,0,0.45)]"
                  />
                  <div className="max-w-[215px] sm:max-w-[320px] md:max-w-[370px]">
                    <Ben10TitleLockup />
                  </div>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-200 font-mono-num">
                  <span className="font-display font-bold text-sm sm:text-base animate-text-shimmer">
                    Bellwood Central
                  </span>
                  <span aria-hidden="true" className="text-slate-500">·</span>
                  <span className="inline-flex items-center gap-1.5 text-slate-300">
                    <img
                      src={speedGif}
                      alt="Express Speed"
                      referrerPolicy="no-referrer"
                      className="w-4 h-4 object-contain"
                    />
                    <span>Line 10 Express</span>
                  </span>
                  {hud.bestScore > 0 && (
                    <>
                      <span aria-hidden="true" className="text-slate-500">·</span>
                      <span className="inline-flex items-center gap-1.5 text-amber-300 font-semibold">
                        <img
                          src={trophyGif}
                          alt="Best Record"
                          referrerPolicy="no-referrer"
                          className="w-4 h-4 object-contain"
                        />
                        <span>
                          Best {hud.bestScore.toLocaleString()} ({hud.bestDistance.toLocaleString()}m)
                        </span>
                      </span>
                    </>
                  )}
                </div>
              </motion.div>

              <div className="pointer-events-auto flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  data-no-swipe
                  onClick={handleToggleMute}
                  aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
                  className="inline-flex items-center justify-center min-w-[46px] min-h-[46px] rounded-xl bg-[#09121b]/92 hover:bg-[#132230] active:scale-95 border border-white/15 text-slate-200 transition-transform cursor-pointer"
                >
                  {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Bottom Subway Platform Departure Deck */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 sm:gap-4"
            >
              {/* Hero Form Preview + Animated GIF Power-Ups Strip */}
              <div className="pointer-events-auto flex flex-col gap-2.5 sm:gap-3 max-w-xl">
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
                  {(['jetpack', 'magnet', 'multiplier', 'shield'] as const).map((pu, idx) => {
                    const meta = POWERUP_META[pu];
                    return (
                      <motion.div
                        key={pu}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: 0.12 + idx * 0.05 }}
                        whileHover={{ y: -2 }}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#081018]/90 border border-white/12 px-2.5 py-1.5"
                      >
                        <img
                          src={meta.gif}
                          alt={meta.label}
                          referrerPolicy="no-referrer"
                          className="w-7 h-7 sm:w-8 sm:h-8 shrink-0 object-contain"
                        />
                        <div className="leading-tight min-w-0">
                          <div
                            className="text-[11px] sm:text-xs font-bold truncate"
                            style={{ color: meta.accent }}
                          >
                            {meta.label}
                          </div>
                          <div className="text-[10px] text-slate-400 truncate">{meta.desc}</div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-300">
                    <img
                      src={omnitrixGif}
                      alt="Hero Switcher"
                      referrerPolicy="no-referrer"
                      className="w-4 h-4 object-contain shrink-0"
                    />
                    <span>Station Preview:</span>
                    <motion.span
                      key={hud.form}
                      initial={{ opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="font-display font-bold"
                      style={{ color: formMeta.accent }}
                    >
                      {formMeta.name}
                    </motion.span>
                    <span className="text-slate-500 hidden sm:inline">·</span>
                    <span className="text-slate-400 text-xs hidden sm:inline">{formMeta.perk}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {(['ben', 'xlr8', 'diamondhead'] as const).map((formKey) => {
                      const active = hud.form === formKey;
                      const meta = FORM_LABELS[formKey];
                      return (
                        <button
                          key={formKey}
                          type="button"
                          data-no-swipe
                          onClick={() => handlePreviewForm(formKey)}
                          className={`inline-flex items-center gap-2 px-3 py-2 min-h-[46px] rounded-xl border text-xs sm:text-sm font-semibold transition-all active:scale-95 cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-[#102419]/95 text-white border-[#39e600]/80 shadow-[0_0_16px_rgba(57,230,0,0.2)]'
                              : 'bg-[#09121b]/90 hover:bg-[#132230] text-slate-300 border-white/15'
                          }`}
                        >
                          <img
                            src={meta.gif}
                            alt={meta.name}
                            referrerPolicy="no-referrer"
                            className="w-6 h-6 sm:w-7 sm:h-7 shrink-0 object-contain"
                          />
                          <span>{meta.shortName}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Primary Departure Action & Full Mobile/Desktop Touch Guide */}
              <div className="pointer-events-auto flex flex-col sm:flex-row sm:items-center gap-2.5 lg:items-end lg:flex-col">
                <motion.button
                  type="button"
                  data-no-swipe
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={handleStart}
                  className="inline-flex items-center justify-center gap-2.5 px-7 min-h-[52px] py-3 rounded-xl bg-[#39e600] hover:bg-[#52ff1a] text-[#07110a] font-display font-bold text-base sm:text-lg tracking-wide transition-colors cursor-pointer animate-cta-glow whitespace-nowrap shrink-0"
                >
                  <Play className="w-5 h-5 fill-current" />
                  <span className="animate-letter-bounce">Board &amp; Run</span>
                </motion.button>

                <div className="inline-flex items-center gap-2 text-[11px] sm:text-xs text-slate-300 bg-[#081018]/90 border border-white/12 rounded-lg px-3 py-2">
                  <img
                    src={orbGif}
                    alt="Controls"
                    referrerPolicy="no-referrer"
                    className="w-4 h-4 shrink-0 object-contain"
                  />
                  <span>Touch Arrows · Swipe Screen · Keyboard WASD / Arrows</span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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
                </div>
              </div>

              {/* Top-Right Orbs GIF Counter & Utility Controls */}
              <div className="flex items-center gap-1.5 sm:gap-2.5">
                <div className="flex items-center gap-1.5 sm:gap-2 bg-[#091118]/90 border border-white/14 rounded-xl px-2.5 sm:px-3.5 min-h-[46px]">
                  <img
                    src={orbGif}
                    alt="Energy Orbs"
                    referrerPolicy="no-referrer"
                    className="w-5 h-5 sm:w-6 sm:h-6 shrink-0 object-contain"
                  />
                  <span className="font-mono-num text-base sm:text-lg font-bold text-[#84ff4d]">
                    {hud.orbs}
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
                  {muted ? <VolumeX className="w-4 h-4 sm:w-5 sm:h-5" /> : <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" />}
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
                {hud.recentPickup && (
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
                )}
              </AnimatePresence>

              <div className="w-0 sm:w-12" />
            </div>
          </div>

          {/* Bottom Perimeter Zone: Alien Form Timer & Touchable On-Screen Arrow Controls */}
          <div className="flex flex-col gap-2.5 pb-[env(safe-area-inset-bottom,4px)]">
            <AnimatePresence>
              {hud.form !== 'ben' && (
                <motion.div
                  key={`form-${hud.form}`}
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
                    <span className="text-slate-200 font-mono-num">{hud.formTimer.toFixed(1)}s</span>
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

            {hud.phase === 'playing' && (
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
              className="w-full max-w-sm max-h-[92dvh] overflow-y-auto rounded-2xl bg-[#0c1620] border border-white/15 p-6 shadow-2xl"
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
                  <span>{hud.orbs}</span>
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
              className="w-full max-w-md max-h-[92dvh] overflow-y-auto rounded-2xl bg-[#0c1620] border border-white/15 p-5 sm:p-7 shadow-2xl"
            >
              <div className="flex items-center gap-3">
                <img
                  src={hud.score >= hud.bestScore && hud.score > 0 ? trophyGif : omnitrixGif}
                  alt="Run Summary"
                  referrerPolicy="no-referrer"
                  className="w-11 h-11 shrink-0 object-contain"
                />
                <div>
                  <h2 className="font-display text-2xl font-bold text-white">Run Ended</h2>
                  <p
                    className={`text-xs font-semibold ${
                      hud.score >= hud.bestScore && hud.score > 0
                        ? 'animate-gold-shimmer'
                        : 'text-slate-400'
                    }`}
                  >
                    {hud.score >= hud.bestScore && hud.score > 0
                      ? 'New Personal Best!'
                      : 'Omnitrix Ready for Next Attempt'}
                  </p>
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

                <div className="rounded-xl bg-[#081018] border border-white/10 p-3.5">
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <img
                      src={orbGif}
                      alt="Orbs"
                      referrerPolicy="no-referrer"
                      className="w-4 h-4 object-contain"
                    />
                    <span>Orbs Collected</span>
                  </div>
                  <div className="mt-1 font-mono-num text-xl font-bold text-[#84ff4d]">
                    {hud.orbs}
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
                      alt="Crystal Smashes"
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

              <div className="mt-6 flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleStart}
                  className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-[#39e600] hover:bg-[#52ff1a] active:scale-[0.98] text-[#07110a] font-display font-bold text-base transition-transform cursor-pointer animate-cta-glow whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Play Again</span>
                </button>
                <button
                  type="button"
                  onClick={handleReturnTitle}
                  className="min-h-[48px] py-3 px-4 rounded-xl bg-[#162433] hover:bg-[#1e3145] active:scale-[0.98] border border-white/10 text-slate-200 font-medium text-sm transition-transform cursor-pointer whitespace-nowrap"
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
