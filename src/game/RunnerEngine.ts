import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { soundManager } from './audio';
import { createHeroSuite, HeroForm, HeroSuite } from './characterModels';
import { createMaterialLibrary, GameMaterialLibrary } from './materials';
import {
  ActiveCollectible,
  ActiveObstacle,
  CHUNK_LEN,
  createParticleBurstPool,
  createTrackChunks,
  LANE_X,
  NUM_CHUNKS,
  ParticleBurstPool,
  TrackChunk,
  WorldEntityBuilder,
} from './worldBuilder';

export type GamePhase = 'title' | 'playing' | 'paused' | 'gameover';

export interface HudSnapshot {
  phase: GamePhase;
  score: number;
  distance: number;
  orbs: number;
  bestScore: number;
  bestDistance: number;
  form: HeroForm;
  formTimer: number;
  formDuration: number;
  speedKmh: number;
  smashedCount: number;
}

const HIGH_SCORE_KEY = 'ben10run_best_score';
const HIGH_DIST_KEY = 'ben10run_best_dist';
const FORM_DURATION = 9.0;

// Pre-allocated scratch helpers (zero per-frame GC)
const _camTarget = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();

export class RunnerEngine {
  private container: HTMLElement;
  private onHudUpdate: (snapshot: HudSnapshot) => void;
  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private isSoftwareGl = false;

  private mats!: GameMaterialLibrary;
  private hero!: HeroSuite;
  private chunks: TrackChunk[] = [];
  private disposeChunks: () => void = () => {};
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

  // Input buffer
  private jumpBuffer = 0;
  private slideBuffer = 0;
  private laneBuffer = 0; // -1 or +1
  private laneBufferTimer = 0;

  // Run progression & power-up
  private baseSpeed = 19;
  private currentSpeed = 19;
  private distance = 0;
  private score = 0;
  private orbs = 0;
  private smashedCount = 0;
  private bestScore = 0;
  private bestDistance = 0;

  private activeForm: HeroForm = 'ben';
  private formTimer = 0;
  private nextSpawnZ = -48;
  private hitstopTimer = 0;
  private shakeIntensity = 0;
  private hudSyncAccum = 0;
  private pointers = new Map<number, { x: number; y: number; triggered: boolean }>();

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

    this.entityBuilder = new WorldEntityBuilder(this.mats);
    this.particles = createParticleBurstPool(this.scene);

    // Populate initial scenery obstacles for live-world title screen depth
    this.populateInitialWave(-52);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }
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
      const ramp = this.entityBuilder.createObstacle('ramp', trainLane, z + 7.35);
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
      const trainA = this.entityBuilder.createObstacle(
        'hover_train',
        shuffleLanes[1],
        z - 1.5,
        Math.random() > 0.55 ? 3.2 : 0
      );
      const trainB = this.entityBuilder.createObstacle('hover_train', shuffleLanes[2], z - 2.5, 0);
      this.obstacles.push(trainA, trainB);
      this.scene.add(trainA.mesh, trainB.mesh);

      for (let i = 0; i < 4; i++) {
        const orb = this.entityBuilder.createCollectible('orb', openLane, 0.9, z + 3 - i * 2.3);
        this.collectibles.push(orb);
        this.scene.add(orb.mesh);
      }
    } else if (roll < 0.68) {
      // Pattern 3: Laser Gate (slide!) + Low Barrier (jump!) + Drone
      const g = this.entityBuilder.createObstacle('laser_gate', shuffleLanes[0], z);
      const b = this.entityBuilder.createObstacle('low_barrier', shuffleLanes[1], z - 1.5);
      const d = this.entityBuilder.createObstacle('drone', shuffleLanes[2], z - 4);
      this.obstacles.push(g, b, d);
      this.scene.add(g.mesh, b.mesh, d.mesh);

      // High jump arc orbs above the low barrier
      const jumpOrb = this.entityBuilder.createCollectible('orb', shuffleLanes[1], 2.15, z - 1.5);
      const slideOrb = this.entityBuilder.createCollectible('orb', shuffleLanes[0], 0.68, z);
      this.collectibles.push(jumpOrb, slideOrb);
      this.scene.add(jumpOrb.mesh, slideOrb.mesh);
    } else if (roll < 0.86) {
      // Pattern 4: Slalom barriers + oscillating drones
      const b1 = this.entityBuilder.createObstacle('low_barrier', shuffleLanes[0], z + 2);
      const d1 = this.entityBuilder.createObstacle('drone', shuffleLanes[1], z - 2);
      const g1 = this.entityBuilder.createObstacle('laser_gate', shuffleLanes[2], z - 5);
      this.obstacles.push(b1, d1, g1);
      this.scene.add(b1.mesh, d1.mesh, g1.mesh);

      for (let i = 0; i < 3; i++) {
        const orb = this.entityBuilder.createCollectible('orb', shuffleLanes[1], 0.9, z + 3 - i * 2.2);
        this.collectibles.push(orb);
        this.scene.add(orb.mesh);
      }
    } else {
      // Pattern 5: Omnitrix Core Power-Up + Hover-Train flank!
      const coreLane = shuffleLanes[0];
      const core = this.entityBuilder.createCollectible('core', coreLane, 1.15, z);
      this.collectibles.push(core);
      this.scene.add(core.mesh);

      const train = this.entityBuilder.createObstacle('hover_train', shuffleLanes[1], z - 2, 2.8);
      const gate = this.entityBuilder.createObstacle('laser_gate', shuffleLanes[2], z + 2);
      this.obstacles.push(train, gate);
      this.scene.add(train.mesh, gate.mesh);
    }
  }

  public startRun(): void {
    soundManager.unlock();
    soundManager.play('start');
    this.clearEntities();
    this.pointers.clear();

    this.phase = 'playing';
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

    this.jumpBuffer = 0;
    this.slideBuffer = 0;
    this.laneBuffer = 0;
    this.laneBufferTimer = 0;

    this.baseSpeed = 19.5;
    this.currentSpeed = 19.5;
    this.distance = 0;
    this.score = 0;
    this.orbs = 0;
    this.smashedCount = 0;
    this.activeForm = 'ben';
    this.formTimer = 0;
    this.hero.setForm('ben');
    this.hitstopTimer = 0;
    this.shakeIntensity = 0;

    this.hero.wrapper.position.set(0, 0, 0);
    this.populateInitialWave(-54);
    this.emitHud();
  }

  public togglePause(): void {
    this.pointers.clear();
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
    this.pointers.clear();
    this.saveRecords();
    this.phase = 'title';
    this.activeForm = 'ben';
    this.formTimer = 0;
    this.hero.setForm('ben');
    this.lane = 1;
    this.prevLane = 1;
    this.playerX = 0;
    this.playerY = 0;
    this.hero.wrapper.position.set(0, 0, 0);
    this.clearEntities();
    this.populateInitialWave(-52);
    this.emitHud();
  }

  public queueLaneChange(dir: -1 | 1): void {
    if (this.phase !== 'playing') return;
    this.laneBuffer = dir;
    this.laneBufferTimer = 0.14;
  }

  public queueJump(): void {
    if (this.phase === 'title' || this.phase === 'gameover') {
      this.startRun();
      return;
    }
    if (this.phase !== 'playing') return;
    this.jumpBuffer = 0.15;
  }

  public queueSlide(): void {
    if (this.phase !== 'playing') return;
    this.slideBuffer = 0.15;
  }

  private triggerTransform(): void {
    const nextForm: HeroForm =
      this.activeForm === 'xlr8'
        ? 'diamondhead'
        : this.activeForm === 'diamondhead'
          ? 'xlr8'
          : Math.random() < 0.5
            ? 'xlr8'
            : 'diamondhead';

    this.activeForm = nextForm;
    this.formTimer = FORM_DURATION;
    this.hero.setForm(nextForm);
    this.squashY = 1.28;
    this.shakeIntensity = 0.18;
    soundManager.play('transform');
    this.particles.spawn(
      this.playerX,
      this.playerY + 1.1,
      0,
      nextForm === 'xlr8' ? 0x38bdf8 : 0x2dd4bf,
      24,
      10
    );
    this.emitHud();
  }

  private revertToBen(wasShieldBreak = false): void {
    this.activeForm = 'ben';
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

  private dispatchSwipe(dx: number, dy: number): void {
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);
    if (absX > absY) {
      this.queueLaneChange(dx < 0 ? -1 : 1);
    } else {
      if (dy < 0) this.queueJump();
      else this.queueSlide();
    }
  }

  private handlePointerDown = (e: PointerEvent): void => {
    soundManager.unlock();
    const target = e.target as HTMLElement | null;
    if (target && target.closest('button')) return;
    if (this.phase !== 'playing') return;

    this.pointers.set(e.pointerId, {
      x: e.clientX,
      y: e.clientY,
      triggered: false,
    });
  };

  private handlePointerMove = (e: PointerEvent): void => {
    if (this.phase !== 'playing') return;
    const entry = this.pointers.get(e.pointerId);
    if (!entry || entry.triggered) return;

    const dx = e.clientX - entry.x;
    const dy = e.clientY - entry.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;

    entry.triggered = true;
    this.dispatchSwipe(dx, dy);
  };

  private handlePointerEnd = (e: PointerEvent): void => {
    const entry = this.pointers.get(e.pointerId);
    if (!entry) return;
    this.pointers.delete(e.pointerId);

    // Also catch rapid flicks that lift before pointermove passes threshold
    if (this.phase === 'playing' && !entry.triggered && e.type === 'pointerup') {
      const dx = e.clientX - entry.x;
      const dy = e.clientY - entry.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) >= 16) {
        this.dispatchSwipe(dx, dy);
      }
    }
  };

  private handleTouchMovePrevent = (e: TouchEvent): void => {
    if (this.phase === 'playing') {
      e.preventDefault();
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
    this.pointers.clear();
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
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('blur', this.handleBlur);
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
    window.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerEnd);
    window.addEventListener('pointercancel', this.handlePointerEnd);
    this.renderer.domElement.addEventListener('touchmove', this.handleTouchMovePrevent, {
      passive: false,
    });
  }

  private unbindEvents(): void {
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('blur', this.handleBlur);
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    window.removeEventListener('pointerdown', this.handlePointerDown);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerEnd);
    window.removeEventListener('pointercancel', this.handlePointerEnd);
    this.renderer.domElement.removeEventListener('touchmove', this.handleTouchMovePrevent);
  }

  private emitHud(): void {
    this.onHudUpdate({
      phase: this.phase,
      score: Math.floor(this.score),
      distance: Math.floor(this.distance),
      orbs: this.orbs,
      bestScore: Math.floor(this.bestScore),
      bestDistance: Math.floor(this.bestDistance),
      form: this.activeForm,
      formTimer: this.formTimer,
      formDuration: FORM_DURATION,
      speedKmh: Math.round(this.currentSpeed * 3.6),
      smashedCount: this.smashedCount,
    });
  }

  private updatePlaying(dt: number, elapsed: number): void {
    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
      return;
    }

    // Alien transformation timer
    if (this.activeForm !== 'ben') {
      this.formTimer -= dt;
      if (this.formTimer <= 0) {
        this.revertToBen(false);
      }
    }

    // Smooth difficulty speed ramp
    const rampSpeed = Math.min(39, 19.5 + this.distance * 0.016);
    const formBoost = this.activeForm === 'xlr8' ? 1.42 : this.activeForm === 'diamondhead' ? 1.12 : 1.0;
    this.baseSpeed = rampSpeed;
    this.currentSpeed = THREE.MathUtils.damp(this.currentSpeed, rampSpeed * formBoost, 5, dt);

    const stepZ = this.currentSpeed * dt;
    this.distance += stepZ;
    this.score += stepZ * (this.activeForm === 'ben' ? 1.5 : 2.5);

    if (this.score > this.bestScore) this.bestScore = this.score;
    if (this.distance > this.bestDistance) this.bestDistance = this.distance;

    if (this.sideBounceCooldown > 0) {
      this.sideBounceCooldown = Math.max(0, this.sideBounceCooldown - dt);
    }

    // Process buffered lane change
    if (this.laneBufferTimer > 0) {
      this.laneBufferTimer -= dt;
      const targetLane = this.lane + this.laneBuffer;
      if (targetLane >= 0 && targetLane <= 2) {
        this.prevLane = this.lane;
        this.lane = targetLane;
        this.leanX = this.laneBuffer * 0.34;
        this.laneBufferTimer = 0;
        soundManager.play('lane');
      } else {
        this.laneBufferTimer = 0;
      }
    }

    // Exponential lane damping
    const targetX = LANE_X[this.lane];
    this.playerX = THREE.MathUtils.damp(this.playerX, targetX, 17, dt);
    this.leanX = THREE.MathUtils.damp(this.leanX, (this.playerX - targetX) * 0.25, 14, dt);

    // Determine ground height beneath player (supporting train roofs & ramps seamlessly)
    let supportY = 0;
    let onRampNow = false;
    for (let i = 0; i < this.obstacles.length; i++) {
      const o = this.obstacles[i];
      if (o.smashed) continue;
      if (Math.abs(this.playerX - o.x) < o.halfW + 0.16) {
        if (o.kind === 'hover_train' && Math.abs(o.z) < o.halfZ + 0.45) {
          if (this.playerY >= 2.2) {
            supportY = Math.max(supportY, o.maxY);
          }
        } else if (o.kind === 'ramp' && Math.abs(o.z) < o.halfZ + 0.45) {
          const t = THREE.MathUtils.clamp((o.halfZ - o.z) / (o.halfZ * 2), 0, 1);
          const rampH = t * 3.05;
          if (this.playerY >= rampH - 1.1) {
            supportY = Math.max(supportY, rampH);
            onRampNow = true;
          }
        }
      }
    }
    this.groundY = supportY;

    // Coyote time & jump buffer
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
        this.slideTimer = 0.65;
        this.slideBuffer = 0;
        soundManager.play('slide');
      } else {
        // Fast-fall slam
        this.velY = Math.min(this.velY, -25);
        this.slideTimer = 0.48;
        this.slideBuffer = 0;
        soundManager.play('slide');
      }
    }

    if (this.slideTimer > 0) {
      this.slideTimer = Math.max(0, this.slideTimer - dt);
    }

    // Vertical gravity integration
    this.velY -= 38 * dt;
    this.playerY += this.velY * dt;

    if (this.playerY <= this.groundY || (onRampNow && this.velY <= 2 && this.playerY < this.groundY + 0.35)) {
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

    this.squashY = THREE.MathUtils.damp(this.squashY, 1, 14, dt);
    this.hero.wrapper.position.set(this.playerX, this.playerY, 0);

    // Scroll track chunks infinitely
    for (let i = 0; i < this.chunks.length; i++) {
      const c = this.chunks[i];
      c.z += stepZ;
      if (c.z > CHUNK_LEN * 1.2) {
        c.z -= NUM_CHUNKS * CHUNK_LEN;
      }
      c.group.position.z = c.z;
    }

    // Advance spawn frontier & generate new waves
    this.nextSpawnZ += stepZ;
    while (this.nextSpawnZ > -165) {
      this.spawnWave(this.nextSpawnZ);
      const spacing = Math.max(22, 28 - (this.baseSpeed - 19) * 0.24);
      this.nextSpawnZ -= spacing;
    }

    // Player collision bounds
    const isSliding = this.slideTimer > 0 && this.isGrounded;
    const playerMinY = this.playerY;
    const playerMaxY = this.playerY + (isSliding ? 0.80 : 1.72);
    const playerHalfW = 0.36;
    const playerHalfZ = 0.36;

    // Update obstacles & test swept collisions (prevents high-speed tunneling!)
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const o = this.obstacles[i];
      const prevZ = o.z;
      o.z += stepZ + o.speedOffset * dt;
      o.mesh.position.z = o.z;

      if (o.kind === 'drone') {
        const hover = Math.sin(elapsed * 4.2 + o.id) * 0.14;
        o.mesh.position.y = hover;
        o.minY = 0.94 + hover;
        o.maxY = 2.02 + hover;
        if (o.rotorA) o.rotorA.rotation.y += dt * 22;
        if (o.rotorB) o.rotorB.rotation.y -= dt * 22;
      } else if (o.kind === 'laser_gate' && o.beamMesh) {
        const pulse = 1 + Math.sin(elapsed * 16 + o.id) * 0.18;
        o.beamMesh.scale.set(pulse, 1, pulse);
      }

      if (o.z > 20) {
        this.scene.remove(o.mesh);
        this.obstacles.splice(i, 1);
        continue;
      }

      if (o.smashed || o.kind === 'ramp') continue;

      // Swept Z-interval overlap check (no tunneling at any speed)
      const overlapX = Math.abs(this.playerX - o.x) < playerHalfW + o.halfW;
      const overlapZ = o.z + o.halfZ >= -playerHalfZ && prevZ - o.halfZ <= playerHalfZ;
      const overlapY = playerMaxY > o.minY + 0.06 && playerMinY < o.maxY - 0.12;

      if (overlapX && overlapZ && overlapY) {
        // Diamondhead smashes straight through barriers, laser gates, and drones
        if (this.activeForm === 'diamondhead' && o.kind !== 'hover_train') {
          o.smashed = true;
          this.scene.remove(o.mesh);
          this.smashedCount += 1;
          this.score += 200;
          this.hitstopTimer = 0.04;
          this.shakeIntensity = 0.28;
          soundManager.play('smash');
          this.particles.spawn(o.x, Math.max(0.8, o.minY + 0.5), o.z, 0x2dd4bf, 22, 11);
          this.emitHud();
          continue;
        }

        // Side-glance bounce if switching sideways into the flank of an active Hover-Train
        if (
          o.kind === 'hover_train' &&
          this.sideBounceCooldown <= 0 &&
          this.lane !== this.prevLane &&
          prevZ + o.halfZ > playerHalfZ + 0.45 &&
          Math.abs(this.playerX - LANE_X[this.lane]) > 0.28
        ) {
          this.lane = this.prevLane;
          this.sideBounceCooldown = 0.25;
          this.shakeIntensity = 0.26;
          soundManager.play('smash');
          this.particles.spawn(this.playerX, this.playerY + 1.0, 0, 0xfacc15, 10, 6);
          continue;
        }

        // XLR8 or Diamondhead hitting a train absorbs impact as a shield!
        if (this.activeForm !== 'ben') {
          o.smashed = true;
          if (o.kind !== 'hover_train') this.scene.remove(o.mesh);
          this.revertToBen(true);
          continue;
        }

        // Game Over crash!
        this.triggerCrash();
        return;
      }
    }

    // Update collectibles & magnet pull with swept Z check
    const magnetRange = this.activeForm === 'xlr8' ? 4.4 : 1.45;
    for (let i = this.collectibles.length - 1; i >= 0; i--) {
      const c = this.collectibles[i];
      const prevZ = c.z;
      c.z += stepZ;

      if (c.kind === 'orb' && Math.abs(c.z) < 4.5 && Math.abs(this.playerX - c.x) < magnetRange) {
        c.x = THREE.MathUtils.damp(c.x, this.playerX, 14, dt);
        c.y = THREE.MathUtils.damp(c.y, this.playerY + 1.0, 14, dt);
        c.z = THREE.MathUtils.damp(c.z, 0, 14, dt);
      }

      c.mesh.position.set(c.x, c.y + Math.sin(elapsed * 4 + c.id) * 0.1, c.z);
      c.mesh.rotation.y += dt * (c.kind === 'core' ? 2.8 : 3.4);

      if (c.z > 16) {
        this.scene.remove(c.mesh);
        this.collectibles.splice(i, 1);
        continue;
      }

      const dx = Math.abs(this.playerX - c.x);
      const dy = Math.abs(this.playerY + 0.9 - c.y);
      const sweptZ = c.z + 0.65 >= -playerHalfZ && prevZ - 0.65 <= playerHalfZ;
      if (dx < 0.9 && dy < 1.2 && sweptZ) {
        this.scene.remove(c.mesh);
        this.collectibles.splice(i, 1);

        if (c.kind === 'orb') {
          this.orbs += 1;
          this.score += 25;
          soundManager.play('orb');
          this.particles.spawn(c.x, c.y, c.z, 0x65ff2e, 8, 5.5);
        } else {
          this.score += 150;
          this.triggerTransform();
        }
      }
    }

    // Hero animation & XLR8 trail sparks
    this.hero.updateAnimation(
      dt,
      elapsed,
      this.currentSpeed,
      this.isGrounded,
      isSliding,
      false,
      this.squashY,
      this.leanX
    );

    if (this.activeForm === 'xlr8' && Math.random() < dt * 28) {
      this.particles.spawn(this.playerX, this.playerY + 0.45, 0.5, 0x38bdf8, 2, 3.5);
    }

    // Dynamic chase camera + speed FOV widening + decaying shake
    const targetFov = this.activeForm === 'xlr8' ? 72 : 60 + (this.currentSpeed - 19) * 0.42;
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 6, dt);
      this.camera.updateProjectionMatrix();
    }

    this.shakeIntensity = Math.max(0, this.shakeIntensity - dt * 1.3);
    const sx = (Math.random() - 0.5) * this.shakeIntensity;
    const sy = (Math.random() - 0.5) * this.shakeIntensity;

    _camTarget.set(this.playerX * 0.58 + sx, 4.35 + this.playerY * 0.72 + sy, 7.1);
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
    this.hitstopTimer = 0.06;
    this.shakeIntensity = 0.55;
    soundManager.play('crash');
    this.particles.spawn(this.playerX, this.playerY + 1.0, 0, 0xef4444, 28, 12);
    this.saveRecords();
    this.emitHud();
  }

  private updateTitleCamera(dt: number, elapsed: number): void {
    // Atmospheric live-world hero orbit pan on Title Screen
    this.hero.updateAnimation(dt, elapsed, 10, true, false, true, 1, 0);
    const panX = Math.sin(elapsed * 0.45) * 2.2;
    const panZ = 4.6 + Math.cos(elapsed * 0.35) * 0.6;
    _camTarget.set(panX, 2.35, panZ);
    this.camera.position.lerp(_camTarget, 1 - Math.exp(-4 * dt));
    _lookTarget.set(0, 1.35, -1.5);
    this.camera.lookAt(_lookTarget);

    if (Math.abs(this.camera.fov - 56) > 0.05) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, 56, 5, dt);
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
    this.clearEntities();
    this.disposeChunks();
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
