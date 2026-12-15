import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { soundManager } from './audio';
import { createHeroSuite, HeroForm, HeroSuite } from './characterModels';
import { createMaterialLibrary, GameMaterialLibrary } from './materials';
import { BoosterKind, getPowerUpDuration, PowerUpUpgradeKind } from './progression';
import {
  ActiveCollectible,
  ActiveObstacle,
  CHUNK_LEN,
  createParticleBurstPool,
  createSubwayStationLobby,
  createTrackChunks,
  LANE_X,
  NUM_CHUNKS,
  ParticleBurstPool,
  TrackChunk,
  WorldEntityBuilder,
} from './worldBuilder';

export type GamePhase = 'title' | 'playing' | 'paused' | 'gameover';
export type PowerUpKind = 'jetpack' | 'magnet' | 'multiplier' | 'shield';

export interface RunCompletionSummary {
  coinsEarned: number;
  orbs: number;
  distance: number;
  score: number;
  pickups: number;
}

export interface HudSnapshot {
  phase: GamePhase;
  score: number;
  distance: number;
  orbs: number;
  coinsEarned: number;
  bestScore: number;
  bestDistance: number;
  form: HeroForm;
  formTimer: number;
  formDuration: number;
  formPermanent: boolean;
  speedKmh: number;
  smashedCount: number;
  jetpackTimer: number;
  jetpackDuration: number;
  magnetTimer: number;
  magnetDuration: number;
  multiplierTimer: number;
  multiplierDuration: number;
  shieldTimer: number;
  shieldDuration: number;
  scoreMultiplier: number;
  recentPickup: { kind: PowerUpKind; id: number } | null;
}

const HIGH_SCORE_KEY = 'ben10run_best_score';
const HIGH_DIST_KEY = 'ben10run_best_dist';
const FORM_DURATION = 9.0;
const DEFAULT_JETPACK_DURATION = 6.5;
const DEFAULT_MAGNET_DURATION = 8.0;
const DEFAULT_MULTIPLIER_DURATION = 9.0;
const DEFAULT_SHIELD_DURATION = 14.0;

// Pre-allocated scratch helpers (zero per-frame GC)
const _camTarget = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();

export class RunnerEngine {
  private container: HTMLElement;
  private onHudUpdate: (snapshot: HudSnapshot) => void;
  private onRunComplete?: (summary: RunCompletionSummary) => void;
  private onBoostersConsumed?: (used: BoosterKind[]) => void;
  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private isSoftwareGl = false;

  private mats!: GameMaterialLibrary;
  private hero!: HeroSuite;
  private chunks: TrackChunk[] = [];
  private disposeChunks: () => void = () => {};
  private stationLobby!: { group: THREE.Group; dispose: () => void };
  private lobbyTrains: ActiveObstacle[] = [];
  private entityBuilder!: WorldEntityBuilder;
  private particles!: ParticleBurstPool;

  private obstacles: ActiveObstacle[] = [];
  private collectibles: ActiveCollectible[] = [];

  private phase: GamePhase = 'title';
  private rafId = 0;
  private clock = new THREE.Clock();
  private disposed = false;

  // Player kinematics
  private lane = 1; // 0 = left, 1 = center, 2 = right
  private prevLane = 1;
  private playerX = 0;
  private playerY = 0;
  private velY = 0;
  private groundY = 0;
  private isGrounded = true;
  private coyoteTimer = 0;
  private slideTimer = 0;
  private squashY = 1;
  private leanX = 0;
  private sideBounceCooldown = 0;
  private invulnTimer = 0;

  // Input buffer & multi-tap lane queue
  private jumpBuffer = 0;
  private slideBuffer = 0;
  private laneQueue: (-1 | 1)[] = [];
  private laneBufferTimer = 0;

  // Touch / pointer swipe state
  private swipePointerId: number | null = null;
  private swipeStartX = 0;
  private swipeStartY = 0;
  private swipeConsumed = false;

  // Run progression & power-up
  private baseSpeed = 19;
  private currentSpeed = 19;
  private distance = 0;
  private score = 0;
  private orbs = 0;
  private coinsEarned = 0;
  private pickupsCount = 0;
  private smashedCount = 0;
  private bestScore = 0;
  private bestDistance = 0;
  private runRecorded = false;

  private equippedHero: HeroForm = 'ben';
  private activeForm: HeroForm = 'ben';
  private previewForm: HeroForm = 'ben';
  private formTimer = 0;
  private formPermanent = false;

  private upgradeLevels: Record<PowerUpUpgradeKind, number> = {
    jetpack: 0,
    magnet: 0,
    multiplier: 0,
    shield: 0,
  };
  private armedBoosters: Record<BoosterKind, boolean> = {
    headstart: false,
    startShield: false,
  };

  // Power-up timers & pickup toast state
  private jetpackTimer = 0;
  private magnetTimer = 0;
  private multiplierTimer = 0;
  private shieldTimer = 0;
  private jetpackDuration = DEFAULT_JETPACK_DURATION;
  private magnetDuration = DEFAULT_MAGNET_DURATION;
  private multiplierDuration = DEFAULT_MULTIPLIER_DURATION;
  private shieldDuration = DEFAULT_SHIELD_DURATION;
  private postJetpackGrace = 0;
  private jetpackOrbAccum = 0;
  private recentPickup: { kind: PowerUpKind; id: number } | null = null;
  private recentPickupTimer = 0;
  private pickupSeq = 1;

  private nextSpawnZ = -58;
  private hitstopTimer = 0;
  private shakeIntensity = 0;
  private hudSyncAccum = 0;

  constructor(container: HTMLElement, onHudUpdate: (snapshot: HudSnapshot) => void) {
    this.container = container;
    this.onHudUpdate = onHudUpdate;
    this.loadRecords();
    this.initScene();
    this.bindEvents();
    this.emitHud();
    this.clock.start();
    this.tick();
  }

  private loadRecords(): void {
    try {
      this.bestScore = Number(localStorage.getItem(HIGH_SCORE_KEY) || 0) || 0;
      this.bestDistance = Number(localStorage.getItem(HIGH_DIST_KEY) || 0) || 0;
    } catch {
      this.bestScore = 0;
      this.bestDistance = 0;
    }
  }

  private saveRecords(): void {
    try {
      localStorage.setItem(HIGH_SCORE_KEY, String(Math.floor(this.bestScore)));
      localStorage.setItem(HIGH_DIST_KEY, String(Math.floor(this.bestDistance)));
    } catch {
      // ignore storage quota errors
    }
  }

  private initScene(): void {
    this.isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(w, h);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.touchAction = 'none';
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    const skyColor = new THREE.Color(0x0b1623);
    this.scene.background = skyColor;
    this.scene.fog = new THREE.FogExp2(0x0b1623, 0.0115);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(62, w / h, 0.2, 220);
    this.camera.position.set(0, 4.4, 7.6);

    // 3-point balanced rig: warm key + cool hemisphere + green sci-fi rim
    const hemi = new THREE.HemisphereLight(0x7dd3fc, 0x102418, 0.85);
    this.scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff4d6, 1.85);
    keyLight.position.set(12, 22, 14);
    keyLight.castShadow = !this.isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 75;
    keyLight.shadow.camera.left = -16;
    keyLight.shadow.camera.right = 16;
    keyLight.shadow.camera.top = 20;
    keyLight.shadow.camera.bottom = -16;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x4ade80, 0.75);
    rimLight.position.set(-8, 8, -18);
    this.scene.add(rimLight);

    this.mats = createMaterialLibrary(this.renderer);
    this.hero = createHeroSuite(this.mats);
    this.scene.add(this.hero.wrapper);

    const track = createTrackChunks(this.mats);
    this.chunks = track.chunks;
    this.disposeChunks = track.dispose;
    this.chunks.forEach((c) => this.scene.add(c.group));

    this.stationLobby = createSubwayStationLobby(this.mats);
    this.scene.add(this.stationLobby.group);

    this.entityBuilder = new WorldEntityBuilder(this.mats);
    this.particles = createParticleBurstPool(this.scene);

    // Populate parked Subway Express trains in the Waiting Lobby & distant horizon waves
    this.spawnLobbyTrains();
    this.populateInitialWave(-60);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }
  }

  private spawnLobbyTrains(): void {
    this.clearLobbyTrains();
    const rightTrain = this.entityBuilder.createObstacle('hover_train', 2, -3.8, 0);
    const leftTrain = this.entityBuilder.createObstacle('hover_train', 0, -11.5, 0);
    this.lobbyTrains.push(rightTrain, leftTrain);
    this.scene.add(rightTrain.mesh, leftTrain.mesh);
  }

  private clearLobbyTrains(): void {
    this.lobbyTrains.forEach((t) => this.scene.remove(t.mesh));
    this.lobbyTrains = [];
  }

  private populateInitialWave(startZ: number): void {
    this.nextSpawnZ = startZ;
    while (this.nextSpawnZ > -165) {
      this.spawnWave(this.nextSpawnZ);
      this.nextSpawnZ -= 25;
    }
  }

  private clearEntities(): void {
    this.obstacles.forEach((o) => this.scene.remove(o.mesh));
    this.collectibles.forEach((c) => this.scene.remove(c.mesh));
    this.obstacles = [];
    this.collectibles = [];
  }

  private spawnWave(z: number): void {
    // Weighted wave patterns inspired by Subway Surfers
    const roll = Math.random();
    const lanes = [0, 1, 2];
    const shuffleLanes = [...lanes].sort(() => Math.random() - 0.5);

    if (roll < 0.24) {
      // Pattern 1: Ramp flush with Hover-Train nose leading onto roof + roof orb trail
      const trainLane = shuffleLanes[0];
      const ramp = this.entityBuilder.createObstacle('ramp', trainLane, z + 7.28);
      const train = this.entityBuilder.createObstacle('hover_train', trainLane, z, 0);
      this.obstacles.push(ramp, train);
      this.scene.add(ramp.mesh, train.mesh);

      // Orbs climbing up the ramp and along train roof
      for (let i = 0; i < 4; i++) {
        const orb = this.entityBuilder.createCollectible('orb', trainLane, 3.65, z + 3.2 - i * 2.2);
        this.collectibles.push(orb);
        this.scene.add(orb.mesh);
      }

      // Low barrier on an adjacent lane
      const sideLane = shuffleLanes[1];
      const barrier = this.entityBuilder.createObstacle('low_barrier', sideLane, z);
      this.obstacles.push(barrier);
      this.scene.add(barrier.mesh);
    } else if (roll < 0.45) {
      // Pattern 2: Two-lane Hover-Train blockade with one guaranteed open escape lane
      const openLane = shuffleLanes[0];
      const trainA = this.entityBuilder.createObstacle('hover_train', shuffleLanes[1], z - 1.5, 0);
      const trainB = this.entityBuilder.createObstacle('hover_train', shuffleLanes[2], z - 2.5, 0);
      this.obstacles.push(trainA, trainB);
      this.scene.add(trainA.mesh, trainB.mesh);

      for (let i = 0; i < 4; i++) {
        const orb = this.entityBuilder.createCollectible('orb', openLane, 0.9, z + 3 - i * 2.3);
        this.collectibles.push(orb);
        this.scene.add(orb.mesh);
      }
    } else if (roll < 0.68) {
      // Pattern 3: Laser Gate (slide!) + Low Barrier (jump!) with open escape lane + optional Drone ahead
      const g = this.entityBuilder.createObstacle('laser_gate', shuffleLanes[0], z);
      const b = this.entityBuilder.createObstacle('low_barrier', shuffleLanes[1], z - 1.5);
      const d = this.entityBuilder.createObstacle('drone', shuffleLanes[2], z - 9.5);
      this.obstacles.push(g, b, d);
      this.scene.add(g.mesh, b.mesh, d.mesh);

      // High jump arc orb above the low barrier & slide orbs under gate/drone
      const jumpOrb = this.entityBuilder.createCollectible('orb', shuffleLanes[1], 2.15, z - 1.5);
      const slideOrb = this.entityBuilder.createCollectible('orb', shuffleLanes[0], 0.68, z);
      const droneOrb = this.entityBuilder.createCollectible('orb', shuffleLanes[2], 0.68, z - 9.5);
      this.collectibles.push(jumpOrb, slideOrb, droneOrb);
      this.scene.add(jumpOrb.mesh, slideOrb.mesh, droneOrb.mesh);
    } else if (roll < 0.86) {
      // Pattern 4: Slalom barriers + single staggered drone leaving an open escape lane
      const b1 = this.entityBuilder.createObstacle('low_barrier', shuffleLanes[0], z + 2);
      const d1 = this.entityBuilder.createObstacle('drone', shuffleLanes[1], z - 4.5);
      this.obstacles.push(b1, d1);
      this.scene.add(b1.mesh, d1.mesh);

      for (let i = 0; i < 3; i++) {
        const orb = this.entityBuilder.createCollectible('orb', shuffleLanes[2], 0.9, z + 3 - i * 2.4);
        this.collectibles.push(orb);
        this.scene.add(orb.mesh);
      }
    } else {
      // Pattern 5: Omnitrix Core OR Power-Up (Jetpack, Magnet, 2X Multiplier, Shield) + Hover-Train flank!
      const puLane = shuffleLanes[0];
      const puRoll = Math.random();
      const pickupKind =
        puRoll < 0.34
          ? 'core'
          : puRoll < 0.52
            ? 'jetpack'
            : puRoll < 0.68
              ? 'magnet'
              : puRoll < 0.84
                ? 'multiplier'
                : 'shield';
      const pickup = this.entityBuilder.createCollectible(pickupKind, puLane, 1.15, z);
      this.collectibles.push(pickup);
      this.scene.add(pickup.mesh);

      const train = this.entityBuilder.createObstacle('hover_train', shuffleLanes[1], z - 2, 0);
      const gate = this.entityBuilder.createObstacle('laser_gate', shuffleLanes[2], z + 2);
      this.obstacles.push(train, gate);
      this.scene.add(train.mesh, gate.mesh);
    }

    // Bonus chance for a power-up on open track in earlier patterns
    if (roll < 0.78 && Math.random() < 0.24) {
      const kinds: PowerUpKind[] = ['jetpack', 'magnet', 'multiplier', 'shield'];
      const chosen = kinds[Math.floor(Math.random() * kinds.length)];
      const bonusPu = this.entityBuilder.createCollectible(chosen, shuffleLanes[2], 1.15, z - 11);
      this.collectibles.push(bonusPu);
      this.scene.add(bonusPu.mesh);
    }
  }

  public setRunCallbacks(callbacks: {
    onRunComplete?: (summary: RunCompletionSummary) => void;
    onBoostersConsumed?: (used: BoosterKind[]) => void;
  }): void {
    this.onRunComplete = callbacks.onRunComplete;
    this.onBoostersConsumed = callbacks.onBoostersConsumed;
  }

  public syncLoadout(config: {
    equippedHero: HeroForm;
    upgrades: Record<PowerUpUpgradeKind, number>;
    armedBoosters: Record<BoosterKind, boolean>;
  }): void {
    const heroChanged = this.equippedHero !== config.equippedHero;
    this.equippedHero = config.equippedHero;
    this.upgradeLevels = { ...config.upgrades };
    this.armedBoosters = { ...config.armedBoosters };
    this.jetpackDuration = getPowerUpDuration('jetpack', this.upgradeLevels.jetpack);
    this.magnetDuration = getPowerUpDuration('magnet', this.upgradeLevels.magnet);
    this.multiplierDuration = getPowerUpDuration('multiplier', this.upgradeLevels.multiplier);
    this.shieldDuration = getPowerUpDuration('shield', this.upgradeLevels.shield);

    if (this.phase === 'title' && heroChanged) {
      this.previewForm = config.equippedHero;
      this.hero.setForm(config.equippedHero);
      this.emitHud();
    }
  }

  public setLobbyPreviewForm(form: HeroForm, silent = false): void {
    if (this.phase !== 'title') return;
    if (!silent) {
      soundManager.unlock();
      soundManager.play('transform');
    }
    this.previewForm = form;
    this.hero.setForm(form);
    if (!silent) {
      const color =
        form === 'xlr8'
          ? 0x38bdf8
          : form === 'diamondhead'
            ? 0x2dd4bf
            : form === 'heatblast'
              ? 0xf97316
              : form === 'fourarms'
                ? 0xef4444
                : 0x65ff2e;
      this.particles.spawn(0, 1.1, 0, color, 18, 8);
    }
    this.emitHud();
  }

  private finishAndRecordRun(): void {
    if (this.runRecorded) return;
    this.runRecorded = true;
    this.onRunComplete?.({
      coinsEarned: this.coinsEarned,
      orbs: this.orbs,
      distance: Math.floor(this.distance),
      score: Math.floor(this.score),
      pickups: this.pickupsCount,
    });
  }

  public startRun(): void {
    if (this.phase === 'playing' || this.phase === 'paused') {
      this.saveRecords();
      this.finishAndRecordRun();
    }

    soundManager.unlock();
    soundManager.play('start');
    this.clearLobbyTrains();
    this.clearEntities();

    // Reset track chunks & station lobby to clean launch position so hero sprints out of the station
    this.chunks.forEach((c, idx) => {
      c.z = 15 - idx * CHUNK_LEN;
      c.group.position.z = c.z;
    });
    this.stationLobby.group.position.z = 0;
    this.stationLobby.group.visible = true;

    this.phase = 'playing';
    this.runRecorded = false;
    this.lane = 1;
    this.prevLane = 1;
    this.playerX = 0;
    this.playerY = 0;
    this.velY = 0;
    this.groundY = 0;
    this.isGrounded = true;
    this.coyoteTimer = 0;
    this.slideTimer = 0;
    this.squashY = 1;
    this.leanX = 0;
    this.sideBounceCooldown = 0;
    this.invulnTimer = 0;
    this.hero.wrapper.visible = true;

    this.jumpBuffer = 0;
    this.slideBuffer = 0;
    this.laneQueue = [];
    this.laneBufferTimer = 0;
    this.swipePointerId = null;
    this.swipeConsumed = false;

    this.baseSpeed = 19.5;
    this.currentSpeed = 19.5;
    this.distance = 0;
    this.score = 0;
    this.orbs = 0;
    this.coinsEarned = 0;
    this.pickupsCount = 0;
    this.smashedCount = 0;

    this.jetpackDuration = getPowerUpDuration('jetpack', this.upgradeLevels.jetpack);
    this.magnetDuration = getPowerUpDuration('magnet', this.upgradeLevels.magnet);
    this.multiplierDuration = getPowerUpDuration('multiplier', this.upgradeLevels.multiplier);
    this.shieldDuration = getPowerUpDuration('shield', this.upgradeLevels.shield);

    this.activeForm = this.equippedHero;
    this.previewForm = this.equippedHero;
    this.formPermanent = this.equippedHero !== 'ben';
    this.formTimer = 0;
    this.jetpackTimer = 0;
    this.magnetTimer = 0;
    this.multiplierTimer = 0;
    this.shieldTimer = 0;
    this.postJetpackGrace = 0;
    this.jetpackOrbAccum = 0;
    this.recentPickup = null;
    this.recentPickupTimer = 0;
    this.hero.setForm(this.activeForm);
    this.hero.setPowerVisuals(
      { jetpack: false, magnet: false, shield: false, multiplier: false },
      0
    );
    this.hitstopTimer = 0;
    this.shakeIntensity = 0;

    this.hero.wrapper.position.set(0, 0, 0);
    this.clock.getDelta();
    this.populateInitialWave(-60);

    // Apply & consume armed pre-run boosters
    const usedBoosters: BoosterKind[] = [];
    if (this.armedBoosters.headstart) {
      this.armedBoosters.headstart = false;
      usedBoosters.push('headstart');
      this.activatePowerUp('jetpack', true);
      this.activatePowerUp('multiplier', true);
    }
    if (this.armedBoosters.startShield) {
      this.armedBoosters.startShield = false;
      usedBoosters.push('startShield');
      this.activatePowerUp('shield', true);
    }
    if (usedBoosters.length > 0) {
      this.onBoostersConsumed?.(usedBoosters);
    }

    this.emitHud();
  }

  public togglePause(): void {
    if (this.phase === 'playing') {
      this.phase = 'paused';
      this.saveRecords();
      this.emitHud();
    } else if (this.phase === 'paused') {
      this.phase = 'playing';
      this.clock.getDelta(); // flush paused delta
      this.emitHud();
    }
  }

  public returnToTitle(): void {
    this.saveRecords();
    if (this.phase === 'playing' || this.phase === 'paused') {
      this.finishAndRecordRun();
    }
    this.phase = 'title';
    this.activeForm = this.equippedHero;
    this.previewForm = this.equippedHero;
    this.formPermanent = this.equippedHero !== 'ben';
    this.formTimer = 0;
    this.jetpackTimer = 0;
    this.magnetTimer = 0;
    this.multiplierTimer = 0;
    this.shieldTimer = 0;
    this.postJetpackGrace = 0;
    this.recentPickup = null;
    this.recentPickupTimer = 0;
    this.hero.setForm(this.previewForm);
    this.hero.setPowerVisuals(
      { jetpack: false, magnet: false, shield: false, multiplier: false },
      0
    );
    this.lane = 1;
    this.prevLane = 1;
    this.playerX = 0;
    this.playerY = 0;
    this.velY = 0;
    this.groundY = 0;
    this.isGrounded = true;
    this.invulnTimer = 0;
    this.laneQueue = [];
    this.laneBufferTimer = 0;
    this.hero.wrapper.visible = true;
    this.hero.wrapper.position.set(0, 0, 0);

    this.chunks.forEach((c, idx) => {
      c.z = 15 - idx * CHUNK_LEN;
      c.group.position.z = c.z;
    });
    this.stationLobby.group.position.z = 0;
    this.stationLobby.group.visible = true;

    this.clearEntities();
    this.spawnLobbyTrains();
    this.populateInitialWave(-60);
    this.emitHud();
  }

  public queueLaneChange(dir: -1 | 1): void {
    if (this.phase !== 'playing') return;
    soundManager.unlock();
    if (this.laneQueue.length < 2) {
      this.laneQueue.push(dir);
    } else {
      this.laneQueue[1] = dir;
    }
    this.laneBufferTimer = 0.22;
  }

  public queueJump(): void {
    soundManager.unlock();
    if (this.phase === 'title' || this.phase === 'gameover') {
      this.startRun();
      return;
    }
    if (this.phase !== 'playing') return;
    this.jumpBuffer = 0.16;
  }

  public queueSlide(): void {
    soundManager.unlock();
    if (this.phase !== 'playing') return;
    this.slideBuffer = 0.16;
  }

  private triggerTransform(): void {
    const alienPool: HeroForm[] = ['xlr8', 'diamondhead', 'heatblast', 'fourarms'];
    const candidates = alienPool.filter((f) => f !== this.activeForm);
    const nextForm = candidates[Math.floor(Math.random() * candidates.length)];

    this.activeForm = nextForm;
    this.formPermanent = false;
    this.formTimer = FORM_DURATION;
    this.hero.setForm(nextForm);
    this.squashY = 1.28;
    this.shakeIntensity = 0.18;
    soundManager.play('transform');
    const burstColor =
      nextForm === 'xlr8'
        ? 0x38bdf8
        : nextForm === 'diamondhead'
          ? 0x2dd4bf
          : nextForm === 'heatblast'
            ? 0xf97316
            : 0xef4444;
    this.particles.spawn(this.playerX, this.playerY + 1.1, 0, burstColor, 24, 10);
    this.emitHud();
  }

  private revertToBen(wasShieldBreak = false): void {
    if (!wasShieldBreak && this.equippedHero !== 'ben') {
      this.activeForm = this.equippedHero;
      this.formPermanent = true;
      this.formTimer = 0;
      this.hero.setForm(this.equippedHero);
      this.particles.spawn(this.playerX, this.playerY + 1.1, 0, 0x65ff2e, 16, 8);
      this.emitHud();
      return;
    }

    this.activeForm = 'ben';
    this.formPermanent = false;
    this.formTimer = 0;
    this.hero.setForm('ben');
    this.particles.spawn(this.playerX, this.playerY + 1.1, 0, 0x65ff2e, 18, 9);
    if (wasShieldBreak) {
      this.hitstopTimer = 0.045;
      this.shakeIntensity = 0.35;
      soundManager.play('smash');
    }
    this.emitHud();
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    if (e.repeat) return;
    const code = e.code;

    if (code === 'Escape' || code === 'KeyP') {
      if (this.phase === 'playing' || this.phase === 'paused') {
        this.togglePause();
      }
      return;
    }

    if (code === 'Enter' || code === 'Space') {
      if (this.phase === 'title' || this.phase === 'gameover') {
        e.preventDefault();
        this.startRun();
        return;
      }
    }

    if (this.phase !== 'playing') return;

    if (code === 'ArrowLeft' || code === 'KeyA') {
      e.preventDefault();
      this.queueLaneChange(-1);
    } else if (code === 'ArrowRight' || code === 'KeyD') {
      e.preventDefault();
      this.queueLaneChange(1);
    } else if (code === 'ArrowUp' || code === 'KeyW' || code === 'Space') {
      e.preventDefault();
      this.queueJump();
    } else if (code === 'ArrowDown' || code === 'KeyS') {
      e.preventDefault();
      this.queueSlide();
    }
  };

  private activatePowerUp(kind: PowerUpKind, fromBooster = false): void {
    if (!fromBooster) {
      soundManager.play('transform');
      this.score += 120 * (this.multiplierTimer > 0 ? 2 : 1);
    }
    this.recentPickup = { kind, id: this.pickupSeq++ };
    this.recentPickupTimer = 1.9;

    if (kind === 'jetpack') {
      const wasFlying = this.jetpackTimer > 0;
      this.jetpackTimer = this.jetpackDuration;
      this.slideTimer = 0;
      this.velY = 0;
      this.particles.spawn(this.playerX, this.playerY + 1.0, 0, 0xf97316, 22, 10);
      if (!wasFlying) {
        // Seed initial skyway orb stream along random lanes
        let skyLane = this.lane;
        for (let z = -14; z >= -46; z -= 4) {
          if (Math.random() < 0.35) {
            skyLane = Math.max(0, Math.min(2, skyLane + (Math.random() < 0.5 ? -1 : 1)));
          }
          const orb = this.entityBuilder.createCollectible('orb', skyLane, 4.65, z);
          this.collectibles.push(orb);
          this.scene.add(orb.mesh);
        }
      }
    } else if (kind === 'magnet') {
      this.magnetTimer = this.magnetDuration;
      this.particles.spawn(this.playerX, this.playerY + 1.0, 0, 0x38bdf8, 20, 9);
    } else if (kind === 'multiplier') {
      this.multiplierTimer = this.multiplierDuration;
      this.particles.spawn(this.playerX, this.playerY + 1.0, 0, 0xfacc15, 20, 9);
    } else {
      this.shieldTimer = this.shieldDuration;
      this.particles.spawn(this.playerX, this.playerY + 1.0, 0, 0x2dd4bf, 22, 10);
    }
    this.emitHud();
  }

  private handleAudioUnlock = (): void => {
    soundManager.unlock();
  };

  private handlePointerDown = (e: PointerEvent): void => {
    soundManager.unlock();
    if (this.phase !== 'playing') return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, a, [data-no-swipe]')) return;

    this.swipePointerId = e.pointerId;
    this.swipeStartX = e.clientX;
    this.swipeStartY = e.clientY;
    this.swipeConsumed = false;
  };

  private handlePointerMove = (e: PointerEvent): void => {
    if (this.phase !== 'playing') return;
    if (this.swipePointerId !== e.pointerId || this.swipeConsumed) return;

    const dx = e.clientX - this.swipeStartX;
    const dy = e.clientY - this.swipeStartY;
    const threshold = 24;
    if (Math.abs(dx) < threshold && Math.abs(dy) < threshold) return;

    if (Math.abs(dx) > Math.abs(dy)) {
      this.queueLaneChange(dx < 0 ? -1 : 1);
    } else if (dy < 0) {
      this.queueJump();
    } else {
      this.queueSlide();
    }
    this.swipeConsumed = true;
  };

  private handlePointerUpOrCancel = (e: PointerEvent): void => {
    if (this.swipePointerId === e.pointerId) {
      this.swipePointerId = null;
      this.swipeConsumed = false;
    }
  };

  private handleTouchMovePrevent = (e: TouchEvent): void => {
    if (this.phase === 'playing') {
      e.preventDefault();
    }
  };

  private handleContextLost = (e: Event): void => {
    e.preventDefault();
    if (this.phase === 'playing') {
      this.togglePause();
    }
  };

  private handleResize = (): void => {
    if (this.disposed) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private handleBlur = (): void => {
    if (this.phase === 'playing') {
      this.togglePause();
    }
  };

  private handleVisibilityChange = (): void => {
    if (document.hidden && this.phase === 'playing') {
      this.togglePause();
    }
  };

  private bindEvents(): void {
    const canvas = this.renderer.domElement;
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('blur', this.handleBlur);
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
    window.addEventListener('pointerdown', this.handleAudioUnlock, { passive: true });
    canvas.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUpOrCancel);
    window.addEventListener('pointercancel', this.handlePointerUpOrCancel);
    canvas.addEventListener('touchmove', this.handleTouchMovePrevent, { passive: false });
    canvas.addEventListener('webglcontextlost', this.handleContextLost);
  }

  private unbindEvents(): void {
    const canvas = this.renderer.domElement;
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('blur', this.handleBlur);
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    window.removeEventListener('pointerdown', this.handleAudioUnlock);
    canvas.removeEventListener('pointerdown', this.handlePointerDown);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUpOrCancel);
    window.removeEventListener('pointercancel', this.handlePointerUpOrCancel);
    canvas.removeEventListener('touchmove', this.handleTouchMovePrevent);
    canvas.removeEventListener('webglcontextlost', this.handleContextLost);
  }

  private emitHud(): void {
    const shownForm = this.phase === 'title' ? this.previewForm : this.activeForm;
    this.onHudUpdate({
      phase: this.phase,
      score: Math.floor(this.score),
      distance: Math.floor(this.distance),
      orbs: this.orbs,
      coinsEarned: this.coinsEarned,
      bestScore: Math.floor(this.bestScore),
      bestDistance: Math.floor(this.bestDistance),
      form: shownForm,
      formTimer: this.formTimer,
      formDuration: FORM_DURATION,
      formPermanent: this.phase === 'title' ? shownForm !== 'ben' : this.formPermanent,
      speedKmh: Math.round(this.currentSpeed * 3.6),
      smashedCount: this.smashedCount,
      jetpackTimer: this.jetpackTimer,
      jetpackDuration: this.jetpackDuration,
      magnetTimer: this.magnetTimer,
      magnetDuration: this.magnetDuration,
      multiplierTimer: this.multiplierTimer,
      multiplierDuration: this.multiplierDuration,
      shieldTimer: this.shieldTimer,
      shieldDuration: this.shieldDuration,
      scoreMultiplier: this.multiplierTimer > 0 ? 2 : 1,
      recentPickup: this.recentPickup,
    });
  }

  private updatePlaying(dt: number, elapsed: number): void {
    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
      return;
    }

    // Alien transformation & power-up timers
    if (!this.formPermanent && this.activeForm !== 'ben') {
      this.formTimer -= dt;
      if (this.formTimer <= 0) {
        this.revertToBen(false);
      }
    }

    const wasFlying = this.jetpackTimer > 0;
    if (this.jetpackTimer > 0) {
      this.jetpackTimer = Math.max(0, this.jetpackTimer - dt);
      if (wasFlying && this.jetpackTimer === 0) {
        this.postJetpackGrace = 0.85;
      }
    }
    if (this.magnetTimer > 0) this.magnetTimer = Math.max(0, this.magnetTimer - dt);
    if (this.multiplierTimer > 0) this.multiplierTimer = Math.max(0, this.multiplierTimer - dt);
    if (this.shieldTimer > 0) this.shieldTimer = Math.max(0, this.shieldTimer - dt);
    if (this.postJetpackGrace > 0) this.postJetpackGrace = Math.max(0, this.postJetpackGrace - dt);
    if (this.recentPickupTimer > 0) {
      this.recentPickupTimer -= dt;
      if (this.recentPickupTimer <= 0) {
        this.recentPickup = null;
      }
    }

    const isFlying = this.jetpackTimer > 0;
    const scoreMult = this.multiplierTimer > 0 ? 2 : 1;

    // Smooth difficulty speed ramp
    const rampSpeed = Math.min(39, 19.5 + this.distance * 0.016);
    const formBoost =
      this.activeForm === 'xlr8'
        ? 1.42
        : this.activeForm === 'heatblast'
          ? 1.18
          : this.activeForm === 'diamondhead'
            ? 1.12
            : this.activeForm === 'fourarms'
              ? 1.10
              : 1.0;
    const jetBoost = isFlying ? 1.35 : 1.0;
    this.baseSpeed = rampSpeed;
    this.currentSpeed = THREE.MathUtils.damp(this.currentSpeed, rampSpeed * formBoost * jetBoost, 5, dt);

    const stepZ = this.currentSpeed * dt;
    this.distance += stepZ;
    this.score += stepZ * (this.activeForm === 'ben' ? 1.5 : 2.5) * scoreMult;

    if (this.score > this.bestScore) this.bestScore = this.score;
    if (this.distance > this.bestDistance) this.bestDistance = this.distance;

    if (this.sideBounceCooldown > 0) {
      this.sideBounceCooldown = Math.max(0, this.sideBounceCooldown - dt);
    }
    if (this.invulnTimer > 0) {
      this.invulnTimer = Math.max(0, this.invulnTimer - dt);
      this.hero.wrapper.visible = Math.floor(elapsed * 22) % 2 === 0;
    } else {
      this.hero.wrapper.visible = true;
    }

    // Process queued lane changes (supports rapid double-taps / swipes)
    if (this.laneBufferTimer > 0) {
      this.laneBufferTimer -= dt;
      if (this.laneBufferTimer <= 0) {
        this.laneQueue = [];
      }
    }
    if (this.laneQueue.length > 0 && this.sideBounceCooldown <= 0) {
      const dir = this.laneQueue.shift()!;
      const targetLane = this.lane + dir;
      if (targetLane >= 0 && targetLane <= 2) {
        this.prevLane = this.lane;
        this.lane = targetLane;
        this.leanX = dir * 0.34;
        soundManager.play('lane');
      }
      if (this.laneQueue.length === 0) {
        this.laneBufferTimer = 0;
      }
    }

    // Exponential lane damping
    const targetX = LANE_X[this.lane];
    this.playerX = THREE.MathUtils.damp(this.playerX, targetX, 17, dt);
    if (Math.abs(this.playerX - targetX) < 0.08) {
      this.prevLane = this.lane;
    }
    this.leanX = THREE.MathUtils.damp(this.leanX, (this.playerX - targetX) * 0.25, 14, dt);

    // Scroll track chunks & starting subway station cleanly behind player
    for (let i = 0; i < this.chunks.length; i++) {
      const c = this.chunks[i];
      c.z += stepZ;
      if (c.z > CHUNK_LEN * 1.2) {
        c.z -= NUM_CHUNKS * CHUNK_LEN;
      }
      c.group.position.z = c.z;
    }
    if (this.stationLobby.group.visible) {
      this.stationLobby.group.position.z += stepZ;
      if (this.stationLobby.group.position.z > 38) {
        this.stationLobby.group.visible = false;
      }
    }

    // Advance spawn frontier & generate new waves (consistent minimum gap prevents wave overlaps)
    this.nextSpawnZ += stepZ;
    while (this.nextSpawnZ > -165) {
      this.spawnWave(this.nextSpawnZ);
      const spacing = Math.max(26, 30 - (this.baseSpeed - 19) * 0.22);
      this.nextSpawnZ -= spacing;
    }

    // Spawn ongoing sky orbs while jetpack flight is active
    if (isFlying && this.jetpackTimer > 1.2) {
      this.jetpackOrbAccum += stepZ;
      if (this.jetpackOrbAccum >= 4.2) {
        this.jetpackOrbAccum = 0;
        const skyLane = Math.floor(Math.random() * 3);
        const skyOrb = this.entityBuilder.createCollectible('orb', skyLane, 4.65, -48);
        this.collectibles.push(skyOrb);
        this.scene.add(skyOrb.mesh);
      }
    }

    // STEP 1: Advance all obstacles BEFORE computing ramp/train roof support & collisions
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const o = this.obstacles[i];
      o.prevZ = o.z;
      o.z += stepZ + o.speedOffset * dt;
      o.mesh.position.z = o.z;

      if (o.kind === 'drone') {
        const hover = Math.sin(elapsed * 3.8 + o.id) * 0.05;
        o.mesh.position.y = hover;
        o.minY = 1.24 + hover;
        o.maxY = 1.82 + hover;
        if (o.rotorA) o.rotorA.rotation.y += dt * 22;
        if (o.rotorB) o.rotorB.rotation.y -= dt * 22;
      } else if (o.kind === 'laser_gate' && o.beamMesh) {
        const pulse = 1 + Math.sin(elapsed * 16 + o.id) * 0.18;
        o.beamMesh.scale.set(pulse, 1, pulse);
      }

      if (o.z > 20) {
        this.scene.remove(o.mesh);
        this.obstacles.splice(i, 1);
      }
    }

    // Player horizontal/depth collision dimensions (shared across support & collision steps)
    const playerHalfW = 0.28;
    const playerHalfZ = 0.30;

    // STEP 2: Compute ground support height beneath player (wider X/Z support than crash box)
    let supportY = 0;
    let onRampNow = false;
    let rampLane = -1;
    for (let i = 0; i < this.obstacles.length; i++) {
      const o = this.obstacles[i];
      if (o.smashed) continue;
      if (Math.abs(this.playerX - o.x) < o.halfW + playerHalfW + 0.08) {
        const onZ = o.z + o.halfZ >= -playerHalfZ - 0.16 && o.prevZ - o.halfZ <= playerHalfZ + 0.16;
        if (!onZ) continue;

        if (o.kind === 'ramp') {
          const t = THREE.MathUtils.clamp((o.z + o.halfZ) / (o.halfZ * 2), 0, 1);
          const rampH = t * 3.04;
          if (this.playerY >= rampH - 1.35) {
            supportY = Math.max(supportY, rampH);
            onRampNow = true;
            rampLane = o.lane;
          } else if (
            this.sideBounceCooldown <= 0 &&
            this.lane !== this.prevLane &&
            rampH > 1.35 &&
            Math.abs(this.playerX - o.x) < playerHalfW + o.halfW
          ) {
            // Side-glance bounce if switching sideways into the tall flank of a ramp
            const pushDir = Math.sign(LANE_X[this.prevLane] - o.x) || 1;
            this.lane = this.prevLane;
            this.playerX = o.x + pushDir * (o.halfW + playerHalfW + 0.1);
            this.sideBounceCooldown = 0.28;
            this.shakeIntensity = 0.22;
            soundManager.play('smash');
            this.particles.spawn(this.playerX, this.playerY + 0.8, 0, 0xfacc15, 8, 5);
          }
        } else if (o.kind === 'hover_train') {
          // Seamless ramp-to-roof handoff: if climbing the upper half of a ramp in the same lane, accept train roof support
          const rampBridge = onRampNow && rampLane === o.lane && supportY >= 2.25;
          if (this.playerY >= o.maxY - 0.34 || rampBridge) {
            supportY = Math.max(supportY, o.maxY);
          }
        }
      }
    }
    this.groundY = supportY;

    // Coyote time & jump/slide buffers (suppressed while flying with jetpack)
    if (isFlying) {
      this.jumpBuffer = 0;
      this.slideBuffer = 0;
      this.slideTimer = 0;
      this.coyoteTimer = 0;
      this.velY = 0;
      this.playerY = THREE.MathUtils.damp(this.playerY, 4.6, 8, dt);
      this.isGrounded = false;
    } else {
      if (this.isGrounded) {
        this.coyoteTimer = 0.095;
      } else {
        this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
      }

      if (this.jumpBuffer > 0) {
        this.jumpBuffer -= dt;
        if (this.coyoteTimer > 0) {
          this.velY = 14.5;
          this.isGrounded = false;
          this.coyoteTimer = 0;
          this.jumpBuffer = 0;
          this.slideTimer = 0;
          this.squashY = 1.26;
          soundManager.play('jump');
          this.particles.spawn(this.playerX, this.playerY + 0.15, 0, 0x86efac, 8, 5);
        }
      }

      // Slide / Fast-Fall buffer
      if (this.slideBuffer > 0) {
        this.slideBuffer -= dt;
        if (this.isGrounded) {
          this.slideTimer = 0.7;
          this.slideBuffer = 0;
          soundManager.play('slide');
        } else {
          this.velY = Math.min(this.velY, -25);
          this.slideTimer = 0.52;
          this.slideBuffer = 0;
          soundManager.play('slide');
        }
      }

      if (this.slideTimer > 0) {
        this.slideTimer = Math.max(0, this.slideTimer - dt);
      }

      // STEP 3: Vertical gravity integration & seamless ramp/rooftop grounding
      this.velY -= 38 * dt;
      this.playerY += this.velY * dt;

      const steppingOntoRoof = supportY >= 3.0 && this.playerY >= 2.7 && this.velY <= 0.5;
      if (
        this.playerY <= this.groundY ||
        (onRampNow && this.velY <= 3.5 && this.playerY < this.groundY + 0.48) ||
        steppingOntoRoof
      ) {
        if (!this.isGrounded && this.velY < -8) {
          this.squashY = 0.76;
          this.particles.spawn(this.playerX, this.groundY + 0.1, 0, 0x94a3b8, 6, 3.5);
        }
        this.playerY = this.groundY;
        this.velY = 0;
        this.isGrounded = true;
      } else {
        this.isGrounded = false;
      }
    }

    // Keep slide active while directly under an overhead laser_gate or drone to prevent last-millisecond standup clips
    if (this.slideTimer > 0 && this.slideTimer < 0.08 && this.isGrounded && !isFlying) {
      for (let i = 0; i < this.obstacles.length; i++) {
        const o = this.obstacles[i];
        if (o.smashed || (o.kind !== 'laser_gate' && o.kind !== 'drone')) continue;
        if (
          Math.abs(this.playerX - o.x) < playerHalfW + o.halfW &&
          o.z + o.halfZ >= -playerHalfZ - 0.3 &&
          o.prevZ - o.halfZ <= playerHalfZ + 0.2
        ) {
          this.slideTimer = 0.12;
          break;
        }
      }
    }

    this.squashY = THREE.MathUtils.damp(this.squashY, 1, 14, dt);
    this.hero.wrapper.position.set(this.playerX, this.playerY, 0);

    // STEP 4: Player collision bounds & swept collision checks
    const isSliding = this.slideTimer > 0 && this.isGrounded && !isFlying;
    const playerMinY = this.playerY;
    const playerMaxY = this.playerY + (isSliding ? 0.80 : 1.72);

    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const o = this.obstacles[i];
      if (o.smashed || o.kind === 'ramp') continue;

      const roofClearance = o.kind === 'hover_train' ? 0.30 : o.kind === 'drone' ? 0.22 : 0.14;
      const overlapX = Math.abs(this.playerX - o.x) < playerHalfW + o.halfW;
      const overlapZ = o.z + o.halfZ >= -playerHalfZ && o.prevZ - o.halfZ <= playerHalfZ;
      const overlapY = playerMaxY > o.minY + 0.06 && playerMinY < o.maxY - roofClearance;

      if (overlapX && overlapZ && overlapY) {
        // Seamless ramp-top to train-roof transition at high speed
        if (o.kind === 'hover_train' && onRampNow && rampLane === o.lane && this.playerY >= 2.25) {
          this.playerY = o.maxY;
          this.groundY = o.maxY;
          this.velY = 0;
          this.isGrounded = true;
          this.hero.wrapper.position.y = this.playerY;
          continue;
        }

        // Brief post-shield / post-save invulnerability clears non-trains and vaults over trains
        if (this.invulnTimer > 0 || this.postJetpackGrace > 0) {
          if (o.kind === 'hover_train') {
            this.playerY = o.maxY + 0.08;
            this.groundY = o.maxY;
            this.velY = 5.0;
            this.isGrounded = false;
            this.hero.wrapper.position.y = this.playerY;
          } else {
            o.smashed = true;
            this.scene.remove(o.mesh);
            this.particles.spawn(o.x, Math.max(1.0, o.minY + 0.5), o.z, 0x65ff2e, 14, 8);
          }
          continue;
        }

        // Diamondhead & Four Arms smash straight through barriers, laser gates, and drones
        if ((this.activeForm === 'diamondhead' || this.activeForm === 'fourarms') && o.kind !== 'hover_train') {
          o.smashed = true;
          this.scene.remove(o.mesh);
          this.smashedCount += 1;
          const smashBonus = this.activeForm === 'fourarms' ? 250 : 200;
          this.score += smashBonus * scoreMult;
          this.hitstopTimer = 0.04;
          this.shakeIntensity = 0.28;
          soundManager.play('smash');
          const smashColor = this.activeForm === 'fourarms' ? 0xef4444 : 0x2dd4bf;
          this.particles.spawn(o.x, Math.max(0.8, o.minY + 0.5), o.z, smashColor, 22, 11);
          this.emitHud();
          continue;
        }

        // Side-glance bounce if switching sideways into the flank of an active Hover-Train
        if (
          o.kind === 'hover_train' &&
          this.sideBounceCooldown <= 0 &&
          this.lane !== this.prevLane &&
          o.prevZ + o.halfZ > -playerHalfZ + 0.35 &&
          Math.abs(this.playerX - o.x) > o.halfW * 0.42
        ) {
          const pushDir = Math.sign(LANE_X[this.prevLane] - o.x) || 1;
          this.lane = this.prevLane;
          this.laneQueue = [];
          this.playerX = o.x + pushDir * (o.halfW + playerHalfW + 0.10);
          this.hero.wrapper.position.x = this.playerX;
          this.sideBounceCooldown = 0.28;
          this.shakeIntensity = 0.26;
          soundManager.play('smash');
          this.particles.spawn(this.playerX, this.playerY + 1.0, 0, 0xfacc15, 10, 6);
          continue;
        }

        // Active Energy Shield absorbs 1 crash of any kind!
        if (this.shieldTimer > 0) {
          this.shieldTimer = 0;
          this.invulnTimer = 0.9;
          if (o.kind === 'hover_train') {
            this.playerY = o.maxY + 0.1;
            this.groundY = o.maxY;
            this.velY = 5.5;
            this.isGrounded = false;
            this.hero.wrapper.position.y = this.playerY;
          } else {
            o.smashed = true;
            this.scene.remove(o.mesh);
          }
          this.hitstopTimer = 0.045;
          this.shakeIntensity = 0.36;
          soundManager.play('smash');
          this.particles.spawn(this.playerX, this.playerY + 1.1, 0, 0x2dd4bf, 26, 12);
          this.emitHud();
          continue;
        }

        // XLR8 or Diamondhead hitting a train/obstacle absorbs impact as a shield!
        if (this.activeForm !== 'ben') {
          this.invulnTimer = 0.9;
          if (o.kind === 'hover_train') {
            this.playerY = o.maxY + 0.1;
            this.groundY = o.maxY;
            this.velY = 5.5;
            this.isGrounded = false;
            this.hero.wrapper.position.y = this.playerY;
          } else {
            o.smashed = true;
            this.scene.remove(o.mesh);
          }
          this.revertToBen(true);
          continue;
        }

        // Game Over crash!
        this.triggerCrash();
        return;
      }
    }

    // Update collectibles & magnet pull with swept Z check
    const magnetRange =
      this.magnetTimer > 0
        ? 9.5
        : this.activeForm === 'xlr8'
          ? 4.4
          : this.activeForm === 'fourarms'
            ? 3.2
            : 1.45;
    const magnetZRange = this.magnetTimer > 0 ? 12.0 : 4.5;
    for (let i = this.collectibles.length - 1; i >= 0; i--) {
      const c = this.collectibles[i];
      const prevZ = c.z;
      c.z += stepZ;

      if (
        c.kind === 'orb' &&
        c.z > -magnetZRange &&
        c.z < 3.0 &&
        Math.abs(this.playerX - c.x) < magnetRange
      ) {
        c.x = THREE.MathUtils.damp(c.x, this.playerX, 15, dt);
        c.y = THREE.MathUtils.damp(c.y, this.playerY + 1.0, 15, dt);
        c.z = THREE.MathUtils.damp(c.z, 0, 15, dt);
      }

      c.mesh.position.set(c.x, c.y + Math.sin(elapsed * 4 + c.id) * 0.1, c.z);
      c.mesh.rotation.y += dt * (c.kind === 'orb' ? 3.4 : 2.6);

      if (c.z > 16) {
        this.scene.remove(c.mesh);
        this.collectibles.splice(i, 1);
        continue;
      }

      const dx = Math.abs(this.playerX - c.x);
      const inVerticalBody = c.y >= playerMinY - 0.4 && c.y <= playerMaxY + 0.5;
      const minZ = Math.min(prevZ, c.z);
      const maxZ = Math.max(prevZ, c.z);
      const sweptZ = maxZ + 0.65 >= -playerHalfZ && minZ - 0.65 <= playerHalfZ;
      if (dx < 1.0 && inVerticalBody && sweptZ) {
        this.scene.remove(c.mesh);
        this.collectibles.splice(i, 1);

        if (c.kind === 'orb') {
          this.orbs += 1;
          this.coinsEarned += this.activeForm === 'heatblast' ? 2 : 1;
          this.score += 25 * scoreMult;
          soundManager.play('orb');
          this.particles.spawn(
            c.x,
            c.y,
            c.z,
            this.activeForm === 'heatblast' ? 0xf97316 : 0x65ff2e,
            8,
            5.5
          );
        } else if (c.kind === 'core') {
          this.pickupsCount += 1;
          this.score += 150 * scoreMult;
          this.triggerTransform();
        } else {
          this.pickupsCount += 1;
          this.activatePowerUp(c.kind);
        }
      }
    }

    // Hero animation, active 3D power-up rigs & particle trails
    this.hero.setPowerVisuals(
      {
        jetpack: isFlying,
        magnet: this.magnetTimer > 0,
        shield: this.shieldTimer > 0,
        multiplier: this.multiplierTimer > 0,
      },
      elapsed
    );

    this.hero.updateAnimation(
      dt,
      elapsed,
      this.currentSpeed,
      this.isGrounded,
      isSliding,
      false,
      this.squashY,
      this.leanX,
      isFlying
    );

    if (isFlying && Math.random() < dt * 36) {
      this.particles.spawn(this.playerX, this.playerY + 0.7, 0.4, 0xf97316, 2, 4.5);
    } else if (this.activeForm === 'xlr8' && Math.random() < dt * 28) {
      this.particles.spawn(this.playerX, this.playerY + 0.45, 0.5, 0x38bdf8, 2, 3.5);
    } else if (this.activeForm === 'heatblast' && Math.random() < dt * 28) {
      this.particles.spawn(this.playerX, this.playerY + 0.85, 0.45, 0xf97316, 2, 3.8);
    } else if (this.activeForm === 'fourarms' && Math.random() < dt * 22) {
      this.particles.spawn(this.playerX, this.playerY + 0.65, 0.45, 0xef4444, 2, 3.2);
    }

    // Dynamic chase camera + speed FOV widening + decaying shake
    const targetFov = isFlying
      ? 74
      : this.activeForm === 'xlr8'
        ? 72
        : this.activeForm === 'heatblast'
          ? 66
          : 60 + (this.currentSpeed - 19) * 0.42;
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 6, dt);
      this.camera.updateProjectionMatrix();
    }

    this.shakeIntensity = Math.max(0, this.shakeIntensity - dt * 1.3);
    const sx = (Math.random() - 0.5) * this.shakeIntensity;
    const sy = (Math.random() - 0.5) * this.shakeIntensity;

    _camTarget.set(this.playerX * 0.58 + sx, 4.35 + this.playerY * 0.72 + sy, isFlying ? 8.2 : 7.1);
    this.camera.position.lerp(_camTarget, 1 - Math.exp(-10 * dt));
    _lookTarget.set(this.playerX * 0.72, 1.55 + this.playerY * 0.85, -8.5);
    this.camera.lookAt(_lookTarget);

    this.hudSyncAccum += dt;
    if (this.hudSyncAccum >= 0.06) {
      this.hudSyncAccum = 0;
      this.emitHud();
    }
  }

  private triggerCrash(): void {
    this.phase = 'gameover';
    this.hero.wrapper.visible = true;
    this.hitstopTimer = 0.06;
    this.shakeIntensity = 0.55;
    soundManager.play('crash');
    this.particles.spawn(this.playerX, this.playerY + 1.0, 0, 0xef4444, 28, 12);
    this.saveRecords();
    this.finishAndRecordRun();
    this.emitHud();
  }

  private updateTitleCamera(dt: number, elapsed: number): void {
    // Showcase the Bellwood Central Subway Waiting Lobby, parked SVG Subway Express trains & hero
    this.hero.updateAnimation(dt, elapsed, 10, true, false, true, 1, 0);
    const panX = Math.sin(elapsed * 0.42) * 1.45;
    const panZ = 5.4 + Math.cos(elapsed * 0.32) * 0.45;
    _camTarget.set(panX, 2.45, panZ);
    this.camera.position.lerp(_camTarget, 1 - Math.exp(-4 * dt));
    _lookTarget.set(0.35, 1.85, -4.5);
    this.camera.lookAt(_lookTarget);

    if (Math.abs(this.camera.fov - 60) > 0.05) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, 60, 5, dt);
      this.camera.updateProjectionMatrix();
    }
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.rafId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.rafId = window.setTimeout(cb, 80);
      }
    };
    this.rafId = window.setTimeout(poll, 5);
  }

  private tick = (): void => {
    if (this.disposed) return;
    const rawDt = this.clock.getDelta();
    const dt = Math.min(rawDt, 0.05);
    const elapsed = this.clock.elapsedTime;

    if (this.phase === 'playing') {
      this.updatePlaying(dt, elapsed);
    } else if (this.phase === 'title') {
      this.updateTitleCamera(dt, elapsed);
    } else if (this.phase === 'gameover') {
      this.shakeIntensity = Math.max(0, this.shakeIntensity - dt * 1.4);
      if (this.shakeIntensity > 0.01) {
        this.camera.position.x += (Math.random() - 0.5) * this.shakeIntensity * 0.4;
      }
    }

    this.particles.update(dt);
    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.rafId = requestAnimationFrame(this.tick);
    }
  };

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    clearTimeout(this.rafId);
    this.unbindEvents();
    this.clearLobbyTrains();
    this.clearEntities();
    this.disposeChunks();
    this.stationLobby.dispose();
    this.entityBuilder.dispose();
    this.hero.dispose();
    this.particles.dispose();
    this.mats.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
    this.renderer.dispose();
  }
}
