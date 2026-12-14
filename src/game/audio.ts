import crashMp3 from '../assets/sfx/crash.mp3';
import jumpMp3 from '../assets/sfx/jump.mp3';
import laneMp3 from '../assets/sfx/lane.mp3';
import orbMp3 from '../assets/sfx/orb.mp3';
import slideMp3 from '../assets/sfx/slide.mp3';
import smashMp3 from '../assets/sfx/smash.mp3';
import startMp3 from '../assets/sfx/start.mp3';
import transformMp3 from '../assets/sfx/transform.mp3';

export type SfxKey =
  | 'jump'
  | 'slide'
  | 'lane'
  | 'orb'
  | 'transform'
  | 'smash'
  | 'crash'
  | 'start';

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

class SoundManager {
  private pools = new Map<SfxKey, HTMLAudioElement[]>();
  private poolIdx = new Map<SfxKey, number>();
  private muted = false;
  private initialized = false;

  constructor() {
    try {
      const saved = localStorage.getItem('ben10run_muted');
      if (saved === 'true') this.muted = true;
    } catch {
      // ignore storage errors
    }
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
        audio.volume = volume;
        list.push(audio);
      }
      this.pools.set(key, list);
      this.poolIdx.set(key, 0);
    });
  }

  public unlock(): void {
    if (!this.initialized) this.init();
    if (this.muted) return;
    // Prime one lightweight audio element silently during user gesture for iOS/Android
    const pool = this.pools.get('lane');
    const sample = pool?.[0];
    if (!sample) return;
    try {
      const prevVol = sample.volume;
      sample.volume = 0;
      const p = sample.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          sample.pause();
          sample.currentTime = 0;
          sample.volume = prevVol;
        }).catch(() => {
          sample.volume = prevVol;
        });
      } else {
        sample.volume = prevVol;
      }
    } catch {
      // ignore unlock failures
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    try {
      localStorage.setItem('ben10run_muted', String(muted));
    } catch {
      // ignore storage errors
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public play(key: SfxKey): void {
    if (this.muted) return;
    if (!this.initialized) this.init();

    const pool = this.pools.get(key);
    if (!pool || pool.length === 0) return;

    const idx = this.poolIdx.get(key) ?? 0;
    const audio = pool[idx % pool.length];
    this.poolIdx.set(key, (idx + 1) % pool.length);

    try {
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
}

export const soundManager = new SoundManager();
