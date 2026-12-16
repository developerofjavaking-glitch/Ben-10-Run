import crashMp3 from '../assets/sfx/crash.mp3';
import jumpMp3 from '../assets/sfx/jump.mp3';
import laneMp3 from '../assets/sfx/lane.mp3';
import orbMp3 from '../assets/sfx/orb.mp3';
import slideMp3 from '../assets/sfx/slide.mp3';
import smashMp3 from '../assets/sfx/smash.mp3';
import startMp3 from '../assets/sfx/start.mp3';
import transformMp3 from '../assets/sfx/transform.mp3';

import { loadSettings } from './settings';
import { safeGetItem, safeSetItem } from './storage';

export type SfxKey =
  | 'jump'
  | 'slide'
  | 'lane'
  | 'orb'
  | 'transform'
  | 'smash'
  | 'crash'
  | 'start';

export type MusicContext = 'lobby' | 'run' | 'none';

const SFX_SOURCES: Record<SfxKey, { url: string; volume: number; poolSize: number }> = {
  jump: { url: jumpMp3, volume: 0.55, poolSize: 3 },
  slide: { url: slideMp3, volume: 0.5, poolSize: 3 },
  lane: { url: laneMp3, volume: 0.42, poolSize: 4 },
  orb: { url: orbMp3, volume: 0.45, poolSize: 6 },
  transform: { url: transformMp3, volume: 0.7, poolSize: 2 },
  smash: { url: smashMp3, volume: 0.65, poolSize: 3 },
  crash: { url: crashMp3, volume: 0.72, poolSize: 2 },
  start: { url: startMp3, volume: 0.6, poolSize: 2 },
};

// TODO: Optional MP3 slots — drop `lobby-theme.mp3` and `run-theme.mp3` in `src/assets/sfx/`
// and load via HTMLAudioElement if full pre-recorded music tracks are preferred over the WebAudio synth loop.
const LOBBY_PATTERN = [130.81, 155.56, 174.61, 196.0, 155.56, 196.0, 233.08, 196.0];
const RUN_PATTERN = [130.81, 130.81, 196.0, 233.08, 174.61, 196.0, 261.63, 233.08];

class SoundManager {
  private pools = new Map<SfxKey, HTMLAudioElement[]>();
  private poolIdx = new Map<SfxKey, number>();
  private sfxBuffers = new Map<SfxKey, AudioBuffer>();
  private sfxDecodeStarted = false;
  private muted = false;
  private sfxVolume = 0.78;
  private musicVolume = 0.42;
  private initialized = false;
  private unlocked = false;
  private htmlAudioPrimed = false;
  private htmlAudioPriming = false;

  private audioCtx: AudioContext | null = null;
  private sfxGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private musicContext: MusicContext = 'none';
  private musicTimer: ReturnType<typeof globalThis.setInterval> | null = null;
  private musicStep = 0;
  private currentMusicIntervalMs = 235;
  private musicSpeedRatio = 0;
  private musicBossActive = false;
  private musicOverdrive = false;
  private hapticsEnabled = true;

  constructor() {
    const settings = loadSettings();
    this.sfxVolume = settings.sfxVolume;
    this.musicVolume = settings.musicVolume;
    this.hapticsEnabled = settings.hapticsEnabled;
    const saved = safeGetItem('ben10run_muted');
    if (saved === 'true') this.muted = true;
  }

  public init(): void {
    if (this.initialized || typeof Audio === 'undefined') return;
    this.initialized = true;

    (Object.keys(SFX_SOURCES) as SfxKey[]).forEach((key) => {
      const { url, volume, poolSize } = SFX_SOURCES[key];
      const list: HTMLAudioElement[] = [];
      for (let i = 0; i < poolSize; i++) {
        const audio = new Audio(url);
        audio.preload = 'auto';
        audio.volume = this.computeSfxElementVolume(volume);
        list.push(audio);
      }
      this.pools.set(key, list);
      this.poolIdx.set(key, 0);
    });
  }

  private computeSfxElementVolume(baseVolume: number): number {
    return Math.max(0, Math.min(1, baseVolume * this.sfxVolume));
  }

  private refreshPoolVolumes(): void {
    (Object.keys(SFX_SOURCES) as SfxKey[]).forEach((key) => {
      const base = SFX_SOURCES[key].volume;
      const pool = this.pools.get(key);
      if (!pool) return;
      const v = this.computeSfxElementVolume(base);
      for (let i = 0; i < pool.length; i++) {
        pool[i].volume = v;
      }
    });
    if (this.audioCtx && this.sfxGain) {
      this.sfxGain.gain.setTargetAtTime(
        this.muted ? 0 : this.sfxVolume,
        this.audioCtx.currentTime,
        0.02
      );
    }
  }

  private ensureAudioNodes(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.audioCtx) {
      this.audioCtx = new AudioCtx();
      this.musicGain = this.audioCtx.createGain();
      this.musicGain.gain.value = this.getEffectiveMusicGain();
      this.musicGain.connect(this.audioCtx.destination);

      this.sfxGain = this.audioCtx.createGain();
      this.sfxGain.gain.value = this.muted ? 0 : this.sfxVolume;
      this.sfxGain.connect(this.audioCtx.destination);
    }
    if (this.audioCtx.state === 'suspended') {
      void this.audioCtx
        .resume()
        .then(() => {
          if (
            this.audioCtx?.state === 'running' &&
            this.unlocked &&
            this.musicTimer === null &&
            !this.muted &&
            this.musicVolume > 0.005 &&
            this.musicContext !== 'none'
          ) {
            this.restartMusicLoop();
          }
        })
        .catch(() => {});
    }
    return this.audioCtx;
  }

  private preloadSfxBuffers(): void {
    if (this.sfxDecodeStarted || typeof fetch !== 'function') return;
    const ctx = this.ensureAudioNodes();
    if (!ctx) return;
    this.sfxDecodeStarted = true;

    (Object.keys(SFX_SOURCES) as SfxKey[]).forEach((key) => {
      const { url } = SFX_SOURCES[key];
      void fetch(url)
        .then((res) => (res.ok ? res.arrayBuffer() : Promise.reject(new Error('fetch failed'))))
        .then((buf) => ctx.decodeAudioData(buf))
        .then((decoded) => {
          this.sfxBuffers.set(key, decoded);
        })
        .catch(() => {
          // Keep HTMLAudioElement fallback if decodeAudioData is unavailable
        });
    });
  }

  private getEffectiveMusicGain(): number {
    if (this.muted || this.musicVolume <= 0.005 || this.musicContext === 'none') return 0;
    const contextCap = this.musicContext === 'run' ? 0.08 : 0.065;
    return this.musicVolume * contextCap;
  }

  private syncMusicGain(): void {
    if (!this.audioCtx || !this.musicGain) return;
    this.musicGain.gain.setTargetAtTime(this.getEffectiveMusicGain(), this.audioCtx.currentTime, 0.08);
  }

  private scheduleMusicTick = (): void => {
    if (
      !this.unlocked ||
      this.muted ||
      this.musicVolume <= 0.005 ||
      this.musicContext === 'none' ||
      (typeof document !== 'undefined' && document.hidden)
    ) {
      return;
    }

    const ctx = this.ensureAudioNodes();
    const gain = this.musicGain;
    if (!ctx || !gain || ctx.state !== 'running') return;

    const isRun = this.musicContext === 'run';
    const step = this.musicStep;
    const pattern = isRun ? RUN_PATTERN : LOBBY_PATTERN;
    const baseFreq = pattern[step % pattern.length];
    const freq = isRun && this.musicBossActive && step % 4 === 2 ? baseFreq * 0.94387 : baseFreq;
    this.musicStep += 1;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const noteGain = ctx.createGain();

    osc.type = isRun ? (this.musicBossActive ? 'square' : 'sawtooth') : 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    const cutoff = isRun
      ? 860 + this.musicSpeedRatio * 520 + (this.musicBossActive ? 340 : 0) + (this.musicOverdrive ? 260 : 0)
      : 620;
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff, now);

    const dur = isRun ? Math.max(0.14, 0.2 - this.musicSpeedRatio * 0.04) : 0.36;
    noteGain.gain.setValueAtTime(0.001, now);
    noteGain.gain.exponentialRampToValueAtTime(1.0, now + 0.025);
    noteGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(filter);
    filter.connect(noteGain);
    noteGain.connect(gain);

    osc.start(now);
    osc.stop(now + dur + 0.03);

    // Dynamic bass / overdrive pulse layer during fast runs, overdrive, or boss fights
    if (isRun && (this.musicSpeedRatio > 0.35 || this.musicBossActive || this.musicOverdrive) && step % 2 === 0) {
      const subOsc = ctx.createOscillator();
      const subGain = ctx.createGain();
      subOsc.type = this.musicBossActive ? 'sawtooth' : 'triangle';
      subOsc.frequency.setValueAtTime(baseFreq * 0.5, now);
      const subPeak = this.musicBossActive ? 0.52 : this.musicOverdrive ? 0.45 : 0.32;
      subGain.gain.setValueAtTime(0.001, now);
      subGain.gain.exponentialRampToValueAtTime(subPeak, now + 0.015);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + dur * 0.95);
      subOsc.connect(subGain);
      subGain.connect(gain);
      subOsc.start(now);
      subOsc.stop(now + dur + 0.03);
    }
  };

  private computeTargetMusicIntervalMs(): number {
    if (this.musicContext !== 'run') return 440;
    const raw =
      235 -
      this.musicSpeedRatio * 48 -
      (this.musicBossActive ? 22 : 0) -
      (this.musicOverdrive ? 18 : 0);
    return Math.max(155, Math.min(245, Math.round(raw)));
  }

  private restartMusicLoop(): void {
    if (this.musicTimer !== null) {
      globalThis.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    this.syncMusicGain();
    if (!this.unlocked || this.muted || this.musicVolume <= 0.005 || this.musicContext === 'none') {
      return;
    }
    this.ensureAudioNodes();
    this.currentMusicIntervalMs = this.computeTargetMusicIntervalMs();
    this.musicTimer = globalThis.setInterval(this.scheduleMusicTick, this.currentMusicIntervalMs);
  }

  public setMusicContext(context: MusicContext): void {
    if (this.musicContext === context) return;
    this.musicContext = context;
    this.musicStep = 0;
    if (context !== 'run') {
      this.musicSpeedRatio = 0;
      this.musicBossActive = false;
      this.musicOverdrive = false;
    }
    this.restartMusicLoop();
  }

  public setMusicIntensity(opts: {
    speedRatio: number;
    bossActive: boolean;
    overdrive: boolean;
  }): void {
    const clampedRatio = Math.max(0, Math.min(1, Number.isFinite(opts.speedRatio) ? opts.speedRatio : 0));
    this.musicSpeedRatio = clampedRatio;
    this.musicBossActive = opts.bossActive;
    this.musicOverdrive = opts.overdrive;
    if (this.musicContext !== 'run' || this.musicTimer === null) return;
    const nextInterval = this.computeTargetMusicIntervalMs();
    if (Math.abs(nextInterval - this.currentMusicIntervalMs) >= 12) {
      this.restartMusicLoop();
    }
  }

  public setHapticsEnabled(enabled: boolean): void {
    this.hapticsEnabled = Boolean(enabled);
  }

  public triggerHaptic(pattern: number | number[]): void {
    if (!this.hapticsEnabled) return;
    if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
    try {
      navigator.vibrate(pattern);
    } catch {
      // ignore unsupported or blocked vibration calls
    }
  }

  public getSfxVolume(): number {
    return this.sfxVolume;
  }

  public setSfxVolume(volume: number): void {
    if (!Number.isFinite(volume)) return;
    this.sfxVolume = Math.max(0, Math.min(1, volume));
    this.refreshPoolVolumes();
  }

  public getMusicVolume(): number {
    return this.musicVolume;
  }

  public setMusicVolume(volume: number): void {
    if (!Number.isFinite(volume)) return;
    this.musicVolume = Math.max(0, Math.min(1, volume));
    this.restartMusicLoop();
  }

  public unlock(): void {
    // Fast-path: zero work on every tap/key press once unlocked and AudioContext is running
    if (this.unlocked && this.htmlAudioPrimed) {
      if (this.audioCtx && this.audioCtx.state === 'suspended') {
        this.audioCtx.resume().catch(() => {});
      }
      return;
    }

    if (!this.initialized) this.init();
    if (typeof Audio === 'undefined') return;

    const ctx = this.ensureAudioNodes();
    const resumePromise =
      ctx && ctx.state === 'suspended' ? ctx.resume().catch(() => {}) : null;
    this.preloadSfxBuffers();

    if (!this.unlocked) {
      this.unlocked = true;
      this.restartMusicLoop();
    } else {
      this.resumeIfNeeded();
    }

    if (this.muted || this.htmlAudioPrimed || this.htmlAudioPriming) return;

    const handlePrimerFailure = () => {
      if (this.musicCtxRunning()) return;
      if (resumePromise) {
        void resumePromise.then(() => {
          if (this.musicCtxRunning()) {
            this.unlocked = true;
            this.restartMusicLoop();
          } else {
            this.unlocked = false;
            this.restartMusicLoop();
          }
        });
      } else {
        this.unlocked = false;
        this.restartMusicLoop();
      }
    };

    // Prime HTMLAudio once so pooled fallback elements are unlocked without per-tap allocations
    this.htmlAudioPriming = true;
    try {
      const primer = new Audio(SFX_SOURCES.lane.url);
      primer.volume = 0;
      const p = primer.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          this.htmlAudioPrimed = true;
          this.htmlAudioPriming = false;
          primer.pause();
          primer.removeAttribute('src');
          primer.load();
        }).catch(() => {
          this.htmlAudioPriming = false;
          handlePrimerFailure();
        });
      } else {
        this.htmlAudioPrimed = true;
        this.htmlAudioPriming = false;
      }
    } catch {
      this.htmlAudioPriming = false;
      handlePrimerFailure();
    }
  }

  private musicCtxRunning(): boolean {
    return Boolean(this.audioCtx && this.audioCtx.state === 'running');
  }

  public resumeIfNeeded(): void {
    if (!this.unlocked || this.muted) {
      return;
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    safeSetItem('ben10run_muted', String(muted));
    this.refreshPoolVolumes();
    this.restartMusicLoop();
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public play(key: SfxKey, playbackRate = 1.0): void {
    if (this.muted || this.sfxVolume <= 0.005) return;
    if (!this.initialized) this.init();

    const safeRate = Number.isFinite(playbackRate) ? Math.max(0.5, Math.min(2.5, playbackRate)) : 1.0;

    // Prefer decoded WebAudio buffer playback for zero-hitch rapid SFX (e.g. orb chains)
    const buffer = this.sfxBuffers.get(key);
    if (buffer && this.audioCtx && this.sfxGain && this.audioCtx.state === 'running') {
      try {
        const src = this.audioCtx.createBufferSource();
        src.buffer = buffer;
        src.playbackRate.value = safeRate;
        const perKeyGain = this.audioCtx.createGain();
        perKeyGain.gain.value = SFX_SOURCES[key].volume;
        src.connect(perKeyGain);
        perKeyGain.connect(this.sfxGain);
        src.start();
        return;
      } catch {
        // Fallback to HTMLAudio pool below
      }
    }

    const pool = this.pools.get(key);
    if (!pool || pool.length === 0) return;

    const idx = this.poolIdx.get(key) ?? 0;
    const audio = pool[idx % pool.length];
    this.poolIdx.set(key, (idx + 1) % pool.length);

    try {
      audio.playbackRate = safeRate;
      audio.currentTime = 0;
      const p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          // Autoplay blocked before first gesture; safely ignore
        });
      }
    } catch {
      // ignore playback error
    }
  }

  // TODO: Replace pitched 'start' SFX with a dedicated `train-horn.mp3` file in `src/assets/sfx/` if desired.
  public playHorn(): void {
    this.play('start', 1.65);
  }
}

export const soundManager = new SoundManager();
