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
import jetpackGif from './assets/gif/jetpack.gif';
import magnetGif from './assets/gif/magnet.gif';
import multiplierGif from './assets/gif/multiplier.gif';
import shieldGif from './assets/gif/shield.gif';
import {
  Ben10TitleLockup,
  HeroPortraitSvg,
  OmnitrixEmblemSvg,
} from './components/SvgIcons';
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

const FORM_LABELS: Record<HudSnapshot['form'], { name: string; perk: string; accent: string }> = {
  ben: { name: 'Ben Tennyson', perk: 'Standard Runner', accent: '#4ade80' },
  xlr8: { name: 'XLR8', perk: 'Turbo Speed · Orb Magnet', accent: '#38bdf8' },
  diamondhead: { name: 'Diamondhead', perk: 'Crystal Smasher Shield', accent: '#2dd4bf' },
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

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<RunnerEngine | null>(null);
  const lastArrowBtnAtRef = useRef<number>(0);
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [muted, setMuted] = useState<boolean>(() => soundManager.isMuted());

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
    engineRef.current?.startRun();
  }, []);

  const handlePauseToggle = useCallback(() => {
    engineRef.current?.togglePause();
  }, []);

  const handleReturnTitle = useCallback(() => {
    engineRef.current?.returnToTitle();
  }, []);

  const handleToggleMute = useCallback(() => {
    const next = soundManager.toggleMute();
    setMuted(next);
  }, []);

  const handlePreviewForm = useCallback((form: HeroForm) => {
    engineRef.current?.setLobbyPreviewForm(form);
  }, []);

  const triggerArrowAction = useCallback((action: () => void, fromPointerDown: boolean) => {
    const now = performance.now();
    if (fromPointerDown) {
      lastArrowBtnAtRef.current = now;
      soundManager.unlock();
      action();
    } else if (now - lastArrowBtnAtRef.current > 350) {
      soundManager.unlock();
      action();
    }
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
    <div className="relative w-screen h-[100dvh] overflow-hidden bg-[#070d12] text-slate-100 touch-none">
      {/* Isolated WebGL Viewport */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full touch-none" />

      {/* SUBWAY STATION WAITING LOBBY (TITLE SCREEN) */}
      {hud.phase === 'title' && (
        <div className="absolute inset-0 z-10 flex flex-col justify-between p-4 sm:p-6 md:p-8 pointer-events-none bg-gradient-to-b from-[#060c12]/80 via-transparent to-[#060c12]/85">
          {/* Top Subway Station Header & Utility Controls */}
          <div className="flex items-start justify-between gap-3">
            <div className="max-w-md pointer-events-auto">
              <div className="max-w-[240px] sm:max-w-[340px] md:max-w-[390px]">
                <Ben10TitleLockup />
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-300 font-mono-num">
                <span className="text-[#84ff4d] font-semibold">Bellwood Central</span>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span>Line 10 Express</span>
                {hud.bestScore > 0 && (
                  <>
                    <span aria-hidden="true" className="text-slate-500">·</span>
                    <span>Best {hud.bestScore.toLocaleString()}</span>
                    <span aria-hidden="true" className="text-slate-500">·</span>
                    <span>{hud.bestDistance.toLocaleString()}m</span>
                  </>
                )}
              </div>
            </div>

            <div className="pointer-events-auto flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleToggleMute}
                aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
                className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg bg-[#09121b]/92 hover:bg-[#132230] border border-white/15 text-slate-200 transition-colors cursor-pointer"
              >
                {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Bottom Subway Platform Departure Deck */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            {/* Hero Form Preview + Animated GIF Power-Ups Strip */}
            <div className="pointer-events-auto flex flex-col gap-3 max-w-lg">
              <div className="flex flex-wrap items-center gap-2">
                {(['jetpack', 'magnet', 'multiplier', 'shield'] as const).map((pu) => {
                  const meta = POWERUP_META[pu];
                  return (
                    <div
                      key={pu}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#081018]/88 border border-white/10 px-2.5 py-1.5"
                    >
                      <img
                        src={meta.gif}
                        alt={meta.label}
                        className="w-7 h-7 sm:w-8 sm:h-8 shrink-0 object-contain"
                      />
                      <div className="leading-tight">
                        <div className="text-[11px] sm:text-xs font-semibold text-white">
                          {meta.label}
                        </div>
                        <div className="text-[10px] text-slate-400">{meta.desc}</div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="text-[11px] sm:text-xs font-medium text-slate-300">
                  Station Preview: <span style={{ color: formMeta.accent }}>{formMeta.name}</span>{' '}
                  <span className="text-slate-500">·</span>{' '}
                  <span className="text-slate-400">{formMeta.perk}</span>
                </div>
                <div className="flex items-center gap-2">
                  {(['ben', 'xlr8', 'diamondhead'] as const).map((formKey) => {
                    const active = hud.form === formKey;
                    const meta = FORM_LABELS[formKey];
                    return (
                      <button
                        key={formKey}
                        type="button"
                        onClick={() => handlePreviewForm(formKey)}
                        className={`inline-flex items-center gap-2 px-3 py-2 min-h-[44px] rounded-lg border text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-[#102419]/95 text-white border-[#39e600]/75'
                            : 'bg-[#09121b]/88 hover:bg-[#132230] text-slate-300 border-white/15'
                        }`}
                      >
                        <HeroPortraitSvg form={formKey} className="w-6 h-6 shrink-0" />
                        <span>{formKey === 'ben' ? 'Ben 10' : meta.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Primary Departure Action & Pure Finger Touch Guide */}
            <div className="pointer-events-auto flex flex-col sm:flex-row sm:items-center gap-3 md:items-end md:flex-col">
              <button
                type="button"
                onClick={handleStart}
                className="inline-flex items-center justify-center gap-2.5 px-7 min-h-[50px] py-3 rounded-lg bg-[#39e600] hover:bg-[#52ff1a] active:scale-[0.98] text-[#07110a] font-display font-bold text-base sm:text-lg tracking-wide transition-transform cursor-pointer shadow-[0_8px_24px_rgba(57,230,0,0.35)] whitespace-nowrap shrink-0"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>Board &amp; Run</span>
              </button>

              <p className="text-[11px] sm:text-xs text-slate-300 bg-[#081018]/88 border border-white/10 rounded-md px-3 py-2">
                On-Screen Arrow Buttons or Keyboard Arrows · W/A/S/D · Esc Pause
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ACTIVE GAMEPLAY HUD (Pure Finger Touch Viewport — Zero Arrow Buttons!) */}
      {(hud.phase === 'playing' || hud.phase === 'paused') && (
        <div className="absolute inset-0 z-10 pointer-events-none flex flex-col justify-between p-3 sm:p-4 md:p-6">
          {/* Top Perimeter Row + Left Power-Up Stack */}
          <div className="flex flex-col gap-2.5">
            <div className="flex items-start justify-between gap-2 sm:gap-4">
              {/* Top-Left Score & Hero Readout */}
              <div className="flex items-center gap-2.5 sm:gap-3 bg-[#091118]/88 border border-white/12 rounded-lg px-3 py-2 sm:px-3.5 sm:py-2.5">
                <HeroPortraitSvg form={hud.form} className="w-8 h-8 sm:w-10 sm:h-10 shrink-0" />
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono-num text-xl sm:text-2xl md:text-3xl font-bold leading-none text-white">
                      {hud.score.toLocaleString()}
                    </span>
                    {hud.scoreMultiplier > 1 && (
                      <span className="font-display text-xs sm:text-sm font-bold text-[#facc15]">
                        2X
                      </span>
                    )}
                  </div>
                  <div className="mt-1 flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs text-slate-300 font-mono-num">
                    <span>{hud.distance}m</span>
                    <span aria-hidden="true" className="text-slate-500">·</span>
                    <span>{hud.speedKmh} km/h</span>
                  </div>
                </div>
              </div>

              {/* Top-Right Orbs & Utility Controls */}
              <div className="flex items-center gap-1.5 sm:gap-2.5">
                <div className="flex items-center gap-1.5 sm:gap-2 bg-[#091118]/88 border border-white/12 rounded-lg px-2.5 sm:px-3.5 min-h-[44px]">
                  <OmnitrixEmblemSvg className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                  <span className="font-mono-num text-base sm:text-lg font-bold text-[#84ff4d]">
                    {hud.orbs}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleToggleMute}
                  aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
                  className="pointer-events-auto inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg bg-[#091118]/88 hover:bg-[#132230] border border-white/12 text-slate-200 transition-colors cursor-pointer"
                >
                  {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>

                <button
                  type="button"
                  onClick={handlePauseToggle}
                  aria-label="Pause game"
                  className="pointer-events-auto inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg bg-[#091118]/88 hover:bg-[#132230] border border-white/12 text-slate-200 transition-colors cursor-pointer"
                >
                  <Pause className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Active Animated GIF Power-Up Timers (Top-Left Edge) */}
            {activePowerUps.length > 0 && (
              <div className="flex flex-col gap-1.5 max-w-[180px] sm:max-w-[210px]">
                {activePowerUps.map(({ kind, timer, duration }) => {
                  const meta = POWERUP_META[kind];
                  const pct = Math.max(0, Math.min(100, (timer / duration) * 100));
                  return (
                    <div
                      key={kind}
                      className="flex items-center gap-2 bg-[#091118]/88 border border-white/12 rounded-lg px-2.5 py-1.5"
                    >
                      <img
                        src={meta.gif}
                        alt={meta.label}
                        className="w-7 h-7 sm:w-8 sm:h-8 shrink-0 object-contain"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between text-[11px] font-semibold">
                          <span className="truncate" style={{ color: meta.accent }}>
                            {meta.label}
                          </span>
                          <span className="text-slate-300 font-mono-num ml-1.5">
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
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Bottom Perimeter Zone: Recent GIF Pickup Toast, Alien Form Timer & On-Screen Arrow Controls */}
          <div className="flex flex-col gap-2.5 pb-1">
            {hud.recentPickup && (
              <div
                key={hud.recentPickup.id}
                className="mx-auto inline-flex items-center gap-2.5 bg-[#091118]/92 border border-white/15 rounded-lg px-3.5 py-2 shadow-lg"
              >
                <img
                  src={POWERUP_META[hud.recentPickup.kind].gif}
                  alt={POWERUP_META[hud.recentPickup.kind].label}
                  className="w-8 h-8 shrink-0 object-contain"
                />
                <div className="leading-tight">
                  <div
                    className="font-display text-sm font-bold"
                    style={{ color: POWERUP_META[hud.recentPickup.kind].accent }}
                  >
                    {POWERUP_META[hud.recentPickup.kind].label} Activated
                  </div>
                  <div className="text-[11px] text-slate-300">
                    {POWERUP_META[hud.recentPickup.kind].desc}
                  </div>
                </div>
              </div>
            )}

            {hud.form !== 'ben' && (
              <div className="mx-auto w-full max-w-[260px] sm:max-w-xs bg-[#091118]/90 border border-white/15 rounded-lg px-3.5 py-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span style={{ color: formMeta.accent }}>{formMeta.name}</span>
                  <span className="text-slate-300 font-mono-num">{hud.formTimer.toFixed(1)}s</span>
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
                <div className="mt-1 text-[11px] text-slate-400">{formMeta.perk}</div>
              </div>
            )}

            {hud.phase === 'playing' && (
              <div className="flex items-end justify-between gap-4">
                {/* Bottom-Left Arrow Steering */}
                <div className="pointer-events-auto flex items-center gap-2.5">
                  <button
                    type="button"
                    aria-label="Move left lane"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      triggerArrowAction(() => engineRef.current?.queueLaneChange(-1), true);
                    }}
                    onClick={() => triggerArrowAction(() => engineRef.current?.queueLaneChange(-1), false)}
                    className="touch-none inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-[#091118]/88 active:bg-[#193524] hover:bg-[#132230] border border-white/20 active:border-[#4ade80] text-slate-100 active:scale-95 transition-transform cursor-pointer"
                  >
                    <ArrowLeft className="w-6 h-6" />
                  </button>
                  <button
                    type="button"
                    aria-label="Move right lane"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      triggerArrowAction(() => engineRef.current?.queueLaneChange(1), true);
                    }}
                    onClick={() => triggerArrowAction(() => engineRef.current?.queueLaneChange(1), false)}
                    className="touch-none inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-[#091118]/88 active:bg-[#193524] hover:bg-[#132230] border border-white/20 active:border-[#4ade80] text-slate-100 active:scale-95 transition-transform cursor-pointer"
                  >
                    <ArrowRight className="w-6 h-6" />
                  </button>
                </div>

                {/* Bottom-Right Arrow Slide & Jump */}
                <div className="pointer-events-auto flex items-center gap-2.5">
                  <button
                    type="button"
                    aria-label="Slide or fast fall"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      triggerArrowAction(() => engineRef.current?.queueSlide(), true);
                    }}
                    onClick={() => triggerArrowAction(() => engineRef.current?.queueSlide(), false)}
                    className="touch-none inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-[#091118]/88 active:bg-[#2a1c1c] hover:bg-[#132230] border border-white/20 active:border-amber-400 text-slate-100 active:scale-95 transition-transform cursor-pointer"
                  >
                    <ArrowDown className="w-6 h-6" />
                  </button>
                  <button
                    type="button"
                    aria-label="Jump"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      triggerArrowAction(() => engineRef.current?.queueJump(), true);
                    }}
                    onClick={() => triggerArrowAction(() => engineRef.current?.queueJump(), false)}
                    className="touch-none inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-[#11261a]/92 active:bg-[#39e600] active:text-[#07110a] hover:bg-[#173524] border border-[#39e600]/60 text-[#84ff4d] active:scale-95 transition-transform cursor-pointer"
                  >
                    <ArrowUp className="w-6 h-6" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* PAUSE MODAL */}
      {hud.phase === 'paused' && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/65 p-4">
          <div className="w-full max-w-sm rounded-xl bg-[#0c1620] border border-white/15 p-6 shadow-2xl">
            <h2 className="font-display text-2xl font-bold text-white">Game Paused</h2>
            <div className="mt-2 flex items-center gap-2 text-sm text-slate-300 font-mono-num">
              <span>Score {hud.score.toLocaleString()}</span>
              <span aria-hidden="true" className="text-slate-500">·</span>
              <span>{hud.distance}m</span>
              <span aria-hidden="true" className="text-slate-500">·</span>
              <span>{hud.orbs} Orbs</span>
            </div>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={handlePauseToggle}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-[#39e600] hover:bg-[#52ff1a] text-[#07110a] font-display font-bold text-base cursor-pointer whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Resume Run</span>
              </button>
              <button
                type="button"
                onClick={handleStart}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#162433] hover:bg-[#1e3145] border border-white/10 text-slate-100 font-medium text-sm cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Restart</span>
              </button>
              <button
                type="button"
                onClick={handleReturnTitle}
                className="w-full py-2.5 px-4 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 text-sm cursor-pointer whitespace-nowrap"
              >
                Return to Station
              </button>
            </div>
          </div>
        </div>
      )}

      {/* GAME OVER MODAL */}
      {hud.phase === 'gameover' && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-xl bg-[#0c1620] border border-white/15 p-6 md:p-7 shadow-2xl">
            <div className="flex items-center gap-3">
              <OmnitrixEmblemSvg className="w-9 h-9 shrink-0" />
              <div>
                <h2 className="font-display text-2xl font-bold text-white">Run Ended</h2>
                <p className="text-xs text-slate-400">
                  {hud.score >= hud.bestScore && hud.score > 0
                    ? 'New Personal Best!'
                    : 'Omnitrix Ready for Next Attempt'}
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-[#081018] border border-white/10 p-3.5">
                <div className="text-xs text-slate-400">Final Score</div>
                <div className="mt-1 font-mono-num text-2xl font-bold text-[#65ff2e]">
                  {hud.score.toLocaleString()}
                </div>
              </div>
              <div className="rounded-lg bg-[#081018] border border-white/10 p-3.5">
                <div className="text-xs text-slate-400">Distance</div>
                <div className="mt-1 font-mono-num text-2xl font-bold text-white">
                  {hud.distance.toLocaleString()}m
                </div>
              </div>
              <div className="rounded-lg bg-[#081018] border border-white/10 p-3.5">
                <div className="text-xs text-slate-400">Orbs Collected</div>
                <div className="mt-1 font-mono-num text-xl font-bold text-white">{hud.orbs}</div>
              </div>
              <div className="rounded-lg bg-[#081018] border border-white/10 p-3.5">
                <div className="text-xs text-slate-400">Best Score</div>
                <div className="mt-1 font-mono-num text-xl font-bold text-slate-200">
                  {hud.bestScore.toLocaleString()}
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={handleStart}
                className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-5 rounded-lg bg-[#39e600] hover:bg-[#52ff1a] text-[#07110a] font-display font-bold text-base cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Play Again</span>
              </button>
              <button
                type="button"
                onClick={handleReturnTitle}
                className="py-3 px-4 rounded-lg bg-[#162433] hover:bg-[#1e3145] border border-white/10 text-slate-200 font-medium text-sm cursor-pointer whitespace-nowrap"
              >
                Station
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
