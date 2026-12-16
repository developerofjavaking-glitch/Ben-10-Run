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
  private sfxCompressor: DynamicsCompressorNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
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
        audio.muted = this.muted;
        audio.volume = this.muted ? 0 : this.computeSfxElementVolume(volume);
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
      const v = this.muted ? 0 : this.computeSfxElementVolume(base);
      for (let i = 0; i < pool.length; i++) {
        pool[i].muted = this.muted;
        pool[i].volume = v;
        if (this.muted && typeof pool[i].pause === 'function') {
          pool[i].pause();
        }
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
      if (typeof this.audioCtx.createDynamicsCompressor === 'function') {
        this.sfxCompressor = this.audioCtx.createDynamicsCompressor();
        this.sfxCompressor.threshold.value = -14;
        this.sfxCompressor.knee.value = 18;
        this.sfxCompressor.ratio.value = 6;
        this.sfxCompressor.attack.value = 0.003;
        this.sfxCompressor.release.value = 0.14;
        this.sfxGain.connect(this.sfxCompressor);
        this.sfxCompressor.connect(this.audioCtx.destination);
      } else {
        this.sfxGain.connect(this.audioCtx.destination);
      }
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
      if (this.audioCtx && this.audioCtx.state === 'suspended' && !this.muted) {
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

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer | null {
    if (this.noiseBuffer) return this.noiseBuffer;
    if (typeof ctx.createBuffer !== 'function') return null;
    try {
      const length = Math.max(1, Math.floor((ctx.sampleRate || 44100) * 0.4));
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate || 44100);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
      return buffer;
    } catch {
      return null;
    }
  }

  private playSynthAccent(key: SfxKey, rate: number): void {
    const ctx = this.audioCtx;
    const dest = this.sfxGain;
    if (!ctx || !dest || ctx.state !== 'running') return;
    if (typeof ctx.createOscillator !== 'function') return;

    try {
      const now = ctx.currentTime;

      if (key === 'lane') {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(310 * rate, now);
        osc.frequency.exponentialRampToValueAtTime(590 * rate, now + 0.048);
        g.gain.setValueAtTime(0.001, now);
        g.gain.exponentialRampToValueAtTime(0.16, now + 0.008);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
        osc.connect(g);
        g.connect(dest);
        osc.start(now);
        osc.stop(now + 0.065);
        return;
      }

      if (key === 'jump') {
        const osc = ctx.createOscillator();
        const shimmer = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(220 * rate, now);
        osc.frequency.exponentialRampToValueAtTime(640 * rate, now + 0.13);
        shimmer.type = 'triangle';
        shimmer.frequency.setValueAtTime(440 * rate, now);
        shimmer.frequency.exponentialRampToValueAtTime(980 * rate, now + 0.11);
        g.gain.setValueAtTime(0.001, now);
        g.gain.exponentialRampToValueAtTime(0.2, now + 0.014);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.145);
        osc.connect(g);
        shimmer.connect(g);
        g.connect(dest);
        osc.start(now);
        shimmer.start(now);
        osc.stop(now + 0.155);
        shimmer.stop(now + 0.155);
        return;
      }

      if (key === 'slide') {
        const sub = ctx.createOscillator();
        const g = ctx.createGain();
        sub.type = 'triangle';
        sub.frequency.setValueAtTime(280 * rate, now);
        sub.frequency.exponentialRampToValueAtTime(92, now + 0.14);
        g.gain.setValueAtTime(0.001, now);
        g.gain.exponentialRampToValueAtTime(0.18, now + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.155);
        sub.connect(g);
        g.connect(dest);
        sub.start(now);
        sub.stop(now + 0.16);

        const nb = this.getNoiseBuffer(ctx);
        if (nb && typeof ctx.createBufferSource === 'function' && typeof ctx.createBiquadFilter === 'function') {
          const ns = ctx.createBufferSource();
          ns.buffer = nb;
          const filter = ctx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.Q.value = 2.4;
          filter.frequency.setValueAtTime(1750, now);
          filter.frequency.exponentialRampToValueAtTime(360, now + 0.14);
          const ng = ctx.createGain();
          ng.gain.setValueAtTime(0.001, now);
          ng.gain.exponentialRampToValueAtTime(0.16, now + 0.012);
          ng.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
          ns.connect(filter);
          filter.connect(ng);
          ng.connect(dest);
          ns.start(now);
          ns.stop(now + 0.16);
        }
        return;
      }

      if (key === 'orb') {
        const base = 784 * rate;
        const notes = [base, base * 1.498];
        for (let i = 0; i < notes.length; i++) {
          const t0 = now + i * 0.026;
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = i === 0 ? 'sine' : 'triangle';
          osc.frequency.setValueAtTime(notes[i], t0);
          g.gain.setValueAtTime(0.001, t0);
          g.gain.exponentialRampToValueAtTime(i === 0 ? 0.14 : 0.11, t0 + 0.008);
          g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.11);
          osc.connect(g);
          g.connect(dest);
          osc.start(t0);
          osc.stop(t0 + 0.12);
        }
        return;
      }

      if (key === 'transform') {
        const chord = [523.25, 659.25, 1046.5];
        for (let i = 0; i < chord.length; i++) {
          const t0 = now + i * 0.032;
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = i === 0 ? 'sawtooth' : 'triangle';
          osc.frequency.setValueAtTime(chord[i] * 0.85, t0);
          osc.frequency.exponentialRampToValueAtTime(chord[i] * rate, t0 + 0.12);
          g.gain.setValueAtTime(0.001, t0);
          g.gain.exponentialRampToValueAtTime(0.14, t0 + 0.015);
          g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.22);
          osc.connect(g);
          g.connect(dest);
          osc.start(t0);
          osc.stop(t0 + 0.23);
        }
        return;
      }

      if (key === 'smash') {
        const sub = ctx.createOscillator();
        const g = ctx.createGain();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(135, now);
        sub.frequency.exponentialRampToValueAtTime(34, now + 0.22);
        g.gain.setValueAtTime(0.001, now);
        g.gain.exponentialRampToValueAtTime(0.38, now + 0.012);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.23);
        sub.connect(g);
        g.connect(dest);
        sub.start(now);
        sub.stop(now + 0.24);

        const nb = this.getNoiseBuffer(ctx);
        if (nb && typeof ctx.createBufferSource === 'function' && typeof ctx.createBiquadFilter === 'function') {
          const ns = ctx.createBufferSource();
          ns.buffer = nb;
          const filter = ctx.createBiquadFilter();
          filter.type = 'highpass';
          filter.frequency.setValueAtTime(950, now);
          const ng = ctx.createGain();
          ng.gain.setValueAtTime(0.001, now);
          ng.gain.exponentialRampToValueAtTime(0.2, now + 0.008);
          ng.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
          ns.connect(filter);
          filter.connect(ng);
          ng.connect(dest);
          ns.start(now);
          ns.stop(now + 0.15);
        }
        return;
      }

      if (key === 'crash') {
        const boom = ctx.createOscillator();
        const g = ctx.createGain();
        boom.type = 'sawtooth';
        boom.frequency.setValueAtTime(118, now);
        boom.frequency.exponentialRampToValueAtTime(28, now + 0.34);
        g.gain.setValueAtTime(0.001, now);
        g.gain.exponentialRampToValueAtTime(0.42, now + 0.014);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
        boom.connect(g);
        g.connect(dest);
        boom.start(now);
        boom.stop(now + 0.38);

        const nb = this.getNoiseBuffer(ctx);
        if (nb && typeof ctx.createBufferSource === 'function' && typeof ctx.createBiquadFilter === 'function') {
          const ns = ctx.createBufferSource();
          ns.buffer = nb;
          const filter = ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(2200, now);
          filter.frequency.exponentialRampToValueAtTime(280, now + 0.28);
          const ng = ctx.createGain();
          ng.gain.setValueAtTime(0.001, now);
          ng.gain.exponentialRampToValueAtTime(0.28, now + 0.01);
          ng.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
          ns.connect(filter);
          filter.connect(ng);
          ng.connect(dest);
          ns.start(now);
          ns.stop(now + 0.31);
        }
        return;
      }

      if (key === 'start') {
        const fanfare = [440, 554.37, 880];
        for (let i = 0; i < fanfare.length; i++) {
          const t0 = now + i * 0.055;
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(fanfare[i] * rate, t0);
          g.gain.setValueAtTime(0.001, t0);
          g.gain.exponentialRampToValueAtTime(0.18, t0 + 0.012);
          g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.16);
          osc.connect(g);
          g.connect(dest);
          osc.start(t0);
          osc.stop(t0 + 0.17);
        }
      }
    } catch {
      // ignore synth accent errors
    }
  }

  public play(key: SfxKey, playbackRate = 1.0): void {
    if (this.muted || this.sfxVolume <= 0.005) return;
    if (!this.initialized) this.init();

    const safeRate = Number.isFinite(playbackRate) ? Math.max(0.5, Math.min(2.5, playbackRate)) : 1.0;

    // Layer crisp WebAudio synthesis polish on every trigger
    this.playSynthAccent(key, safeRate);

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

  public playHorn(): void {
    if (this.muted || this.sfxVolume <= 0.005) return;
    if (!this.initialized) this.init();
    if (this.audioCtx && this.sfxGain && this.audioCtx.state === 'running' && typeof this.audioCtx.createOscillator === 'function') {
      try {
        const ctx = this.audioCtx;
        const now = ctx.currentTime;
        const tones = [277.18, 349.23];
        for (let i = 0; i < tones.length; i++) {
          const osc = ctx.createOscillator();
          const filter = typeof ctx.createBiquadFilter === 'function' ? ctx.createBiquadFilter() : null;
          const g = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(tones[i], now);
          osc.frequency.linearRampToValueAtTime(tones[i] * 0.96, now + 0.36);

          g.gain.setValueAtTime(0.001, now);
          g.gain.exponentialRampToValueAtTime(0.18, now + 0.04);
          g.gain.setValueAtTime(0.16, now + 0.24);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

          if (filter) {
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(1200, now);
            osc.connect(filter);
            filter.connect(g);
          } else {
            osc.connect(g);
          }
          g.connect(this.sfxGain);
          osc.start(now);
          osc.stop(now + 0.4);
        }
        return;
      } catch {
        // fallback below
      }
    }
    this.play('start', 1.65);
  }

  public playNearMiss(): void {
    if (this.muted || this.sfxVolume <= 0.005) return;
    if (!this.audioCtx || !this.sfxGain || this.audioCtx.state !== 'running') return;
    if (typeof this.audioCtx.createOscillator !== 'function') return;
    try {
      const ctx = this.audioCtx;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1180, now);
      osc.frequency.exponentialRampToValueAtTime(380, now + 0.14);
      g.gain.setValueAtTime(0.001, now);
      g.gain.exponentialRampToValueAtTime(0.22, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.16);
    } catch {
      // ignore synth failures
    }
  }

  public playSurge(): void {
    if (this.muted || this.sfxVolume <= 0.005) return;
    this.play('transform', 1.18);
    if (!this.audioCtx || !this.sfxGain || this.audioCtx.state !== 'running') return;
    if (typeof this.audioCtx.createOscillator !== 'function') return;
    try {
      const ctx = this.audioCtx;
      const now = ctx.currentTime;
      const sweep = ctx.createOscillator();
      const g = ctx.createGain();
      sweep.type = 'sawtooth';
      sweep.frequency.setValueAtTime(180, now);
      sweep.frequency.exponentialRampToValueAtTime(1320, now + 0.28);
      g.gain.setValueAtTime(0.001, now);
      g.gain.exponentialRampToValueAtTime(0.28, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      sweep.connect(g);
      g.connect(this.sfxGain);
      sweep.start(now);
      sweep.stop(now + 0.35);
    } catch {
      // ignore synth failures
    }
  }

  public playBossWarning(): void {
    if (this.muted || this.sfxVolume <= 0.005) return;
    if (!this.audioCtx || !this.sfxGain || this.audioCtx.state !== 'running') return;
    if (typeof this.audioCtx.createOscillator !== 'function') return;
    try {
      const ctx = this.audioCtx;
      const now = ctx.currentTime;
      for (let i = 0; i < 2; i++) {
        const t0 = now + i * 0.095;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(i === 0 ? 740 : 988, t0);
        g.gain.setValueAtTime(0.001, t0);
        g.gain.exponentialRampToValueAtTime(0.14, t0 + 0.01);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.075);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(t0);
        osc.stop(t0 + 0.08);
      }
    } catch {
      // ignore synth failures
    }
  }

  public playBossLaser(): void {
    if (this.muted || this.sfxVolume <= 0.005) return;
    if (!this.audioCtx || !this.sfxGain || this.audioCtx.state !== 'running') return;
    if (typeof this.audioCtx.createOscillator !== 'function') return;
    try {
      const ctx = this.audioCtx;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(860, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.22);
      g.gain.setValueAtTime(0.001, now);
      g.gain.exponentialRampToValueAtTime(0.24, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.25);
    } catch {
      // ignore synth failures
    }
  }

  public playOmnitrixTimeout(): void {
    if (this.muted || this.sfxVolume <= 0.005) return;
    if (!this.audioCtx || !this.sfxGain || this.audioCtx.state !== 'running') return;
    try {
      const ctx = this.audioCtx;
      const now = ctx.currentTime;
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.42, now);
      master.connect(this.sfxGain);

      // Classic 3-beep descending Omnitrix red-timeout power-down
      const notes = [680, 510, 340];
      for (let i = 0; i < notes.length; i++) {
        const t0 = now + i * 0.085;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(notes[i], t0);
        osc.frequency.exponentialRampToValueAtTime(notes[i] * 0.62, t0 + 0.075);

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1400 - i * 280, t0);

        g.gain.setValueAtTime(0.001, t0);
        g.gain.exponentialRampToValueAtTime(0.32, t0 + 0.012);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.08);

        osc.connect(filter);
        filter.connect(g);
        g.connect(master);
        osc.start(t0);
        osc.stop(t0 + 0.09);
      }

      // Sub power-down drop
      const sub = ctx.createOscillator();
      const subGain = ctx.createGain();
      sub.type = 'triangle';
      sub.frequency.setValueAtTime(210, now + 0.16);
      sub.frequency.exponentialRampToValueAtTime(48, now + 0.44);
      subGain.gain.setValueAtTime(0.001, now + 0.16);
      subGain.gain.exponentialRampToValueAtTime(0.45, now + 0.19);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      sub.connect(subGain);
      subGain.connect(master);
      sub.start(now + 0.16);
      sub.stop(now + 0.46);
    } catch {
      // ignore synth failures
    }
  }

  public playSlamThud(heavy = false): void {
    if (this.muted || this.sfxVolume <= 0.005) return;
    if (!this.audioCtx || !this.sfxGain || this.audioCtx.state !== 'running') return;
    try {
      const ctx = this.audioCtx;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(heavy ? 128 : 112, now);
      osc.frequency.exponentialRampToValueAtTime(34, now + (heavy ? 0.24 : 0.18));

      g.gain.setValueAtTime(0.001, now);
      g.gain.exponentialRampToValueAtTime(heavy ? 0.55 : 0.42, now + 0.014);
      g.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.26 : 0.2));

      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.27);
    } catch {
      // ignore synth failures
    }
  }
}

export const soundManager = new SoundManager();
