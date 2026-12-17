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
    setScalar(s: number) {
      this.x = s;
      this.y = s;
      this.z = s;
      return this;
    }
    copy(v: Vec3) {
      this.x = v.x;
      this.y = v.y;
      this.z = v.z;
      return this;
    }
    distanceTo(v: Vec3) {
      const dx = this.x - v.x;
      const dy = this.y - v.y;
      const dz = this.z - v.z;
      return Math.sqrt(dx * dx + dy * dy + dz * dz);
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
    lookAt() {}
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
    CylinderGeometry: class {
      translate() {
        return this;
      }
      rotateX() {
        return this;
      }
      dispose() {}
    },
    IcosahedronGeometry: class {
      dispose() {}
    },
    TorusGeometry: class {
      dispose() {}
    },
    MeshBasicMaterial: class {
      opacity = 1;
      color = new Color();
      constructor(opts?: { opacity?: number }) {
        if (opts?.opacity !== undefined) this.opacity = opts.opacity;
      }
      dispose() {}
    },
    MathUtils: {
      clamp: (x: number, a: number, b: number) => Math.max(a, Math.min(b, x)),
      lerp: (x: number, y: number, t: number) => x + (y - x) * t,
      damp: (x: number, y: number, lambda: number, dt: number) =>
        x + (y - x) * (1 - Math.exp(-lambda * dt)),
    },
    AdditiveBlending: 2,
    DoubleSide: 2,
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
import {
  computePhysicsSubsteps,
  computeSweptXOverlap,
  computeSweptZOverlap,
  resolveSidePushDir,
  RunnerEngine,
  TUNING,
} from '../RunnerEngine';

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

describe('RunnerEngine collision & substepping fixes', () => {
  it('computes fixed physics substeps, swept X/Z overlaps, and approach-side push direction accurately', () => {
    expect(computePhysicsSubsteps(0)).toEqual({ count: 0, stepDt: 0 });
    expect(computePhysicsSubsteps(-0.01)).toEqual({ count: 0, stepDt: 0 });

    // 60 FPS stays strictly 1 substep (including slight vsync jitter)
    expect(computePhysicsSubsteps(0.016)).toEqual({ count: 1, stepDt: 0.016 });
    expect(computePhysicsSubsteps(1 / 60)).toEqual({ count: 1, stepDt: 1 / 60 });
    expect(computePhysicsSubsteps(0.0175)).toEqual({ count: 1, stepDt: 0.0175 });

    // 30 FPS -> 2 substeps; 20 FPS (0.05s) -> 3 substeps (<= 1/60s each)
    const fps30 = computePhysicsSubsteps(0.0333);
    expect(fps30.count).toBe(2);
    expect(fps30.stepDt).toBeCloseTo(0.0333 / 2, 6);

    const fps20 = computePhysicsSubsteps(0.05);
    expect(fps20.count).toBe(3);
    expect(fps20.stepDt).toBeCloseTo(0.05 / 3, 6);
    expect(fps20.stepDt).toBeLessThanOrEqual(1 / 60 + 1e-9);

    // Swept X catches crossing across an obstacle even if neither endpoint is centered
    expect(computeSweptXOverlap(-2.7, 2.7, 0.28, 0, 0.94)).toBe(true);
    expect(computeSweptXOverlap(-2.7, -2.7, 0.28, 0, 0.94)).toBe(false);
    expect(computeSweptXOverlap(0.5, 0.5, 0.28, 0, 0.94)).toBe(true);

    // Swept Z catches crossing through thin obstacles
    expect(computeSweptZOverlap(-1.0, 0.8, 0.26, 0.3)).toBe(true);
    expect(computeSweptZOverlap(-2.0, -0.8, 0.26, 0.3)).toBe(false);

    // Approach-side push direction stays on the entry flank even after overshooting obsX
    expect(resolveSidePushDir(-1.6, 0.35, 0)).toBe(-1);
    expect(resolveSidePushDir(1.6, -0.35, 0)).toBe(1);
    expect(resolveSidePushDir(-0.5, -0.5, 0)).toBe(-1);
    expect(resolveSidePushDir(0.5, 0.5, 0)).toBe(1);
  });

  it('substeps physics/collisions at 20 FPS without double-ticking timers and halts on crash (Problem 1)', () => {
    const container = installDomEnv();
    const engine = new RunnerEngine(container, () => {});
    engine.startRun();

    const internal = engine as unknown as {
      phase: string;
      lane: number;
      prevLane: number;
      playerX: number;
      playerY: number;
      velY: number;
      isGrounded: boolean;
      currentSpeed: number;
      activeForm: string;
      formPermanent: boolean;
      formTimer: number;
      invulnTimer: number;
      slideTimer: number;
      jumpBuffer: number;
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
        mesh: { position: { set: (...args: number[]) => void }; visible: boolean };
      }>;
      updatePlaying: (dt: number, elapsed: number) => void;
    };

    // 1. Verify one-per-frame and physics timers only advance by dt (0.05s), not 3x dt
    internal.phase = 'playing';
    internal.lane = 1;
    internal.prevLane = 1;
    internal.playerX = 0;
    internal.playerY = 0;
    internal.isGrounded = true;
    internal.activeForm = 'xlr8';
    internal.formPermanent = false;
    internal.formTimer = 5.0;
    internal.invulnTimer = 1.0;
    internal.slideTimer = 0.5;
    internal.obstacles = [];

    internal.updatePlaying(0.05, 1.0);
    expect(internal.invulnTimer).toBeCloseTo(0.95, 5);
    expect(internal.formTimer).toBeCloseTo(4.95, 5);
    expect(internal.slideTimer).toBeCloseTo(0.45, 5);

    // 2. Late jump at 20 FPS: thin barrier starts at z = -0.35 and sweeps across player at substep 0
    // before a buffered Jump Shoes jump could clear it at the end of a single 0.05s frame.
    // With 3 substeps (~0.0167s), substep 0 catches the hit while playerY is still low (~0.29m < 1.04m)
    // and halts remaining substeps immediately upon crash!
    internal.activeForm = 'ben';
    internal.invulnTimer = 0;
    internal.slideTimer = 0;
    internal.playerY = 0;
    internal.velY = 0;
    internal.isGrounded = true;
    internal.currentSpeed = 24; // subStepZ = 0.40m per substep; full frame = 1.2m
    internal.jumpBuffer = 0.1;
    const barrier = {
      kind: 'low_barrier',
      lane: 1,
      x: 0,
      z: -0.35,
      prevZ: -0.35,
      halfW: 0.94,
      halfZ: 0.26,
      minY: 0,
      maxY: 1.18,
      smashed: false,
      nearMissAwarded: false,
      speedOffset: 0,
      mesh: { position: { set() {} }, visible: true },
    };
    internal.obstacles = [barrier];

    internal.updatePlaying(0.05, 2.0);
    expect(internal.phase).toBe('dying');
    // Crash occurred in substep 0 -> remaining 2 substeps stopped, so barrier didn't advance all 1.2m
    expect(barrier.z).toBeLessThan(0.5);

    engine.dispose();
  });

  it('prevents clipping into tall ramp flanks while invulnerable/in grace without breaking dizzy or roof handoff (Problem 2)', () => {
    const container = installDomEnv();
    const engine = new RunnerEngine(container, () => {});
    engine.startRun();

    const internal = engine as unknown as {
      phase: string;
      lane: number;
      prevLane: number;
      playerX: number;
      playerY: number;
      groundY: number;
      velY: number;
      isGrounded: boolean;
      currentSpeed: number;
      invulnTimer: number;
      postJetpackGrace: number;
      sideBounceCooldown: number;
      dizzyTimer: number;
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
        mesh: { position: { set: (...args: number[]) => void }; visible: boolean };
      }>;
      updatePlaying: (dt: number, elapsed: number) => void;
    };

    const mkRamp = () => ({
      kind: 'ramp',
      lane: 1,
      x: 0,
      z: 0.6, // (0.6 + 2.02) / 4.04 ~= 0.648 => rampH ~= 1.97 (> 1.35)
      prevZ: 0.5,
      halfW: 0.95,
      halfZ: 2.02,
      minY: 0,
      maxY: 3.04,
      smashed: false,
      nearMissAwarded: false,
      speedOffset: 0,
      mesh: { position: { set() {} }, visible: true },
    });

    // Case A: Invulnerable player switching from lane 0 into lane 1 ramp flank is pushed cleanly out
    internal.phase = 'playing';
    internal.lane = 1;
    internal.prevLane = 0;
    internal.playerX = -0.5;
    internal.playerY = 0;
    internal.invulnTimer = 0.7;
    internal.postJetpackGrace = 0;
    internal.sideBounceCooldown = 0;
    internal.dizzyTimer = 0;
    internal.currentSpeed = 10;
    internal.obstacles = [mkRamp()];

    internal.updatePlaying(1 / 60, 1.0);
    expect(internal.phase).toBe('playing');
    expect(internal.lane).toBe(0);
    expect(internal.playerX).toBeLessThanOrEqual(-(0.95 + 0.28));
    expect(internal.dizzyTimer).toBe(0);

    // Case B: postJetpackGrace also pushes out cleanly without visual clipping or dizzy
    internal.lane = 1;
    internal.prevLane = 0;
    internal.playerX = -0.4;
    internal.playerY = 0;
    internal.invulnTimer = 0;
    internal.postJetpackGrace = 0.6;
    internal.dizzyTimer = 0;
    internal.obstacles = [mkRamp()];

    internal.updatePlaying(1 / 60, 1.1);
    expect(internal.lane).toBe(0);
    expect(internal.playerX).toBeLessThanOrEqual(-(0.95 + 0.28));
    expect(internal.dizzyTimer).toBe(0);

    // Case C: Non-invulnerable player switching into tall ramp flank still triggers dizzy bounce
    internal.lane = 1;
    internal.prevLane = 0;
    internal.playerX = -0.6;
    internal.playerY = 0;
    internal.invulnTimer = 0;
    internal.postJetpackGrace = 0;
    internal.sideBounceCooldown = 0;
    internal.dizzyTimer = 0;
    internal.obstacles = [mkRamp()];

    internal.updatePlaying(1 / 60, 1.2);
    expect(internal.lane).toBe(0);
    expect(internal.dizzyTimer).toBeGreaterThan(0);

    // Case D: Ramp-to-train-roof handoff still locks cleanly onto train roof
    internal.lane = 1;
    internal.prevLane = 1;
    internal.playerX = 0;
    internal.playerY = 2.4;
    internal.velY = 0;
    internal.invulnTimer = 0;
    internal.sideBounceCooldown = 0;
    internal.dizzyTimer = 0;
    internal.obstacles = [
      {
        kind: 'ramp',
        lane: 1,
        x: 0,
        z: 1.5, // rampH ~= 2.65 >= 2.25
        prevZ: 1.3,
        halfW: 0.95,
        halfZ: 2.02,
        minY: 0,
        maxY: 3.04,
        smashed: false,
        speedOffset: 0,
        mesh: { position: { set() {} }, visible: true },
      },
      {
        kind: 'hover_train',
        lane: 1,
        x: 0,
        z: -5.0,
        prevZ: -5.2,
        halfW: 0.94,
        halfZ: 5.28,
        minY: 0,
        maxY: 3.04,
        smashed: false,
        speedOffset: 0,
        mesh: { position: { set() {} }, visible: true },
      },
    ];

    internal.updatePlaying(1 / 60, 1.3);
    expect(internal.phase).toBe('playing');
    expect(internal.groundY).toBeCloseTo(3.04, 2);
    expect(internal.playerY).toBeCloseTo(3.04, 2);

    engine.dispose();
  });

  it('catches swept X lane-cross collisions, preserves approach-side train bounce, and stays clean in free lanes (Problem 3)', () => {
    const container = installDomEnv();
    const engine = new RunnerEngine(container, () => {});
    engine.startRun();

    const internal = engine as unknown as {
      phase: string;
      lane: number;
      prevLane: number;
      playerX: number;
      playerY: number;
      dizzyTimer: number;
      sideBounceCooldown: number;
      invulnTimer: number;
      currentSpeed: number;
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
        mesh: { position: { set: (...args: number[]) => void }; visible: boolean };
      }>;
      updatePlaying: (dt: number, elapsed: number) => void;
    };

    const mkTrain = () => ({
      kind: 'hover_train',
      lane: 1,
      x: 0,
      z: -0.2,
      prevZ: -0.5,
      halfW: 0.94,
      halfZ: 5.28,
      minY: 0,
      maxY: 3.04,
      smashed: false,
      nearMissAwarded: false,
      speedOffset: 0,
      mesh: { position: { set() {} }, visible: true },
    });

    // 1. Free lane next to a train at 60 FPS produces zero false bounce/crash
    internal.phase = 'playing';
    internal.lane = 0;
    internal.prevLane = 0;
    internal.playerX = -2.7;
    internal.playerY = 0;
    internal.invulnTimer = 0;
    internal.sideBounceCooldown = 0;
    internal.dizzyTimer = 0;
    internal.currentSpeed = 20;
    internal.obstacles = [mkTrain()];

    internal.updatePlaying(1 / 60, 1.0);
    expect(internal.phase).toBe('playing');
    expect(internal.dizzyTimer).toBe(0);
    expect(internal.lane).toBe(0);

    // 2. Switching from lane 0 into lane 1 while sweeping right past center x=0 bounces BACK to lane 0 (left flank), not lane 2
    internal.lane = 1;
    internal.prevLane = 0;
    internal.playerX = -1.25; // outside train left edge (-1.22), damps rapidly past/toward 0
    // Set target LANE_X[1] = 0; after 1 substep (dt=1/60, damp 17), playerX ~= -1.25 * e^(-17/60) ~= -0.94 (or test larger dt=0.05 where x sweeps past/deep inside)
    // To specifically verify approach-side direction when crossing obsX=0, test with prevLane=0, lane=2 -> target +2.7
    internal.lane = 2;
    internal.prevLane = 0;
    internal.playerX = -1.25;
    internal.invulnTimer = 0;
    internal.sideBounceCooldown = 0;
    internal.dizzyTimer = 0;
    internal.obstacles = [mkTrain()];

    // Wait: during 1/60s toward +2.7: playerX = -1.25 + (2.7 - -1.25)*(1-e^(-17/60)) = -0.27.
    // What if starting at -1.25 toward +2.7 over 0.05s? First substep enters [-1.22, +1.22] from left (-1.25 < 0)!
    internal.updatePlaying(0.05, 2.0);
    expect(internal.phase).toBe('playing');
    expect(internal.lane).toBe(0);
    expect(internal.dizzyTimer).toBeGreaterThan(0);

    // 3. Swept X catches crossing cleanly through a barrier in lane 1 when double-swiping lane 0 -> lane 2
    internal.phase = 'playing';
    internal.lane = 2;
    internal.prevLane = 0;
    internal.playerX = -1.3;
    internal.playerY = 0;
    internal.invulnTimer = 0;
    internal.sideBounceCooldown = 0;
    internal.dizzyTimer = 0;
    internal.currentSpeed = 20;
    internal.obstacles = [
      {
        kind: 'low_barrier',
        lane: 1,
        x: 0,
        z: -0.2,
        prevZ: -0.4,
        halfW: 0.94,
        halfZ: 0.26,
        minY: 0,
        maxY: 1.18,
        smashed: false,
        nearMissAwarded: false,
        speedOffset: 0,
        mesh: { position: { set() {} }, visible: true },
      },
    ];
    internal.updatePlaying(0.05, 3.0);
    expect(internal.phase).toBe('dying');

    engine.dispose();
  });

  it('prevents stair/ramp-to-train-roof elimination across jumps, seam exits, off-center entry, and 20 FPS while preserving head-on train crashes', () => {
    const container = installDomEnv();
    const engine = new RunnerEngine(container, () => {});
    engine.startRun();

    const internal = engine as unknown as {
      phase: string;
      lane: number;
      prevLane: number;
      playerX: number;
      playerY: number;
      groundY: number;
      velY: number;
      isGrounded: boolean;
      jumpBuffer: number;
      dizzyTimer: number;
      invulnTimer: number;
      currentSpeed: number;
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
        mesh: { position: { set: (...args: number[]) => void }; visible: boolean };
      }>;
      updatePlaying: (dt: number, elapsed: number) => void;
    };

    const mkRampAndTrain = (trainZ: number) => [
      {
        kind: 'ramp',
        lane: 1,
        x: 0,
        z: trainZ + 7.28,
        prevZ: trainZ + 7.28,
        halfW: 0.95,
        halfZ: 2.02,
        minY: 0,
        maxY: 3.04,
        smashed: false,
        nearMissAwarded: false,
        speedOffset: 0,
        mesh: { position: { set() {} }, visible: true },
      },
      {
        kind: 'hover_train',
        lane: 1,
        x: 0,
        z: trainZ,
        prevZ: trainZ,
        halfW: 0.94,
        halfZ: 5.28,
        minY: 0,
        maxY: 3.04,
        smashed: false,
        nearMissAwarded: false,
        speedOffset: 0,
        mesh: { position: { set() {} }, visible: true },
      },
    ];

    // 1. Jumping midway up a stair/ramp at high speed (20 FPS) smoothly climbs onto train roof without clipping or dying
    internal.phase = 'playing';
    internal.lane = 1;
    internal.prevLane = 1;
    internal.playerX = 0;
    internal.playerY = 0;
    internal.groundY = 0;
    internal.velY = 0;
    internal.isGrounded = true;
    internal.invulnTimer = 0;
    internal.dizzyTimer = 0;
    internal.currentSpeed = 32;
    internal.obstacles = mkRampAndTrain(-10.5);

    let elapsed = 1.0;
    for (let f = 0; f < 14; f++) {
      if (f === 2) {
        internal.jumpBuffer = 0.15; // Jump right on the lower-middle of the ramp
      }
      internal.updatePlaying(0.05, elapsed);
      elapsed += 0.05;
      expect(internal.phase).toBe('playing');
      expect(internal.lane).toBe(1);
      expect(internal.dizzyTimer).toBe(0);
    }
    expect(internal.playerY).toBeGreaterThanOrEqual(3.04);

    // 2. Crossing the exact ramp-to-train seam right after ramp exits onZ still hands off to train roof safely
    internal.phase = 'playing';
    internal.lane = 1;
    internal.prevLane = 1;
    internal.playerX = 0;
    internal.playerY = 2.4;
    internal.groundY = 2.4;
    internal.velY = 0;
    internal.isGrounded = true;
    internal.currentSpeed = 24;
    // First establish climb on top of ramp
    internal.obstacles = mkRampAndTrain(-5.4);
    internal.updatePlaying(1 / 60, 2.0);
    expect(internal.phase).toBe('playing');
    // Now force seam-exit frame where ramp.prevZ - 2.02 > 0.46 while player is at y=2.45 near train nose
    const seamTrain = internal.obstacles.find((o) => o.kind === 'hover_train')!;
    const seamRamp = internal.obstacles.find((o) => o.kind === 'ramp')!;
    seamRamp.prevZ = 2.55;
    seamRamp.z = 2.95;
    seamTrain.prevZ = -4.73;
    seamTrain.z = -4.33;
    internal.playerY = 2.45;
    internal.groundY = 2.45;
    internal.velY = -1.0;
    internal.updatePlaying(1 / 60, 2.02);
    expect(internal.phase).toBe('playing');
    expect(internal.groundY).toBeCloseTo(3.04, 2);
    expect(internal.playerY).toBeCloseTo(3.04, 2);

    // 3. Off-center jump entry onto upper ramp while centering into lane 1 climbs onto train roof without dizzy or crash
    internal.phase = 'playing';
    internal.lane = 1;
    internal.prevLane = 0;
    internal.playerX = -0.65;
    internal.playerY = 1.75;
    internal.groundY = 0;
    internal.velY = 8.0;
    internal.isGrounded = false;
    internal.dizzyTimer = 0;
    internal.invulnTimer = 0;
    internal.currentSpeed = 28;
    internal.obstacles = mkRampAndTrain(-6.4);
    for (let f = 0; f < 6; f++) {
      internal.updatePlaying(1 / 60, 2.5 + f * (1 / 60));
      expect(internal.phase).toBe('playing');
      expect(internal.dizzyTimer).toBe(0);
    }

    // 4. Running straight into a train WITHOUT climbing a ramp still triggers elimination
    internal.phase = 'playing';
    internal.lane = 1;
    internal.prevLane = 1;
    internal.playerX = 0;
    internal.playerY = 0;
    internal.groundY = 0;
    internal.velY = 0;
    internal.isGrounded = true;
    internal.invulnTimer = 0;
    internal.obstacles = [
      {
        kind: 'hover_train',
        lane: 1,
        x: 0,
        z: -5.4,
        prevZ: -5.8,
        halfW: 0.94,
        halfZ: 5.28,
        minY: 0,
        maxY: 3.04,
        smashed: false,
        nearMissAwarded: false,
        speedOffset: 0,
        mesh: { position: { set() {} }, visible: true },
      },
    ];
    internal.updatePlaying(0.05, 3.0);
    expect(internal.phase).toBe('dying');

    engine.dispose();
  });

  it('supports all 4 non-repeating death animation variants across all death causes', () => {
    const container = installDomEnv();
    const engine = new RunnerEngine(container, () => {});
    engine.startRun();

    const internal = engine as unknown as {
      phase: string;
      deathCause: string;
      deathVariant: number;
      deathSlamDone: boolean;
      triggerCrash: (cause?: string) => void;
      updateDying: (dt: number, elapsed: number) => void;
    };

    // Trigger repeated crashes and verify variant stays in [0, 1, 2, 3] with no consecutive repeat
    let prev = -1;
    const seen = new Set<number>();
    const causes = [
      'hover_train',
      'moving_train',
      'low_barrier',
      'laser_gate',
      'drone',
      'rail_gap',
      'boss_laser',
      'saw_blade',
      'spike_pit',
      'shock_pylon',
    ];
    for (let i = 0; i < 24; i++) {
      internal.phase = 'playing';
      internal.triggerCrash(causes[i % causes.length]);
      expect(internal.phase).toBe('dying');
      expect([0, 1, 2, 3]).toContain(internal.deathVariant);
      expect(internal.deathVariant).not.toBe(prev);
      prev = internal.deathVariant;
      seen.add(internal.deathVariant);
    }
    expect(seen.size).toBeGreaterThanOrEqual(3);

    // Run full dying sequence for each cause x variant combination
    for (const cause of causes) {
      for (const variant of [0, 1, 2, 3]) {
        internal.phase = 'playing';
        internal.triggerCrash(cause);
        internal.deathVariant = variant;
        internal.deathSlamDone = false;
        let t = 0;
        for (let step = 0; step < 40 && internal.phase === 'dying'; step++) {
          internal.updateDying(0.05, t);
          t += 0.05;
        }
        expect(internal.deathSlamDone).toBe(true);
      }
    }

    engine.dispose();
  });

  it('Shield Lv3 shockwave clears nearby obstacles without re-visiting or skipping earlier obstacles', () => {
    const container = installDomEnv();
    const engine = new RunnerEngine(container, () => {});
    engine.startRun();

    const internal = engine as unknown as {
      phase: string;
      lane: number;
      prevLane: number;
      playerX: number;
      playerY: number;
      isGrounded: boolean;
      currentSpeed: number;
      activeForm: string;
      shieldTimer: number;
      invulnTimer: number;
      nearMissesCount: number;
      upgradeLevels: Record<string, number>;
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
        mesh: { position: { set: (...args: number[]) => void }; visible: boolean };
      }>;
      updatePlaying: (dt: number, elapsed: number) => void;
    };

    internal.phase = 'playing';
    internal.lane = 1;
    internal.prevLane = 1;
    internal.playerX = 0;
    internal.playerY = 0;
    internal.isGrounded = true;
    internal.currentSpeed = 12;
    internal.activeForm = 'ben';
    internal.shieldTimer = 10;
    internal.invulnTimer = 0;
    internal.nearMissesCount = 0;
    internal.upgradeLevels.shield = 3;

    const mkObs = (kind: string, lane: number, x: number, z: number, halfW = 0.94) => ({
      kind,
      lane,
      x,
      z,
      prevZ: z - 0.2,
      halfW,
      halfZ: 0.26,
      minY: 0,
      maxY: 1.18,
      smashed: false,
      nearMissAwarded: false,
      speedOffset: 0,
      mesh: { position: { set() {} }, visible: true },
    });

    // Order in array:
    // 0: nearby obstacle cleared by shockwave (< hit index)
    // 1: another nearby obstacle cleared by shockwave (< hit index)
    // 2: distant obstacle outside [-12, 4] that must remain untouched
    // 3: barrier hit by hero (triggers Shield Lv3 shockwave)
    // 4: adjacent near-miss drone at lane 0 (checked BEFORE index 3 in reverse loop)
    internal.obstacles = [
      mkObs('low_barrier', 0, -2.7, -5.0),
      mkObs('low_barrier', 2, 2.7, -6.0),
      mkObs('low_barrier', 0, -2.7, -25.0),
      mkObs('low_barrier', 1, 0, -0.1),
      { ...mkObs('drone', 0, -1.35, -0.1, 0.9), minY: 1.24, maxY: 1.82 },
    ];

    internal.updatePlaying(1 / 60, 1.0);
    expect(internal.phase).toBe('playing');
    expect(internal.shieldTimer).toBe(0);
    // Distant barrier (z=-25) remains; nearby obstacles (indices 0, 1, 3, 4 in [-12, 4]) cleared once cleanly
    expect(internal.obstacles.length).toBe(1);
    expect(internal.obstacles[0].z).toBeLessThan(-20);
    // Near-miss drone was removed during shockwave or counted at most once
    expect(internal.nearMissesCount).toBeLessThanOrEqual(1);

    engine.dispose();
  });

  it('clears boss warning lanes and hides bossRig visuals if hero crashes on an obstacle during boss fight', () => {
    const container = installDomEnv();
    const engine = new RunnerEngine(container, () => {});
    engine.startRun();

    const internal = engine as unknown as {
      phase: string;
      bossActive: boolean;
      bossPhase: string;
      bossKind: string;
      bossWarningLanes: [boolean, boolean, boolean];
      bossRig: {
        update: (
          active: boolean,
          elapsed: number,
          warningLanes: [boolean, boolean, boolean],
          firing: boolean,
          bossKind: string
        ) => void;
      };
      triggerCrash: (cause?: string) => void;
      reviveRun: () => boolean;
    };

    const updateSpy = vi.spyOn(internal.bossRig, 'update');

    internal.phase = 'playing';
    internal.bossActive = true;
    internal.bossPhase = 'fire';
    internal.bossWarningLanes = [true, false, true];
    internal.bossRig.update(true, 1.0, internal.bossWarningLanes, true, 'sentry');
    updateSpy.mockClear();

    internal.triggerCrash('low_barrier');
    expect(internal.phase).toBe('dying');
    expect(internal.bossWarningLanes).toEqual([false, false, false]);
    expect(updateSpy).toHaveBeenCalledWith(
      false,
      expect.any(Number),
      [false, false, false],
      false,
      'sentry'
    );
    // bossActive stays true so reviving resumes boss in cooldown cleanly
    expect(internal.bossActive).toBe(true);
    internal.phase = 'revivePrompt';
    expect(internal.reviveRun()).toBe(true);
    expect(internal.bossPhase).toBe('cooldown');

    engine.dispose();
  });

  it('does not drag passed orbs behind the player at high speed when magnet is inactive', () => {
    const container = installDomEnv();
    const engine = new RunnerEngine(container, () => {});
    engine.startRun();

    const internal = engine as unknown as {
      phase: string;
      distance: number;
      lane: number;
      prevLane: number;
      playerX: number;
      playerY: number;
      isGrounded: boolean;
      currentSpeed: number;
      activeForm: string;
      magnetTimer: number;
      surgeTimer: number;
      orbs: number;
      obstacles: unknown[];
      collectibles: Array<{
        id: number;
        kind: string;
        lane: number;
        x: number;
        y: number;
        z: number;
        mesh: { position: { set: (...args: number[]) => void }; rotation: { y: number }; visible: boolean };
      }>;
      updatePlaying: (dt: number, elapsed: number) => void;
    };

    internal.phase = 'playing';
    internal.distance = 4400;
    internal.lane = 1;
    internal.prevLane = 1;
    internal.playerX = 0;
    internal.playerY = 0;
    internal.isGrounded = true;
    internal.currentSpeed = 38.9; // ~140 km/h
    internal.activeForm = 'ben';
    internal.magnetTimer = 0;
    internal.surgeTimer = 0;
    internal.obstacles = [];
    internal.orbs = 0;

    internal.collectibles = [
      {
        id: 101,
        kind: 'orb',
        lane: 1,
        x: 0,
        y: 0.9,
        z: 1.8, // already behind player pickup zone
        mesh: { position: { set() {} }, rotation: { y: 0 }, visible: true },
      },
    ];

    for (let f = 0; f < 30; f++) {
      internal.updatePlaying(1 / 60, 1.0 + f / 60);
    }

    // Passed orb must scroll away and despawn cleanly rather than hovering behind the player
    expect(internal.collectibles.some((c) => c.id === 101)).toBe(false);
    expect(internal.orbs).toBe(0);

    engine.dispose();
  });

  it('converges active-magnetized trailing orbs strictly into collection instead of stalling behind the player', () => {
    const container = installDomEnv();
    const engine = new RunnerEngine(container, () => {});
    engine.startRun();

    const internal = engine as unknown as {
      phase: string;
      distance: number;
      lane: number;
      prevLane: number;
      playerX: number;
      playerY: number;
      isGrounded: boolean;
      currentSpeed: number;
      activeForm: string;
      magnetTimer: number;
      surgeTimer: number;
      orbs: number;
      obstacles: unknown[];
      collectibles: Array<{
        id: number;
        kind: string;
        lane: number;
        x: number;
        y: number;
        z: number;
        mesh: { position: { set: (...args: number[]) => void }; rotation: { y: number }; visible: boolean };
      }>;
      updatePlaying: (dt: number, elapsed: number) => void;
    };

    internal.phase = 'playing';
    internal.distance = 4400;
    internal.lane = 1;
    internal.prevLane = 1;
    internal.playerX = 0;
    internal.playerY = 0;
    internal.isGrounded = true;
    internal.currentSpeed = 38.9; // ~140 km/h
    internal.activeForm = 'ben';
    internal.magnetTimer = 5;
    internal.surgeTimer = 0;
    internal.obstacles = [];
    internal.orbs = 0;

    internal.collectibles = [
      {
        id: 102,
        kind: 'orb',
        lane: 2,
        x: 2.7,
        y: 0.9,
        z: 1.4, // trailing orb pulled from adjacent lane while magnet is active
        mesh: { position: { set() {} }, rotation: { y: 0 }, visible: true },
      },
    ];

    for (let f = 0; f < 25; f++) {
      internal.updatePlaying(1 / 60, 1.0 + f / 60);
    }

    // Magnetized orb must be collected quickly rather than trapped at an equilibrium Z behind player
    expect(internal.collectibles.some((c) => c.id === 102)).toBe(false);
    expect(internal.orbs).toBe(1);

    engine.dispose();
  });

  it('triggers Omnitrix overload during crash and restores dial/camera state on reviveRun and startRun', () => {
    const container = installDomEnv();
    const engine = new RunnerEngine(container, () => {});
    engine.startRun();

    const internal = engine as unknown as {
      phase: string;
      deathOverloadTriggered: boolean;
      deathSlamDone: boolean;
      mats: {
        omniGlow: { emissiveIntensity: number };
        heroAccentGlow: { emissiveIntensity: number };
        omnitrixDial: { emissiveIntensity: number };
      };
      camera: { rotation: { z: number } };
      triggerCrash: (cause?: string) => void;
      updateDying: (dt: number, elapsed: number) => void;
    };

    internal.phase = 'playing';
    internal.triggerCrash('moving_train');
    expect(internal.deathOverloadTriggered).toBe(false);

    let t = 0;
    for (let step = 0; step < 40 && internal.phase === 'dying'; step++) {
      internal.updateDying(0.05, t);
      t += 0.05;
    }

    expect(internal.deathOverloadTriggered).toBe(true);
    expect(internal.deathSlamDone).toBe(true);
    expect(internal.phase).toBe('revivePrompt');
    expect(internal.mats.omnitrixDial.emissiveIntensity).toBeLessThan(0.85);

    expect(engine.reviveRun()).toBe(true);
    expect(internal.phase).toBe('playing');
    expect(internal.deathOverloadTriggered).toBe(false);
    expect(internal.mats.omniGlow.emissiveIntensity).toBe(1.35);
    expect(internal.mats.heroAccentGlow.emissiveIntensity).toBe(1.35);
    expect(internal.mats.omnitrixDial.emissiveIntensity).toBe(0.85);
    expect(internal.camera.rotation.z).toBe(0);

    internal.triggerCrash('laser_gate');
    for (let step = 0; step < 40 && internal.phase === 'dying'; step++) {
      internal.updateDying(0.05, t);
      t += 0.05;
    }
    engine.startRun();
    expect(internal.deathOverloadTriggered).toBe(false);
    expect(internal.mats.omniGlow.emissiveIntensity).toBe(1.35);
    expect(internal.mats.omnitrixDial.emissiveIntensity).toBe(0.85);

    engine.dispose();
  });

  it('activates Chrono-Watch slow-mo, Hoverboard pit-glide & crash save, and Plumber Blaster auto-zap', () => {
    const container = installDomEnv();
    let latestHud!: HudSnapshot;
    const engine = new RunnerEngine(container, (snap) => {
      latestHud = snap;
    });
    engine.startRun();

    const internal = engine as unknown as {
      phase: string;
      lane: number;
      playerX: number;
      playerY: number;
      currentSpeed: number;
      timeSlowTimer: number;
      hoverboardTimer: number;
      laserBlasterTimer: number;
      blasterFireTimer: number;
      invulnTimer: number;
      hitstopTimer: number;
      smashedCount: number;
      obstacles: Array<{
        id: number;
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
        mesh: { position: { set: (x?: number, y?: number, z?: number) => void; z?: number }; visible: boolean };
      }>;
      collectibles: unknown[];
      updatePlaying: (dt: number, elapsed: number) => void;
    };

    const mkTrap = (id: number, kind: string, z = 0, halfZ = 0.42, maxY = 1.18) => ({
      id,
      kind,
      lane: 1,
      x: 0,
      z,
      prevZ: z,
      halfW: 0.88,
      halfZ,
      minY: 0,
      maxY,
      smashed: false,
      nearMissAwarded: false,
      speedOffset: 0,
      mesh: { position: { set() {}, z }, visible: true },
    });

    // 1. Chrono-Watch slows currentSpeed below baseSpeed
    internal.phase = 'playing';
    internal.obstacles = [];
    internal.collectibles = [];
    internal.timeSlowTimer = 5.0;
    for (let i = 0; i < 30; i++) {
      internal.updatePlaying(0.05, i * 0.05);
    }
    expect(internal.currentSpeed).toBeLessThan(15);
    expect(latestHud.timeSlowTimer).toBeGreaterThan(0);
    internal.timeSlowTimer = 0;

    // 2. Hoverboard glides safely across rail_gap pits and absorbs 1 fatal trap hit
    internal.hoverboardTimer = 8.0;
    internal.obstacles = [mkTrap(1, 'rail_gap', 0, 2.2, 0.05)];
    internal.updatePlaying(0.02, 2.0);
    expect(internal.phase).toBe('playing');
    expect(internal.hoverboardTimer).toBeGreaterThan(7.5);

    internal.obstacles = [mkTrap(2, 'saw_blade', 0, 0.42, 1.18)];
    internal.updatePlaying(0.02, 2.1);
    expect(internal.phase).toBe('playing');
    expect(internal.hoverboardTimer).toBe(0);
    expect(internal.invulnTimer).toBeGreaterThan(0.8);

    // 3. Plumber Blaster auto-zaps saw_blade, spike_pit, and shock_pylon ahead in lane
    internal.hitstopTimer = 0;
    internal.invulnTimer = 0;
    internal.laserBlasterTimer = 6.0;
    internal.blasterFireTimer = 0;
    internal.smashedCount = 0;
    internal.obstacles = [
      mkTrap(3, 'saw_blade', -6, 0.42, 1.18),
      mkTrap(4, 'spike_pit', -10, 1.15, 0.96),
      mkTrap(5, 'shock_pylon', -14, 0.42, 2.88),
    ];
    for (let i = 0; i < 3; i++) {
      internal.blasterFireTimer = 0;
      internal.updatePlaying(0.02, 3.0 + i * 0.05);
    }
    expect(internal.obstacles).toHaveLength(0);
    expect(internal.smashedCount).toBe(3);

    engine.dispose();
  });

  it('completes death animation and enters revivePrompt for saw_blade, spike_pit, and shock_pylon', () => {
    const container = installDomEnv();
    const engine = new RunnerEngine(container, () => {});
    engine.startRun();

    const internal = engine as unknown as {
      phase: string;
      deathSlamDone: boolean;
      triggerCrash: (cause?: string) => void;
      updateDying: (dt: number, elapsed: number) => void;
    };

    for (const cause of ['saw_blade', 'spike_pit', 'shock_pylon'] as const) {
      engine.startRun();
      internal.phase = 'playing';
      internal.triggerCrash(cause);
      expect(internal.phase).toBe('dying');
      for (let step = 0; step < 40 && internal.phase === 'dying'; step++) {
        internal.updateDying(0.05, step * 0.05);
      }
      expect(internal.deathSlamDone).toBe(true);
      expect(internal.phase).toBe('revivePrompt');
    }

    engine.dispose();
  });

  it('gates Hoverboard speed boost strictly to Lv4 (1.15x) and Lv5 (1.22x)', () => {
    const container = installDomEnv();
    const engine = new RunnerEngine(container, () => {});

    const measureHoverSpeed = (hoverLevel: number) => {
      engine.syncLoadout({
        equippedHero: 'ben',
        upgrades: { jetpack: 0, magnet: 0, multiplier: 0, shield: 0, jump_shoes: 0, hoverboard: hoverLevel },
        armedBoosters: { headstart: false, startShield: false },
      });
      engine.startRun();
      const internal = engine as unknown as {
        phase: string;
        hoverboardTimer: number;
        currentSpeed: number;
        obstacles: unknown[];
        collectibles: unknown[];
        updatePlaying: (dt: number, elapsed: number) => void;
      };
      internal.phase = 'playing';
      internal.hoverboardTimer = 5.0;
      internal.obstacles = [];
      internal.collectibles = [];
      for (let i = 0; i < 60; i++) {
        internal.updatePlaying(0.05, i * 0.05);
      }
      return internal.currentSpeed;
    };

    const lv0Speed = measureHoverSpeed(0);
    const lv3Speed = measureHoverSpeed(3);
    const lv4Speed = measureHoverSpeed(4);
    const lv5Speed = measureHoverSpeed(5);

    expect(lv3Speed).toBeCloseTo(lv0Speed, 3);
    expect(lv4Speed).toBeGreaterThan(lv3Speed * 1.12);
    expect(lv5Speed).toBeGreaterThan(lv4Speed * 1.04);

    engine.dispose();
  });

  it('triggers Lv3+ shockwave obstacle clear when Shield or Hoverboard absorbs Boss Laser', () => {
    const container = installDomEnv();
    const engine = new RunnerEngine(container, () => {});

    const mkObs = (id: number, kind: string, z: number) => ({
      id,
      kind,
      lane: 2,
      x: 2.7,
      z,
      prevZ: z,
      halfW: 0.9,
      halfZ: 0.6,
      minY: 0,
      maxY: 1.2,
      smashed: false,
      nearMissAwarded: false,
      speedOffset: 0,
      mesh: { position: { set() {}, z }, visible: true },
    });

    // Case 1: Shield Lv3 clears nearby non-pit obstacles on boss laser absorb
    engine.syncLoadout({
      equippedHero: 'ben',
      upgrades: { jetpack: 0, magnet: 0, multiplier: 0, shield: 3, jump_shoes: 0, hoverboard: 0 },
      armedBoosters: { headstart: false, startShield: false },
    });
    engine.startRun();
    const internal = engine as unknown as {
      phase: string;
      lane: number;
      playerX: number;
      shieldTimer: number;
      hoverboardTimer: number;
      invulnTimer: number;
      bossActive: boolean;
      bossPhase: string;
      bossPhaseTimer: number;
      bossWarningLanes: [boolean, boolean, boolean];
      obstacles: Array<{ id: number; kind: string }>;
      collectibles: unknown[];
      updatePlaying: (dt: number, elapsed: number) => void;
    };
    internal.phase = 'playing';
    internal.lane = 1;
    internal.playerX = 0;
    internal.shieldTimer = 4.0;
    internal.bossActive = true;
    internal.bossPhase = 'fire';
    internal.bossPhaseTimer = 1.0;
    internal.bossWarningLanes = [false, true, false];
    internal.collectibles = [];
    internal.obstacles = [mkObs(1, 'low_barrier', -6), mkObs(2, 'rail_gap', -6), mkObs(3, 'low_barrier', -25)];

    internal.updatePlaying(0.02, 1.0);
    expect(internal.shieldTimer).toBe(0);
    expect(internal.obstacles.map((o) => o.id)).toEqual([2, 3]);

    // Case 2: Hoverboard Lv3 clears nearby non-pit obstacles on boss laser absorb
    engine.syncLoadout({
      equippedHero: 'ben',
      upgrades: { jetpack: 0, magnet: 0, multiplier: 0, shield: 0, jump_shoes: 0, hoverboard: 3 },
      armedBoosters: { headstart: false, startShield: false },
    });
    engine.startRun();
    internal.phase = 'playing';
    internal.lane = 1;
    internal.playerX = 0;
    internal.hoverboardTimer = 4.0;
    internal.bossActive = true;
    internal.bossPhase = 'fire';
    internal.bossPhaseTimer = 1.0;
    internal.bossWarningLanes = [false, true, false];
    internal.collectibles = [];
    internal.obstacles = [mkObs(4, 'saw_blade', -4), mkObs(5, 'rail_gap', -4)];

    internal.updatePlaying(0.02, 2.0);
    expect(internal.hoverboardTimer).toBe(0);
    expect(internal.obstacles.map((o) => o.id)).toEqual([5]);

    engine.dispose();
  });

  it('preserves OMNITRIX SURGE READY notice when Mystery Core hits 100% surge charge', () => {
    const container = installDomEnv();
    let latestHud!: HudSnapshot;
    const engine = new RunnerEngine(container, (snap) => {
      latestHud = snap;
    });
    engine.startRun();

    const internal = engine as unknown as {
      phase: string;
      lane: number;
      playerX: number;
      playerY: number;
      surgeCharge: number;
      runRng: () => number;
      obstacles: unknown[];
      collectibles: Array<{
        id: number;
        kind: string;
        lane: number;
        x: number;
        y: number;
        z: number;
        mesh: {
          position: { set: () => void };
          rotation: { y: number };
          scale: { set: () => void };
          visible: boolean;
        };
      }>;
      updatePlaying: (dt: number, elapsed: number) => void;
    };

    internal.phase = 'playing';
    internal.lane = 1;
    internal.playerX = 0;
    internal.playerY = 0;
    internal.surgeCharge = 60;
    internal.obstacles = [];
    internal.runRng = () => 0.65; // triggers 0.56 <= boxRoll < 0.82 (MYSTERY CORE + 50 surge)
    internal.collectibles = [
      {
        id: 777,
        kind: 'mystery_box',
        lane: 1,
        x: 0,
        y: 0.9,
        z: 0,
        mesh: { position: { set() {} }, rotation: { y: 0 }, scale: { set() {} }, visible: true },
      },
    ];

    internal.updatePlaying(0.02, 1.0);
    expect(internal.surgeCharge).toBe(100);
    expect(latestHud.hudNotice?.text).toBe('OMNITRIX SURGE READY! [E]');

    engine.dispose();
  });

  it('pauses instead of entering playing when countdown ends without window focus while still activating boosters', () => {
    const container = installDomEnv();
    let focused = true;
    (globalThis.document as unknown as { hasFocus: () => boolean }).hasFocus = () => focused;

    let latestHud!: HudSnapshot;
    const consumed: string[][] = [];
    const engine = new RunnerEngine(container, (snap) => {
      latestHud = snap;
    });
    engine.setRunCallbacks({
      onBoostersConsumed: (used) => consumed.push(used),
    });
    engine.syncLoadout({
      equippedHero: 'ben',
      upgrades: {},
      armedBoosters: { headstart: true, startShield: true },
    });

    engine.startRun();
    const internal = engine as unknown as {
      phase: string;
      countdownTimer: number;
      jetpackTimer: number;
      multiplierTimer: number;
      shieldTimer: number;
      updateCountdown: (dt: number, elapsed: number) => void;
    };
    expect(internal.phase).toBe('countdown');

    // User clicks another window during countdown
    focused = false;
    winListeners.blur?.forEach((fn) => fn());

    internal.updateCountdown(1.0, 1.0);
    expect(internal.phase).toBe('paused');
    expect(latestHud.phase).toBe('paused');
    expect(internal.jetpackTimer).toBeGreaterThan(0);
    expect(internal.multiplierTimer).toBeGreaterThan(0);
    expect(internal.shieldTimer).toBeGreaterThan(0);
    expect(consumed).toEqual([['headstart', 'startShield']]);

    // When focus IS present at countdown end, run starts in playing normally
    focused = true;
    engine.syncLoadout({
      equippedHero: 'ben',
      upgrades: {},
      armedBoosters: { headstart: true, startShield: false },
    });
    engine.startRun();
    internal.updateCountdown(1.0, 2.0);
    expect(internal.phase).toBe('playing');
    expect(latestHud.phase).toBe('playing');
    expect(consumed).toEqual([['headstart', 'startShield'], ['headstart']]);

    engine.dispose();
  });

  it('does not save bestScore/bestDistance on pause or aborted quit and restores prior records unless run genuinely ends', () => {
    const container = installDomEnv();
    window.localStorage.setItem(TUNING.HIGH_SCORE_KEY, '1000');
    window.localStorage.setItem(TUNING.HIGH_DIST_KEY, '200');

    let latestHud!: HudSnapshot;
    const engine = new RunnerEngine(container, (snap) => {
      latestHud = snap;
    });

    const internal = engine as unknown as {
      phase: string;
      score: number;
      distance: number;
      bestScore: number;
      bestDistance: number;
      obstacles: unknown[];
      collectibles: unknown[];
      updatePlaying: (dt: number, elapsed: number) => void;
      triggerCrash: () => void;
      finalizeGameOver: () => void;
    };

    // 1. Beat best record mid-run, pause, then quit -> must restore 1000 / 200 and not overwrite localStorage
    engine.startRun();
    internal.phase = 'playing';
    internal.obstacles = [];
    internal.collectibles = [];
    internal.score = 2400;
    internal.distance = 450;
    internal.updatePlaying(0.02, 1.0);
    expect(internal.bestScore).toBeGreaterThan(2400);
    expect(internal.bestDistance).toBeGreaterThan(450);

    engine.togglePause();
    expect(internal.phase).toBe('paused');
    expect(window.localStorage.getItem(TUNING.HIGH_SCORE_KEY)).toBe('1000');
    expect(window.localStorage.getItem(TUNING.HIGH_DIST_KEY)).toBe('200');

    engine.returnToTitle();
    expect(latestHud.bestScore).toBe(1000);
    expect(latestHud.bestDistance).toBe(200);
    expect(window.localStorage.getItem(TUNING.HIGH_SCORE_KEY)).toBe('1000');
    expect(window.localStorage.getItem(TUNING.HIGH_DIST_KEY)).toBe('200');

    // 2. Crash -> revive -> beat record -> quit -> restores 1000 / 200 in both HUD and localStorage
    engine.startRun();
    internal.phase = 'playing';
    internal.score = 1600;
    internal.distance = 310;
    internal.updatePlaying(0.02, 2.0);
    internal.triggerCrash();
    internal.phase = 'revivePrompt';
    expect(engine.reviveRun()).toBe(true);
    internal.score = 2200;
    internal.distance = 420;
    internal.updatePlaying(0.02, 3.0);
    engine.togglePause();
    engine.returnToTitle();
    expect(latestHud.bestScore).toBe(1000);
    expect(latestHud.bestDistance).toBe(200);
    expect(window.localStorage.getItem(TUNING.HIGH_SCORE_KEY)).toBe('1000');
    expect(window.localStorage.getItem(TUNING.HIGH_DIST_KEY)).toBe('200');

    // 3. Genuine game over persists new record
    engine.startRun();
    internal.phase = 'playing';
    internal.score = 3200;
    internal.distance = 610;
    internal.updatePlaying(0.02, 4.0);
    internal.finalizeGameOver();
    expect(Number(window.localStorage.getItem(TUNING.HIGH_SCORE_KEY))).toBeGreaterThanOrEqual(3200);
    expect(Number(window.localStorage.getItem(TUNING.HIGH_DIST_KEY))).toBeGreaterThanOrEqual(610);

    engine.dispose();
  });

  it('triggers fast-fall dive without entering a ground slide when pressing down immediately after jumping, while grounded down still slides', () => {
    const container = installDomEnv();
    const engine = new RunnerEngine(container, () => {});
    engine.startRun();

    const internal = engine as unknown as {
      phase: string;
      playerY: number;
      velY: number;
      isGrounded: boolean;
      slideTimer: number;
      fastFallActive: boolean;
      fastFallLandTimer: number;
      slidesCount: number;
      obstacles: unknown[];
      collectibles: unknown[];
      hero: {
        updateAnimation: (...args: unknown[]) => void;
      };
      updatePlaying: (dt: number, elapsed: number) => void;
    };

    const animSpy = vi.spyOn(internal.hero, 'updateAnimation');

    internal.phase = 'playing';
    internal.obstacles = [];
    internal.collectibles = [];

    // 1. Jump into mid-air, then swipe/press Down -> enters airborne fast-fall dive without sliding
    let t = 1.0;
    engine.queueJump();
    for (let i = 0; i < 8; i++) {
      internal.updatePlaying(1 / 60, t);
      t += 1 / 60;
    }
    expect(internal.isGrounded).toBe(false);
    expect(internal.playerY).toBeGreaterThan(1.5);

    engine.queueSlide();
    internal.updatePlaying(1 / 60, t);
    t += 1 / 60;
    expect(internal.fastFallActive).toBe(true);
    expect(internal.slideTimer).toBe(0);
    expect(internal.velY).toBeLessThan(-20);
    expect(internal.slidesCount).toBe(0);
    // updateAnimation receives isSliding = false and isFastFalling = true while airborne
    const airCall = animSpy.mock.calls.at(-1)!;
    expect(airCall[4]).toBe(false);
    expect(airCall[15]).toBe(true);

    // Continue stepping until landing and verify NO slide triggers on landing or right after
    for (let i = 0; i < 15; i++) {
      internal.updatePlaying(1 / 60, t);
      t += 1 / 60;
      expect(internal.slideTimer).toBe(0);
    }
    expect(internal.isGrounded).toBe(true);
    expect(internal.fastFallActive).toBe(false);
    expect(internal.fastFallLandTimer).toBeGreaterThan(0);
    expect(internal.slidesCount).toBe(0);
    const landCall = animSpy.mock.calls.at(-1)!;
    expect(landCall[4]).toBe(false);
    expect(landCall[15]).toBe(false);
    expect(landCall[16]).toBeGreaterThan(0);

    // 2. Pressing Down 1 frame after jumping OR in the exact same frame also never slides and still triggers landing absorb
    engine.queueJump();
    internal.updatePlaying(1 / 60, t);
    t += 1 / 60;
    engine.queueSlide();
    internal.updatePlaying(1 / 60, t);
    t += 1 / 60;
    expect(internal.isGrounded).toBe(true);
    expect(internal.slideTimer).toBe(0);
    expect(internal.fastFallLandTimer).toBeGreaterThan(0.15);
    expect(internal.slidesCount).toBe(0);

    engine.queueJump();
    engine.queueSlide();
    internal.updatePlaying(1 / 60, t);
    t += 1 / 60;
    expect(internal.slideTimer).toBe(0);
    expect(internal.slidesCount).toBe(0);

    // 3. Pressing Down while already grounded still performs a normal slide, and re-mashing Down mid-slide does not inflate slidesCount
    engine.queueSlide();
    internal.updatePlaying(1 / 60, t);
    t += 1 / 60;
    expect(internal.isGrounded).toBe(true);
    expect(internal.slideTimer).toBeGreaterThan(0.5);
    expect(internal.slidesCount).toBe(1);

    engine.queueSlide();
    internal.updatePlaying(1 / 60, t);
    expect(internal.slideTimer).toBeGreaterThan(0.65);
    expect(internal.slidesCount).toBe(1);

    engine.dispose();
  });

  it('clears active blaster beams on jetpack pickup, reviveRun, and returnToTitle', () => {
    const container = installDomEnv();
    const engine = new RunnerEngine(container, () => {});
    engine.startRun();

    const internal = engine as unknown as {
      phase: string;
      blasterBeamTimer: number;
      blasterFireTimer: number;
      blasterRecoil: number;
      blasterBeamRig: { group: { visible: boolean } } | null;
      activatePowerUp: (kind: string) => void;
      triggerCrash: (cause: string) => void;
      returnToTitle: () => void;
    };

    internal.phase = 'playing';
    internal.blasterBeamTimer = 0.2;
    if (internal.blasterBeamRig) internal.blasterBeamRig.group.visible = true;
    internal.activatePowerUp('jetpack');
    expect(internal.blasterBeamTimer).toBe(0);
    if (internal.blasterBeamRig) expect(internal.blasterBeamRig.group.visible).toBe(false);

    internal.blasterBeamTimer = 0.2;
    internal.blasterFireTimer = 0.3;
    internal.blasterRecoil = 0.8;
    if (internal.blasterBeamRig) internal.blasterBeamRig.group.visible = true;
    internal.triggerCrash('low_barrier');
    internal.phase = 'revivePrompt';
    expect(engine.reviveRun()).toBe(true);
    expect(internal.blasterBeamTimer).toBe(0);
    expect(internal.blasterFireTimer).toBe(0);
    expect(internal.blasterRecoil).toBe(0);
    if (internal.blasterBeamRig) expect(internal.blasterBeamRig.group.visible).toBe(false);

    internal.blasterBeamTimer = 0.2;
    if (internal.blasterBeamRig) internal.blasterBeamRig.group.visible = true;
    internal.returnToTitle();
    expect(internal.blasterBeamTimer).toBe(0);
    if (internal.blasterBeamRig) expect(internal.blasterBeamRig.group.visible).toBe(false);

    engine.dispose();
  });

  it('Shield Lv3 and Hoverboard Lv3 shockwaves preserve the vaulted train while clearing adjacent obstacles', () => {
    const container = installDomEnv();
    const engine = new RunnerEngine(container, () => {});
    engine.startRun();

    const internal = engine as unknown as {
      phase: string;
      lane: number;
      prevLane: number;
      playerX: number;
      playerY: number;
      groundY: number;
      isGrounded: boolean;
      currentSpeed: number;
      activeForm: string;
      shieldTimer: number;
      hoverboardTimer: number;
      invulnTimer: number;
      upgradeLevels: Record<string, number>;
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
        mesh: { position: { set: (...args: number[]) => void }; visible: boolean };
      }>;
      updatePlaying: (dt: number, elapsed: number) => void;
    };

    const mkObs = (kind: string, lane: number, x: number, z: number, halfZ = 4.5, maxY = 2.6) => ({
      kind,
      lane,
      x,
      z,
      prevZ: z,
      halfW: 0.94,
      halfZ,
      minY: 0,
      maxY,
      smashed: false,
      speedOffset: 0,
      mesh: { position: { set: () => {} }, visible: true },
    });

    internal.phase = 'playing';
    internal.lane = 1;
    internal.prevLane = 1;
    internal.playerX = 0;
    internal.playerY = 0;
    internal.groundY = 0;
    internal.isGrounded = true;
    internal.currentSpeed = 12;
    internal.activeForm = 'ben';
    internal.shieldTimer = 10;
    internal.invulnTimer = 0;
    internal.upgradeLevels.shield = 3;

    const train = mkObs('hover_train', 1, 0, 0, 4.5, 2.6);
    const adjBarrier = mkObs('low_barrier', 2, 2.8, -5, 0.4, 1.0);
    internal.obstacles = [train, adjBarrier];

    internal.updatePlaying(0.016, 1.0);

    expect(internal.shieldTimer).toBe(0);
    expect(internal.playerY).toBeGreaterThan(2.5);
    expect(internal.obstacles).toContain(train);
    expect(internal.obstacles).not.toContain(adjBarrier);

    engine.dispose();
  });
});

