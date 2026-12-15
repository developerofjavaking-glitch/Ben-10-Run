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
  private muted = false;
  private sfxVolume = 0.78;
  private musicVolume = 0.42;
  private initialized = false;
  private unlocked = false;

  private musicCtx: AudioContext | null = null;
  private musicGain: GainNode | null = null;
  private musicContext: MusicContext = 'none';
  private musicTimer: number | null = null;
  private musicStep = 0;

  constructor() {
    const settings = loadSettings();
    this.sfxVolume = settings.sfxVolume;
    this.musicVolume = settings.musicVolume;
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
  }

  private ensureMusicNodes(): void {
    if (typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.musicCtx) {
      this.musicCtx = new AudioCtx();
      this.musicGain = this.musicCtx.createGain();
      this.musicGain.gain.value = this.getEffectiveMusicGain();
      this.musicGain.connect(this.musicCtx.destination);
    }
    if (this.musicCtx.state === 'suspended') {
      this.musicCtx.resume().catch(() => {});
    }
  }

  private getEffectiveMusicGain(): number {
    if (this.muted || this.musicVolume <= 0.005 || this.musicContext === 'none') return 0;
    const contextCap = this.musicContext === 'run' ? 0.08 : 0.065;
    return this.musicVolume * contextCap;
  }

  private syncMusicGain(): void {
    if (!this.musicCtx || !this.musicGain) return;
    this.musicGain.gain.setTargetAtTime(this.getEffectiveMusicGain(), this.musicCtx.currentTime, 0.08);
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

    this.ensureMusicNodes();
    const ctx = this.musicCtx;
    const gain = this.musicGain;
    if (!ctx || !gain || ctx.state !== 'running') return;

    const isRun = this.musicContext === 'run';
    const pattern = isRun ? RUN_PATTERN : LOBBY_PATTERN;
    const freq = pattern[this.musicStep % pattern.length];
    this.musicStep += 1;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const noteGain = ctx.createGain();

    osc.type = isRun ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(isRun ? 920 : 620, now);

    const dur = isRun ? 0.2 : 0.36;
    noteGain.gain.setValueAtTime(0.001, now);
    noteGain.gain.exponentialRampToValueAtTime(1.0, now + 0.025);
    noteGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(filter);
    filter.connect(noteGain);
    noteGain.connect(gain);

    osc.start(now);
    osc.stop(now + dur + 0.03);
  };

  private restartMusicLoop(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    this.syncMusicGain();
    if (!this.unlocked || this.muted || this.musicVolume <= 0.005 || this.musicContext === 'none') {
      return;
    }
    this.ensureMusicNodes();
    const intervalMs = this.musicContext === 'run' ? 235 : 440;
    this.musicTimer = window.setInterval(this.scheduleMusicTick, intervalMs);
  }

  public setMusicContext(context: MusicContext): void {
    if (this.musicContext === context) return;
    this.musicContext = context;
    this.musicStep = 0;
    this.restartMusicLoop();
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
    if (!this.initialized) this.init();
    if (typeof Audio === 'undefined') return;
    if (!this.unlocked) {
      this.unlocked = true;
      this.restartMusicLoop();
    } else {
      this.resumeIfNeeded();
    }
    if (this.muted) return;

    // Prime a dedicated silent audio instance so pooled SFX elements are never paused mid-play
    try {
      const primer = new Audio(SFX_SOURCES.lane.url);
      primer.volume = 0;
      const p = primer.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          primer.pause();
          primer.src = '';
        }).catch(() => {
          if (!this.musicCtx || this.musicCtx.state !== 'running') {
            this.unlocked = false;
            this.restartMusicLoop();
          }
        });
      }
    } catch {
      if (!this.musicCtx || this.musicCtx.state !== 'running') {
        this.unlocked = false;
        this.restartMusicLoop();
      }
    }
  }

  public resumeIfNeeded(): void {
    if (!this.unlocked || this.muted || this.musicVolume <= 0.005 || this.musicContext === 'none') {
      return;
    }
    if (this.musicCtx && this.musicCtx.state === 'suspended') {
      this.musicCtx.resume().catch(() => {});
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    safeSetItem('ben10run_muted', String(muted));
    this.restartMusicLoop();
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public play(key: SfxKey, playbackRate = 1.0): void {
    if (this.muted || this.sfxVolume <= 0.005) return;
    if (!this.initialized) this.init();

    const pool = this.pools.get(key);
    if (!pool || pool.length === 0) return;

    const idx = this.poolIdx.get(key) ?? 0;
    const audio = pool[idx % pool.length];
    this.poolIdx.set(key, (idx + 1) % pool.length);

    try {
      audio.playbackRate = Number.isFinite(playbackRate) ? playbackRate : 1.0;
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
