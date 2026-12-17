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
  private lastTrainPassMs = 0;
  private lastTrainRumbleMs = 0;
  private lastTrainHornMs = 0;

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

    // Punchy electronic kick on downbeats & crisp hi-hat tick on off-beats during active runs
    if (isRun && typeof ctx.createOscillator === 'function') {
      if (step % 4 === 0) {
        const kick = ctx.createOscillator();
        const kg = ctx.createGain();
        kick.type = 'sine';
        kick.frequency.setValueAtTime(118, now);
        kick.frequency.exponentialRampToValueAtTime(38, now + 0.09);
        kg.gain.setValueAtTime(0.001, now);
        kg.gain.exponentialRampToValueAtTime(0.55, now + 0.008);
        kg.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
        kick.connect(kg);
        kg.connect(gain);
        kick.start(now);
        kick.stop(now + 0.12);
      } else if (step % 2 === 1) {
        const nb = this.getNoiseBuffer(ctx);
        if (nb && typeof ctx.createBufferSource === 'function' && typeof ctx.createBiquadFilter === 'function') {
          const hat = ctx.createBufferSource();
          hat.buffer = nb;
          const hp = ctx.createBiquadFilter();
          hp.type = 'highpass';
          hp.frequency.setValueAtTime(6200, now);
          const hg = ctx.createGain();
          hg.gain.setValueAtTime(0.001, now);
          hg.gain.exponentialRampToValueAtTime(0.18 + this.musicSpeedRatio * 0.12, now + 0.004);
          hg.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
          hat.connect(hp);
          hp.connect(hg);
          hg.connect(gain);
          hat.start(now);
          hat.stop(now + 0.05);
        }
      }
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
      const sampleRate = ctx.sampleRate || 44100;
      const length = Math.max(1, Math.floor(sampleRate * 0.85));
      const buffer = ctx.createBuffer(1, length, sampleRate);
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

  private createPannedDest(ctx: AudioContext, dest: AudioNode, pan = 0): AudioNode {
    const safePan = Number.isFinite(pan) ? Math.max(-0.9, Math.min(0.9, pan)) : 0;
    if (Math.abs(safePan) > 0.02 && typeof ctx.createStereoPanner === 'function') {
      try {
        const panner = ctx.createStereoPanner();
        panner.pan.setValueAtTime(safePan, ctx.currentTime);
        panner.connect(dest);
        return panner;
      } catch {
        return dest;
      }
    }
    return dest;
  }

  private playFilteredNoise(
    ctx: AudioContext,
    dest: AudioNode,
    startTime: number,
    duration: number,
    filterType: BiquadFilterType,
    startFreq: number,
    endFreq: number,
    peakGain: number,
    q = 1.4
  ): void {
    const nb = this.getNoiseBuffer(ctx);
    if (!nb || typeof ctx.createBufferSource !== 'function' || typeof ctx.createBiquadFilter !== 'function') return;
    try {
      const ns = ctx.createBufferSource();
      ns.buffer = nb;
      const filter = ctx.createBiquadFilter();
      filter.type = filterType;
      filter.Q.value = q;
      filter.frequency.setValueAtTime(Math.max(40, startFreq), startTime);
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), startTime + Math.max(0.02, duration * 0.92));

      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.001, startTime);
      ng.gain.exponentialRampToValueAtTime(Math.max(0.01, peakGain), startTime + Math.min(0.025, duration * 0.2));
      ng.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

      ns.connect(filter);
      filter.connect(ng);
      ng.connect(dest);
      ns.start(startTime);
      ns.stop(startTime + duration + 0.02);
    } catch {
      // ignore noise errors
    }
  }

  private playSynthAccent(key: SfxKey, rate: number, pan = 0): void {
    const ctx = this.audioCtx;
    const baseDest = this.sfxGain;
    if (!ctx || !baseDest || ctx.state !== 'running') return;
    if (typeof ctx.createOscillator !== 'function') return;

    try {
      const now = ctx.currentTime;
      const dest = this.createPannedDest(ctx, baseDest, pan);

      if (key === 'lane') {
        // Crisp stereo air-dash + agile pitch flick
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(340 * rate, now);
        osc.frequency.exponentialRampToValueAtTime(680 * rate, now + 0.045);
        g.gain.setValueAtTime(0.001, now);
        g.gain.exponentialRampToValueAtTime(0.18, now + 0.007);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.062);
        osc.connect(g);
        g.connect(dest);
        osc.start(now);
        osc.stop(now + 0.068);
        this.playFilteredNoise(ctx, dest, now, 0.075, 'bandpass', 1200, 2600, 0.14, 1.8);
        return;
      }

      if (key === 'jump') {
        // Weighty kinetic push + airy harmonic lift (plus cyber spring arpeggio on Jump Shoes double-jump)
        const sub = ctx.createOscillator();
        const sg = ctx.createGain();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(195 * rate, now);
        sub.frequency.exponentialRampToValueAtTime(72, now + 0.09);
        sg.gain.setValueAtTime(0.001, now);
        sg.gain.exponentialRampToValueAtTime(0.22, now + 0.008);
        sg.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
        sub.connect(sg);
        sg.connect(dest);
        sub.start(now);
        sub.stop(now + 0.1);

        const osc = ctx.createOscillator();
        const shimmer = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(240 * rate, now);
        osc.frequency.exponentialRampToValueAtTime(720 * rate, now + 0.14);
        shimmer.type = 'triangle';
        shimmer.frequency.setValueAtTime(480 * rate, now);
        shimmer.frequency.exponentialRampToValueAtTime(1140 * rate, now + 0.12);
        g.gain.setValueAtTime(0.001, now);
        g.gain.exponentialRampToValueAtTime(0.2, now + 0.014);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.155);
        osc.connect(g);
        shimmer.connect(g);
        g.connect(dest);
        osc.start(now);
        shimmer.start(now);
        osc.stop(now + 0.165);
        shimmer.stop(now + 0.165);

        if (rate > 1.15) {
          const springNotes = [660, 990, 1320];
          for (let i = 0; i < springNotes.length; i++) {
            const t0 = now + i * 0.025;
            const sOsc = ctx.createOscillator();
            const sGain = ctx.createGain();
            sOsc.type = 'triangle';
            sOsc.frequency.setValueAtTime(springNotes[i], t0);
            sGain.gain.setValueAtTime(0.001, t0);
            sGain.gain.exponentialRampToValueAtTime(0.11, t0 + 0.006);
            sGain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.08);
            sOsc.connect(sGain);
            sGain.connect(dest);
            sOsc.start(t0);
            sOsc.stop(t0 + 0.085);
          }
        }
        return;
      }

      if (key === 'slide') {
        // 3-layer parkour power-skid: drop thump + metallic rail spark hiss + high friction grit
        const sub = ctx.createOscillator();
        const g = ctx.createGain();
        sub.type = 'triangle';
        sub.frequency.setValueAtTime(310 * rate, now);
        sub.frequency.exponentialRampToValueAtTime(76, now + 0.17);
        g.gain.setValueAtTime(0.001, now);
        g.gain.exponentialRampToValueAtTime(0.22, now + 0.012);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.185);
        sub.connect(g);
        g.connect(dest);
        sub.start(now);
        sub.stop(now + 0.195);

        // Sweeping gravel/spark skid noise
        this.playFilteredNoise(ctx, dest, now, 0.21, 'bandpass', 2600 * rate, 460, 0.22, 2.8);
        // Subtle high-frequency plasma rail spark crackle
        this.playFilteredNoise(ctx, dest, now + 0.02, 0.15, 'highpass', 4200, 1900, 0.11, 1.2);
        return;
      }

      if (key === 'orb') {
        const base = 784 * rate;
        const notes = [base, base * 1.498, base * 2.0];
        for (let i = 0; i < notes.length; i++) {
          const t0 = now + i * 0.022;
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = i === 0 ? 'sine' : 'triangle';
          osc.frequency.setValueAtTime(notes[i], t0);
          g.gain.setValueAtTime(0.001, t0);
          g.gain.exponentialRampToValueAtTime(i === 0 ? 0.14 : i === 1 ? 0.11 : 0.075, t0 + 0.007);
          g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.12);
          osc.connect(g);
          g.connect(dest);
          osc.start(t0);
          osc.stop(t0 + 0.13);
        }
        return;
      }

      if (key === 'transform') {
        // Tactile Omnitrix dial-slam click + shimmering alien chord sweep + air burst
        const dialClick = ctx.createOscillator();
        const dg = ctx.createGain();
        dialClick.type = 'square';
        dialClick.frequency.setValueAtTime(210, now);
        dialClick.frequency.exponentialRampToValueAtTime(75, now + 0.045);
        dg.gain.setValueAtTime(0.001, now);
        dg.gain.exponentialRampToValueAtTime(0.2, now + 0.005);
        dg.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        dialClick.connect(dg);
        dg.connect(dest);
        dialClick.start(now);
        dialClick.stop(now + 0.055);

        const chord = [440, 554.37, 659.25, 1046.5];
        for (let i = 0; i < chord.length; i++) {
          const t0 = now + i * 0.028;
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = i === 0 ? 'sawtooth' : 'triangle';
          osc.frequency.setValueAtTime(chord[i] * 0.82, t0);
          osc.frequency.exponentialRampToValueAtTime(chord[i] * rate, t0 + 0.14);
          g.gain.setValueAtTime(0.001, t0);
          g.gain.exponentialRampToValueAtTime(0.14, t0 + 0.014);
          g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.25);
          osc.connect(g);
          g.connect(dest);
          osc.start(t0);
          osc.stop(t0 + 0.26);
        }
        this.playFilteredNoise(ctx, dest, now, 0.22, 'bandpass', 600, 2800, 0.16, 1.5);
        return;
      }

      if (key === 'smash') {
        const sub = ctx.createOscillator();
        const g = ctx.createGain();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(165, now);
        sub.frequency.exponentialRampToValueAtTime(28, now + 0.24);
        g.gain.setValueAtTime(0.001, now);
        g.gain.exponentialRampToValueAtTime(0.42, now + 0.01);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        sub.connect(g);
        g.connect(dest);
        sub.start(now);
        sub.stop(now + 0.26);

        this.playFilteredNoise(ctx, dest, now, 0.16, 'highpass', 1050, 480, 0.24, 1.2);
        this.playFilteredNoise(ctx, dest, now, 0.2, 'bandpass', 480, 160, 0.22, 1.6);
        return;
      }

      if (key === 'crash') {
        const boom = ctx.createOscillator();
        const g = ctx.createGain();
        boom.type = 'sawtooth';
        boom.frequency.setValueAtTime(128, now);
        boom.frequency.exponentialRampToValueAtTime(24, now + 0.36);
        g.gain.setValueAtTime(0.001, now);
        g.gain.exponentialRampToValueAtTime(0.44, now + 0.012);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
        boom.connect(g);
        g.connect(dest);
        boom.start(now);
        boom.stop(now + 0.4);

        this.playFilteredNoise(ctx, dest, now, 0.34, 'lowpass', 2800, 240, 0.32, 1.1);
        this.playFilteredNoise(ctx, dest, now + 0.04, 0.24, 'bandpass', 3400, 920, 0.16, 2.2);
        return;
      }

      if (key === 'start') {
        const fanfare = [440, 554.37, 659.25, 880];
        for (let i = 0; i < fanfare.length; i++) {
          const t0 = now + i * 0.048;
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = i === 3 ? 'sawtooth' : 'triangle';
          osc.frequency.setValueAtTime(fanfare[i] * rate, t0);
          g.gain.setValueAtTime(0.001, t0);
          g.gain.exponentialRampToValueAtTime(0.18, t0 + 0.012);
          g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.19);
          osc.connect(g);
          g.connect(dest);
          osc.start(t0);
          osc.stop(t0 + 0.2);
        }
        this.playFilteredNoise(ctx, dest, now, 0.18, 'bandpass', 520, 2400, 0.14, 1.4);
      }
    } catch {
      // ignore synth accent errors
    }
  }

  public play(key: SfxKey, playbackRate = 1.0, pan = 0): void {
    if (this.muted || this.sfxVolume <= 0.005) return;
    if (!this.initialized) this.init();

    const safeRate = Number.isFinite(playbackRate) ? Math.max(0.5, Math.min(2.5, playbackRate)) : 1.0;

    // Layer crisp WebAudio synthesis polish on every trigger
    this.playSynthAccent(key, safeRate, pan);

    // Prefer decoded WebAudio buffer playback for zero-hitch rapid SFX (e.g. orb chains)
    const buffer = this.sfxBuffers.get(key);
    if (buffer && this.audioCtx && this.sfxGain && this.audioCtx.state === 'running') {
      try {
        const src = this.audioCtx.createBufferSource();
        src.buffer = buffer;
        src.playbackRate.value = safeRate;
        const perKeyGain = this.audioCtx.createGain();
        perKeyGain.gain.value = SFX_SOURCES[key].volume;
        const dest = this.createPannedDest(this.audioCtx, this.sfxGain, pan);
        src.connect(perKeyGain);
        perKeyGain.connect(dest);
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

  public playHorn(pan = 0): void {
    if (this.muted || this.sfxVolume <= 0.005) return;
    if (!this.initialized) this.init();
    const nowMs = Date.now();
    if (nowMs - this.lastTrainHornMs < 450) return;
    this.lastTrainHornMs = nowMs;

    if (
      this.audioCtx &&
      this.sfxGain &&
      this.audioCtx.state === 'running' &&
      typeof this.audioCtx.createOscillator === 'function'
    ) {
      try {
        const ctx = this.audioCtx;
        const now = ctx.currentTime;
        const dest = this.createPannedDest(ctx, this.sfxGain, pan);
        // Authentic 3-chime express train Nathan air-horn triad with double-blast cadence (honk-HOOONK!)
        const triad = [277.18, 349.23, 415.3];
        const pulses = [
          { offset: 0, dur: 0.14, peak: 0.13 },
          { offset: 0.19, dur: 0.42, peak: 0.17 },
        ];
        for (let p = 0; p < pulses.length; p++) {
          const { offset, dur, peak } = pulses[p];
          const t0 = now + offset;
          for (let i = 0; i < triad.length; i++) {
            const osc = ctx.createOscillator();
            const filter = typeof ctx.createBiquadFilter === 'function' ? ctx.createBiquadFilter() : null;
            const g = ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(triad[i], t0);
            osc.frequency.linearRampToValueAtTime(triad[i] * 0.965, t0 + dur);

            g.gain.setValueAtTime(0.001, t0);
            g.gain.exponentialRampToValueAtTime(peak, t0 + 0.025);
            g.gain.setValueAtTime(peak * 0.88, t0 + Math.max(0.04, dur - 0.09));
            g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);

            if (filter) {
              filter.type = 'lowpass';
              filter.frequency.setValueAtTime(1450, t0);
              filter.frequency.exponentialRampToValueAtTime(860, t0 + dur);
              osc.connect(filter);
              filter.connect(g);
            } else {
              osc.connect(g);
            }
            g.connect(dest);
            osc.start(t0);
            osc.stop(t0 + dur + 0.02);
          }
        }
        this.playFilteredNoise(ctx, dest, now + 0.18, 0.34, 'bandpass', 720, 420, 0.12, 1.5);
        return;
      } catch {
        // fallback below
      }
    }
    this.play('start', 1.65, pan);
  }

  public playTrainPassBy(pan = 0, isMoving = true): void {
    if (this.muted || this.sfxVolume <= 0.005) return;
    if (!this.audioCtx || !this.sfxGain || this.audioCtx.state !== 'running') return;
    const nowMs = Date.now();
    if (nowMs - this.lastTrainPassMs < 220) return;
    this.lastTrainPassMs = nowMs;

    try {
      const ctx = this.audioCtx;
      const now = ctx.currentTime;
      const dest = this.createPannedDest(ctx, this.sfxGain, pan);

      // Doppler wind pressure rush (sweeps up on cab approach, drops sharply as train whips past)
      const dur = isMoving ? 0.42 : 0.34;
      this.playFilteredNoise(
        ctx,
        dest,
        now,
        dur,
        'bandpass',
        isMoving ? 1450 : 980,
        isMoving ? 185 : 220,
        isMoving ? 0.34 : 0.24,
        1.15
      );

      if (typeof ctx.createOscillator === 'function') {
        // Low diesel/maglev hum pitch-dropping via Doppler shift
        const hum = ctx.createOscillator();
        const hg = ctx.createGain();
        hum.type = 'sawtooth';
        hum.frequency.setValueAtTime(isMoving ? 132 : 98, now);
        hum.frequency.exponentialRampToValueAtTime(44, now + dur);
        hg.gain.setValueAtTime(0.001, now);
        hg.gain.exponentialRampToValueAtTime(isMoving ? 0.18 : 0.12, now + 0.045);
        hg.gain.exponentialRampToValueAtTime(0.001, now + dur);
        hum.connect(hg);
        hg.connect(dest);
        hum.start(now);
        hum.stop(now + dur + 0.02);

        // Classic double rail-joint "ba-dum" steel wheel clacks
        const clackOffsets = isMoving ? [0.03, 0.115, 0.23, 0.315] : [0.04, 0.15];
        for (let i = 0; i < clackOffsets.length; i++) {
          const t0 = now + clackOffsets[i];
          const clack = ctx.createOscillator();
          const cg = ctx.createGain();
          clack.type = 'triangle';
          clack.frequency.setValueAtTime(i % 2 === 0 ? 195 : 155, t0);
          clack.frequency.exponentialRampToValueAtTime(58, t0 + 0.055);
          cg.gain.setValueAtTime(0.001, t0);
          cg.gain.exponentialRampToValueAtTime(0.16, t0 + 0.005);
          cg.gain.exponentialRampToValueAtTime(0.001, t0 + 0.065);
          clack.connect(cg);
          cg.connect(dest);
          clack.start(t0);
          clack.stop(t0 + 0.07);
        }
      }
    } catch {
      // ignore synth failures
    }
  }

  public playTrainRumbleTick(pan = 0): void {
    if (this.muted || this.sfxVolume <= 0.005) return;
    if (!this.audioCtx || !this.sfxGain || this.audioCtx.state !== 'running') return;
    if (typeof this.audioCtx.createOscillator !== 'function') return;
    const nowMs = Date.now();
    if (nowMs - this.lastTrainRumbleMs < 360) return;
    this.lastTrainRumbleMs = nowMs;

    try {
      const ctx = this.audioCtx;
      const now = ctx.currentTime;
      const dest = this.createPannedDest(ctx, this.sfxGain, pan);
      const beats = [0, 0.085];
      for (let i = 0; i < beats.length; i++) {
        const t0 = now + beats[i];
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(i === 0 ? 96 : 82, t0);
        osc.frequency.exponentialRampToValueAtTime(38, t0 + 0.055);
        g.gain.setValueAtTime(0.001, t0);
        g.gain.exponentialRampToValueAtTime(0.12, t0 + 0.006);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.06);
        osc.connect(g);
        g.connect(dest);
        osc.start(t0);
        osc.stop(t0 + 0.065);
      }
    } catch {
      // ignore synth failures
    }
  }

  public playTrainSmash(): void {
    if (this.muted || this.sfxVolume <= 0.005) return;
    this.play('smash', 0.85);
    if (!this.audioCtx || !this.sfxGain || this.audioCtx.state !== 'running') return;
    if (typeof this.audioCtx.createOscillator !== 'function') return;
    try {
      const ctx = this.audioCtx;
      const now = ctx.currentTime;
      const dest = this.sfxGain;
      // Titan steel shear + heavy shockwave drop
      const sub = ctx.createOscillator();
      const sg = ctx.createGain();
      sub.type = 'sawtooth';
      sub.frequency.setValueAtTime(145, now);
      sub.frequency.exponentialRampToValueAtTime(24, now + 0.38);
      sg.gain.setValueAtTime(0.001, now);
      sg.gain.exponentialRampToValueAtTime(0.45, now + 0.015);
      sg.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      sub.connect(sg);
      sg.connect(dest);
      sub.start(now);
      sub.stop(now + 0.42);

      const clang = ctx.createOscillator();
      const cg = ctx.createGain();
      clang.type = 'square';
      clang.frequency.setValueAtTime(920, now);
      clang.frequency.exponentialRampToValueAtTime(210, now + 0.24);
      cg.gain.setValueAtTime(0.001, now);
      cg.gain.exponentialRampToValueAtTime(0.16, now + 0.008);
      cg.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      clang.connect(cg);
      cg.connect(dest);
      clang.start(now);
      clang.stop(now + 0.28);

      this.playFilteredNoise(ctx, dest, now, 0.36, 'bandpass', 2200, 320, 0.3, 1.3);
    } catch {
      // ignore synth failures
    }
  }

  public playPowerUp(
    kind:
      | 'jetpack'
      | 'magnet'
      | 'shield'
      | 'multiplier'
      | 'jump_shoes'
      | 'time_slow'
      | 'hoverboard'
      | 'laser_blaster'
  ): void {
    if (this.muted || this.sfxVolume <= 0.005) return;
    if (!this.initialized) this.init();
    if (
      !this.audioCtx ||
      !this.sfxGain ||
      this.audioCtx.state !== 'running' ||
      typeof this.audioCtx.createOscillator !== 'function'
    ) {
      this.play('transform');
      return;
    }

    try {
      const ctx = this.audioCtx;
      const now = ctx.currentTime;
      const dest = this.sfxGain;

      if (kind === 'jetpack') {
        // Afterburner ignition roar + rising turbine whine
        const turbine = ctx.createOscillator();
        const tg = ctx.createGain();
        turbine.type = 'sawtooth';
        turbine.frequency.setValueAtTime(140, now);
        turbine.frequency.exponentialRampToValueAtTime(960, now + 0.28);
        tg.gain.setValueAtTime(0.001, now);
        tg.gain.exponentialRampToValueAtTime(0.22, now + 0.03);
        tg.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
        turbine.connect(tg);
        tg.connect(dest);
        turbine.start(now);
        turbine.stop(now + 0.34);
        this.playFilteredNoise(ctx, dest, now, 0.36, 'lowpass', 2400, 620, 0.3, 1.2);
        return;
      }

      if (kind === 'magnet') {
        // Electromagnetic polarity pulse + coil lock
        const freqs = [220, 440, 330, 660];
        for (let i = 0; i < freqs.length; i++) {
          const t0 = now + i * 0.035;
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = i % 2 === 0 ? 'sine' : 'triangle';
          osc.frequency.setValueAtTime(freqs[i], t0);
          g.gain.setValueAtTime(0.001, t0);
          g.gain.exponentialRampToValueAtTime(0.18, t0 + 0.01);
          g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.12);
          osc.connect(g);
          g.connect(dest);
          osc.start(t0);
          osc.stop(t0 + 0.13);
        }
        return;
      }

      if (kind === 'shield') {
        // Sci-fi hexagonal forcefield power-on shimmer
        const chord = [330, 495, 660, 990];
        for (let i = 0; i < chord.length; i++) {
          const t0 = now + i * 0.025;
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(chord[i] * 0.9, t0);
          osc.frequency.exponentialRampToValueAtTime(chord[i], t0 + 0.08);
          g.gain.setValueAtTime(0.001, t0);
          g.gain.exponentialRampToValueAtTime(0.15, t0 + 0.015);
          g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.24);
          osc.connect(g);
          g.connect(dest);
          osc.start(t0);
          osc.stop(t0 + 0.26);
        }
        return;
      }

      if (kind === 'multiplier') {
        // Golden 2X arcade chime
        const notes = [523.25, 659.25, 783.99, 1046.5];
        for (let i = 0; i < notes.length; i++) {
          const t0 = now + i * 0.032;
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(notes[i], t0);
          g.gain.setValueAtTime(0.001, t0);
          g.gain.exponentialRampToValueAtTime(0.19, t0 + 0.01);
          g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.18);
          osc.connect(g);
          g.connect(dest);
          osc.start(t0);
          osc.stop(t0 + 0.2);
        }
        return;
      }

      if (kind === 'jump_shoes') {
        // Pneumatic cyber-spring chirp
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(210, now);
        osc.frequency.exponentialRampToValueAtTime(1180, now + 0.16);
        g.gain.setValueAtTime(0.001, now);
        g.gain.exponentialRampToValueAtTime(0.24, now + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.connect(g);
        g.connect(dest);
        osc.start(now);
        osc.stop(now + 0.22);
        return;
      }

      if (kind === 'time_slow') {
        // Chrono-Watch time-dilation warp drop + crisp tick
        const warp = ctx.createOscillator();
        const wg = ctx.createGain();
        warp.type = 'sawtooth';
        warp.frequency.setValueAtTime(880, now);
        warp.frequency.exponentialRampToValueAtTime(98, now + 0.34);
        wg.gain.setValueAtTime(0.001, now);
        wg.gain.exponentialRampToValueAtTime(0.22, now + 0.02);
        wg.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
        warp.connect(wg);
        wg.connect(dest);
        warp.start(now);
        warp.stop(now + 0.38);

        for (let i = 0; i < 2; i++) {
          const t0 = now + 0.06 + i * 0.12;
          const tick = ctx.createOscillator();
          const tg = ctx.createGain();
          tick.type = 'sine';
          tick.frequency.setValueAtTime(1320, t0);
          tg.gain.setValueAtTime(0.001, t0);
          tg.gain.exponentialRampToValueAtTime(0.14, t0 + 0.004);
          tg.gain.exponentialRampToValueAtTime(0.001, t0 + 0.045);
          tick.connect(tg);
          tg.connect(dest);
          tick.start(t0);
          tick.stop(t0 + 0.05);
        }
        return;
      }

      if (kind === 'hoverboard') {
        // Galvan antigrav repulsor deck deployment hum + crisp snap
        const rep = ctx.createOscillator();
        const rg = ctx.createGain();
        rep.type = 'sawtooth';
        rep.frequency.setValueAtTime(135, now);
        rep.frequency.exponentialRampToValueAtTime(520, now + 0.22);
        rg.gain.setValueAtTime(0.001, now);
        rg.gain.exponentialRampToValueAtTime(0.2, now + 0.02);
        rg.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
        rep.connect(rg);
        rg.connect(dest);
        rep.start(now);
        rep.stop(now + 0.28);
        this.playFilteredNoise(ctx, dest, now, 0.22, 'bandpass', 750, 2600, 0.18, 2.0);
        return;
      }

      // laser_blaster: heavy plasma cannon lock-and-load
      const mech = ctx.createOscillator();
      const mg = ctx.createGain();
      mech.type = 'square';
      mech.frequency.setValueAtTime(320, now);
      mech.frequency.exponentialRampToValueAtTime(980, now + 0.11);
      mg.gain.setValueAtTime(0.001, now);
      mg.gain.exponentialRampToValueAtTime(0.18, now + 0.01);
      mg.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      mech.connect(mg);
      mg.connect(dest);
      mech.start(now);
      mech.stop(now + 0.15);

      const lock = ctx.createOscillator();
      const lg = ctx.createGain();
      lock.type = 'triangle';
      lock.frequency.setValueAtTime(640, now + 0.1);
      lock.frequency.exponentialRampToValueAtTime(240, now + 0.22);
      lg.gain.setValueAtTime(0.001, now + 0.1);
      lg.gain.exponentialRampToValueAtTime(0.2, now + 0.11);
      lg.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      lock.connect(lg);
      lg.connect(dest);
      lock.start(now + 0.1);
      lock.stop(now + 0.25);
    } catch {
      // ignore synth failures
    }
  }

  public playLaserShot(pan = 0): void {
    if (this.muted || this.sfxVolume <= 0.005) return;
    if (!this.audioCtx || !this.sfxGain || this.audioCtx.state !== 'running') return;
    if (typeof this.audioCtx.createOscillator !== 'function') return;
    try {
      const ctx = this.audioCtx;
      const now = ctx.currentTime;
      const dest = this.createPannedDest(ctx, this.sfxGain, pan);
      const zap = ctx.createOscillator();
      const zg = ctx.createGain();
      zap.type = 'sawtooth';
      zap.frequency.setValueAtTime(1580, now);
      zap.frequency.exponentialRampToValueAtTime(165, now + 0.13);
      zg.gain.setValueAtTime(0.001, now);
      zg.gain.exponentialRampToValueAtTime(0.22, now + 0.006);
      zg.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      zap.connect(zg);
      zg.connect(dest);
      zap.start(now);
      zap.stop(now + 0.15);
      this.playFilteredNoise(ctx, dest, now, 0.08, 'highpass', 2400, 900, 0.12, 1.5);
    } catch {
      // ignore synth failures
    }
  }

  public playTurboPad(): void {
    if (this.muted || this.sfxVolume <= 0.005) return;
    if (!this.audioCtx || !this.sfxGain || this.audioCtx.state !== 'running') {
      this.play('transform', 1.25);
      return;
    }
    if (typeof this.audioCtx.createOscillator !== 'function') return;
    try {
      const ctx = this.audioCtx;
      const now = ctx.currentTime;
      const dest = this.sfxGain;
      const freqs = [180, 270];
      for (let i = 0; i < freqs.length; i++) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freqs[i], now);
        osc.frequency.exponentialRampToValueAtTime(freqs[i] * 5.2, now + 0.24);
        g.gain.setValueAtTime(0.001, now);
        g.gain.exponentialRampToValueAtTime(0.16, now + 0.018);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.connect(g);
        g.connect(dest);
        osc.start(now);
        osc.stop(now + 0.3);
      }
      this.playFilteredNoise(ctx, dest, now, 0.26, 'bandpass', 700, 3400, 0.22, 1.3);
    } catch {
      // ignore synth failures
    }
  }

  public playMysteryBox(): void {
    if (this.muted || this.sfxVolume <= 0.005) return;
    if (!this.audioCtx || !this.sfxGain || this.audioCtx.state !== 'running') {
      this.play('transform', 1.15);
      return;
    }
    if (typeof this.audioCtx.createOscillator !== 'function') return;
    try {
      const ctx = this.audioCtx;
      const now = ctx.currentTime;
      const notes = [587.33, 739.99, 880, 1174.66];
      for (let i = 0; i < notes.length; i++) {
        const t0 = now + i * 0.04;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(notes[i], t0);
        g.gain.setValueAtTime(0.001, t0);
        g.gain.exponentialRampToValueAtTime(0.2, t0 + 0.01);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.2);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(t0);
        osc.stop(t0 + 0.22);
      }
    } catch {
      // ignore synth failures
    }
  }

  public playShieldSave(kind: 'shield' | 'hoverboard' = 'shield'): void {
    if (this.muted || this.sfxVolume <= 0.005) return;
    this.play('smash', 1.15);
    if (!this.audioCtx || !this.sfxGain || this.audioCtx.state !== 'running') return;
    if (typeof this.audioCtx.createOscillator !== 'function') return;
    try {
      const ctx = this.audioCtx;
      const now = ctx.currentTime;
      const notes = kind === 'shield' ? [740, 493.88, 329.63] : [622.25, 830.61, 466.16];
      for (let i = 0; i < notes.length; i++) {
        const t0 = now + i * 0.028;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(notes[i], t0);
        osc.frequency.exponentialRampToValueAtTime(notes[i] * 0.72, t0 + 0.14);
        g.gain.setValueAtTime(0.001, t0);
        g.gain.exponentialRampToValueAtTime(0.18, t0 + 0.008);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.16);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(t0);
        osc.stop(t0 + 0.17);
      }
    } catch {
      // ignore synth failures
    }
  }

  public playGhostPhase(): void {
    if (this.muted || this.sfxVolume <= 0.005) return;
    if (!this.audioCtx || !this.sfxGain || this.audioCtx.state !== 'running') return;
    if (typeof this.audioCtx.createOscillator !== 'function') return;
    try {
      const ctx = this.audioCtx;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(640, now);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.18);
      g.gain.setValueAtTime(0.001, now);
      g.gain.exponentialRampToValueAtTime(0.2, now + 0.025);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.23);
      this.playFilteredNoise(ctx, this.sfxGain, now, 0.2, 'bandpass', 1800, 720, 0.14, 3.2);
    } catch {
      // ignore synth failures
    }
  }

  public playStyleCombo(tier = 1): void {
    if (this.muted || this.sfxVolume <= 0.005) return;
    if (!this.audioCtx || !this.sfxGain || this.audioCtx.state !== 'running') return;
    if (typeof this.audioCtx.createOscillator !== 'function') return;
    try {
      const ctx = this.audioCtx;
      const now = ctx.currentTime;
      const pitchMult = Math.min(1.5, 1 + Math.max(0, tier - 1) * 0.12);
      const notes = [659.25, 880, 1174.66];
      for (let i = 0; i < notes.length; i++) {
        const t0 = now + i * 0.024;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(notes[i] * pitchMult, t0);
        g.gain.setValueAtTime(0.001, t0);
        g.gain.exponentialRampToValueAtTime(0.14, t0 + 0.008);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.12);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(t0);
        osc.stop(t0 + 0.13);
      }
    } catch {
      // ignore synth failures
    }
  }

  public playZoneTransition(): void {
    if (this.muted || this.sfxVolume <= 0.005) return;
    if (!this.audioCtx || !this.sfxGain || this.audioCtx.state !== 'running') return;
    if (typeof this.audioCtx.createOscillator !== 'function') return;
    try {
      const ctx = this.audioCtx;
      const now = ctx.currentTime;
      const notes = [261.63, 392.0, 523.25];
      for (let i = 0; i < notes.length; i++) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(notes[i], now);
        osc.frequency.exponentialRampToValueAtTime(notes[i] * 1.12, now + 0.42);
        g.gain.setValueAtTime(0.001, now);
        g.gain.exponentialRampToValueAtTime(0.11, now + 0.06);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.48);
      }
      this.playFilteredNoise(ctx, this.sfxGain, now, 0.38, 'bandpass', 400, 1600, 0.15, 1.4);
    } catch {
      // ignore synth failures
    }
  }

  public playOrbRush(): void {
    if (this.muted || this.sfxVolume <= 0.005) return;
    if (!this.audioCtx || !this.sfxGain || this.audioCtx.state !== 'running') {
      this.play('transform');
      return;
    }
    if (typeof this.audioCtx.createOscillator !== 'function') return;
    try {
      const ctx = this.audioCtx;
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
      for (let i = 0; i < notes.length; i++) {
        const t0 = now + i * 0.036;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(notes[i], t0);
        g.gain.setValueAtTime(0.001, t0);
        g.gain.exponentialRampToValueAtTime(0.17, t0 + 0.009);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.18);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(t0);
        osc.stop(t0 + 0.2);
      }
    } catch {
      // ignore synth failures
    }
  }

  public playBossDefeat(): void {
    if (this.muted || this.sfxVolume <= 0.005) return;
    this.play('smash', 0.9);
    if (!this.audioCtx || !this.sfxGain || this.audioCtx.state !== 'running') return;
    if (typeof this.audioCtx.createOscillator !== 'function') return;
    try {
      const ctx = this.audioCtx;
      const now = ctx.currentTime;
      const fanfare = [392.0, 523.25, 659.25, 783.99];
      for (let i = 0; i < fanfare.length; i++) {
        const t0 = now + 0.06 + i * 0.055;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = i === 3 ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(fanfare[i], t0);
        g.gain.setValueAtTime(0.001, t0);
        g.gain.exponentialRampToValueAtTime(0.18, t0 + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.28);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(t0);
        osc.stop(t0 + 0.3);
      }
    } catch {
      // ignore synth failures
    }
  }

  public playRevive(): void {
    if (this.muted || this.sfxVolume <= 0.005) return;
    this.play('transform', 1.12);
    if (!this.audioCtx || !this.sfxGain || this.audioCtx.state !== 'running') return;
    if (typeof this.audioCtx.createOscillator !== 'function') return;
    try {
      const ctx = this.audioCtx;
      const now = ctx.currentTime;
      const notes = [293.66, 440, 587.33, 880];
      for (let i = 0; i < notes.length; i++) {
        const t0 = now + i * 0.042;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(notes[i], t0);
        g.gain.setValueAtTime(0.001, t0);
        g.gain.exponentialRampToValueAtTime(0.18, t0 + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.24);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(t0);
        osc.stop(t0 + 0.26);
      }
    } catch {
      // ignore synth failures
    }
  }

  public playLand(heavy = false, onTrainRoof = false): void {
    if (this.muted || this.sfxVolume <= 0.005) return;
    if (!this.audioCtx || !this.sfxGain || this.audioCtx.state !== 'running') return;
    if (typeof this.audioCtx.createOscillator !== 'function') return;
    try {
      const ctx = this.audioCtx;
      const now = ctx.currentTime;
      const thump = ctx.createOscillator();
      const g = ctx.createGain();
      thump.type = onTrainRoof ? 'triangle' : 'sine';
      thump.frequency.setValueAtTime(onTrainRoof ? 185 : heavy ? 115 : 95, now);
      thump.frequency.exponentialRampToValueAtTime(onTrainRoof ? 68 : 34, now + 0.085);
      g.gain.setValueAtTime(0.001, now);
      g.gain.exponentialRampToValueAtTime(heavy ? 0.24 : 0.15, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
      thump.connect(g);
      g.connect(this.sfxGain);
      thump.start(now);
      thump.stop(now + 0.105);
      if (onTrainRoof) {
        this.playFilteredNoise(ctx, this.sfxGain, now, 0.07, 'bandpass', 1100, 420, 0.1, 2.5);
      }
    } catch {
      // ignore synth failures
    }
  }

  public playPurchase(): void {
    if (this.muted || this.sfxVolume <= 0.005) return;
    if (!this.initialized) this.init();
    if (!this.audioCtx || !this.sfxGain || this.audioCtx.state !== 'running') {
      this.play('orb', 1.25);
      return;
    }
    if (typeof this.audioCtx.createOscillator !== 'function') return;
    try {
      const ctx = this.audioCtx;
      const now = ctx.currentTime;
      const notes = [880, 1174.66, 1567.98];
      for (let i = 0; i < notes.length; i++) {
        const t0 = now + i * 0.032;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(notes[i], t0);
        g.gain.setValueAtTime(0.001, t0);
        g.gain.exponentialRampToValueAtTime(0.16, t0 + 0.008);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.15);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(t0);
        osc.stop(t0 + 0.16);
      }
    } catch {
      // ignore synth failures
    }
  }

  public playReward(): void {
    if (this.muted || this.sfxVolume <= 0.005) return;
    if (!this.initialized) this.init();
    if (!this.audioCtx || !this.sfxGain || this.audioCtx.state !== 'running') {
      this.play('transform', 1.15);
      return;
    }
    if (typeof this.audioCtx.createOscillator !== 'function') return;
    try {
      const ctx = this.audioCtx;
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      for (let i = 0; i < notes.length; i++) {
        const t0 = now + i * 0.04;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(notes[i], t0);
        g.gain.setValueAtTime(0.001, t0);
        g.gain.exponentialRampToValueAtTime(0.17, t0 + 0.01);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.22);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(t0);
        osc.stop(t0 + 0.24);
      }
    } catch {
      // ignore synth failures
    }
  }

  public playNearMiss(pan = 0): void {
    if (this.muted || this.sfxVolume <= 0.005) return;
    if (!this.audioCtx || !this.sfxGain || this.audioCtx.state !== 'running') return;
    if (typeof this.audioCtx.createOscillator !== 'function') return;
    try {
      const ctx = this.audioCtx;
      const now = ctx.currentTime;
      const dest = this.createPannedDest(ctx, this.sfxGain, pan);
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1280, now);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.14);
      g.gain.setValueAtTime(0.001, now);
      g.gain.exponentialRampToValueAtTime(0.24, now + 0.016);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(g);
      g.connect(dest);
      osc.start(now);
      osc.stop(now + 0.17);
      this.playFilteredNoise(ctx, dest, now, 0.14, 'bandpass', 2200, 620, 0.18, 2.0);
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
      this.playFilteredNoise(ctx, this.sfxGain, now, 0.32, 'bandpass', 600, 3200, 0.22, 1.4);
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
      for (let i = 0; i < 3; i++) {
        const t0 = now + i * 0.088;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(i === 1 ? 988 : 740, t0);
        g.gain.setValueAtTime(0.001, t0);
        g.gain.exponentialRampToValueAtTime(0.15, t0 + 0.008);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.07);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(t0);
        osc.stop(t0 + 0.076);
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
      osc.frequency.setValueAtTime(940, now);
      osc.frequency.exponentialRampToValueAtTime(115, now + 0.25);
      g.gain.setValueAtTime(0.001, now);
      g.gain.exponentialRampToValueAtTime(0.28, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.27);
      this.playFilteredNoise(ctx, this.sfxGain, now, 0.22, 'bandpass', 2600, 420, 0.22, 1.5);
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
      osc.frequency.setValueAtTime(heavy ? 136 : 114, now);
      osc.frequency.exponentialRampToValueAtTime(30, now + (heavy ? 0.25 : 0.18));

      g.gain.setValueAtTime(0.001, now);
      g.gain.exponentialRampToValueAtTime(heavy ? 0.56 : 0.42, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.26 : 0.2));

      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.27);
      this.playFilteredNoise(ctx, this.sfxGain, now, heavy ? 0.2 : 0.13, 'lowpass', 900, 180, heavy ? 0.22 : 0.14, 1.0);
    } catch {
      // ignore synth failures
    }
  }
}

export const soundManager = new SoundManager();
