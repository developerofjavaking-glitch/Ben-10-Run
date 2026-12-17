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
      soundManager.play('lane', 1.0, -0.38);
      soundManager.play('jump', 1.24);
      soundManager.play('slide', 1.28);
      soundManager.play('orb', 1.35, 0.35);
      soundManager.play('transform', 1.0);
      soundManager.play('smash', 1.0);
      soundManager.play('crash', 1.0);
      soundManager.play('start', 1.0);
      soundManager.playHorn(-0.6);
      soundManager.playTrainPassBy(0.6, true);
      soundManager.playTrainRumbleTick(-0.6);
      soundManager.playTrainSmash();
      soundManager.playPowerUp('jetpack');
      soundManager.playPowerUp('magnet');
      soundManager.playPowerUp('shield');
      soundManager.playPowerUp('multiplier');
      soundManager.playPowerUp('jump_shoes');
      soundManager.playPowerUp('time_slow');
      soundManager.playPowerUp('hoverboard');
      soundManager.playPowerUp('laser_blaster');
      soundManager.playLaserShot(0.4);
      soundManager.playTurboPad();
      soundManager.playMysteryBox();
      soundManager.playShieldSave('shield');
      soundManager.playShieldSave('hoverboard');
      soundManager.playGhostPhase();
      soundManager.playStyleCombo(3);
      soundManager.playZoneTransition();
      soundManager.playOrbRush();
      soundManager.playBossDefeat();
      soundManager.playRevive();
      soundManager.playLand(true, true);
      soundManager.playPurchase();
      soundManager.playReward();
      soundManager.playNearMiss(-0.5);
      soundManager.playSurge();
      soundManager.playBossWarning();
      soundManager.playBossLaser();
      soundManager.playOmnitrixTimeout();
      soundManager.playSlamThud(true);
    }).not.toThrow();

    soundManager.setMusicContext('none');
  });

  it('synthesizes rich train, power-up, and combat SFX through full WebAudio oscillator/filter/panner nodes', async () => {
    const oscStarts: number[] = [];
    const noiseStarts: number[] = [];
    const panValues: number[] = [];

    const makeParam = (initial = 0) => ({
      value: initial,
      setValueAtTime: vi.fn(),
      linearRampToValueAtTime: vi.fn(),
      exponentialRampToValueAtTime: vi.fn(),
      setTargetAtTime: vi.fn(),
    });

    class RichAudioContext {
      state: 'running' = 'running';
      currentTime = 10;
      sampleRate = 44100;
      destination = {};
      createGain = () => ({ gain: makeParam(1), connect: vi.fn() });
      createOscillator = () => ({
        type: 'sine',
        frequency: makeParam(440),
        connect: vi.fn(),
        start: vi.fn((t = 0) => oscStarts.push(t)),
        stop: vi.fn(),
      });
      createBiquadFilter = () => ({
        type: 'lowpass',
        Q: makeParam(1),
        frequency: makeParam(1000),
        connect: vi.fn(),
      });
      createStereoPanner = () => ({
        pan: {
          value: 0,
          setValueAtTime: vi.fn((v: number) => panValues.push(v)),
        },
        connect: vi.fn(),
      });
      createBuffer = (_ch: number, len: number) => ({
        getChannelData: () => new Float32Array(len),
      });
      createBufferSource = () => ({
        buffer: null as unknown,
        playbackRate: { value: 1 },
        connect: vi.fn(),
        start: vi.fn((t = 0) => noiseStarts.push(t)),
        stop: vi.fn(),
      });
      createDynamicsCompressor = () => ({
        threshold: makeParam(-14),
        knee: makeParam(18),
        ratio: makeParam(6),
        attack: makeParam(0.003),
        release: makeParam(0.14),
        connect: vi.fn(),
      });
      resume = vi.fn().mockResolvedValue(undefined);
      decodeAudioData = vi.fn().mockRejectedValue(new Error('skip decode'));
    }

    (globalThis as unknown as { window: unknown }).window = {
      AudioContext: RichAudioContext,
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

    soundManager.playHorn(-0.6);
    soundManager.playTrainPassBy(0.65, true);
    soundManager.playTrainRumbleTick(-0.5);
    soundManager.playTrainSmash();
    soundManager.playPowerUp('jetpack');
    soundManager.playPowerUp('time_slow');
    soundManager.playLaserShot(0.45);
    soundManager.playTurboPad();
    soundManager.playMysteryBox();
    soundManager.playShieldSave('shield');
    soundManager.playGhostPhase();
    soundManager.playStyleCombo(2);
    soundManager.playZoneTransition();
    soundManager.playOrbRush();
    soundManager.playBossDefeat();
    soundManager.playRevive();
    soundManager.playLand(false, true);
    soundManager.playPurchase();
    soundManager.playReward();

    expect(oscStarts.length).toBeGreaterThan(25);
    expect(noiseStarts.length).toBeGreaterThan(4);
    expect(panValues).toContain(-0.6);
    expect(panValues).toContain(0.65);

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
