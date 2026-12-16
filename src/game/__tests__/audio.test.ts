import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const originalWindow = globalThis.window;
const originalAudio = globalThis.Audio;

describe('SoundManager unlock and timer safety', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    if (originalWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      globalThis.window = originalWindow;
    }
    if (originalAudio === undefined) {
      delete (globalThis as { Audio?: unknown }).Audio;
    } else {
      globalThis.Audio = originalAudio;
    }
  });

  it('safely manages music loops in non-DOM environments without window defined', async () => {
    delete (globalThis as { window?: unknown }).window;
    const { soundManager } = await import('../audio');

    expect(() => {
      soundManager.setMusicContext('lobby');
      soundManager.setMusicVolume(0.5);
      soundManager.setMuted(false);
      soundManager.setMusicContext('none');
    }).not.toThrow();
  });

  it('keeps audio unlocked and cleans primer src properly across async AudioContext resume', async () => {
    let ctxState: 'suspended' | 'running' = 'suspended';
    let resolveResume!: () => void;
    const resumeMock = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveResume = () => {
            ctxState = 'running';
            resolve();
          };
        })
    );

    const fakeGain = () => ({
      gain: { value: 1, setTargetAtTime: vi.fn() },
      connect: vi.fn(),
    });

    class FakeAudioContext {
      get state() {
        return ctxState;
      }
      currentTime = 0;
      destination = {};
      createGain = fakeGain;
      resume = resumeMock;
      decodeAudioData = vi.fn().mockRejectedValue(new Error('skip decode'));
    }

    const primerInstances: Array<{
      src: string;
      volume: number;
      pause: ReturnType<typeof vi.fn>;
      removeAttribute: ReturnType<typeof vi.fn>;
      load: ReturnType<typeof vi.fn>;
      play: ReturnType<typeof vi.fn>;
    }> = [];

    class FakeAudio {
      src: string;
      preload = 'auto';
      volume = 1;
      playbackRate = 1;
      currentTime = 0;
      pause = vi.fn();
      removeAttribute = vi.fn();
      load = vi.fn();
      play = vi.fn(() => {
        // Primer element has volume === 0 -> simulate blocked HTMLAudio primer rejection
        if (this.volume === 0) {
          return Promise.reject(new Error('HTMLAudio autoplay blocked'));
        }
        return Promise.resolve();
      });
      constructor(url = '') {
        this.src = url;
        primerInstances.push(this);
      }
    }

    (globalThis as unknown as { window: unknown }).window = {
      AudioContext: FakeAudioContext,
    };
    (globalThis as unknown as { Audio: unknown }).Audio = FakeAudio;

    const { soundManager } = await import('../audio');
    const internal = soundManager as unknown as {
      unlocked: boolean;
      htmlAudioPrimed: boolean;
      musicTimer: unknown;
    };

    soundManager.setMuted(false);
    soundManager.setMusicContext('lobby');
    soundManager.unlock();

    // Flush HTMLAudio primer rejection microtask BEFORE AudioContext resume resolves
    await Promise.resolve();
    await Promise.resolve();

    // Resolve AudioContext.resume() -> SoundManager must remain unlocked and restart music loop
    resolveResume();
    await Promise.resolve();
    await Promise.resolve();

    expect(internal.unlocked).toBe(true);
    expect(internal.musicTimer).not.toBeNull();

    // Now test successful HTMLAudio primer cleanup (uses removeAttribute('src') + load(), never src='')
    const lastAudio = primerInstances[primerInstances.length - 1];
    expect(lastAudio).toBeDefined();

    // Re-test clean primer success path in a fresh module
    vi.resetModules();
    let successPrimer!: FakeAudio;
    class SuccessAudio extends FakeAudio {
      constructor(url = '') {
        super(url);
        if (url) successPrimer = this;
      }
      override play = vi.fn(() => Promise.resolve());
    }
    (globalThis as unknown as { Audio: unknown }).Audio = SuccessAudio;
    const mod2 = await import('../audio');
    mod2.soundManager.setMuted(false);
    mod2.soundManager.unlock();
    await Promise.resolve();
    await Promise.resolve();

    expect(successPrimer.pause).toHaveBeenCalled();
    expect(successPrimer.removeAttribute).toHaveBeenCalledWith('src');
    expect(successPrimer.load).toHaveBeenCalled();
    expect(successPrimer.src).not.toBe('');

    mod2.soundManager.setMusicContext('none');
  });

  it('safely fires all layered SFX accents without throwing under minimal WebAudio mocks', async () => {
    const fakeGain = () => ({
      gain: {
        value: 1,
        setValueAtTime: vi.fn(),
        linearRampToValueAtTime: vi.fn(),
        exponentialRampToValueAtTime: vi.fn(),
        setTargetAtTime: vi.fn(),
      },
      connect: vi.fn(),
    });

    class MinimalAudioContext {
      state: 'running' = 'running';
      currentTime = 1;
      destination = {};
      createGain = fakeGain;
      resume = vi.fn().mockResolvedValue(undefined);
      decodeAudioData = vi.fn().mockRejectedValue(new Error('skip decode'));
    }

    (globalThis as unknown as { window: unknown }).window = {
      AudioContext: MinimalAudioContext,
    };
    (globalThis as unknown as { Audio: unknown }).Audio = class {
      preload = 'auto';
      volume = 1;
      playbackRate = 1;
      currentTime = 0;
      pause = vi.fn();
      removeAttribute = vi.fn();
      load = vi.fn();
      play = vi.fn(() => Promise.resolve());
    };

    const { soundManager } = await import('../audio');
    soundManager.setMuted(false);
    soundManager.unlock();

    expect(() => {
      soundManager.play('lane', 1.0);
      soundManager.play('jump', 1.24);
      soundManager.play('slide', 1.28);
      soundManager.play('orb', 1.35);
      soundManager.play('transform', 1.0);
      soundManager.play('smash', 1.0);
      soundManager.play('crash', 1.0);
      soundManager.play('start', 1.0);
      soundManager.playHorn();
      soundManager.playNearMiss();
      soundManager.playSurge();
      soundManager.playBossWarning();
      soundManager.playBossLaser();
      soundManager.playOmnitrixTimeout();
      soundManager.playSlamThud();
    }).not.toThrow();

    soundManager.setMusicContext('none');
  });

  it('silences and pauses pooled HTMLAudio SFX elements immediately when muted', async () => {
    const poolElements: Array<{
      muted: boolean;
      volume: number;
      pause: ReturnType<typeof vi.fn>;
      play: ReturnType<typeof vi.fn>;
    }> = [];

    class PoolTrackingAudio {
      src: string;
      preload = 'auto';
      muted = false;
      volume = 1;
      playbackRate = 1;
      currentTime = 0;
      pause = vi.fn();
      removeAttribute = vi.fn();
      load = vi.fn();
      play = vi.fn(() => Promise.resolve());
      constructor(url = '') {
        this.src = url;
        if (url) {
          poolElements.push(this);
        }
      }
    }

    (globalThis as unknown as { window: unknown }).window = {};
    (globalThis as unknown as { Audio: unknown }).Audio = PoolTrackingAudio;

    const { soundManager } = await import('../audio');
    soundManager.setMuted(false);
    soundManager.init();
    soundManager.play('jump', 1.0);

    expect(poolElements.length).toBeGreaterThan(0);
    expect(poolElements.some((el) => el.volume > 0 && !el.muted)).toBe(true);

    soundManager.setMuted(true);

    for (const el of poolElements) {
      expect(el.muted).toBe(true);
      expect(el.volume).toBe(0);
      expect(el.pause).toHaveBeenCalled();
    }

    soundManager.setMuted(false);
    expect(poolElements.every((el) => !el.muted && el.volume > 0)).toBe(true);
    soundManager.setMusicContext('none');
  });
});
