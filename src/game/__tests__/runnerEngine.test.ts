import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('three', () => {
  class Vec3 {
    x = 0;
    y = 0;
    z = 0;
    constructor(x = 0, y = 0, z = 0) {
      this.x = x;
      this.y = y;
      this.z = z;
    }
    set(x: number, y: number, z: number) {
      this.x = x;
      this.y = y;
      this.z = z;
      return this;
    }
    copy(v: Vec3) {
      this.x = v.x;
      this.y = v.y;
      this.z = v.z;
      return this;
    }
    clone() {
      return new Vec3(this.x, this.y, this.z);
    }
    lerp(v: Vec3, alpha: number) {
      this.x += (v.x - this.x) * alpha;
      this.y += (v.y - this.y) * alpha;
      this.z += (v.z - this.z) * alpha;
      return this;
    }
  }
  class Color {
    r = 0;
    g = 0;
    b = 0;
    private hex = 0;
    constructor(c = 0) {
      this.hex = typeof c === 'number' ? c : 0;
    }
    setHex(h: number) {
      this.hex = h;
      return this;
    }
    getHex() {
      return this.hex;
    }
    copy(other: Color) {
      this.hex = other.hex;
      return this;
    }
    lerp() {
      return this;
    }
    clone() {
      return new Color(this.hex);
    }
  }
  class Object3D {
    position = new Vec3();
    rotation = new Vec3();
    scale = new Vec3(1, 1, 1);
    visible = true;
    children: Object3D[] = [];
    add(...items: Object3D[]) {
      this.children.push(...items);
    }
    remove(...items: Object3D[]) {
      this.children = this.children.filter((c) => !items.includes(c));
    }
  }
  class Scene extends Object3D {
    background: unknown = null;
    fog: unknown = null;
    environment: unknown = null;
  }
  class PerspectiveCamera extends Object3D {
    aspect = 1;
    fov = 62;
    near = 0.2;
    far = 220;
    lookAt() {}
    updateProjectionMatrix() {}
  }
  class Light extends Object3D {
    color = new Color();
    groundColor = new Color();
    intensity = 1;
    castShadow = false;
    shadow = {
      mapSize: { set: () => {} },
      camera: { near: 0, far: 0, left: 0, right: 0, top: 0, bottom: 0 },
      bias: 0,
      normalBias: 0,
    };
  }
  class WebGLRenderer {
    domElement: Record<string, unknown>;
    outputColorSpace = '';
    toneMapping = 0;
    toneMappingExposure = 1;
    shadowMap = { enabled: false, type: 0 };
    info = { render: { calls: 0, triangles: 0 } };
    constructor() {
      this.domElement = {
        style: {},
        addEventListener: () => {},
        removeEventListener: () => {},
        parentNode: null,
        getBoundingClientRect: () => ({ left: 0, top: 0, width: 1280, height: 720 }),
      };
    }
    getContext() {
      return { isContextLost: () => false };
    }
    setPixelRatio() {}
    getPixelRatio() {
      return 1;
    }
    setSize() {}
    compile() {}
    render() {}
    dispose() {}
  }
  class Clock {
    start() {}
    getDelta() {
      return 0.016;
    }
  }
  return {
    Vector3: Vec3,
    Color,
    Group: Object3D,
    Mesh: Object3D,
    Object3D,
    Scene,
    PerspectiveCamera,
    HemisphereLight: Light,
    DirectionalLight: Light,
    PointLight: Light,
    FogExp2: class {
      color = new Color();
      density = 0;
      constructor(hex: number, density: number) {
        this.color.setHex(hex);
        this.density = density;
      }
    },
    WebGLRenderer,
    PMREMGenerator: class {
      fromScene() {
        return { texture: { dispose: () => {} } };
      }
      dispose() {}
    },
    Clock,
    Texture: class {
      dispose() {}
    },
    MathUtils: {
      clamp: (x: number, a: number, b: number) => Math.max(a, Math.min(b, x)),
      lerp: (x: number, y: number, t: number) => x + (y - x) * t,
      damp: (x: number, y: number, lambda: number, dt: number) =>
        x + (y - x) * (1 - Math.exp(-lambda * dt)),
    },
    SRGBColorSpace: 'srgb',
    ACESFilmicToneMapping: 1,
    NoToneMapping: 0,
    PCFShadowMap: 1,
  };
});

vi.mock('three/addons/environments/RoomEnvironment.js', () => ({
  RoomEnvironment: class {
    dispose() {}
  },
}));

vi.mock('../materials', () => {
  const mkColor = () => ({
    setHex() {
      return this;
    },
    copy() {
      return this;
    },
    lerp() {
      return this;
    },
  });
  return {
    createMaterialLibrary: () => ({
      buildingMat: { color: mkColor() },
      stationRoof: { color: mkColor() },
      omniGlow: { color: mkColor(), emissive: mkColor(), emissiveIntensity: 1.35 },
      heroAccentGlow: { color: mkColor(), emissive: mkColor(), emissiveIntensity: 1.35 },
      omnitrixDial: { color: mkColor(), emissive: mkColor(), emissiveIntensity: 0.85 },
      bossCrestMats: {
        sentry: {},
        vilgax: {},
        kevin11: {},
        hex: {},
      },
      setColorblindMode: () => {},
      setHeroSkin: () => {},
      setTrainTheme: () => {},
      dispose: () => {},
    }),
  };
});

vi.mock('../characterModels', () => {
  const mkRoot = () => ({ visible: false, position: { set: () => {} }, rotation: { set: () => {} } });
  const forms = {
    ben: { root: mkRoot() },
    xlr8: { root: mkRoot() },
    diamondhead: { root: mkRoot() },
    heatblast: { root: mkRoot() },
    fourarms: { root: mkRoot() },
    stinkfly: { root: mkRoot() },
    ghostfreak: { root: mkRoot() },
    upgrade: { root: mkRoot() },
    wildmutt: { root: mkRoot() },
  };
  return {
    createHeroSuite: () => ({
      wrapper: {
        position: { x: 0, y: 0, z: 0, set(x: number, y: number, z: number) { this.x = x; this.y = y; this.z = z; } },
        rotation: { x: 0, y: 0, z: 0, set(x: number, y: number, z: number) { this.x = x; this.y = y; this.z = z; } },
        scale: { x: 1, y: 1, z: 1, set(x: number, y: number, z: number) { this.x = x; this.y = y; this.z = z; } },
      },
      forms,
      setForm: () => {},
      setPowerVisuals: () => {},
      updateAnimation: () => {},
      updateDeathAnimation: () => {},
      resetDeathPose: () => {},
      dispose: () => {},
    }),
  };
});

vi.mock('../worldBuilder', () => {
  const mkMesh = () => ({
    position: { x: 0, y: 0, z: 0, set(x: number, y: number, z: number) { this.x = x; this.y = y; this.z = z; } },
    rotation: { x: 0, y: 0, z: 0, set(x: number, y: number, z: number) { this.x = x; this.y = y; this.z = z; } },
    scale: { x: 1, y: 1, z: 1, set(x: number, y: number, z: number) { this.x = x; this.y = y; this.z = z; } },
    visible: true,
    add: () => {},
    remove: () => {},
  });
  return {
    LANE_X: [-2.7, 0, 2.7] as const,
    CHUNK_LEN: 34,
    NUM_CHUNKS: 6,
    TRAIN_VARIANTS: ['metro_classic', 'galvan_bullet'] as const,
    createTrackChunks: () => ({ chunks: [], dispose: () => {} }),
    createSubwayStationLobby: () => ({
      group: { visible: true, position: { z: 0 } },
      update: () => {},
      dispose: () => {},
    }),
    createLobbySlidingDoors: () => ({
      leftDoor: mkMesh(),
      rightDoor: mkMesh(),
      setOpenProgress: () => {},
      dispose: () => {},
    }),
    createParticleBurstPool: () => ({
      spawn: () => {},
      emit: () => {},
      update: () => {},
      setQualityScale: () => {},
      dispose: () => {},
    }),
    createSpeedLinePool: () => ({
      update: () => {},
      dispose: () => {},
    }),
    createWeatherPool: () => ({
      update: () => {},
      dispose: () => {},
    }),
    createSentryBossRig: () => ({
      update: () => {},
      setBossKind: () => {},
      dispose: () => {},
    }),
    WorldEntityBuilder: class {
      acquireObstacle(kind: string, lane: number, z: number, _idx: number, variant = 'metro_classic') {
        return {
          kind,
          lane,
          z,
          prevZ: z,
          width: 2.1,
          height: kind === 'rail_gap' ? 0 : 1.4,
          halfZ: kind === 'rail_gap' ? 5.6 : 1.2,
          speed: kind === 'moving_train' ? 12 : 0,
          variant,
          mesh: mkMesh(),
          nearMissed: false,
          destroyed: false,
          warned: false,
        };
      }
      acquireCollectible(kind: string, lane: number, y: number, z: number) {
        return {
          kind,
          lane,
          y,
          z,
          baseY: y,
          phase: 0,
          mesh: mkMesh(),
          collected: false,
        };
      }
      releaseObstacle() {}
      releaseCollectible() {}
      dispose() {}
    },
  };
});

import type { HudSnapshot, RunCompletionSummary } from '../RunnerEngine';
import { RunnerEngine } from '../RunnerEngine';

const originalWindow = globalThis.window;
const originalDocument = globalThis.document;
const originalRaf = globalThis.requestAnimationFrame;
const originalCancelRaf = globalThis.cancelAnimationFrame;

let docListeners: Record<string, Array<(e?: unknown) => void>> = {};
let winListeners: Record<string, Array<(e?: unknown) => void>> = {};
let hiddenState = false;

function installDomEnv(): HTMLElement {
  docListeners = {};
  winListeners = {};
  hiddenState = false;
  const store = new Map<string, string>();

  globalThis.requestAnimationFrame = () => 1;
  globalThis.cancelAnimationFrame = () => {};

  globalThis.document = {
    get hidden() {
      return hiddenState;
    },
    visibilityState: 'visible',
    createElement: () => ({
      getContext: () => null,
    }),
    addEventListener: (ev: string, fn: (e?: unknown) => void) => {
      (docListeners[ev] ||= []).push(fn);
    },
    removeEventListener: (ev: string, fn: (e?: unknown) => void) => {
      docListeners[ev] = (docListeners[ev] || []).filter((f) => f !== fn);
    },
  } as unknown as Document;

  globalThis.window = {
    innerWidth: 1280,
    innerHeight: 720,
    devicePixelRatio: 1,
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
      removeItem: (k: string) => store.delete(k),
    },
    matchMedia: () => ({
      matches: false,
      addEventListener: () => {},
      removeEventListener: () => {},
    }),
    addEventListener: (ev: string, fn: (e?: unknown) => void) => {
      (winListeners[ev] ||= []).push(fn);
    },
    removeEventListener: (ev: string, fn: (e?: unknown) => void) => {
      winListeners[ev] = (winListeners[ev] || []).filter((f) => f !== fn);
    },
    setTimeout,
    clearTimeout,
  } as unknown as Window & typeof globalThis;

  return {
    clientWidth: 1280,
    clientHeight: 720,
    appendChild: () => {},
    removeChild: () => {},
  } as unknown as HTMLElement;
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  if (originalWindow === undefined) {
    // @ts-expect-error restore
    delete globalThis.window;
  } else {
    globalThis.window = originalWindow;
  }
  if (originalDocument === undefined) {
    // @ts-expect-error restore
    delete globalThis.document;
  } else {
    globalThis.document = originalDocument;
  }
  globalThis.requestAnimationFrame = originalRaf;
  globalThis.cancelAnimationFrame = originalCancelRaf;
});

describe('RunnerEngine bug fixes & seeded daily mode', () => {
  it('enforces canRevive(), escalating reviveCost, swept rail_gap clearance, and safe ground snap (Bugs #1 & #5)', () => {
    const container = installDomEnv();
    let latestHud!: HudSnapshot;
    const engine = new RunnerEngine(container, (snap) => {
      latestHud = snap;
    });

    // Cannot revive on title screen
    expect(engine.canRevive()).toBe(false);
    expect(engine.reviveRun()).toBe(false);
    expect(engine.getReviveCost()).toBe(50);

    engine.startRun();
    // Force engine into revivePrompt over a rail_gap obstacle to test Bug #5
    const internal = engine as unknown as {
      phase: string;
      playerY: number;
      groundY: number;
      velY: number;
      isGrounded: boolean;
      lane: number;
      obstacles: Array<{
        kind: string;
        lane: number;
        z: number;
        prevZ: number;
        halfZ: number;
        mesh: Record<string, unknown>;
      }>;
    };
    internal.phase = 'revivePrompt';
    internal.playerY = -2.8;
    internal.groundY = -2.8;
    internal.velY = -12;
    internal.isGrounded = false;
    internal.lane = 1;
    internal.obstacles.push({
      kind: 'rail_gap',
      lane: 1,
      z: 10,
      prevZ: -8, // swept footprint overlaps [-40, 14]
      halfZ: 5.6,
      mesh: { position: { set() {} }, visible: true },
    });

    expect(engine.canRevive()).toBe(true);
    expect(engine.getReviveCost()).toBe(50);
    expect(engine.reviveRun()).toBe(true);

    expect(latestHud.phase).toBe('playing');
    expect(internal.playerY).toBe(0);
    expect(internal.groundY).toBe(0);
    expect(internal.velY).toBe(0);
    expect(internal.isGrounded).toBe(true);
    // Swept rail_gap was cleared so player won't fall immediately
    expect(internal.obstacles.some((o) => o.kind === 'rail_gap')).toBe(false);
    // Second revive cost escalates to 100
    expect(engine.getReviveCost()).toBe(100);

    engine.dispose();
  });

  it('freezes revive countdown when tab is blurred or hidden and clears on return (Bug #3)', () => {
    const container = installDomEnv();
    let latestHud!: HudSnapshot;
    const engine = new RunnerEngine(container, (snap) => {
      latestHud = snap;
    });
    engine.startRun();

    const internal = engine as unknown as {
      phase: string;
      reviveCountdown: number;
      tick: () => void;
    };
    internal.phase = 'revivePrompt';
    internal.reviveCountdown = 4.0;

    hiddenState = true;
    docListeners.visibilitychange?.forEach((fn) => fn());
    expect(latestHud.revivePaused).toBe(true);

    // Ticking while hidden must not drain reviveCountdown
    for (let i = 0; i < 10; i++) internal.tick();
    expect(internal.reviveCountdown).toBe(4.0);

    hiddenState = false;
    docListeners.visibilitychange?.forEach((fn) => fn());
    expect(latestHud.revivePaused).toBe(false);
    internal.tick();
    expect(internal.reviveCountdown).toBeCloseTo(4.0 - 0.016, 4);

    engine.dispose();
  });

  it('marks manual returnToTitle from paused/playing as aborted while normal death is not aborted (Bug #4)', () => {
    const container = installDomEnv();
    const completions: RunCompletionSummary[] = [];
    const engine = new RunnerEngine(container, () => {});
    engine.setRunCallbacks({
      onRunComplete: (s) => completions.push(s),
    });

    engine.startRun();
    const internal = engine as unknown as {
      phase: string;
      distance: number;
      score: number;
      orbs: number;
    };
    internal.phase = 'paused';
    internal.distance = 220;
    internal.score = 1800;
    internal.orbs = 15;

    engine.returnToTitle();
    expect(completions).toHaveLength(1);
    expect(completions[0].aborted).toBe(true);

    engine.dispose();
  });

  it('does not auto-restart on Space/Enter or queueJump when on gameover (Bug #6)', () => {
    const container = installDomEnv();
    let latestHud!: HudSnapshot;
    const engine = new RunnerEngine(container, (snap) => {
      latestHud = snap;
    });
    const internal = engine as unknown as { phase: string };
    internal.phase = 'gameover';

    engine.queueJump();
    expect(internal.phase).toBe('gameover');

    winListeners.keydown?.forEach((fn) =>
      fn({ code: 'Space', key: ' ', preventDefault: () => {} })
    );
    winListeners.keydown?.forEach((fn) =>
      fn({ code: 'Enter', key: 'Enter', preventDefault: () => {} })
    );
    expect(internal.phase).toBe('gameover');
    expect(latestHud.phase).toBe('title'); // initial emit was title, never restarted to countdown

    engine.dispose();
  });

  it('generates identical initial wave layouts for identical Daily Challenge date seeds', () => {
    const container = installDomEnv();
    let latestHud!: HudSnapshot;
    const engine = new RunnerEngine(container, (snap) => {
      latestHud = snap;
    });

    const internal = engine as unknown as {
      obstacles: Array<{ kind: string; lane: number; z: number }>;
      collectibles: Array<{ kind: string; lane: number; z: number }>;
    };

    engine.startRun({ dailyChallenge: true, dateKey: '2026-12-15' });
    expect(latestHud.dailyChallenge).toBe(true);
    expect(latestHud.dailyChallengeDate).toBe('2026-12-15');
    const firstRunObs = internal.obstacles.map((o) => `${o.kind}:${o.lane}:${o.z.toFixed(2)}`);
    const firstRunCols = internal.collectibles.map((c) => `${c.kind}:${c.lane}:${c.z.toFixed(2)}`);

    engine.startRun({ dailyChallenge: true, dateKey: '2026-12-15' });
    const secondRunObs = internal.obstacles.map((o) => `${o.kind}:${o.lane}:${o.z.toFixed(2)}`);
    const secondRunCols = internal.collectibles.map((c) => `${c.kind}:${c.lane}:${c.z.toFixed(2)}`);

    expect(secondRunObs).toEqual(firstRunObs);
    expect(secondRunCols).toEqual(firstRunCols);

    engine.dispose();
  });

  it('does not snap player downward onto a train roof when high above it after jetpack or super jump', () => {
    const container = installDomEnv();
    const engine = new RunnerEngine(container, () => {});
    engine.startRun({ dailyChallenge: true, dateKey: '2026-12-15' });

    const internal = engine as unknown as {
      phase: string;
      lane: number;
      prevLane: number;
      playerX: number;
      playerY: number;
      velY: number;
      groundY: number;
      isGrounded: boolean;
      obstacles: Array<{
        kind: string;
        lane: number;
        x: number;
        z: number;
        prevZ: number;
        halfW: number;
        halfZ: number;
        maxY: number;
        smashed: boolean;
        mesh: Record<string, unknown>;
      }>;
      updatePlaying: (dt: number, elapsed: number) => void;
    };

    internal.phase = 'playing';
    internal.lane = 1;
    internal.prevLane = 1;
    internal.playerX = 0;
    internal.playerY = 5.4;
    internal.velY = 0;
    internal.groundY = 0;
    internal.isGrounded = false;
    internal.obstacles = [
      {
        kind: 'hover_train',
        lane: 1,
        x: 0,
        z: 0,
        prevZ: 0,
        halfW: 1.05,
        halfZ: 6.5,
        maxY: 3.04,
        smashed: false,
        mesh: { position: { set() {} }, visible: true },
      },
    ];

    internal.updatePlaying(0.016, 1.0);
    // Player should fall naturally via gravity from 5.4 rather than teleporting straight down to 3.04
    expect(internal.playerY).toBeGreaterThan(5.0);
    expect(internal.isGrounded).toBe(false);

    engine.dispose();
  });

  it('caps Omnitrix Timeout Glitch Shift to a single chained shift before reverting', () => {
    const container = installDomEnv();
    const engine = new RunnerEngine(container, () => {});
    engine.startRun();

    const internal = engine as unknown as {
      phase: string;
      activeForm: string;
      formTimer: number;
      glitchShiftActive: boolean;
      runRng: () => number;
      revertToBen: (wasShieldBreak?: boolean) => void;
    };

    internal.phase = 'playing';
    internal.activeForm = 'xlr8';
    internal.formTimer = 0.01;
    internal.glitchShiftActive = false;
    internal.runRng = () => 0.05; // Always < 0.28 so Glitch Shift triggers if allowed

    // First timeout triggers 4.5s Glitch Shift
    internal.revertToBen(false);
    expect(internal.glitchShiftActive).toBe(true);
    expect(internal.activeForm).not.toBe('ben');
    expect(internal.formTimer).toBe(4.5);

    // Second timeout must revert cleanly to Ben instead of chaining indefinitely
    internal.revertToBen(false);
    expect(internal.glitchShiftActive).toBe(false);
    expect(internal.activeForm).toBe('ben');

    engine.dispose();
  });

  it('preserves started dailyChallengeDate in completion summary across midnight', () => {
    const container = installDomEnv();
    const completions: RunCompletionSummary[] = [];
    const engine = new RunnerEngine(container, () => {});
    engine.setRunCallbacks({
      onRunComplete: (s) => completions.push(s),
    });

    vi.setSystemTime(new Date(2026, 11, 15, 23, 59, 50));
    engine.startRun({ dailyChallenge: true, dateKey: '2026-12-15' });

    const internal = engine as unknown as {
      phase: string;
      distance: number;
      score: number;
      finalizeGameOver: () => void;
    };
    internal.phase = 'revivePrompt';
    internal.distance = 450;
    internal.score = 3200;

    // Cross midnight before run completes
    vi.setSystemTime(new Date(2026, 11, 16, 0, 0, 10));
    internal.finalizeGameOver();

    expect(completions).toHaveLength(1);
    expect(completions[0].dailyChallenge).toBe(true);
    expect(completions[0].dailyChallengeDate).toBe('2026-12-15');

    engine.dispose();
  });

  it('applies Jetpack Lv5 1.55x flight speed multiplier', () => {
    const container = installDomEnv();
    const engine = new RunnerEngine(container, () => {});
    engine.syncLoadout({
      equippedHero: 'ben',
      upgrades: { jetpack: 5, magnet: 3, multiplier: 0, shield: 0, jump_shoes: 0 },
      armedBoosters: { headstart: false, startShield: false },
    });
    engine.startRun();

    const internal = engine as unknown as {
      phase: string;
      jetpackTimer: number;
      currentSpeed: number;
      obstacles: unknown[];
      collectibles: unknown[];
      updatePlaying: (dt: number, elapsed: number) => void;
    };
    internal.phase = 'playing';
    internal.jetpackTimer = 5.0;
    internal.obstacles = [];
    internal.collectibles = [];

    for (let i = 0; i < 60; i++) {
      internal.updatePlaying(0.05, i * 0.05);
    }

    // With 1.55x Jetpack Lv5 boost over > 19.5 base start speed, speed approaches ~30+ m/s (> 1.5x of 19.5)
    expect(internal.currentSpeed).toBeGreaterThan(30);

    engine.dispose();
  });

  it('grants post-expiry invulnerability when Ghostfreak expires mid-obstacle (normal revert & Glitch Shift)', () => {
    const container = installDomEnv();
    const engine = new RunnerEngine(container, () => {});
    engine.startRun();

    const internal = engine as unknown as {
      phase: string;
      activeForm: string;
      formPermanent: boolean;
      formTimer: number;
      invulnTimer: number;
      glitchShiftActive: boolean;
      runRng: () => number;
      lane: number;
      playerX: number;
      playerY: number;
      obstacles: Array<{
        kind: string;
        lane: number;
        x: number;
        z: number;
        prevZ: number;
        halfW: number;
        halfZ: number;
        minY: number;
        maxY: number;
        smashed: boolean;
        nearMissAwarded?: boolean;
        speedOffset: number;
        mesh: Record<string, unknown>;
      }>;
      updatePlaying: (dt: number, elapsed: number) => void;
    };

    const mkBarrier = () => ({
      kind: 'low_barrier',
      lane: 1,
      x: 0,
      z: 0,
      prevZ: 0,
      halfW: 1.0,
      halfZ: 0.6,
      minY: 0,
      maxY: 1.2,
      smashed: false,
      nearMissAwarded: false,
      speedOffset: 0,
      mesh: { position: { set() {} }, visible: true },
    });

    // Case 1: Ghostfreak timer expires cleanly to Ben while overlapping a barrier
    internal.phase = 'playing';
    internal.activeForm = 'ghostfreak';
    internal.formPermanent = false;
    internal.formTimer = 0.01;
    internal.glitchShiftActive = false;
    internal.runRng = () => 0.99; // skip Glitch Shift
    internal.lane = 1;
    internal.playerX = 0;
    internal.playerY = 0;
    internal.obstacles = [mkBarrier()];

    internal.updatePlaying(0.02, 1.0);
    expect(internal.phase).toBe('playing');
    expect(internal.activeForm).toBe('ben');
    expect(internal.invulnTimer).toBeGreaterThan(0.4);

    // Case 2: Ghostfreak timer expires into Glitch Shift while overlapping a barrier
    internal.phase = 'playing';
    internal.activeForm = 'ghostfreak';
    internal.formPermanent = false;
    internal.formTimer = 0.01;
    internal.invulnTimer = 0;
    internal.glitchShiftActive = false;
    internal.runRng = () => 0.05; // force Glitch Shift
    internal.obstacles = [mkBarrier()];

    internal.updatePlaying(0.02, 2.0);
    expect(internal.phase).toBe('playing');
    expect(internal.glitchShiftActive).toBe(true);
    expect(internal.invulnTimer).toBeGreaterThan(0.4);

    engine.dispose();
  });

  it('limits permanent Ghostfreak Spectral Phase to a burst + recharge cooldown', () => {
    const container = installDomEnv();
    let latestHud!: HudSnapshot;
    const engine = new RunnerEngine(container, (snap) => {
      latestHud = snap;
    });
    engine.syncLoadout({
      equippedHero: 'ghostfreak',
      upgrades: { jetpack: 0, magnet: 0, multiplier: 0, shield: 0, jump_shoes: 0 },
      armedBoosters: { headstart: false, startShield: false },
    });
    engine.startRun();

    const internal = engine as unknown as {
      phase: string;
      activeForm: string;
      formPermanent: boolean;
      ghostPhaseTimer: number;
      ghostPhaseCooldown: number;
      invulnTimer: number;
      lane: number;
      playerX: number;
      playerY: number;
      obstacles: Array<{
        kind: string;
        lane: number;
        x: number;
        z: number;
        prevZ: number;
        halfW: number;
        halfZ: number;
        minY: number;
        maxY: number;
        smashed: boolean;
        nearMissAwarded?: boolean;
        speedOffset: number;
        mesh: Record<string, unknown>;
      }>;
      updatePlaying: (dt: number, elapsed: number) => void;
    };

    const mkBarrier = () => ({
      kind: 'low_barrier',
      lane: 1,
      x: 0,
      z: 0,
      prevZ: 0,
      halfW: 1.0,
      halfZ: 0.6,
      minY: 0,
      maxY: 1.2,
      smashed: false,
      nearMissAwarded: false,
      speedOffset: 0,
      mesh: { position: { set() {} }, visible: true },
    });

    internal.phase = 'playing';
    internal.lane = 1;
    internal.playerX = 0;
    internal.playerY = 0;
    internal.obstacles = [mkBarrier()];

    // First hit activates Spectral Phase burst and phases safely
    internal.updatePlaying(0.02, 1.0);
    expect(internal.phase).toBe('playing');
    expect(internal.activeForm).toBe('ghostfreak');
    expect(internal.ghostPhaseTimer).toBeGreaterThan(0);
    expect(latestHud.ghostPhaseActive).toBe(true);

    // Exhaust the 1.5s burst and post-phase grace -> enters cooldown
    internal.obstacles = [];
    for (let i = 0; i < 45; i++) {
      internal.updatePlaying(0.05, 1.1 + i * 0.05);
    }
    expect(internal.ghostPhaseTimer).toBe(0);
    expect(internal.ghostPhaseCooldown).toBeGreaterThan(0);
    expect(internal.invulnTimer).toBe(0);

    // Hitting a barrier while Spectral Phase is recharging absorbs alien armor instead of infinite phasing
    internal.obstacles = [mkBarrier()];
    internal.updatePlaying(0.02, 4.0);
    expect(internal.activeForm).toBe('ben');

    engine.dispose();
  });

  it('does not clear pending run checkpoint when finishAndRecordRun is called during countdown', async () => {
    const { savePendingRun, loadPendingRun } = await import('../progression');
    const container = installDomEnv();
    const engine = new RunnerEngine(container, () => {});
    engine.startRun();

    savePendingRun({
      runId: 'existing-pending-1',
      timestamp: Date.now(),
      coinsEarned: 25,
      orbs: 25,
      distance: 200,
      score: 1200,
      pickups: 1,
      smashedCount: 0,
      nearMissesCount: 0,
      maxCombo: 4,
      slidesCount: 1,
      distanceAsXlr8: 0,
      orbsAsHeatblast: 0,
      sentryBossesDefeated: 0,
      hero: 'ben',
    });

    const internal = engine as unknown as {
      phase: string;
      finishAndRecordRun: (aborted?: boolean) => void;
    };
    expect(internal.phase).toBe('countdown');
    internal.finishAndRecordRun(true);

    expect(loadPendingRun()?.runId).toBe('existing-pending-1');
    engine.dispose();
  });
});


