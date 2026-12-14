import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Gamepad2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  Ben10TitleLockup,
  HeroPortraitSvg,
  OmnitrixEmblemSvg,
} from './components/SvgIcons';
import { soundManager } from './game/audio';
import { HudSnapshot, RunnerEngine } from './game/RunnerEngine';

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
};

const FORM_LABELS: Record<HudSnapshot['form'], { name: string; perk: string; accent: string }> = {
  ben: { name: 'Ben Tennyson', perk: 'Standard Runner', accent: '#4ade80' },
  xlr8: { name: 'XLR8', perk: 'Turbo Speed · Orb Magnet', accent: '#38bdf8' },
  diamondhead: { name: 'Diamondhead', perk: 'Crystal Smasher Shield', accent: '#2dd4bf' },
};

function detectTouchControlsDefault(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(pointer: coarse)').matches ||
    'ontouchstart' in window ||
    window.innerWidth < 900
  );
}

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<RunnerEngine | null>(null);
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [muted, setMuted] = useState<boolean>(() => soundManager.isMuted());
  const [showTouchControls, setShowTouchControls] = useState<boolean>(() =>
    detectTouchControlsDefault()
  );
  const manualTouchOverrideRef = useRef<boolean>(false);
  const lastTouchBtnAtRef = useRef<number>(0);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const engine = new RunnerEngine(container, (snapshot) => {
      setHud(snapshot);
    });
    engineRef.current = engine;

    const onResize = () => {
      if (!manualTouchOverrideRef.current) {
        setShowTouchControls(detectTouchControlsDefault());
      }
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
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

  const handleToggleTouchControls = useCallback(() => {
    manualTouchOverrideRef.current = true;
    setShowTouchControls((prev) => !prev);
  }, []);

  const triggerTouchAction = useCallback((action: () => void, fromPointerDown: boolean) => {
    const now = performance.now();
    if (fromPointerDown) {
      lastTouchBtnAtRef.current = now;
      soundManager.unlock();
      action();
    } else if (now - lastTouchBtnAtRef.current > 350) {
      soundManager.unlock();
      action();
    }
  }, []);

  const formMeta = FORM_LABELS[hud.form];
  const formProgressPct =
    hud.form !== 'ben' ? Math.max(0, Math.min(100, (hud.formTimer / hud.formDuration) * 100)) : 0;

  return (
    <div className="relative w-screen h-[100dvh] overflow-hidden bg-[#070d12] text-slate-100 touch-none">
      {/* Isolated WebGL Viewport */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full touch-none" />

      {/* TITLE SCREEN */}
      {hud.phase === 'title' && (
        <div className="absolute inset-0 z-10 flex flex-col justify-between p-4 sm:p-6 md:p-10 pointer-events-none bg-gradient-to-r from-[#070d12]/80 via-[#070d12]/30 to-transparent">
          <div className="flex items-start justify-between">
            <div className="max-w-md pointer-events-auto">
              <div className="max-w-[280px] sm:max-w-[380px] md:max-w-[440px]">
                <Ben10TitleLockup />
              </div>
              <p className="mt-2 sm:mt-3 text-xs sm:text-sm md:text-base text-slate-200 max-w-sm leading-relaxed">
                Dash down the Bellwood Metro track, dodge hover-trains and alien drones, and grab
                Omnitrix Cores to transform into XLR8 or Diamondhead.
              </p>

              {hud.bestScore > 0 && (
                <div className="mt-3 flex items-center gap-2 text-xs sm:text-sm text-slate-300 font-mono-num">
                  <span>Best Score {hud.bestScore.toLocaleString()}</span>
                  <span aria-hidden="true" className="text-slate-500">·</span>
                  <span>Best Distance {hud.bestDistance.toLocaleString()}m</span>
                </div>
              )}

              <div className="mt-5 flex items-center gap-2.5 sm:gap-3">
                <button
                  type="button"
                  onClick={handleStart}
                  className="inline-flex items-center gap-2.5 px-6 sm:px-7 min-h-[48px] py-3 rounded-lg bg-[#39e600] hover:bg-[#52ff1a] active:scale-[0.98] text-[#07110a] font-display font-bold text-base sm:text-lg tracking-wide transition-transform cursor-pointer shadow-[0_8px_24px_rgba(57,230,0,0.35)] whitespace-nowrap shrink-0"
                >
                  <Play className="w-5 h-5 fill-current" />
                  <span>Start Run</span>
                </button>

                <button
                  type="button"
                  onClick={handleToggleMute}
                  aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
                  className="inline-flex items-center justify-center min-w-[48px] min-h-[48px] rounded-lg bg-[#0d1824]/90 hover:bg-[#152536] border border-white/15 text-slate-200 transition-colors cursor-pointer shrink-0"
                >
                  {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                </button>

                <button
                  type="button"
                  onClick={handleToggleTouchControls}
                  aria-label={showTouchControls ? 'Hide touch buttons' : 'Show touch buttons'}
                  title={showTouchControls ? 'Touch buttons: On' : 'Touch buttons: Off'}
                  className={`inline-flex items-center justify-center min-w-[48px] min-h-[48px] rounded-lg border transition-colors cursor-pointer shrink-0 ${
                    showTouchControls
                      ? 'bg-[#122b1e]/95 border-[#39e600]/60 text-[#65ff2e]'
                      : 'bg-[#0d1824]/90 hover:bg-[#152536] border-white/15 text-slate-300'
                  }`}
                >
                  <Gamepad2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 text-[11px] sm:text-xs md:text-sm text-slate-300">
            <p className="bg-[#091118]/85 border border-white/10 rounded-md px-3 py-2">
              Swipe or use Touch Pad on Mobile · A/D Lane · W/Space Jump · S Slide · Esc Pause
            </p>
          </div>
        </div>
      )}

      {/* ACTIVE GAMEPLAY HUD (Low-occlusion perimeter clusters, >= 85% playfield clear) */}
      {(hud.phase === 'playing' || hud.phase === 'paused') && (
        <div className="absolute inset-0 z-10 pointer-events-none flex flex-col justify-between p-3 sm:p-4 md:p-6">
          {/* Top Perimeter Row */}
          <div className="flex items-start justify-between gap-2 sm:gap-4">
            {/* Top-Left Score & Hero Readout */}
            <div className="flex items-center gap-2.5 sm:gap-3 bg-[#091118]/88 border border-white/12 rounded-lg px-3 py-2 sm:px-3.5 sm:py-2.5">
              <HeroPortraitSvg form={hud.form} className="w-8 h-8 sm:w-10 sm:h-10 shrink-0" />
              <div>
                <div className="font-mono-num text-xl sm:text-2xl md:text-3xl font-bold leading-none text-white">
                  {hud.score.toLocaleString()}
                </div>
                <div className="mt-1 flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs text-slate-300 font-mono-num">
                  <span>{hud.distance}m</span>
                  <span aria-hidden="true" className="text-slate-500">·</span>
                  <span>{hud.speedKmh} km/h</span>
                </div>
              </div>
            </div>

            {/* Top-Right Orbs & Action Buttons (44px+ mobile touch hitboxes) */}
            <div className="flex items-center gap-1.5 sm:gap-2.5">
              <div className="flex items-center gap-1.5 sm:gap-2 bg-[#091118]/88 border border-white/12 rounded-lg px-2.5 sm:px-3.5 min-h-[44px]">
                <OmnitrixEmblemSvg className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                <span className="font-mono-num text-base sm:text-lg font-bold text-[#84ff4d]">
                  {hud.orbs}
                </span>
              </div>

              <button
                type="button"
                onClick={handleToggleTouchControls}
                aria-label={showTouchControls ? 'Hide touch buttons' : 'Show touch buttons'}
                className={`pointer-events-auto inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg border transition-colors cursor-pointer ${
                  showTouchControls
                    ? 'bg-[#122b1e]/92 border-[#39e600]/60 text-[#65ff2e]'
                    : 'bg-[#091118]/88 hover:bg-[#132230] border-white/12 text-slate-300'
                }`}
              >
                <Gamepad2 className="w-4 h-4" />
              </button>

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

          {/* Bottom Zone: Alien Timer + Thumb-Zone Mobile Controls */}
          <div className="flex flex-col gap-2.5">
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

            {showTouchControls && hud.phase === 'playing' && (
              <div className="flex items-end justify-between gap-4 pb-1">
                {/* Bottom-Left Thumb Steering */}
                <div className="pointer-events-auto flex items-center gap-2.5">
                  <button
                    type="button"
                    aria-label="Move left lane"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      triggerTouchAction(() => engineRef.current?.queueLaneChange(-1), true);
                    }}
                    onClick={() => triggerTouchAction(() => engineRef.current?.queueLaneChange(-1), false)}
                    className="touch-none inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-[#091118]/88 active:bg-[#193524] border border-white/20 active:border-[#4ade80] text-slate-100 active:scale-95 transition-transform cursor-pointer"
                  >
                    <ArrowLeft className="w-6 h-6" />
                  </button>
                  <button
                    type="button"
                    aria-label="Move right lane"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      triggerTouchAction(() => engineRef.current?.queueLaneChange(1), true);
                    }}
                    onClick={() => triggerTouchAction(() => engineRef.current?.queueLaneChange(1), false)}
                    className="touch-none inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-[#091118]/88 active:bg-[#193524] border border-white/20 active:border-[#4ade80] text-slate-100 active:scale-95 transition-transform cursor-pointer"
                  >
                    <ArrowRight className="w-6 h-6" />
                  </button>
                </div>

                {/* Bottom-Right Thumb Jump & Slide */}
                <div className="pointer-events-auto flex items-center gap-2.5">
                  <button
                    type="button"
                    aria-label="Slide or fast fall"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      triggerTouchAction(() => engineRef.current?.queueSlide(), true);
                    }}
                    onClick={() => triggerTouchAction(() => engineRef.current?.queueSlide(), false)}
                    className="touch-none inline-flex flex-col items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-[#091118]/88 active:bg-[#2a1c1c] border border-white/20 active:border-amber-400 text-slate-100 active:scale-95 transition-transform cursor-pointer"
                  >
                    <ArrowDown className="w-6 h-6" />
                  </button>
                  <button
                    type="button"
                    aria-label="Jump"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      triggerTouchAction(() => engineRef.current?.queueJump(), true);
                    }}
                    onClick={() => triggerTouchAction(() => engineRef.current?.queueJump(), false)}
                    className="touch-none inline-flex flex-col items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-[#11261a]/92 active:bg-[#39e600] active:text-[#07110a] border border-[#39e600]/60 text-[#84ff4d] active:scale-95 transition-transform cursor-pointer"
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
                Return to Title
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
                Title
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
