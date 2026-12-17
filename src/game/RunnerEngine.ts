import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { soundManager } from './audio';
import { createHeroSuite, DeathCause, DeathVariant, HeroForm, HeroSuite } from './characterModels';
import { createMaterialLibrary, GameMaterialLibrary } from './materials';
import {
  BoosterKind,
  COSMETIC_CATALOG,
  DISTANCE_BONUS_COINS_PER_STEP,
  DISTANCE_BONUS_STEP_METERS,
  EquippedCosmetics,
  getPowerUpDuration,
  getTabId,
  getTodayDateKey,
  isRunSettled,
  PendingRunCheckpoint,
  PowerUpUpgradeKind,
  savePendingRun,
  clearPendingRun,
} from './progression';
import { GraphicsQuality, loadSettings } from './settings';
import { safeGetItem, safeSetItem } from './storage';
import {
  ActiveCollectible,
  ActiveObstacle,
  BossKind,
  CHUNK_LEN,
  CollectibleKind,
  createLobbySlidingDoors,
  createParticleBurstPool,
  createSentryBossRig,
  createSpeedLinePool,
  createSubwayStationLobby,
  createTrackChunks,
  createWeatherPool,
  LANE_X,
  NUM_CHUNKS,
  ObstacleKind,
  ParticleBurstPool,
  SentryBossRig,
  SpeedLinePool,
  TrackChunk,
  TRAIN_VARIANTS,
  TrainVariant,
  WeatherPool,
  WorldEntityBuilder,
} from './worldBuilder';
import {
  buildWaveSpecs,
  createMulberry32,
  getCandidatePatterns,
  getWaveZBounds,
  hashSeed,
  pickNonRepeatingPattern,
  shuffleLanesInto,
  WAVE_TUNING,
} from './waveGenerator';

export type GamePhase =
  | 'title'
  | 'countdown'
  | 'playing'
  | 'dying'
  | 'paused'
  | 'revivePrompt'
  | 'gameover';
export type PowerUpKind =
  | 'jetpack'
  | 'magnet'
  | 'multiplier'
  | 'shield'
  | 'jump_shoes'
  | 'time_slow'
  | 'hoverboard'
  | 'laser_blaster';

export interface RunCompletionSummary {
  runId?: string;
  coinsEarned: number;
  distanceBonusCoins: number;
  orbs: number;
  distance: number;
  score: number;
  pickups: number;
  smashedCount: number;
  nearMissesCount: number;
  maxCombo: number;
  slidesCount: number;
  distanceAsXlr8: number;
  orbsAsHeatblast: number;
  sentryBossesDefeated: number;
  hero: HeroForm;
  aborted?: boolean;
  dailyChallenge?: boolean;
  dailyChallengeDate?: string;
}

export interface HudNotice {
  text: string;
  accent: string;
  id: number;
}

export interface StyleCallout {
  label: string;
  points: number;
  accent: string;
  id: number;
}

export interface EngineDebugStats {
  fps: number;
  frameTimeMs: number;
  avgFrameMs: number;
  effectiveQuality: 'high' | 'low';
  dpr: number;
  drawCalls: number;
  triangles: number;
  phase: GamePhase;
}

export interface HudSnapshot {
  phase: GamePhase;
  score: number;
  distance: number;
  orbs: number;
  coinsEarned: number;
  distanceBonusCoins: number;
  bestScore: number;
  bestDistance: number;
  isNewBest: boolean;
  form: HeroForm;
  formTimer: number;
  formDuration: number;
  formPermanent: boolean;
  ghostPhaseActive: boolean;
  ghostPhaseTimer: number;
  ghostPhaseDuration: number;
  ghostPhaseCooldown: number;
  ghostPhaseCooldownDuration: number;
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
  jumpShoesTimer: number;
  jumpShoesDuration: number;
  timeSlowTimer: number;
  timeSlowDuration: number;
  hoverboardTimer: number;
  hoverboardDuration: number;
  laserBlasterTimer: number;
  laserBlasterDuration: number;
  turboTimer: number;
  turboDuration: number;
  scoreMultiplier: number;
  comboCount: number;
  comboMultiplier: number;
  closeCall: { id: number } | null;
  styleCallout: StyleCallout | null;
  recentPickup: { kind: PowerUpKind; id: number; extended?: boolean } | null;
  hudNotice: HudNotice | null;
  revivesUsed: number;
  reviveCost: number;
  reviveTimer: number;
  reviveDuration: number;
  revivePaused: boolean;
  countdownText: string;
  trainWarningLane: number | null;
  bossActive: boolean;
  bossKind: BossKind;
  bossName: string;
  bossWarningLanes: [boolean, boolean, boolean];
  bossFiring: boolean;
  surgeCharge: number;
  surgeActive: boolean;
  surgeTimer: number;
  surgeDuration: number;
  zoneIndex: number;
  zoneLabel: string;
  dailyChallenge: boolean;
  dailyChallengeDate: string;
}

export const TUNING = {
  HIGH_SCORE_KEY: 'ben10run_best_score',
  HIGH_DIST_KEY: 'ben10run_best_dist',
  FORM_DURATION: 9.0,
  FORM_REVERT_INVULN_DURATION: 0.75,
  GHOSTFREAK_PHASE_DURATION: 1.5,
  GHOSTFREAK_PHASE_COOLDOWN: 6.5,
  DEFAULT_JETPACK_DURATION: 6.5,
  DEFAULT_MAGNET_DURATION: 8.0,
  DEFAULT_MULTIPLIER_DURATION: 9.0,
  DEFAULT_SHIELD_DURATION: 14.0,
  DEFAULT_JUMP_SHOES_DURATION: 9.5,
  DEFAULT_TIME_SLOW_DURATION: 7.0,
  DEFAULT_HOVERBOARD_DURATION: 10.0,
  DEFAULT_LASER_BLASTER_DURATION: 8.0,
  BASE_START_SPEED: 19.5,
  MAX_RAMP_SPEED: 39.0,
  SPEED_RAMP_PER_METER: 0.016,
  WAVE_MIN_GAP: 25,
  WAVE_SPEED_GAP_MULT: 1.15,
  EASY_MAX_DIST: 200,
  MID_MAX_DIST: 600,
  HIGH_WEIGHT_DIST: 1200,
  ORB_RUSH_INTERVAL_DIST: 1000,
  ORB_RUSH_DURATION: 5.0,
  ORB_RUSH_ROW_STEP: 4.5,
  NEAR_MISS_HORIZ_MARGIN: 0.35,
  NEAR_MISS_VERT_MARGIN: 0.25,
  NEAR_MISS_POINTS: 50,
  NEAR_MISS_POPUP_DURATION: 0.95,
  COMBO_WINDOW: 1.2,
  COMBO_TIER2_COUNT: 10,
  COMBO_TIER3_COUNT: 25,
  ORB_BASE_SCORE: 25,
  MAX_REVIVES_PER_RUN: 3,
  REVIVE_COSTS: [50, 100, 200] as readonly number[],
  REVIVE_COUNTDOWN_SEC: 5.0,
  REVIVE_CLEAR_METERS: 40,
  REVIVE_INVULN_DURATION: 2.5,
  REVIVE_SLOW_DURATION: 2.0,
  REVIVE_SPEED_MULT: 0.85,
  DEATH_ANIM_DURATION: 1.26,
  ZONE_INTERVAL_METERS: 500,
  ZONE_TRANSITION_SEC: 2.0,
  AUTO_QUALITY_WINDOW_SEC: 3.0, // Lobby FPS sampling duration before Auto mode evaluates Low quality
  AUTO_QUALITY_MIN_FPS: 45, // Switch Auto -> Low if average lobby FPS drops below this
  REDUCED_MOTION_SHAKE_MULT: 0.15, // Camera shake multiplier when prefers-reduced-motion is enabled
  REDUCED_MOTION_PAN_SPEED: 0.14, // Slower lobby camera pan speed under prefers-reduced-motion
  REDUCED_MOTION_PAN_AMP: 0.35, // Softer lobby camera pan amplitude under prefers-reduced-motion
  MOVING_TRAIN_WARN_SEC: 1.35, // Advance visual/horn warning before oncoming express reaches player
  SENTRY_BOSS_INTERVAL_DIST: 1500, // Distance interval between Sentry Drone Boss salvos
  SENTRY_BOSS_SALVOS: 3, // Number of laser sweeps per Sentry Boss encounter
  SENTRY_BOSS_WARN_SEC: 0.8, // Telegraph duration before each boss laser salvo fires
  SENTRY_BOSS_FIRE_SEC: 0.6, // Active laser firing window per salvo
  SENTRY_BOSS_COOLDOWN_SEC: 0.45, // Recovery pause between boss salvos
  SENTRY_BOSS_SCORE: 500, // Score bonus for surviving a Sentry Boss wave
  SENTRY_BOSS_COINS: 25, // Orb Coin bonus for surviving a Sentry Boss wave
  HEATBLAST_FIRE_TRAIL: true, // Passive: Heatblast burns nearby drones with flame aura
  FOURARMS_TRAIN_SMASH: true, // Passive: Four Arms can smash 1 moving train per transformation
  XLR8_DODGE_SLOWMO: true, // Passive: XLR8 triggers brief slow-mo on close-call dodges
  XLR8_SLOWMO_DURATION: 0.3, // Slow-mo duration (seconds) after XLR8 near-miss
  XLR8_SLOWMO_TIME_SCALE: 0.55, // Simulation time scale during XLR8 dodge slow-mo
  SURGE_DURATION: 2.8, // Omnitrix Surge Overdrive active duration (brief speed + orb pull burst)
  SIDE_DIZZY_DURATION: 1.65, // Head-spinning dizzy stumble duration after side-glancing a train or ramp
  SIDE_DIZZY_SPEED_MULT: 0.84, // Temporary stumble speed multiplier while dizzy
} as const;

interface ZonePalette {
  label: string;
  noticeHex: string;
  sky: THREE.Color;
  hemiSky: THREE.Color;
  hemiGround: THREE.Color;
  building: THREE.Color;
  roof: THREE.Color;
  accentColor: THREE.Color;
  accentEmissive: THREE.Color;
}

const ZONE_PALETTES: readonly ZonePalette[] = [
  {
    label: 'BELLWOOD CENTRAL',
    noticeHex: '#4ade80',
    sky: new THREE.Color(0x0b1623),
    hemiSky: new THREE.Color(0x7dd3fc),
    hemiGround: new THREE.Color(0x102418),
    building: new THREE.Color(0xffffff),
    roof: new THREE.Color(0x16212e),
    accentColor: new THREE.Color(0x65ff2e),
    accentEmissive: new THREE.Color(0x39e600),
  },
  {
    label: 'NEON INDUSTRIAL',
    noticeHex: '#38bdf8',
    sky: new THREE.Color(0x160d29),
    hemiSky: new THREE.Color(0xc084fc),
    hemiGround: new THREE.Color(0x12192c),
    building: new THREE.Color(0xd8b4fe),
    roof: new THREE.Color(0x251a3a),
    accentColor: new THREE.Color(0x38bdf8),
    accentEmissive: new THREE.Color(0x06b6d4),
  },
  {
    label: 'SUNSET OVERPASS',
    noticeHex: '#fb923c',
    sky: new THREE.Color(0x2a141c),
    hemiSky: new THREE.Color(0xfb923c),
    hemiGround: new THREE.Color(0x221614),
    building: new THREE.Color(0xfed7aa),
    roof: new THREE.Color(0x2e1f27),
    accentColor: new THREE.Color(0xfacc15),
    accentEmissive: new THREE.Color(0xf59e0b),
  },
  {
    label: 'NIGHT TUNNEL',
    noticeHex: '#818cf8',
    sky: new THREE.Color(0x040714),
    hemiSky: new THREE.Color(0x6366f1),
    hemiGround: new THREE.Color(0x090d1a),
    building: new THREE.Color(0x94a3b8),
    roof: new THREE.Color(0x0b1020),
    accentColor: new THREE.Color(0x34d399),
    accentEmissive: new THREE.Color(0x10b981),
  },
  {
    label: 'STORM SECTOR',
    noticeHex: '#38bdf8',
    sky: new THREE.Color(0x0a1926),
    hemiSky: new THREE.Color(0x7dd3fc),
    hemiGround: new THREE.Color(0x0f1f2b),
    building: new THREE.Color(0xcbd5e1),
    roof: new THREE.Color(0x132230),
    accentColor: new THREE.Color(0x38bdf8),
    accentEmissive: new THREE.Color(0x0284c7),
  },
];

const BOSS_ROTATION: readonly { kind: BossKind; name: string; accent: string }[] = [
  { kind: 'sentry', name: 'SENTRY DRONE', accent: '#ef4444' },
  { kind: 'vilgax', name: 'VILGAX DREADNOUGHT', accent: '#f97316' },
  { kind: 'kevin11', name: 'KEVIN 11 AMALGAM', accent: '#a855f7' },
  { kind: 'hex', name: 'HEX ARCANE', accent: '#e879f9' },
];

const HIGH_SCORE_KEY = TUNING.HIGH_SCORE_KEY;
const HIGH_DIST_KEY = TUNING.HIGH_DIST_KEY;
const FORM_DURATION = TUNING.FORM_DURATION;
const DEFAULT_JETPACK_DURATION = TUNING.DEFAULT_JETPACK_DURATION;
const DEFAULT_MAGNET_DURATION = TUNING.DEFAULT_MAGNET_DURATION;
const DEFAULT_MULTIPLIER_DURATION = TUNING.DEFAULT_MULTIPLIER_DURATION;
const DEFAULT_SHIELD_DURATION = TUNING.DEFAULT_SHIELD_DURATION;
const DEFAULT_JUMP_SHOES_DURATION = TUNING.DEFAULT_JUMP_SHOES_DURATION;
const DEFAULT_TIME_SLOW_DURATION = TUNING.DEFAULT_TIME_SLOW_DURATION;
const DEFAULT_HOVERBOARD_DURATION = TUNING.DEFAULT_HOVERBOARD_DURATION;
const DEFAULT_LASER_BLASTER_DURATION = TUNING.DEFAULT_LASER_BLASTER_DURATION;

// Pre-allocated scratch helpers (zero per-frame GC)
const _camTarget = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();
const _beamStart = new THREE.Vector3();
const _beamEnd = new THREE.Vector3();
const _blasterMountScratch = { x: 0.48, y: 1.46, z: -0.44 };

const MAX_PHYSICS_SUBSTEPS = 4;
const SUBSTEP_SINGLE_TOLERANCE = 1.1;

export function computePhysicsSubsteps(
  dt: number,
  maxSubstepDt = 1 / 60
): { count: number; stepDt: number } {
  if (!Number.isFinite(dt) || dt <= 0) {
    return { count: 0, stepDt: 0 };
  }
  const safeMax = maxSubstepDt > 0 ? maxSubstepDt : 1 / 60;
  if (dt <= safeMax * SUBSTEP_SINGLE_TOLERANCE) {
    return { count: 1, stepDt: dt };
  }
  const count = Math.min(MAX_PHYSICS_SUBSTEPS, Math.max(1, Math.ceil(dt / safeMax - 1e-6)));
  return { count, stepDt: dt / count };
}

export function computeSweptXOverlap(
  prevPlayerX: number,
  playerX: number,
  playerHalfW: number,
  obsX: number,
  obsHalfW: number
): boolean {
  const sweepMinX = Math.min(prevPlayerX, playerX) - playerHalfW;
  const sweepMaxX = Math.max(prevPlayerX, playerX) + playerHalfW;
  return sweepMaxX > obsX - obsHalfW && sweepMinX < obsX + obsHalfW;
}

export function computeSweptZOverlap(
  prevZ: number,
  z: number,
  obsHalfZ: number,
  playerHalfZ: number
): boolean {
  const sweepMinZ = Math.min(prevZ, z) - obsHalfZ;
  const sweepMaxZ = Math.max(prevZ, z) + obsHalfZ;
  return sweepMaxZ >= -playerHalfZ && sweepMinZ <= playerHalfZ;
}

export function resolveSidePushDir(
  prevPlayerX: number,
  playerX: number,
  obsX: number
): -1 | 1 {
  if (playerX > prevPlayerX && prevPlayerX < obsX) return -1;
  if (playerX < prevPlayerX && prevPlayerX > obsX) return 1;
  return playerX < obsX ? -1 : 1;
}

export class RunnerEngine {
  private container: HTMLElement;
  private onHudUpdate: (snapshot: HudSnapshot) => void;
  private onRunComplete?: (summary: RunCompletionSummary) => void;
  private onBoostersConsumed?: (used: BoosterKind[]) => void;
  private onPlayerAction?: (action: 'lane' | 'jump' | 'slide') => void;
  private onAutoQualitySwitch?: () => void;
  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private keyLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private rimLight!: THREE.DirectionalLight;
  private heroLight!: THREE.PointLight;
  private envTexture: THREE.Texture | null = null;
  private fog!: THREE.FogExp2;
  private currentZoneIndex = 0;
  private zoneLerpRemaining = 0;
  private isSoftwareGl = false;
  private quality: GraphicsQuality = 'auto';
  private effectiveQuality: 'high' | 'low' = 'high';
  private bootAntialias = true;
  private autoProbeDone = false;
  private autoProbeTime = 0;
  private autoProbeFrames = 0;
  private reducedMotion = false;
  private reducedMotionQuery: MediaQueryList | null = null;
  private swipeEnabled = true;
  private colorblindMode = false;

  private mats!: GameMaterialLibrary;
  private hero!: HeroSuite;
  private chunks: TrackChunk[] = [];
  private disposeChunks: () => void = () => {};
  private stationLobby!: { group: THREE.Group; update: (elapsed: number) => void; dispose: () => void };
  private lobbyTrains: ActiveObstacle[] = [];
  private lobbyShuttleTrain: ActiveObstacle | null = null;
  private lobbyShuttleDoors: ReturnType<typeof createLobbySlidingDoors> | null = null;
  private entityBuilder!: WorldEntityBuilder;
  private particles!: ParticleBurstPool;
  private speedLines!: SpeedLinePool;
  private weatherPool!: WeatherPool;
  private bossRig!: SentryBossRig;
  private blasterBeamRig!: {
    group: THREE.Group;
    leftBeam: THREE.Group;
    rightBeam: THREE.Group;
    impactOrb: THREE.Mesh;
    impactRing: THREE.Mesh;
    outerMat: THREE.MeshBasicMaterial;
    coreMat: THREE.MeshBasicMaterial;
    ringMat: THREE.MeshBasicMaterial;
    dispose: () => void;
  };

  private obstacles: ActiveObstacle[] = [];
  private collectibles: ActiveCollectible[] = [];

  private phase: GamePhase = 'title';
  private uiBlocked = false;
  private rafId = 0;
  private timerId = 0;
  private pendingSync: WebGLSync | null = null;
  private clock = new THREE.Clock();
  private disposed = false;
  private contextLost = false;
  private lastViewportW = 0;
  private lastViewportH = 0;
  private lastPixelRatio = 0;

  // Player kinematics
  private lane = 1; // 0 = left, 1 = center, 2 = right
  private prevLane = 1;
  private playerX = 0;
  private playerY = 0;
  private velY = 0;
  private groundY = 0;
  private isGrounded = true;
  private coyoteTimer = 0;
  private airJumpsRemaining = 0;
  private minAirJumpDelay = 0;
  private doubleJumpSpinTimer = 0;
  private slideTimer = 0;
  private fastFallActive = false;
  private fastFallLandTimer = 0;
  private squashY = 1;
  private leanX = 0;
  private flightCamRoll = 0;
  private slideCamDip = 0;
  private sideBounceCooldown = 0;
  private dizzyTimer = 0;
  private dizzyDir: -1 | 1 = 1;
  private invulnTimer = 0;
  private rampGraceTimer = 0;
  private rampGraceLane = -1;

  // Input buffer & multi-tap lane queue
  private jumpBuffer = 0;
  private slideBuffer = 0;
  private inputBufferSec = 0.16;
  private swipeThreshold = 24;
  private laneQueue: (-1 | 1)[] = [];
  private laneBufferTimer = 0;

  // Touch / pointer swipe state
  private swipePointerId: number | null = null;
  private swipeStartX = 0;
  private swipeStartY = 0;
  private swipeConsumed = false;

  // Run progression & power-up
  private runId = '';
  private checkpointAccum = 0;
  private isDailyChallenge = false;
  private dailyChallengeDate = '';
  private runRng: () => number = Math.random;
  private baseSpeed: number = TUNING.BASE_START_SPEED;
  private currentSpeed: number = TUNING.BASE_START_SPEED;
  private distance = 0;
  private score = 0;
  private orbs = 0;
  private coinsEarned = 0;
  private pickupsCount = 0;
  private smashedCount = 0;
  private nearMissesCount = 0;
  private maxCombo = 0;
  private slidesCount = 0;
  private distanceAsXlr8 = 0;
  private orbsAsHeatblast = 0;
  private sentryBossesDefeated = 0;
  private bestScore = 0;
  private bestScoreAtRunStart = 0;
  private bestDistance = 0;
  private bestDistanceAtRunStart = 0;
  private blurredDuringCountdown = false;
  private runRecorded = false;
  private lastPatternA = -1;
  private lastPatternB = -1;
  private laneScratch: [number, number, number] = [0, 1, 2];
  private nextBossDist = TUNING.SENTRY_BOSS_INTERVAL_DIST;
  private bossActive = false;
  private bossEncounterCount = 0;
  private bossKind: BossKind = 'sentry';
  private bossName = 'SENTRY DRONE';
  private bossPhase: 'idle' | 'warn' | 'fire' | 'cooldown' = 'idle';
  private bossPhaseTimer = 0;
  private bossSalvosRemaining = 0;
  private bossWarningLanes: [boolean, boolean, boolean] = [false, false, false];
  private trainWarningLane: number | null = null;
  private lastHornElapsed = -10;
  private fourArmsTrainSmashUsed = false;
  private slowMoTimer = 0;
  private equippedTrailColor = 0x65ff2e;
  private equippedHeroSkinHex = 0x22c55e;

  private equippedHero: HeroForm = 'ben';
  private activeForm: HeroForm = 'ben';
  private previewForm: HeroForm = 'ben';
  private formTimer = 0;
  private formPermanent = false;
  private glitchShiftActive = false;
  private ghostPhaseTimer = 0;
  private ghostPhaseCooldown = 0;

  private upgradeLevels: Record<PowerUpUpgradeKind, number> = {
    jetpack: 0,
    magnet: 0,
    multiplier: 0,
    shield: 0,
    jump_shoes: 0,
    time_slow: 0,
    hoverboard: 0,
    laser_blaster: 0,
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
  private jumpShoesTimer = 0;
  private timeSlowTimer = 0;
  private hoverboardTimer = 0;
  private laserBlasterTimer = 0;
  private blasterFireTimer = 0;
  private blasterRecoil = 0;
  private blasterBeamTimer = 0;
  private blasterTargetX = 0;
  private blasterTargetY = 1.1;
  private blasterTargetZ = -16;
  private blasterImpactX = 0;
  private blasterImpactY = 1.1;
  private blasterImpactZ = -14;
  private turboTimer = 0;
  private surgeCharge = 0;
  private surgeTimer = 0;
  private jetpackDuration: number = DEFAULT_JETPACK_DURATION;
  private magnetDuration: number = DEFAULT_MAGNET_DURATION;
  private multiplierDuration: number = DEFAULT_MULTIPLIER_DURATION;
  private shieldDuration: number = DEFAULT_SHIELD_DURATION;
  private jumpShoesDuration: number = DEFAULT_JUMP_SHOES_DURATION;
  private timeSlowDuration: number = DEFAULT_TIME_SLOW_DURATION;
  private hoverboardDuration: number = DEFAULT_HOVERBOARD_DURATION;
  private laserBlasterDuration: number = DEFAULT_LASER_BLASTER_DURATION;
  private postJetpackGrace = 0;
  private jetpackOrbAccum = 0;
  private nextOrbRushDist = TUNING.ORB_RUSH_INTERVAL_DIST;
  private orbRushTimer = 0;
  private orbRushSpawnAccum = 0;
  private recentPickup: { kind: PowerUpKind; id: number; extended?: boolean } | null = null;
  private recentPickupTimer = 0;
  private pendingStartBoosters: BoosterKind[] = [];
  private hudNotice: HudNotice | null = null;
  private hudNoticeTimer = 0;
  private closeCall: { id: number } | null = null;
  private closeCallTimer = 0;
  private styleCallout: StyleCallout | null = null;
  private styleCalloutTimer = 0;
  private styleSeq = 1;
  private nearMissChain = 0;
  private nearMissChainTimer = 0;
  private lastSlideElapsed = -10;
  private orbComboCount = 0;
  private orbComboTimer = 0;
  private revivesUsedInRun = 0;
  private reviveCountdown = 0;
  private revivePaused = false;
  private reviveSlowTimer = 0;
  private reviveHudAccum = 0;
  private deathElapsed = 0;
  private deathFallDir = 1;
  private deathSlamDone = false;
  private deathKnockZ = 0;
  private deathStartY = 0;
  private deathStartX = 0;
  private deathDriftX = 0;
  private deathCause: DeathCause = 'hover_train';
  private deathVariant: DeathVariant = 0;
  private lastDeathVariant: DeathVariant | -1 = -1;
  private deathSparkAccum = 0;
  private deathOverloadTriggered = false;
  private pickupSeq = 1;
  private noticeSeq = 1;
  private closeSeq = 1;

  // Lobby interactive drag, pose, dust & transition state
  private lobbyDustAccum = 0;
  private lobbyYawOffset = 0;
  private lobbyDragging = false;
  private lobbyDragPointerId: number | null = null;
  private lobbyDragLastX = 0;
  private lobbyDragTravel = 0;
  private lobbyPoseTimer = 0;
  private formFlashTimer = 0;
  private countdownTimer = 0;
  private countdownDuration = 0.8;
  private countdownHudAccum = 0;

  private nextSpawnZ = -58;
  private hitstopTimer = 0;
  private shakeIntensity = 0;
  private hudSyncAccum = 0;
  private lastTickStamp = 0;
  private devMinFrameMs = 0;
  private avgFrameMs = 16.7;
  private debugStats: EngineDebugStats = {
    fps: 60,
    frameTimeMs: 16.7,
    avgFrameMs: 16.7,
    effectiveQuality: 'high',
    dpr: 1,
    drawCalls: 0,
    triangles: 0,
    phase: 'title',
  };

  private handleReducedMotionChange = (e: MediaQueryListEvent): void => {
    this.reducedMotion = e.matches;
    if (this.reducedMotion) {
      this.formFlashTimer = 0;
    }
  };

  constructor(container: HTMLElement, onHudUpdate: (snapshot: HudSnapshot) => void) {
    this.container = container;
    this.onHudUpdate = onHudUpdate;
    if (
      typeof import.meta !== 'undefined' &&
      import.meta.env?.DEV &&
      typeof window !== 'undefined' &&
      typeof window.location?.search === 'string'
    ) {
      const rawFpsCap = Number(new URLSearchParams(window.location.search).get('fpsCap'));
      if (Number.isFinite(rawFpsCap) && rawFpsCap >= 5 && rawFpsCap < 60) {
        this.devMinFrameMs = 1000 / rawFpsCap;
      }
    }
    const settings = loadSettings();
    this.quality = settings.quality;
    this.swipeEnabled = settings.controlMode !== 'arrows';
    this.colorblindMode = settings.colorblindMode;
    this.swipeThreshold = Math.round(24 / settings.swipeSensitivity);
    this.inputBufferSec = settings.inputBufferMs / 1000;
    soundManager.setHapticsEnabled(settings.hapticsEnabled);
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      this.reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      this.reducedMotion = this.reducedMotionQuery.matches;
      this.reducedMotionQuery.addEventListener('change', this.handleReducedMotionChange);
    }
    this.loadRecords();
    this.initScene();
    this.bindEvents();
    soundManager.setMusicContext('lobby');
    this.emitHud();
    this.clock.start();
    this.tick();
  }

  private loadRecords(): void {
    try {
      this.bestScore = Number(safeGetItem(HIGH_SCORE_KEY) || 0) || 0;
      this.bestDistance = Number(safeGetItem(HIGH_DIST_KEY) || 0) || 0;
    } catch {
      this.bestScore = 0;
      this.bestDistance = 0;
    }
    this.bestScoreAtRunStart = this.bestScore;
    this.bestDistanceAtRunStart = this.bestDistance;
  }

  private saveRecords(): void {
    safeSetItem(HIGH_SCORE_KEY, String(Math.floor(this.bestScore)));
    safeSetItem(HIGH_DIST_KEY, String(Math.floor(this.bestDistance)));
  }

  private isContextLost(): boolean {
    if (!this.renderer) return true;
    try {
      return this.renderer.getContext().isContextLost();
    } catch {
      return true;
    }
  }

  private rebuildEnvTexture(): void {
    if (!this.renderer || !this.scene || this.contextLost || this.isContextLost()) return;
    const prevEnv = this.envTexture;
    let pmrem: THREE.PMREMGenerator | null = null;
    let roomEnv: RoomEnvironment | null = null;
    try {
      pmrem = new THREE.PMREMGenerator(this.renderer);
      roomEnv = new RoomEnvironment();
      this.envTexture = pmrem.fromScene(roomEnv, 0.04).texture;
      this.scene.environment = this.envTexture;
      prevEnv?.dispose();
    } catch {
      this.envTexture = prevEnv ?? null;
      this.scene.environment = this.envTexture;
    } finally {
      roomEnv?.dispose();
      pmrem?.dispose();
    }
  }

  private initScene(): void {
    this.isSoftwareGl = (() => {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param) ?? '');
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      if (/SwiftShader|llvmpipe|softpipe|Software|Basic Render|WARP/i.test(gpu)) {
        return true;
      }
      if (!ext) {
        const hwProbe = document.createElement('canvas');
        const hwGl = hwProbe.getContext('webgl2', { failIfMajorPerformanceCaveat: true });
        if (!hwGl) return true;
        hwGl.getExtension('WEBGL_lose_context')?.loseContext();
      }
      return false;
    })();

    const w = Math.max(1, this.container.clientWidth || window.innerWidth || 1280);
    const h = Math.max(1, this.container.clientHeight || window.innerHeight || 720);
    const initialHigh = !this.isSoftwareGl && this.quality !== 'low';
    this.bootAntialias = initialHigh;
    this.effectiveQuality = initialHigh ? 'high' : 'low';
    this.autoProbeDone = this.quality !== 'auto';

    this.renderer = new THREE.WebGLRenderer({
      antialias: this.bootAntialias,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = initialHigh ? THREE.ACESFilmicToneMapping : THREE.NoToneMapping;
    this.renderer.toneMappingExposure = initialHigh ? 1.12 : 1.0;
    const initialDpr = initialHigh ? Math.min(window.devicePixelRatio || 1, 2) : 1;
    this.lastPixelRatio = initialDpr;
    this.lastViewportW = w;
    this.lastViewportH = h;
    this.renderer.setPixelRatio(initialDpr);
    this.renderer.setSize(w, h);
    this.renderer.shadowMap.enabled = initialHigh;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.touchAction = 'none';
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    const skyColor = ZONE_PALETTES[0].sky.clone();
    this.scene.background = skyColor;
    this.fog = new THREE.FogExp2(ZONE_PALETTES[0].sky.getHex(), 0.0115);
    this.scene.fog = this.fog;

    this.rebuildEnvTexture();

    this.camera = new THREE.PerspectiveCamera(62, w / h, 0.2, 220);
    this.camera.position.set(0, 4.4, 7.6);

    // 3-point balanced rig: warm key + cool hemisphere + green sci-fi rim + hero accent point light
    const hemi = new THREE.HemisphereLight(
      ZONE_PALETTES[0].hemiSky.getHex(),
      ZONE_PALETTES[0].hemiGround.getHex(),
      0.85
    );
    this.scene.add(hemi);
    this.hemiLight = hemi;

    const keyLight = new THREE.DirectionalLight(0xfff4d6, 1.85);
    keyLight.position.set(12, 22, 14);
    keyLight.castShadow = initialHigh;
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
    this.keyLight = keyLight;

    const rimLight = new THREE.DirectionalLight(0x4ade80, 0.75);
    rimLight.position.set(-8, 8, -18);
    rimLight.visible = initialHigh;
    this.scene.add(rimLight);
    this.rimLight = rimLight;

    const heroLight = new THREE.PointLight(0x4ade80, 1.8, 12, 2);
    heroLight.position.set(0, 1.5, 0.8);
    this.scene.add(heroLight);
    this.heroLight = heroLight;

    this.mats = createMaterialLibrary(this.renderer);
    this.mats.setColorblindMode(this.colorblindMode);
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
    this.particles.setQualityScale(initialHigh ? 1 : 0.35);
    this.speedLines = createSpeedLinePool(this.scene);
    this.weatherPool = createWeatherPool(this.scene);
    this.bossRig = createSentryBossRig(this.scene, this.mats);
    this.blasterBeamRig = this.createBlasterBeamFx();
    this.scene.add(this.blasterBeamRig.group);

    // Populate parked Subway Express trains in the Waiting Lobby & distant horizon waves
    this.spawnLobbyTrains();
    this.populateInitialWave(-60);

    this.precompileShaders();
  }

  private precompileShaders(): void {
    if (this.isSoftwareGl || this.isContextLost()) return;
    const formsToRestore = this.phase === 'title' ? this.previewForm : this.activeForm;
    const allForms: HeroForm[] = [
      'ben',
      'xlr8',
      'diamondhead',
      'heatblast',
      'fourarms',
      'stinkfly',
      'ghostfreak',
      'upgrade',
      'wildmutt',
    ];
    for (let i = 0; i < allForms.length; i++) {
      this.hero.forms[allForms[i]].root.visible = true;
    }
    this.hero.setPowerVisuals(
      {
        jetpack: true,
        magnet: true,
        shield: true,
        multiplier: true,
        jumpShoes: true,
        overdrive: true,
        timeSlow: true,
        hoverboard: true,
        laserBlaster: true,
        blasterRecoil: 0,
      },
      0
    );
    const bossKinds: BossKind[] = ['sentry', 'vilgax', 'kevin11', 'hex'];
    for (let i = 0; i < bossKinds.length; i++) {
      this.bossRig.update(true, 0, [true, true, true], true, bossKinds[i]);
    }

    const obsKinds: ObstacleKind[] = [
      'low_barrier',
      'laser_gate',
      'ramp',
      'drone',
      'rail_gap',
      'saw_blade',
      'spike_pit',
      'shock_pylon',
    ];
    const colKinds: CollectibleKind[] = [
      'orb',
      'core',
      'jetpack',
      'jump_shoes',
      'magnet',
      'multiplier',
      'shield',
      'time_slow',
      'hoverboard',
      'laser_blaster',
      'speed_pad',
      'mystery_box',
    ];
    const tempObs: ActiveObstacle[] = [];
    const tempCol: ActiveCollectible[] = [];

    for (let i = 0; i < obsKinds.length; i++) {
      const o = this.entityBuilder.acquireObstacle(obsKinds[i], 1, -24, 0);
      this.scene.add(o.mesh);
      tempObs.push(o);
    }
    for (let i = 0; i < TRAIN_VARIANTS.length; i++) {
      const variant = TRAIN_VARIANTS[i];
      const hoverTrain = this.entityBuilder.acquireObstacle('hover_train', 1, -24, 0, variant);
      const movingTrain = this.entityBuilder.acquireObstacle('moving_train', 1, -24, 0, variant);
      this.scene.add(hoverTrain.mesh, movingTrain.mesh);
      tempObs.push(hoverTrain, movingTrain);
    }
    for (let i = 0; i < colKinds.length; i++) {
      const c = this.entityBuilder.acquireCollectible(colKinds[i], 1, 1.0, -24);
      this.scene.add(c.mesh);
      tempCol.push(c);
    }

    this.renderer.compile(this.scene, this.camera);

    for (let i = 0; i < tempObs.length; i++) {
      this.scene.remove(tempObs[i].mesh);
      this.entityBuilder.releaseObstacle(tempObs[i]);
    }
    for (let i = 0; i < tempCol.length; i++) {
      this.scene.remove(tempCol[i].mesh);
      this.entityBuilder.releaseCollectible(tempCol[i]);
    }

    this.bossRig.update(false, 0, this.bossWarningLanes, false, 'sentry');
    this.hero.setPowerVisuals(
      {
        jetpack: this.jetpackTimer > 0,
        magnet: this.magnetTimer > 0,
        shield: this.shieldTimer > 0,
        multiplier: this.multiplierTimer > 0,
        jumpShoes: this.jumpShoesTimer > 0,
        overdrive: this.surgeTimer > 0,
        timeSlow: this.timeSlowTimer > 0,
        hoverboard: this.hoverboardTimer > 0,
        laserBlaster: this.laserBlasterTimer > 0,
        blasterRecoil: this.blasterRecoil,
        blasterAimX: 0,
        blasterAimY: 1.4,
        blasterAimZ: -16,
        isGrounded: true,
        isSliding: false,
      },
      0
    );
    this.hero.setForm(formsToRestore);
  }

  private removeObstacleAt(index: number): void {
    const o = this.obstacles[index];
    this.scene.remove(o.mesh);
    this.entityBuilder.releaseObstacle(o);
    this.obstacles.splice(index, 1);
  }

  private removeCollectibleAt(index: number): void {
    const c = this.collectibles[index];
    this.scene.remove(c.mesh);
    this.entityBuilder.releaseCollectible(c);
    this.collectibles.splice(index, 1);
  }

  private spawnLobbyTrains(): void {
    this.clearLobbyTrains();
    const rightTrain = this.entityBuilder.acquireObstacle('hover_train', 2, -3.8, 0, 'galvan_bullet');
    const shuttleTrain = this.entityBuilder.acquireObstacle('hover_train', 0, -48, 0, 'metro_classic');
    const doors = createLobbySlidingDoors(this.mats);
    shuttleTrain.mesh.add(doors.leftDoor, doors.rightDoor);
    this.lobbyShuttleTrain = shuttleTrain;
    this.lobbyShuttleDoors = doors;
    this.lobbyTrains.push(rightTrain, shuttleTrain);
    this.scene.add(rightTrain.mesh, shuttleTrain.mesh);
  }

  private clearLobbyTrains(): void {
    if (this.lobbyShuttleTrain && this.lobbyShuttleDoors) {
      this.lobbyShuttleTrain.mesh.remove(
        this.lobbyShuttleDoors.leftDoor,
        this.lobbyShuttleDoors.rightDoor
      );
    }
    for (let i = 0; i < this.lobbyTrains.length; i++) {
      const t = this.lobbyTrains[i];
      this.scene.remove(t.mesh);
      this.entityBuilder.releaseObstacle(t);
    }
    this.lobbyTrains = [];
    this.lobbyShuttleTrain = null;
    if (this.lobbyShuttleDoors) {
      this.lobbyShuttleDoors.dispose();
      this.lobbyShuttleDoors = null;
    }
  }

  private populateInitialWave(startZ: number): void {
    this.nextSpawnZ = startZ;
    while (this.nextSpawnZ > -175) {
      this.nextSpawnZ = this.spawnWave(this.nextSpawnZ);
    }
  }

  private clearEntities(): void {
    for (let i = 0; i < this.obstacles.length; i++) {
      const o = this.obstacles[i];
      this.scene.remove(o.mesh);
      this.entityBuilder.releaseObstacle(o);
    }
    for (let i = 0; i < this.collectibles.length; i++) {
      const c = this.collectibles[i];
      this.scene.remove(c.mesh);
      this.entityBuilder.releaseCollectible(c);
    }
    this.obstacles = [];
    this.collectibles = [];
  }

  private showNotice(text: string, accent: string, duration = 1.6): void {
    this.hudNotice = { text, accent, id: this.noticeSeq++ };
    this.hudNoticeTimer = duration;
  }

  private applyZoneImmediate(zoneIndex: number): void {
    const palette = ZONE_PALETTES[zoneIndex];
    this.currentZoneIndex = zoneIndex;
    this.zoneLerpRemaining = 0;
    if (this.scene?.background instanceof THREE.Color) {
      this.scene.background.copy(palette.sky);
    }
    this.fog?.color.copy(palette.sky);
    this.hemiLight?.color.copy(palette.hemiSky);
    this.hemiLight?.groundColor.copy(palette.hemiGround);
    if (this.mats) {
      this.mats.buildingMat.color.copy(palette.building);
      this.mats.stationRoof.color.copy(palette.roof);
      if (this.colorblindMode) {
        this.mats.omniGlow.color.setHex(0x38bdf8);
        this.mats.omniGlow.emissive.setHex(0x0284c7);
      } else {
        this.mats.omniGlow.color.copy(palette.accentColor);
        this.mats.omniGlow.emissive.copy(palette.accentEmissive);
      }
    }
  }

  private updateZoneTransition(dt: number): void {
    const nextZone = Math.floor(this.distance / TUNING.ZONE_INTERVAL_METERS) % ZONE_PALETTES.length;
    if (nextZone !== this.currentZoneIndex) {
      this.currentZoneIndex = nextZone;
      this.zoneLerpRemaining = TUNING.ZONE_TRANSITION_SEC;
      const palette = ZONE_PALETTES[nextZone];
      this.showNotice(`ZONE ${nextZone + 1} · ${palette.label}`, palette.noticeHex, 2.2);
      soundManager.playZoneTransition();
    }

    if (this.zoneLerpRemaining <= 0) return;

    const palette = ZONE_PALETTES[this.currentZoneIndex];
    const prevRemaining = this.zoneLerpRemaining;
    this.zoneLerpRemaining = Math.max(0, this.zoneLerpRemaining - dt);
    const alpha = this.zoneLerpRemaining === 0 ? 1 : Math.min(1, dt / prevRemaining);

    if (this.scene.background instanceof THREE.Color) {
      this.scene.background.lerp(palette.sky, alpha);
    }
    this.fog.color.lerp(palette.sky, alpha);
    this.hemiLight.color.lerp(palette.hemiSky, alpha);
    this.hemiLight.groundColor.lerp(palette.hemiGround, alpha);
    this.mats.buildingMat.color.lerp(palette.building, alpha);
    this.mats.stationRoof.color.lerp(palette.roof, alpha);
    if (this.colorblindMode) {
      this.mats.omniGlow.color.setHex(0x38bdf8);
      this.mats.omniGlow.emissive.setHex(0x0284c7);
    } else {
      this.mats.omniGlow.color.lerp(palette.accentColor, alpha);
      this.mats.omniGlow.emissive.lerp(palette.accentEmissive, alpha);
    }
  }

  private getMinAheadRearZInLane(lane: number, behindZ: number): number {
    let minRearZ = Infinity;
    for (let i = 0; i < this.obstacles.length; i++) {
      const o = this.obstacles[i];
      if (o.smashed || o.lane !== lane || o.z <= behindZ) continue;
      const rearZ = o.z - o.halfZ;
      if (rearZ < minRearZ) {
        minRearZ = rearZ;
      }
    }
    return minRearZ;
  }

  private spawnWave(anchorZ: number): number {
    const rng = this.runRng;
    const shuffleLanes = shuffleLanesInto(this.laneScratch, rng);
    const dist = this.distance;
    const candidates = getCandidatePatterns(dist);
    const pattern = pickNonRepeatingPattern(candidates, this.lastPatternA, this.lastPatternB, rng);
    this.lastPatternB = this.lastPatternA;
    this.lastPatternA = pattern;

    const wave = buildWaveSpecs(dist, shuffleLanes, pattern, rng);
    const { frontZ, backZ } = getWaveZBounds(wave);
    const waveOriginZ = anchorZ - frontZ;

    // Pick one coherent TrainVariant per lane so multi-car coupled trains match cleanly
    const laneVariants: [TrainVariant, TrainVariant, TrainVariant] = [
      TRAIN_VARIANTS[Math.floor(rng() * TRAIN_VARIANTS.length)],
      TRAIN_VARIANTS[Math.floor(rng() * TRAIN_VARIANTS.length)],
      TRAIN_VARIANTS[Math.floor(rng() * TRAIN_VARIANTS.length)],
    ];

    for (let i = 0; i < wave.obstacles.length; i++) {
      const spec = wave.obstacles[i];
      let obsKind = spec.kind;
      let obsZ = waveOriginZ + spec.zOffset;
      let obsSpeedOffset = spec.speedOffset;

      // Prevent a moving_train from overtaking & clipping into a stationary obstacle ahead in the same lane
      if (obsKind === 'moving_train' && obsSpeedOffset > 0) {
        const surgeDist =
          obsSpeedOffset * (62 / Math.max(15, this.currentSpeed + obsSpeedOffset)) + 5.0;
        const minAheadRearZ = this.getMinAheadRearZInLane(spec.lane, obsZ);
        if (obsZ + 5.28 + surgeDist >= minAheadRearZ) {
          obsKind = 'hover_train';
          obsSpeedOffset = 0;
          obsZ = Math.min(obsZ, minAheadRearZ - 5.28 - 4.0);
        }
      }

      const isTrain = obsKind === 'hover_train' || obsKind === 'moving_train';
      const obs = this.entityBuilder.acquireObstacle(
        obsKind,
        spec.lane,
        obsZ,
        obsSpeedOffset,
        isTrain ? laneVariants[spec.lane] : undefined
      );
      this.obstacles.push(obs);
      this.scene.add(obs.mesh);
    }

    for (let i = 0; i < wave.collectibles.length; i++) {
      const spec = wave.collectibles[i];
      const item = this.entityBuilder.acquireCollectible(
        spec.kind,
        spec.lane,
        spec.y,
        waveOriginZ + spec.zOffset
      );
      this.collectibles.push(item);
      this.scene.add(item.mesh);
    }

    const corridorGap = Math.max(14, this.currentSpeed * 0.56);
    return waveOriginZ + backZ - corridorGap;
  }

  public setRunCallbacks(callbacks: {
    onRunComplete?: (summary: RunCompletionSummary) => void;
    onBoostersConsumed?: (used: BoosterKind[]) => void;
    onPlayerAction?: (action: 'lane' | 'jump' | 'slide') => void;
    onAutoQualitySwitch?: () => void;
  }): void {
    this.onRunComplete = callbacks.onRunComplete;
    this.onBoostersConsumed = callbacks.onBoostersConsumed;
    this.onPlayerAction = callbacks.onPlayerAction;
    this.onAutoQualitySwitch = callbacks.onAutoQualitySwitch;
  }

  public getDebugStats(): EngineDebugStats {
    return this.debugStats;
  }

  public getBootAntialias(): boolean {
    return this.bootAntialias;
  }

  private applyQualityMode(mode: 'high' | 'low'): void {
    const high = mode === 'high' && !this.isSoftwareGl;
    this.effectiveQuality = high ? 'high' : 'low';
    if (!this.renderer || this.contextLost || this.isContextLost()) return;
    const targetDpr = high ? Math.min(window.devicePixelRatio || 1, 2) : 1;
    if (this.lastPixelRatio !== targetDpr) {
      this.lastPixelRatio = targetDpr;
      this.renderer.setPixelRatio(targetDpr);
    }
    if (this.renderer.shadowMap.enabled !== high) {
      this.renderer.shadowMap.enabled = high;
      this.renderer.shadowMap.needsUpdate = true;
    }
    this.renderer.toneMapping = high ? THREE.ACESFilmicToneMapping : THREE.NoToneMapping;
    this.renderer.toneMappingExposure = high ? 1.12 : 1.0;
    if (this.scene && this.envTexture) {
      this.scene.environment = this.envTexture;
    }
    if (this.keyLight) {
      this.keyLight.castShadow = high;
    }
    if (this.rimLight) {
      this.rimLight.visible = high;
    }
    this.particles?.setQualityScale(high ? 1 : 0.35);
    this.handleResize();
  }

  public setQuality(quality: GraphicsQuality): void {
    this.quality = quality;
    if (quality === 'auto') {
      this.autoProbeDone = false;
      this.autoProbeTime = 0;
      this.autoProbeFrames = 0;
      this.applyQualityMode(this.isSoftwareGl ? 'low' : 'high');
    } else {
      this.autoProbeDone = true;
      this.applyQualityMode(quality);
    }
  }

  public setSwipeEnabled(enabled: boolean): void {
    this.swipeEnabled = enabled;
    if (!enabled) {
      this.swipePointerId = null;
      this.swipeConsumed = false;
    }
  }

  public setControlTuning(opts: { swipeSensitivity?: number; inputBufferMs?: number }): void {
    if (typeof opts.swipeSensitivity === 'number' && Number.isFinite(opts.swipeSensitivity)) {
      const clamped = Math.max(0.6, Math.min(1.6, opts.swipeSensitivity));
      this.swipeThreshold = Math.round(24 / clamped);
    }
    if (typeof opts.inputBufferMs === 'number' && Number.isFinite(opts.inputBufferMs)) {
      const clamped = Math.max(80, Math.min(260, opts.inputBufferMs));
      this.inputBufferSec = clamped / 1000;
    }
  }

  public setUiBlocked(blocked: boolean): void {
    this.uiBlocked = blocked;
    if (blocked) {
      this.lobbyDragging = false;
      this.lobbyDragPointerId = null;
      this.swipePointerId = null;
      this.swipeConsumed = false;
    }
  }

  public setColorblindMode(enabled: boolean): void {
    this.colorblindMode = enabled;
    this.mats?.setColorblindMode(enabled);
    const palette = ZONE_PALETTES[this.currentZoneIndex];
    if (this.mats && palette) {
      if (enabled) {
        this.mats.omniGlow.color.setHex(0x38bdf8);
        this.mats.omniGlow.emissive.setHex(0x0284c7);
      } else {
        this.mats.omniGlow.color.copy(palette.accentColor);
        this.mats.omniGlow.emissive.copy(palette.accentEmissive);
      }
    }
  }

  public syncLoadout(config: {
    equippedHero: HeroForm;
    upgrades: Partial<Record<PowerUpUpgradeKind, number>>;
    armedBoosters: Record<BoosterKind, boolean>;
    equippedCosmetics?: EquippedCosmetics;
    bestScore?: number;
    bestDistance?: number;
  }): void {
    const heroChanged = this.equippedHero !== config.equippedHero;
    let recordsChanged = false;
    if (typeof config.bestScore === 'number' && config.bestScore > this.bestScore) {
      this.bestScore = config.bestScore;
      recordsChanged = true;
    }
    if (typeof config.bestDistance === 'number' && config.bestDistance > this.bestDistance) {
      this.bestDistance = config.bestDistance;
      recordsChanged = true;
    }
    if (recordsChanged && this.phase === 'title') {
      this.bestScoreAtRunStart = this.bestScore;
      this.bestDistanceAtRunStart = this.bestDistance;
      this.saveRecords();
    }

    this.equippedHero = config.equippedHero;
    this.upgradeLevels = {
      jetpack: 0,
      magnet: 0,
      multiplier: 0,
      shield: 0,
      jump_shoes: 0,
      time_slow: 0,
      hoverboard: 0,
      laser_blaster: 0,
      ...config.upgrades,
    };
    this.armedBoosters = { ...config.armedBoosters };
    this.jetpackDuration = getPowerUpDuration('jetpack', this.upgradeLevels.jetpack);
    this.magnetDuration = getPowerUpDuration('magnet', this.upgradeLevels.magnet);
    this.multiplierDuration = getPowerUpDuration('multiplier', this.upgradeLevels.multiplier);
    this.shieldDuration = getPowerUpDuration('shield', this.upgradeLevels.shield);
    this.jumpShoesDuration = getPowerUpDuration('jump_shoes', this.upgradeLevels.jump_shoes);
    this.timeSlowDuration = getPowerUpDuration('time_slow', this.upgradeLevels.time_slow);
    this.hoverboardDuration = getPowerUpDuration('hoverboard', this.upgradeLevels.hoverboard);
    this.laserBlasterDuration = getPowerUpDuration('laser_blaster', this.upgradeLevels.laser_blaster);

    if (config.equippedCosmetics && this.mats) {
      const skinItem = COSMETIC_CATALOG.find((c) => c.id === config.equippedCosmetics!.skin);
      const trailItem = COSMETIC_CATALOG.find((c) => c.id === config.equippedCosmetics!.trail);
      if (skinItem) {
        this.equippedHeroSkinHex = skinItem.colorValue;
        this.mats.setHeroSkin(skinItem.colorValue);
      }
      if (trailItem) this.equippedTrailColor = trailItem.colorValue;
      this.mats.setTrainTheme(config.equippedCosmetics.trainTheme);
    }

    if (this.phase === 'title' && (heroChanged || recordsChanged)) {
      if (heroChanged) {
        this.previewForm = config.equippedHero;
        this.hero.setForm(config.equippedHero);
      }
      this.emitHud();
    }
  }

  private getFormAccentHex(form: HeroForm): number {
    switch (form) {
      case 'xlr8':
        return 0x38bdf8;
      case 'diamondhead':
        return 0x2dd4bf;
      case 'heatblast':
        return 0xf97316;
      case 'fourarms':
        return 0xef4444;
      case 'stinkfly':
        return 0x84cc16;
      case 'ghostfreak':
        return 0xc084fc;
      case 'upgrade':
        return 0x22d3ee;
      case 'wildmutt':
        return 0xf59e0b;
      default:
        return 0x4ade80;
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
      this.formFlashTimer = this.reducedMotion ? 0 : 0.4;
      this.lobbyPoseTimer = 0.65;
      const color = this.getFormAccentHex(form);
      this.hero.playTransformBurst?.(color);
      this.particles.spawn(0, 1.1, 0, color, 18, 8);
    }
    this.emitHud();
  }

  private getDistanceBonusCoins(): number {
    return (
      Math.floor(this.distance / DISTANCE_BONUS_STEP_METERS) * DISTANCE_BONUS_COINS_PER_STEP
    );
  }

  private persistRunCheckpoint(): void {
    if (
      this.runRecorded ||
      (this.phase !== 'playing' &&
        this.phase !== 'paused' &&
        this.phase !== 'dying' &&
        this.phase !== 'revivePrompt')
    ) {
      return;
    }
    if (this.runId && isRunSettled(this.runId)) {
      return;
    }
    if (this.distance < 5 && this.orbs <= 0 && this.coinsEarned <= 0 && this.score <= 0) {
      return;
    }
    const checkpoint: PendingRunCheckpoint = {
      runId: this.runId || 'run',
      tabId: getTabId(),
      timestamp: Date.now(),
      coinsEarned: Math.floor(this.coinsEarned),
      orbs: Math.floor(this.orbs),
      distance: Math.floor(this.distance),
      score: Math.floor(this.score),
      pickups: this.pickupsCount,
      smashedCount: this.smashedCount,
      nearMissesCount: this.nearMissesCount,
      maxCombo: this.maxCombo,
      slidesCount: this.slidesCount,
      distanceAsXlr8: Math.floor(this.distanceAsXlr8),
      orbsAsHeatblast: this.orbsAsHeatblast,
      sentryBossesDefeated: this.sentryBossesDefeated,
      hero: this.equippedHero,
      dailyChallenge: this.isDailyChallenge,
      ...(this.isDailyChallenge && this.dailyChallengeDate
        ? { dailyChallengeDate: this.dailyChallengeDate }
        : {}),
    };
    savePendingRun(checkpoint);
  }

  private finishAndRecordRun(aborted = false): void {
    if (this.runRecorded || this.phase === 'countdown') return;
    this.runRecorded = true;
    clearPendingRun(this.runId);
    this.onRunComplete?.({
      runId: this.runId,
      coinsEarned: this.coinsEarned,
      distanceBonusCoins: aborted ? 0 : this.getDistanceBonusCoins(),
      orbs: this.orbs,
      distance: Math.floor(this.distance),
      score: Math.floor(this.score),
      pickups: this.pickupsCount,
      smashedCount: this.smashedCount,
      nearMissesCount: this.nearMissesCount,
      maxCombo: this.maxCombo,
      slidesCount: this.slidesCount,
      distanceAsXlr8: Math.floor(this.distanceAsXlr8),
      orbsAsHeatblast: this.orbsAsHeatblast,
      sentryBossesDefeated: this.sentryBossesDefeated,
      hero: this.equippedHero,
      aborted,
      dailyChallenge: this.isDailyChallenge,
      ...(this.isDailyChallenge && this.dailyChallengeDate
        ? { dailyChallengeDate: this.dailyChallengeDate }
        : {}),
    });
  }

  public startRun(options?: { dailyChallenge?: boolean; dateKey?: string }): void {
    const fromGameOver = this.phase === 'gameover';
    if (
      this.phase === 'playing' ||
      this.phase === 'dying' ||
      this.phase === 'paused' ||
      this.phase === 'revivePrompt'
    ) {
      const aborted = this.phase === 'playing' || this.phase === 'paused';
      if (aborted) {
        this.bestScore = this.bestScoreAtRunStart;
        this.bestDistance = this.bestDistanceAtRunStart;
        if (this.revivesUsedInRun > 0) {
          this.saveRecords();
        }
      } else {
        this.saveRecords();
      }
      this.finishAndRecordRun(aborted);
    }

    const daily = Boolean(options?.dailyChallenge);
    const dateKey = options?.dateKey || getTodayDateKey();
    this.isDailyChallenge = daily;
    this.dailyChallengeDate = daily ? dateKey : '';
    this.runRng = daily ? createMulberry32(hashSeed(`ben10-daily-${dateKey}`)) : Math.random;
    this.runId = `${Date.now()}-${Math.floor(Math.random() * 1_000_000)}`;
    this.checkpointAccum = 0;

    soundManager.unlock();
    soundManager.setMusicContext('run');
    this.clearLobbyTrains();
    this.clearEntities();

    // Reset track chunks & station lobby to clean launch position so hero sprints out of the station
    this.chunks.forEach((c, idx) => {
      c.z = 15 - idx * CHUNK_LEN;
      c.group.position.z = c.z;
    });
    this.stationLobby.group.position.z = 0;
    this.stationLobby.group.visible = true;

    this.phase = 'countdown';
    this.blurredDuringCountdown = false;
    this.countdownDuration = fromGameOver ? 0.5 : 0.8;
    this.countdownTimer = this.countdownDuration;
    this.countdownHudAccum = 0;
    this.lobbyDragging = false;
    this.lobbyDragPointerId = null;
    this.lobbyYawOffset = 0;
    this.lobbyPoseTimer = 0;
    this.formFlashTimer = 0;
    this.applyZoneImmediate(0);
    this.restoreHeroMaterialsAfterCrash();
    this.hero.wrapper.rotation.y = 0;
    this.hero.resetDeathPose();
    this.deathElapsed = 0;
    this.deathSlamDone = false;
    this.deathOverloadTriggered = false;
    this.deathKnockZ = 0;
    this.deathStartY = 0;
    this.deathStartX = 0;
    this.deathDriftX = 0;
    this.deathCause = 'hover_train';
    this.deathVariant = 0;
    this.deathSparkAccum = 0;

    this.runRecorded = false;
    this.bestScoreAtRunStart = this.bestScore;
    this.bestDistanceAtRunStart = this.bestDistance;
    this.lastPatternA = -1;
    this.lastPatternB = -1;
    this.revivesUsedInRun = 0;
    this.reviveCountdown = 0;
    this.reviveSlowTimer = 0;
    this.reviveHudAccum = 0;
    this.lane = 1;
    this.prevLane = 1;
    this.playerX = 0;
    this.playerY = 0;
    this.velY = 0;
    this.groundY = 0;
    this.isGrounded = true;
    this.coyoteTimer = 0;
    this.airJumpsRemaining = 0;
    this.minAirJumpDelay = 0;
    this.doubleJumpSpinTimer = 0;
    this.slideTimer = 0;
    this.fastFallActive = false;
    this.fastFallLandTimer = 0;
    this.squashY = 1;
    this.leanX = 0;
    this.flightCamRoll = 0;
    this.slideCamDip = 0;
    this.sideBounceCooldown = 0;
    this.dizzyTimer = 0;
    this.dizzyDir = 1;
    this.invulnTimer = 0;
    this.rampGraceTimer = 0;
    this.rampGraceLane = -1;
    this.hero.wrapper.visible = true;
    this.hero.wrapper.position.set(0, 0, 0);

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
    this.nearMissesCount = 0;
    this.maxCombo = 0;
    this.slidesCount = 0;
    this.distanceAsXlr8 = 0;
    this.orbsAsHeatblast = 0;
    this.sentryBossesDefeated = 0;

    this.jetpackDuration = getPowerUpDuration('jetpack', this.upgradeLevels.jetpack);
    this.magnetDuration = getPowerUpDuration('magnet', this.upgradeLevels.magnet);
    this.multiplierDuration = getPowerUpDuration('multiplier', this.upgradeLevels.multiplier);
    this.shieldDuration = getPowerUpDuration('shield', this.upgradeLevels.shield);
    this.jumpShoesDuration = getPowerUpDuration('jump_shoes', this.upgradeLevels.jump_shoes);
    this.timeSlowDuration = getPowerUpDuration('time_slow', this.upgradeLevels.time_slow);
    this.hoverboardDuration = getPowerUpDuration('hoverboard', this.upgradeLevels.hoverboard);
    this.laserBlasterDuration = getPowerUpDuration('laser_blaster', this.upgradeLevels.laser_blaster);

    this.activeForm = this.equippedHero;
    this.previewForm = this.equippedHero;
    this.formPermanent = this.equippedHero !== 'ben';
    this.formTimer = 0;
    this.glitchShiftActive = false;
    this.ghostPhaseTimer = 0;
    this.ghostPhaseCooldown = 0;
    this.jetpackTimer = 0;
    this.magnetTimer = 0;
    this.multiplierTimer = 0;
    this.shieldTimer = 0;
    this.jumpShoesTimer = 0;
    this.timeSlowTimer = 0;
    this.hoverboardTimer = 0;
    this.laserBlasterTimer = 0;
    this.blasterFireTimer = 0;
    this.blasterRecoil = 0;
    this.blasterBeamTimer = 0;
    this.blasterTargetX = 0;
    this.blasterTargetY = 1.1;
    this.blasterTargetZ = -16;
    if (this.blasterBeamRig) {
      this.blasterBeamRig.group.visible = false;
    }
    this.turboTimer = 0;
    this.surgeCharge = 0;
    this.surgeTimer = 0;
    this.postJetpackGrace = 0;
    this.jetpackOrbAccum = 0;
    this.nextOrbRushDist = TUNING.ORB_RUSH_INTERVAL_DIST;
    this.orbRushTimer = 0;
    this.orbRushSpawnAccum = 0;
    this.nextBossDist = TUNING.SENTRY_BOSS_INTERVAL_DIST;
    this.bossActive = false;
    this.bossEncounterCount = 0;
    this.bossKind = 'sentry';
    this.bossName = 'SENTRY DRONE';
    this.bossPhase = 'idle';
    this.bossPhaseTimer = 0;
    this.bossSalvosRemaining = 0;
    this.bossWarningLanes[0] = false;
    this.bossWarningLanes[1] = false;
    this.bossWarningLanes[2] = false;
    this.trainWarningLane = null;
    this.lastHornElapsed = -10;
    this.fourArmsTrainSmashUsed = false;
    this.slowMoTimer = 0;
    this.revivePaused = false;
    this.styleCallout = null;
    this.styleCalloutTimer = 0;
    this.nearMissChain = 0;
    this.nearMissChainTimer = 0;
    this.lastSlideElapsed = -10;
    this.bossRig.update(false, 0, this.bossWarningLanes, false, this.bossKind);
    this.weatherPool?.update(0, 0);
    this.speedLines?.update(0, 0, 0x84ff4d);
    this.recentPickup = null;
    this.recentPickupTimer = 0;
    this.pendingStartBoosters = [];
    this.hudNotice = null;
    this.hudNoticeTimer = 0;
    this.closeCall = null;
    this.closeCallTimer = 0;
    this.orbComboCount = 0;
    this.orbComboTimer = 0;
    this.hero.setForm(this.activeForm);
    this.hero.setPowerVisuals(
      {
        jetpack: false,
        magnet: false,
        shield: false,
        multiplier: false,
        jumpShoes: false,
        overdrive: false,
        timeSlow: false,
        hoverboard: false,
        laserBlaster: false,
        blasterRecoil: 0,
      },
      0
    );
    this.hitstopTimer = 0;
    this.shakeIntensity = 0;

    this.hero.wrapper.position.set(0, 0, 0);
    this.clock.getDelta();
    this.populateInitialWave(-60);

    // Queue armed pre-run boosters to activate & deduct only once the countdown completes
    if (this.armedBoosters.headstart) {
      this.pendingStartBoosters.push('headstart');
    }
    if (this.armedBoosters.startShield) {
      this.pendingStartBoosters.push('startShield');
    }

    this.emitHud();
  }

  public togglePause(): void {
    if (this.phase === 'playing') {
      this.phase = 'paused';
      this.swipePointerId = null;
      this.swipeConsumed = false;
      soundManager.setMusicContext('none');
      this.persistRunCheckpoint();
      this.emitHud();
    } else if (this.phase === 'paused') {
      this.phase = 'playing';
      soundManager.setMusicContext('run');
      this.clock.getDelta(); // flush paused delta
      this.emitHud();
    }
  }

  public returnToTitle(): void {
    if (
      this.phase === 'playing' ||
      this.phase === 'dying' ||
      this.phase === 'paused' ||
      this.phase === 'revivePrompt'
    ) {
      // Bug #4 fix: Quitting manually from 'playing' or 'paused' banks collected orbs/XP as an aborted run without inflating totalRuns or best records
      const aborted = this.phase === 'playing' || this.phase === 'paused';
      if (aborted) {
        this.bestScore = this.bestScoreAtRunStart;
        this.bestDistance = this.bestDistanceAtRunStart;
        if (this.revivesUsedInRun > 0) {
          this.saveRecords();
        }
      } else {
        this.saveRecords();
      }
      this.finishAndRecordRun(aborted);
    }
    this.blurredDuringCountdown = false;
    this.isDailyChallenge = false;
    this.dailyChallengeDate = '';
    this.runRng = Math.random;
    this.revivePaused = false;
    this.weatherPool?.update(0, 0);
    this.phase = 'title';
    soundManager.setMusicContext('lobby');
    this.countdownTimer = 0;
    this.lobbyYawOffset = 0;
    this.lobbyDragging = false;
    this.lobbyDragPointerId = null;
    this.lobbyPoseTimer = 0;
    this.formFlashTimer = 0;
    this.applyZoneImmediate(0);
    this.restoreHeroMaterialsAfterCrash();
    this.hero.wrapper.rotation.y = 0;
    this.hero.resetDeathPose();
    this.deathElapsed = 0;
    this.deathSlamDone = false;
    this.deathOverloadTriggered = false;
    this.deathKnockZ = 0;
    this.deathStartY = 0;
    this.deathStartX = 0;
    this.deathDriftX = 0;
    this.deathCause = 'hover_train';
    this.deathVariant = 0;
    this.deathSparkAccum = 0;
    this.hitstopTimer = 0;
    this.shakeIntensity = 0;
    this.revivesUsedInRun = 0;
    this.reviveCountdown = 0;
    this.reviveSlowTimer = 0;
    this.activeForm = this.equippedHero;
    this.previewForm = this.equippedHero;
    this.formPermanent = this.equippedHero !== 'ben';
    this.formTimer = 0;
    this.glitchShiftActive = false;
    this.ghostPhaseTimer = 0;
    this.ghostPhaseCooldown = 0;
    this.jetpackTimer = 0;
    this.magnetTimer = 0;
    this.multiplierTimer = 0;
    this.shieldTimer = 0;
    this.jumpShoesTimer = 0;
    this.timeSlowTimer = 0;
    this.hoverboardTimer = 0;
    this.laserBlasterTimer = 0;
    this.blasterFireTimer = 0;
    this.blasterBeamTimer = 0;
    this.blasterRecoil = 0;
    if (this.blasterBeamRig) {
      this.blasterBeamRig.group.visible = false;
    }
    this.turboTimer = 0;
    this.surgeCharge = 0;
    this.surgeTimer = 0;
    this.airJumpsRemaining = 0;
    this.minAirJumpDelay = 0;
    this.doubleJumpSpinTimer = 0;
    this.fastFallActive = false;
    this.fastFallLandTimer = 0;
    this.lastHornElapsed = -10;
    this.postJetpackGrace = 0;
    this.nextOrbRushDist = TUNING.ORB_RUSH_INTERVAL_DIST;
    this.orbRushTimer = 0;
    this.orbRushSpawnAccum = 0;
    this.nextBossDist = TUNING.SENTRY_BOSS_INTERVAL_DIST;
    this.bossActive = false;
    this.bossEncounterCount = 0;
    this.bossKind = 'sentry';
    this.bossName = 'SENTRY DRONE';
    this.bossPhase = 'idle';
    this.bossPhaseTimer = 0;
    this.bossSalvosRemaining = 0;
    this.bossWarningLanes[0] = false;
    this.bossWarningLanes[1] = false;
    this.bossWarningLanes[2] = false;
    this.trainWarningLane = null;
    this.fourArmsTrainSmashUsed = false;
    this.slowMoTimer = 0;
    this.bossRig.update(false, 0, this.bossWarningLanes, false, this.bossKind);
    this.recentPickup = null;
    this.recentPickupTimer = 0;
    this.pendingStartBoosters = [];
    this.hudNotice = null;
    this.hudNoticeTimer = 0;
    this.closeCall = null;
    this.closeCallTimer = 0;
    this.orbComboCount = 0;
    this.orbComboTimer = 0;
    this.nearMissesCount = 0;
    this.maxCombo = 0;
    this.slidesCount = 0;
    this.distanceAsXlr8 = 0;
    this.orbsAsHeatblast = 0;
    this.hero.setForm(this.previewForm);
    this.hero.setPowerVisuals(
      {
        jetpack: false,
        magnet: false,
        shield: false,
        multiplier: false,
        jumpShoes: false,
        overdrive: false,
        timeSlow: false,
        hoverboard: false,
        laserBlaster: false,
        blasterRecoil: 0,
      },
      0
    );
    this.speedLines?.update(0, 0, 0x84ff4d);
    this.lane = 1;
    this.prevLane = 1;
    this.playerX = 0;
    this.playerY = 0;
    this.velY = 0;
    this.groundY = 0;
    this.isGrounded = true;
    this.coyoteTimer = 0;
    this.slideTimer = 0;
    this.jumpBuffer = 0;
    this.slideBuffer = 0;
    this.flightCamRoll = 0;
    this.sideBounceCooldown = 0;
    this.dizzyTimer = 0;
    this.dizzyDir = 1;
    this.invulnTimer = 0;
    this.rampGraceTimer = 0;
    this.rampGraceLane = -1;
    this.laneQueue = [];
    this.laneBufferTimer = 0;
    this.swipePointerId = null;
    this.swipeConsumed = false;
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
    this.onPlayerAction?.('lane');
  }

  public queueJump(): void {
    soundManager.unlock();
    // Bug #6 fix: Do not start a new run from Game Over via jump input
    if (this.phase === 'title') {
      this.startRun();
      return;
    }
    if (this.phase !== 'playing') return;
    this.jumpBuffer = this.inputBufferSec;
    this.onPlayerAction?.('jump');
  }

  public queueSlide(): void {
    soundManager.unlock();
    if (this.phase !== 'playing') return;
    this.slideBuffer = this.inputBufferSec;
    this.onPlayerAction?.('slide');
  }

  private awardStyle(label: string, points: number, accent: string, surgeGain = 5): void {
    const mult = this.multiplierTimer > 0 ? 2 : 1;
    const bonus = Math.round(points * mult);
    this.score += bonus;
    this.addSurgeCharge(surgeGain);
    this.styleCallout = { label, points: bonus, accent, id: this.styleSeq++ };
    this.styleCalloutTimer = 1.15;
    soundManager.playStyleCombo(Math.max(1, Math.min(4, Math.round(points / 80))));
    soundManager.triggerHaptic(16);
  }

  private triggerTransform(
    duration: number = FORM_DURATION,
    customNotice?: string,
    isGlitchShift = false
  ): void {
    const alienPool: HeroForm[] = [
      'xlr8',
      'diamondhead',
      'heatblast',
      'fourarms',
      'stinkfly',
      'ghostfreak',
      'upgrade',
      'wildmutt',
    ];
    const prevForm = this.activeForm;
    const candidates = alienPool.filter((f) => f !== this.activeForm);
    const nextForm = candidates[Math.floor(this.runRng() * candidates.length)];

    this.activeForm = nextForm;
    this.formPermanent = false;
    this.formTimer = duration;
    this.glitchShiftActive = isGlitchShift;
    this.ghostPhaseTimer = 0;
    this.ghostPhaseCooldown = 0;
    if (isGlitchShift || prevForm === 'ghostfreak') {
      this.invulnTimer = Math.max(this.invulnTimer, TUNING.FORM_REVERT_INVULN_DURATION);
    }
    if (nextForm === 'fourarms') {
      this.fourArmsTrainSmashUsed = false;
    }
    this.hero.setForm(nextForm);
    this.squashY = 1.28;
    this.shakeIntensity = 0.18;
    soundManager.play('transform');
    soundManager.triggerHaptic([20, 20, 28]);
    const burstColor = this.getFormAccentHex(nextForm);
    const formNoticeMap: Record<Exclude<HeroForm, 'ben'>, { text: string; accent: string }> = {
      xlr8: { text: 'XLR8! 1.42x SPEED', accent: '#38bdf8' },
      diamondhead: { text: 'DIAMONDHEAD! SMASH', accent: '#2dd4bf' },
      heatblast: { text: 'HEATBLAST! 2X ORBS', accent: '#f97316' },
      fourarms: { text: 'FOUR ARMS! TITAN SMASH', accent: '#ef4444' },
      stinkfly: { text: 'STINKFLY! WING GLIDE', accent: '#84cc16' },
      ghostfreak: { text: 'GHOSTFREAK! PHASE', accent: '#c084fc' },
      upgrade: { text: 'UPGRADE! TECH SURGE', accent: '#22d3ee' },
      wildmutt: { text: 'WILDMUTT! FERAL SPRINT', accent: '#f59e0b' },
    };
    const info = formNoticeMap[nextForm as Exclude<HeroForm, 'ben'>];
    this.showNotice(customNotice ?? info.text, info.accent, 1.5);
    this.hero.playTransformBurst?.(burstColor);
    this.particles.spawn(this.playerX, this.playerY + 1.1, 0, burstColor, 24, 10);
    this.particles.spawn(this.playerX, this.playerY + 1.15, 0, 0xffffff, 12, 8.5);
    this.emitHud();
  }

  private revertToBen(wasShieldBreak = false): void {
    // Grant brief post-expiry invulnerability so phasing/timed forms or glitch shifts don't crash mid-obstacle
    if (!wasShieldBreak) {
      this.invulnTimer = Math.max(this.invulnTimer, TUNING.FORM_REVERT_INVULN_DURATION);
    }

    // Omnitrix Timeout Glitch Event: 28% chance of one unstable form shift before reverting (never chains)
    if (!wasShieldBreak && !this.glitchShiftActive && this.activeForm !== 'ben' && this.runRng() < 0.28) {
      this.score += 200 * (this.multiplierTimer > 0 ? 2 : 1);
      this.triggerTransform(4.5, 'OMNITRIX TIMEOUT! GLITCH SHIFT +200', true);
      return;
    }

    this.glitchShiftActive = false;
    this.ghostPhaseTimer = 0;
    this.ghostPhaseCooldown = 0;
    if (!wasShieldBreak && this.equippedHero !== 'ben') {
      this.activeForm = this.equippedHero;
      this.formPermanent = true;
      this.formTimer = 0;
      this.hero.setForm(this.equippedHero);
      this.hero.playTransformBurst?.(0x65ff2e);
      this.particles.spawn(this.playerX, this.playerY + 1.1, 0, 0x65ff2e, 16, 8);
      this.emitHud();
      return;
    }

    this.activeForm = 'ben';
    this.formPermanent = false;
    this.formTimer = 0;
    this.hero.setForm('ben');
    this.hero.playTransformBurst?.(0x65ff2e);
    this.particles.spawn(this.playerX, this.playerY + 1.1, 0, 0x65ff2e, 18, 9);
    if (wasShieldBreak) {
      this.hitstopTimer = 0.045;
      this.shakeIntensity = 0.35;
      soundManager.play('smash');
      soundManager.triggerHaptic([30, 20, 45]);
      this.showNotice('ALIEN ARMOR SAVED YOU!', '#84ff4d', 1.4);
    }
    this.emitHud();
  }

  private addSurgeCharge(amount: number): void {
    if (this.surgeTimer > 0) return;
    const prev = this.surgeCharge;
    const wildmuttBonus = this.activeForm === 'wildmutt' ? 1.5 : 1;
    this.surgeCharge = Math.min(100, this.surgeCharge + amount * wildmuttBonus);
    if (prev < 100 && this.surgeCharge >= 100) {
      soundManager.play('transform');
      soundManager.triggerHaptic([24, 18, 36]);
      this.showNotice('OMNITRIX SURGE READY! [E]', '#84ff4d', 1.6);
      this.emitHud();
    }
  }

  public triggerOverdrive(): void {
    if (this.phase !== 'playing' || this.surgeTimer > 0 || this.surgeCharge < 100) return;
    soundManager.unlock();
    this.surgeCharge = 0;
    this.surgeTimer = TUNING.SURGE_DURATION;
    this.invulnTimer = Math.max(this.invulnTimer, 0.45);
    this.squashY = 1.18;
    this.shakeIntensity = Math.max(this.shakeIntensity, 0.24);
    soundManager.playSurge();
    soundManager.triggerHaptic([28, 18, 42]);
    this.hero.playTransformBurst?.(0xfacc15);
    this.particles.spawn(this.playerX, this.playerY + 1.1, 0, 0x84ff4d, 18, 9);
    this.particles.spawn(this.playerX, this.playerY + 1.15, 0, 0xfacc15, 16, 10.5);
    this.showNotice('SURGE BOOST!', '#84ff4d', 1.4);

    // Modest shockwave clears immediate barriers/drones right next to the hero
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const o = this.obstacles[i];
      if (o.smashed || o.kind === 'ramp' || o.kind === 'rail_gap') continue;
      if (o.kind !== 'hover_train' && o.kind !== 'moving_train' && o.z >= -8 && o.z <= 2) {
        const ox = o.x;
        const oz = o.z;
        const oy = Math.max(0.8, o.minY + 0.5);
        this.removeObstacleAt(i);
        this.smashedCount += 1;
        this.score += 50 * (this.multiplierTimer > 0 ? 2 : 1);
        this.particles.spawn(ox, oy, oz, 0x84ff4d, 10, 7);
      }
    }
    this.emitHud();
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    if (e.defaultPrevented || e.repeat || this.uiBlocked) return;
    const code = e.code;

    if (code === 'Escape' || code === 'KeyP') {
      if (this.phase === 'playing' || this.phase === 'paused') {
        this.togglePause();
      }
      return;
    }

    if (code === 'Enter' || code === 'Space') {
      const target = e.target as HTMLElement | null;
      if (target?.closest('button, a, input, select, textarea, [role="dialog"]')) {
        return;
      }
      // Bug #6 fix: Do not accidentally start a new run on Space/Enter during Game Over
      if (this.phase === 'title') {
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
    } else if (code === 'KeyE' || code === 'ShiftLeft' || code === 'ShiftRight') {
      e.preventDefault();
      this.triggerOverdrive();
    }
  };

  private activatePowerUp(kind: PowerUpKind, fromBooster = false): void {
    const wasAlreadyActive =
      kind === 'jetpack'
        ? this.jetpackTimer > 0
        : kind === 'magnet'
          ? this.magnetTimer > 0
          : kind === 'multiplier'
            ? this.multiplierTimer > 0
            : kind === 'jump_shoes'
              ? this.jumpShoesTimer > 0
              : kind === 'time_slow'
                ? this.timeSlowTimer > 0
                : kind === 'hoverboard'
                  ? this.hoverboardTimer > 0
                  : kind === 'laser_blaster'
                    ? this.laserBlasterTimer > 0
                    : this.shieldTimer > 0;

    if (!fromBooster) {
      soundManager.playPowerUp(kind);
      soundManager.triggerHaptic(20);
      this.score += 120 * (this.multiplierTimer > 0 ? 2 : 1);
      this.recentPickup = { kind, id: this.pickupSeq++, extended: wasAlreadyActive };
      this.recentPickupTimer = 1.65;
    }

    const techBoost = this.activeForm === 'upgrade' ? 1.2 : 1.0;

    if (kind === 'jetpack') {
      const wasFlying = this.jetpackTimer > 0;
      this.jetpackTimer = this.jetpackDuration * techBoost;
      this.slideTimer = 0;
      this.fastFallActive = false;
      this.fastFallLandTimer = 0;
      this.blasterBeamTimer = 0;
      if (this.blasterBeamRig) {
        this.blasterBeamRig.group.visible = false;
      }
      this.dizzyTimer = 0;
      this.velY = 0;
      this.shakeIntensity = Math.max(this.shakeIntensity, 0.22);
      this.hero.playTransformBurst?.(0xf97316);
      this.particles.spawn(this.playerX, this.playerY + 1.0, 0.25, 0xf97316, 18, 10.5);
      this.particles.spawn(this.playerX, this.playerY + 1.05, 0.25, 0xfacc15, 14, 9.5);
      this.particles.spawn(this.playerX, this.playerY + 1.15, 0.2, 0x65ff2e, 10, 8.5);
      if (!wasFlying) {
        // Seed initial skyway orb stream along seeded lanes
        let skyLane = this.lane;
        for (let z = -14; z >= -46; z -= 4) {
          if (this.runRng() < 0.35) {
            skyLane = Math.max(0, Math.min(2, skyLane + (this.runRng() < 0.5 ? -1 : 1)));
          }
          const orb = this.entityBuilder.acquireCollectible('orb', skyLane, 4.65, z);
          this.collectibles.push(orb);
          this.scene.add(orb.mesh);
        }
      }
    } else if (kind === 'jump_shoes') {
      this.jumpShoesTimer = this.jumpShoesDuration * techBoost;
      this.airJumpsRemaining = 1;
      this.minAirJumpDelay = 0;
      this.hero.playTransformBurst?.(0xa3ff33);
      this.particles.spawn(this.playerX, this.playerY + 0.3, 0, 0xa3ff33, 22, 9.5);
      this.particles.spawn(this.playerX, this.playerY + 0.3, 0, 0x38bdf8, 12, 7.5);
    } else if (kind === 'magnet') {
      this.magnetTimer = this.magnetDuration * techBoost;
      this.hero.playTransformBurst?.(0x38bdf8);
      this.particles.spawn(this.playerX, this.playerY + 1.0, 0, 0x38bdf8, 20, 9.5);
      this.particles.spawn(this.playerX, this.playerY + 1.05, 0, 0xef4444, 10, 8);
    } else if (kind === 'multiplier') {
      this.multiplierTimer = this.multiplierDuration * techBoost;
      this.hero.playTransformBurst?.(0xfacc15);
      this.particles.spawn(this.playerX, this.playerY + 1.0, 0, 0xfacc15, 20, 9.5);
      this.particles.spawn(this.playerX, this.playerY + 1.05, 0, 0xfef08a, 12, 8);
    } else if (kind === 'time_slow') {
      this.timeSlowTimer = this.timeSlowDuration * techBoost;
      this.hero.playTransformBurst?.(0x818cf8);
      this.particles.spawn(this.playerX, this.playerY + 1.05, 0, 0x818cf8, 20, 9.5);
      this.particles.spawn(this.playerX, this.playerY + 1.1, 0, 0x38bdf8, 14, 8.5);
    } else if (kind === 'hoverboard') {
      this.hoverboardTimer = this.hoverboardDuration * techBoost;
      this.slideTimer = 0;
      this.hero.playTransformBurst?.(0x65ff2e);
      this.particles.spawn(this.playerX, this.playerY + 0.35, 0, 0x65ff2e, 22, 9.5);
      this.particles.spawn(this.playerX, this.playerY + 0.4, 0, 0x22d3ee, 14, 8.5);
    } else if (kind === 'laser_blaster') {
      this.laserBlasterTimer = this.laserBlasterDuration * techBoost;
      this.blasterFireTimer = 0.08;
      this.blasterRecoil = 0;
      this.hero.playTransformBurst?.(0xf43f5e);
      this.particles.spawn(this.playerX, this.playerY + 1.15, 0, 0xf43f5e, 22, 10);
      this.particles.spawn(this.playerX, this.playerY + 1.15, 0, 0xfacc15, 14, 8.5);
    } else {
      this.shieldTimer = this.shieldDuration * techBoost;
      this.hero.playTransformBurst?.(0x2dd4bf);
      this.particles.spawn(this.playerX, this.playerY + 1.0, 0, 0x2dd4bf, 22, 10);
      this.particles.spawn(this.playerX, this.playerY + 1.05, 0, 0x99f6e4, 12, 8);
    }
    this.emitHud();
  }

  private handleAudioUnlock = (): void => {
    soundManager.unlock();
  };

  private handlePointerDown = (e: PointerEvent): void => {
    soundManager.unlock();
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, a, [data-no-swipe]')) return;

    if (this.phase === 'title') {
      this.lobbyDragging = true;
      this.lobbyDragPointerId = e.pointerId;
      this.lobbyDragLastX = e.clientX;
      this.lobbyDragTravel = 0;
      return;
    }

    if (this.phase !== 'playing' || !this.swipeEnabled) return;

    this.swipePointerId = e.pointerId;
    this.swipeStartX = e.clientX;
    this.swipeStartY = e.clientY;
    this.swipeConsumed = false;
  };

  private handlePointerMove = (e: PointerEvent): void => {
    if (this.phase === 'title' && this.lobbyDragging && e.pointerId === this.lobbyDragPointerId) {
      const dx = e.clientX - this.lobbyDragLastX;
      this.lobbyDragLastX = e.clientX;
      this.lobbyDragTravel += Math.abs(dx);
      this.lobbyYawOffset = THREE.MathUtils.clamp(this.lobbyYawOffset + dx * 0.012, -1.8, 1.8);
      return;
    }

    if (this.phase !== 'playing' || !this.swipeEnabled) return;
    if (this.swipePointerId !== e.pointerId || this.swipeConsumed) return;

    const dx = e.clientX - this.swipeStartX;
    const dy = e.clientY - this.swipeStartY;
    const threshold = this.swipeThreshold;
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
    if (this.lobbyDragging && this.lobbyDragPointerId === e.pointerId) {
      if (this.phase === 'title' && this.lobbyDragTravel < 8) {
        this.lobbyPoseTimer = 0.85;
        soundManager.play('lane');
        const accent = this.getFormAccentHex(this.previewForm);
        this.hero.playTransformBurst?.(accent);
        this.particles.spawn(0, 1.1, 0, accent, 10, 6);
      }
      this.lobbyDragging = false;
      this.lobbyDragPointerId = null;
    }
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
    this.contextLost = true;
    cancelAnimationFrame(this.rafId);
    clearTimeout(this.timerId);
    this.pendingSync = null;
    if (this.phase === 'playing') {
      this.togglePause();
    }
  };

  private handleContextRestored = (): void => {
    if (this.disposed) return;
    this.contextLost = false;
    this.lastViewportW = 0;
    this.lastViewportH = 0;
    this.lastPixelRatio = 0;
    this.rebuildEnvTexture();
    this.applyQualityMode(this.effectiveQuality);
    this.precompileShaders();
    this.clock.getDelta();
    this.tick();
  };

  private handleResize = (): void => {
    if (this.disposed || this.contextLost || !this.renderer || this.isContextLost()) return;
    const w = Math.max(1, this.container.clientWidth || window.innerWidth || 1280);
    const h = Math.max(1, this.container.clientHeight || window.innerHeight || 720);
    if (w === this.lastViewportW && h === this.lastViewportH) return;
    this.lastViewportW = w;
    this.lastViewportH = h;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private handleBlur = (): void => {
    this.persistRunCheckpoint();
    if (this.phase === 'playing') {
      this.togglePause();
    } else if (this.phase === 'countdown') {
      this.blurredDuringCountdown = true;
    } else if (this.phase === 'revivePrompt' && !this.revivePaused) {
      // Bug #3 fix: Pause 5s revive timer if window loses focus
      this.revivePaused = true;
      this.emitHud();
    }
  };

  private handleFocus = (): void => {
    this.clock.getDelta();
    this.blurredDuringCountdown = false;
    if (
      this.phase === 'revivePrompt' &&
      this.revivePaused &&
      (typeof document === 'undefined' || !document.hidden)
    ) {
      this.revivePaused = false;
      this.emitHud();
    }
  };

  private handlePageHide = (): void => {
    this.persistRunCheckpoint();
  };

  private handleVisibilityChange = (): void => {
    if (document.hidden) {
      this.persistRunCheckpoint();
      if (this.phase === 'playing') {
        this.togglePause();
      } else if (this.phase === 'countdown') {
        this.blurredDuringCountdown = true;
      } else if (this.phase === 'revivePrompt' && !this.revivePaused) {
        this.revivePaused = true;
        this.emitHud();
      }
    } else {
      this.clock.getDelta();
      this.blurredDuringCountdown = false;
      soundManager.resumeIfNeeded();
      if (this.phase === 'revivePrompt' && this.revivePaused) {
        this.revivePaused = false;
        this.emitHud();
      }
    }
  };

  private bindEvents(): void {
    const canvas = this.renderer.domElement;
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('resize', this.handleResize);
    window.visualViewport?.addEventListener('resize', this.handleResize);
    window.addEventListener('blur', this.handleBlur);
    window.addEventListener('focus', this.handleFocus);
    window.addEventListener('pagehide', this.handlePageHide);
    window.addEventListener('beforeunload', this.handlePageHide);
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
    window.addEventListener('pointerdown', this.handleAudioUnlock, { passive: true });
    canvas.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUpOrCancel);
    window.addEventListener('pointercancel', this.handlePointerUpOrCancel);
    canvas.addEventListener('touchmove', this.handleTouchMovePrevent, { passive: false });
    canvas.addEventListener('webglcontextlost', this.handleContextLost);
    canvas.addEventListener('webglcontextrestored', this.handleContextRestored);
  }

  private unbindEvents(): void {
    const canvas = this.renderer.domElement;
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('resize', this.handleResize);
    window.visualViewport?.removeEventListener('resize', this.handleResize);
    window.removeEventListener('blur', this.handleBlur);
    window.removeEventListener('focus', this.handleFocus);
    window.removeEventListener('pagehide', this.handlePageHide);
    window.removeEventListener('beforeunload', this.handlePageHide);
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    window.removeEventListener('pointerdown', this.handleAudioUnlock);
    canvas.removeEventListener('pointerdown', this.handlePointerDown);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUpOrCancel);
    window.removeEventListener('pointercancel', this.handlePointerUpOrCancel);
    canvas.removeEventListener('touchmove', this.handleTouchMovePrevent);
    canvas.removeEventListener('webglcontextlost', this.handleContextLost);
    canvas.removeEventListener('webglcontextrestored', this.handleContextRestored);
  }

  private getCountdownLabel(): string {
    if (this.phase !== 'countdown') return '';
    const p = 1 - Math.max(0, this.countdownTimer) / Math.max(0.1, this.countdownDuration);
    if (this.countdownDuration > 0.6) {
      if (p < 0.28) return '3';
      if (p < 0.56) return '2';
      if (p < 0.82) return '1';
      return 'GO!';
    }
    return p < 0.65 ? 'READY' : 'GO!';
  }

  private emitHud(): void {
    const shownForm = this.phase === 'title' ? this.previewForm : this.activeForm;
    this.onHudUpdate({
      phase: this.phase,
      score: Math.floor(this.score),
      distance: Math.floor(this.distance),
      orbs: this.orbs,
      coinsEarned: this.coinsEarned,
      distanceBonusCoins: this.getDistanceBonusCoins(),
      bestScore: Math.floor(this.bestScore),
      bestDistance: Math.floor(this.bestDistance),
      isNewBest: this.score > this.bestScoreAtRunStart && this.score > 0,
      form: shownForm,
      formTimer: this.formTimer,
      formDuration: FORM_DURATION,
      formPermanent: this.phase === 'title' ? shownForm !== 'ben' : this.formPermanent,
      ghostPhaseActive: this.ghostPhaseTimer > 0,
      ghostPhaseTimer: this.ghostPhaseTimer,
      ghostPhaseDuration: TUNING.GHOSTFREAK_PHASE_DURATION,
      ghostPhaseCooldown: this.ghostPhaseCooldown,
      ghostPhaseCooldownDuration: TUNING.GHOSTFREAK_PHASE_COOLDOWN,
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
      jumpShoesTimer: this.jumpShoesTimer,
      jumpShoesDuration: this.jumpShoesDuration,
      timeSlowTimer: this.timeSlowTimer,
      timeSlowDuration: this.timeSlowDuration,
      hoverboardTimer: this.hoverboardTimer,
      hoverboardDuration: this.hoverboardDuration,
      laserBlasterTimer: this.laserBlasterTimer,
      laserBlasterDuration: this.laserBlasterDuration,
      turboTimer: this.turboTimer,
      turboDuration: 2.2,
      scoreMultiplier: this.multiplierTimer > 0 ? 2 : 1,
      comboCount: this.orbComboCount,
      comboMultiplier: this.getComboMultiplier(),
      closeCall: this.closeCall,
      styleCallout: this.styleCallout,
      recentPickup: this.recentPickup,
      hudNotice: this.hudNotice,
      revivesUsed: this.revivesUsedInRun,
      reviveCost: this.getReviveCost(),
      reviveTimer: this.reviveCountdown,
      reviveDuration: TUNING.REVIVE_COUNTDOWN_SEC,
      revivePaused: this.revivePaused,
      countdownText: this.getCountdownLabel(),
      trainWarningLane: this.trainWarningLane,
      bossActive: this.bossActive,
      bossKind: this.bossKind,
      bossName: this.bossName,
      bossWarningLanes: [
        this.bossWarningLanes[0],
        this.bossWarningLanes[1],
        this.bossWarningLanes[2],
      ],
      bossFiring: this.bossActive && this.bossPhase === 'fire',
      surgeCharge: Math.min(100, Math.round(this.surgeCharge)),
      surgeActive: this.surgeTimer > 0,
      surgeTimer: this.surgeTimer,
      surgeDuration: TUNING.SURGE_DURATION,
      zoneIndex: this.currentZoneIndex,
      zoneLabel: ZONE_PALETTES[this.currentZoneIndex].label,
      dailyChallenge: this.isDailyChallenge,
      dailyChallengeDate: this.dailyChallengeDate,
    });
  }

  public getReviveCost(): number {
    return TUNING.REVIVE_COSTS[Math.min(this.revivesUsedInRun, TUNING.REVIVE_COSTS.length - 1)];
  }

  public canRevive(): boolean {
    return (
      this.phase === 'revivePrompt' &&
      this.revivesUsedInRun < TUNING.MAX_REVIVES_PER_RUN
    );
  }

  public reviveRun(): boolean {
    // Bug #1 fix: enforce phase + revive limit strictly
    if (!this.canRevive()) return false;
    this.revivesUsedInRun += 1;
    this.reviveCountdown = 0;
    this.revivePaused = false;
    this.invulnTimer = TUNING.REVIVE_INVULN_DURATION;
    this.reviveSlowTimer = TUNING.REVIVE_SLOW_DURATION;
    this.slowMoTimer = 0;
    this.currentSpeed = Math.max(TUNING.BASE_START_SPEED * 0.85, this.currentSpeed * TUNING.REVIVE_SPEED_MULT);
    this.slideTimer = 0;
    this.fastFallActive = false;
    this.fastFallLandTimer = 0;
    this.jumpBuffer = 0;
    this.slideBuffer = 0;
    this.laneQueue = [];
    this.laneBufferTimer = 0;
    this.coyoteTimer = 0;
    this.sideBounceCooldown = 0;
    this.dizzyTimer = 0;
    this.dizzyDir = 1;
    this.postJetpackGrace = 0;
    this.hitstopTimer = 0;
    this.hudSyncAccum = 0;
    this.swipePointerId = null;
    this.swipeConsumed = false;
    this.turboTimer = 0;
    this.surgeTimer = 0;
    this.ghostPhaseTimer = 0;
    this.ghostPhaseCooldown = 0;
    this.blasterBeamTimer = 0;
    this.blasterFireTimer = 0;
    this.blasterRecoil = 0;
    if (this.blasterBeamRig) {
      this.blasterBeamRig.group.visible = false;
    }
    this.recentPickup = null;
    this.recentPickupTimer = 0;
    this.hudNotice = null;
    this.hudNoticeTimer = 0;
    this.styleCallout = null;
    this.styleCalloutTimer = 0;
    this.closeCall = null;
    this.closeCallTimer = 0;
    this.airJumpsRemaining = this.jumpShoesTimer > 0 ? 1 : 0;
    this.minAirJumpDelay = 0;
    this.doubleJumpSpinTimer = 0;
    // Bug #5 fix: clamp lane & snap player squarely onto ground before clearing swept obstacles
    this.lane = Math.max(0, Math.min(2, this.lane));
    this.prevLane = this.lane;
    this.playerX = LANE_X[this.lane];
    this.velY = 0;
    this.groundY = 0;
    this.playerY = 0;
    this.isGrounded = true;
    this.rampGraceTimer = 0;
    this.rampGraceLane = -1;
    this.trainWarningLane = null;
    this.deathElapsed = 0;
    this.deathSlamDone = false;
    this.deathOverloadTriggered = false;
    this.deathKnockZ = 0;
    this.deathStartX = this.playerX;
    this.deathDriftX = 0;
    this.deathCause = 'hover_train';
    this.deathVariant = 0;
    this.deathSparkAccum = 0;
    this.hero.resetDeathPose();
    this.restoreHeroMaterialsAfterCrash();
    this.hero.wrapper.position.set(this.playerX, this.playerY, 0);
    this.hero.wrapper.visible = true;

    // Clear all obstacles (including rail_gap pits & trailing train hulls) intersecting [-40m, +14m]
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const o = this.obstacles[i];
      if (
        o.z + o.halfZ >= -TUNING.REVIVE_CLEAR_METERS &&
        Math.min(o.z, o.prevZ) - o.halfZ <= 14
      ) {
        this.removeObstacleAt(i);
      }
    }

    if (this.bossActive) {
      this.bossPhase = 'cooldown';
      this.bossPhaseTimer = 1.2;
      this.bossWarningLanes[0] = false;
      this.bossWarningLanes[1] = false;
      this.bossWarningLanes[2] = false;
    }

    this.phase = 'playing';
    soundManager.setMusicContext('run');
    this.clock.getDelta();
    soundManager.playRevive();
    soundManager.triggerHaptic([24, 16, 36]);
    this.particles.spawn(this.playerX, this.playerY + 1.1, 0, 0x39e600, 26, 11);
    this.showNotice('REVIVED!', '#39e600', 1.6);
    this.emitHud();
    return true;
  }

  public declineRevive(): void {
    if (this.phase !== 'revivePrompt') return;
    this.finalizeGameOver();
  }

  private getComboMultiplier(): number {
    if (this.orbComboCount >= TUNING.COMBO_TIER3_COUNT) return 3;
    if (this.orbComboCount >= TUNING.COMBO_TIER2_COUNT) return 2;
    return 1;
  }

  private pickBossTargetLanes(): void {
    const shuffled = shuffleLanesInto(this.laneScratch, this.runRng);
    this.bossWarningLanes[0] = false;
    this.bossWarningLanes[1] = false;
    this.bossWarningLanes[2] = false;
    // Target 2 lanes and always leave shuffled[2] safe
    this.bossWarningLanes[shuffled[0]] = true;
    this.bossWarningLanes[shuffled[1]] = true;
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

    if (this.activeForm === 'ghostfreak' && this.formPermanent) {
      if (this.ghostPhaseTimer > 0) {
        this.ghostPhaseTimer = Math.max(0, this.ghostPhaseTimer - dt);
        if (this.ghostPhaseTimer === 0) {
          this.ghostPhaseCooldown = TUNING.GHOSTFREAK_PHASE_COOLDOWN;
          this.invulnTimer = Math.max(this.invulnTimer, 0.5);
          this.emitHud();
        }
      } else if (this.ghostPhaseCooldown > 0) {
        const prevCd = this.ghostPhaseCooldown;
        this.ghostPhaseCooldown = Math.max(0, this.ghostPhaseCooldown - dt);
        if (prevCd > 0 && this.ghostPhaseCooldown === 0) {
          this.showNotice('SPECTRAL PHASE READY!', '#c084fc', 1.1);
          this.emitHud();
        }
      }
    } else {
      this.ghostPhaseTimer = 0;
      this.ghostPhaseCooldown = 0;
    }

    const wasFlying = this.jetpackTimer > 0;
    if (this.jetpackTimer > 0) {
      this.jetpackTimer = Math.max(0, this.jetpackTimer - dt);
      if (wasFlying && this.jetpackTimer === 0) {
        this.postJetpackGrace = 0.85;
        this.particles.spawn(this.playerX, this.playerY + 1.1, 0.2, 0x7dd3fc, 12, 6.5);
        this.particles.spawn(this.playerX, this.playerY + 1.0, 0.25, 0xfacc15, 8, 5.5);
      }
    }
    if (this.magnetTimer > 0) this.magnetTimer = Math.max(0, this.magnetTimer - dt);
    if (this.multiplierTimer > 0) this.multiplierTimer = Math.max(0, this.multiplierTimer - dt);
    if (this.shieldTimer > 0) this.shieldTimer = Math.max(0, this.shieldTimer - dt);
    if (this.jumpShoesTimer > 0) {
      this.jumpShoesTimer = Math.max(0, this.jumpShoesTimer - dt);
      if (this.jumpShoesTimer === 0 && !this.isGrounded) {
        this.airJumpsRemaining = 0;
      }
    }
    if (this.timeSlowTimer > 0) {
      this.timeSlowTimer = Math.max(0, this.timeSlowTimer - dt);
    }
    if (this.hoverboardTimer > 0) {
      this.hoverboardTimer = Math.max(0, this.hoverboardTimer - dt);
    }
    if (this.laserBlasterTimer > 0) {
      this.laserBlasterTimer = Math.max(0, this.laserBlasterTimer - dt);
    }
    if (this.blasterRecoil > 0) {
      this.blasterRecoil = Math.max(0, this.blasterRecoil - dt * 5.2);
    }
    if (this.blasterBeamTimer > 0) {
      this.blasterBeamTimer = Math.max(0, this.blasterBeamTimer - dt);
      this.blasterImpactZ += this.currentSpeed * dt * 0.55;
    }
    if (this.turboTimer > 0) this.turboTimer = Math.max(0, this.turboTimer - dt);
    if (this.surgeTimer > 0) {
      this.surgeTimer = Math.max(0, this.surgeTimer - dt);
    }
    if (this.postJetpackGrace > 0) this.postJetpackGrace = Math.max(0, this.postJetpackGrace - dt);
    if (this.recentPickupTimer > 0) {
      this.recentPickupTimer -= dt;
      if (this.recentPickupTimer <= 0) {
        this.recentPickup = null;
      }
    }
    if (this.hudNoticeTimer > 0) {
      this.hudNoticeTimer -= dt;
      if (this.hudNoticeTimer <= 0) {
        this.hudNotice = null;
      }
    }
    if (this.closeCallTimer > 0) {
      this.closeCallTimer -= dt;
      if (this.closeCallTimer <= 0) {
        this.closeCall = null;
      }
    }
    if (this.styleCalloutTimer > 0) {
      this.styleCalloutTimer -= dt;
      if (this.styleCalloutTimer <= 0) {
        this.styleCallout = null;
      }
    }
    if (this.nearMissChainTimer > 0) {
      this.nearMissChainTimer -= dt;
      if (this.nearMissChainTimer <= 0) {
        this.nearMissChain = 0;
      }
    }
    if (this.orbComboTimer > 0) {
      this.orbComboTimer -= dt;
      if (this.orbComboTimer <= 0) {
        this.orbComboTimer = 0;
        this.orbComboCount = 0;
      }
    }
    if (this.reviveSlowTimer > 0) {
      this.reviveSlowTimer = Math.max(0, this.reviveSlowTimer - dt);
    }

    const isFlying = this.jetpackTimer > 0;
    const isSurging = this.surgeTimer > 0;
    const isTurbo = this.turboTimer > 0;
    const isTimeSlowed = this.timeSlowTimer > 0;
    const isHoverboarding = this.hoverboardTimer > 0 && !isFlying;
    const scoreMult = this.multiplierTimer > 0 ? 2 : 1;

    if (isFlying) {
      this.dizzyTimer = 0;
    } else if (this.dizzyTimer > 0) {
      this.dizzyTimer = Math.max(0, this.dizzyTimer - dt);
    }

    if (this.mats.turboPad?.map) {
      this.mats.turboPad.map.offset.y = (this.mats.turboPad.map.offset.y - dt * 1.45) % 1;
      this.mats.turboPad.emissiveIntensity = 1.05 + Math.sin(elapsed * 8) * 0.25;
    }

    // Smooth difficulty speed ramp (temporarily -15% after revive or mild stumble slowdown while dizzy)
    const rampSpeed = Math.min(TUNING.MAX_RAMP_SPEED, TUNING.BASE_START_SPEED + this.distance * TUNING.SPEED_RAMP_PER_METER);
    const reviveMult = this.reviveSlowTimer > 0 ? TUNING.REVIVE_SPEED_MULT : 1.0;
    const dizzyMult = this.dizzyTimer > 0 ? TUNING.SIDE_DIZZY_SPEED_MULT : 1.0;
    const formBoost =
      this.activeForm === 'xlr8'
        ? 1.42
        : this.activeForm === 'wildmutt'
          ? 1.24
          : this.activeForm === 'heatblast'
            ? 1.18
            : this.activeForm === 'stinkfly'
              ? 1.15
              : this.activeForm === 'diamondhead'
                ? 1.12
                : this.activeForm === 'fourarms'
                  ? 1.10
                  : 1.0;
    const jetBoost = isFlying ? (this.upgradeLevels.jetpack >= 5 ? 1.55 : 1.35) : 1.0;
    const boardBoost = isHoverboarding
      ? this.upgradeLevels.hoverboard >= 5
        ? 1.22
        : this.upgradeLevels.hoverboard >= 4
          ? 1.15
          : 1.0
      : 1.0;
    const timeSlowMult = isTimeSlowed ? 0.66 : 1.0;
    const surgeBoost = isSurging ? 1.14 : 1.0;
    const turboBoost = isTurbo ? 1.28 : 1.0;
    this.baseSpeed = rampSpeed;
    this.currentSpeed = THREE.MathUtils.damp(
      this.currentSpeed,
      rampSpeed * formBoost * jetBoost * boardBoost * surgeBoost * turboBoost * reviveMult * dizzyMult * timeSlowMult,
      5,
      dt
    );

    const stepZ = this.currentSpeed * dt;
    this.distance += stepZ;
    if (this.activeForm === 'xlr8') {
      this.distanceAsXlr8 += stepZ;
    }
    this.updateZoneTransition(dt);
    const stormIntensity = this.currentZoneIndex === 4 ? 1.0 : 0;
    this.weatherPool?.update(dt, stormIntensity);
    soundManager.setMusicIntensity({
      speedRatio: Math.max(
        0,
        Math.min(1, (this.currentSpeed - TUNING.BASE_START_SPEED) / (TUNING.MAX_RAMP_SPEED - TUNING.BASE_START_SPEED))
      ),
      bossActive: this.bossActive,
      overdrive: isSurging,
    });
    this.score += stepZ * (this.activeForm === 'ben' ? 1.5 : 2.5) * scoreMult;

    this.checkpointAccum += dt;
    if (this.checkpointAccum >= 1.5) {
      this.checkpointAccum = 0;
      this.persistRunCheckpoint();
    }

    if (this.score > this.bestScore) this.bestScore = this.score;
    if (this.distance > this.bestDistance) this.bestDistance = this.distance;

    if (this.sideBounceCooldown > 0) {
      this.sideBounceCooldown = Math.max(0, this.sideBounceCooldown - dt);
    }
    if (this.invulnTimer > 0) {
      this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    }
    this.hero.wrapper.visible =
      this.invulnTimer > 0 && !isSurging ? Math.floor(elapsed * 22) % 2 === 0 : true;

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
        soundManager.play('lane', 1.0, (targetLane - 1) * 0.38);
      } else if (!isFlying && Math.abs(this.playerX - LANE_X[this.lane]) < 1.05) {
        // Outer track boundary bump (far left/right track walls on open road)
        this.laneQueue = [];
        this.laneBufferTimer = 0;
        const wallBumpX = LANE_X[this.lane] + dir * 0.92;
        this.playerX = dir < 0 ? Math.min(this.playerX, wallBumpX) : Math.max(this.playerX, wallBumpX);
        this.hero.wrapper.position.x = this.playerX;
        this.triggerSideDizzy((-dir) as -1 | 1, this.playerY + 1.0, 'wall');
      }
      if (this.laneQueue.length === 0) {
        this.laneBufferTimer = 0;
      }
    }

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

    // Trigger Orb Rush bonus segment every 1000m (5 seconds of 3-lane orbs, zero obstacles)
    if (!this.bossActive && this.distance >= this.nextOrbRushDist && this.orbRushTimer <= 0) {
      this.orbRushTimer = TUNING.ORB_RUSH_DURATION;
      this.orbRushSpawnAccum = TUNING.ORB_RUSH_ROW_STEP;
      this.nextOrbRushDist += TUNING.ORB_RUSH_INTERVAL_DIST;
      this.showNotice('ORB RUSH!', '#84ff4d', 2.4);
      soundManager.playOrbRush();
      // Clear upcoming obstacles ahead so the 5-second Orb Rush corridor is unobstructed
      for (let i = this.obstacles.length - 1; i >= 0; i--) {
        const obs = this.obstacles[i];
        const cutoffZ =
          obs.kind === 'hover_train' || obs.kind === 'moving_train' ? -2.2 : -0.8;
        if (obs.z + obs.halfZ < cutoffZ) {
          this.removeObstacleAt(i);
        }
      }
      this.nextSpawnZ = -85;
    }

    // Trigger Rotating Boss Wave every 1500m (when not in Orb Rush)
    if (!this.bossActive && this.orbRushTimer <= 0 && this.distance >= this.nextBossDist) {
      const bossEntry = BOSS_ROTATION[this.bossEncounterCount % BOSS_ROTATION.length];
      this.bossEncounterCount += 1;
      this.bossKind = bossEntry.kind;
      this.bossName = bossEntry.name;
      this.bossActive = true;
      this.nextBossDist += TUNING.SENTRY_BOSS_INTERVAL_DIST;
      this.bossSalvosRemaining = TUNING.SENTRY_BOSS_SALVOS;
      this.bossPhase = 'warn';
      this.bossPhaseTimer = TUNING.SENTRY_BOSS_WARN_SEC;
      this.pickBossTargetLanes();
      this.showNotice(`${bossEntry.name} INCOMING!`, bossEntry.accent, 2.0);
      soundManager.playBossWarning();
      soundManager.triggerHaptic([24, 18, 36]);
      for (let i = this.obstacles.length - 1; i >= 0; i--) {
        const obs = this.obstacles[i];
        const cutoffZ =
          obs.kind === 'hover_train' || obs.kind === 'moving_train' ? -2.2 : -0.8;
        if (obs.z + obs.halfZ < cutoffZ) {
          this.removeObstacleAt(i);
        }
      }
      this.nextSpawnZ = -86;
    }

    if (this.orbRushTimer > 0) {
      this.orbRushTimer = Math.max(0, this.orbRushTimer - dt);
      this.orbRushSpawnAccum += stepZ;
      while (this.orbRushSpawnAccum >= TUNING.ORB_RUSH_ROW_STEP) {
        this.orbRushSpawnAccum -= TUNING.ORB_RUSH_ROW_STEP;
        const orbY = isFlying ? 4.65 : 0.9;
        for (let lane = 0; lane < 3; lane++) {
          const rushOrb = this.entityBuilder.acquireCollectible('orb', lane, orbY, -62);
          this.collectibles.push(rushOrb);
          this.scene.add(rushOrb.mesh);
        }
      }
      if (this.orbRushTimer === 0) {
        this.nextSpawnZ = -82;
      }
    } else if (this.bossActive) {
      this.bossPhaseTimer -= dt;
      if (this.bossPhase === 'warn' && this.bossPhaseTimer <= 0) {
        this.bossPhase = 'fire';
        this.bossPhaseTimer = TUNING.SENTRY_BOSS_FIRE_SEC;
        this.shakeIntensity = Math.max(this.shakeIntensity, 0.24);
        soundManager.playBossLaser();
        soundManager.triggerHaptic([18, 16, 30]);
      } else if (this.bossPhase === 'fire') {
        if (
          !isFlying &&
          this.invulnTimer <= 0 &&
          this.postJetpackGrace <= 0 &&
          this.bossWarningLanes[this.lane] &&
          Math.abs(this.playerX - LANE_X[this.lane]) < 0.85
        ) {
          if (this.shieldTimer > 0) {
            this.shieldTimer = 0;
            this.invulnTimer = this.upgradeLevels.shield >= 4 ? 1.35 : 0.9;
            if (this.upgradeLevels.shield >= 3) {
              for (let k = this.obstacles.length - 1; k >= 0; k--) {
                const adj = this.obstacles[k];
                if (adj.kind !== 'rail_gap' && adj.z >= -12 && adj.z <= 4) {
                  this.removeObstacleAt(k);
                }
              }
            }
            if (this.upgradeLevels.shield >= 5) {
              this.score += 150 * scoreMult;
            }
            this.hitstopTimer = 0.045;
            this.shakeIntensity = 0.36;
            soundManager.playShieldSave('shield');
            this.showNotice('OMNI-SHIELD SAVED YOU!', '#2dd4bf', 1.4);
            this.particles.spawn(this.playerX, this.playerY + 1.1, 0, 0x2dd4bf, 24, 11);
          } else if (this.hoverboardTimer > 0) {
            this.hoverboardTimer = 0;
            this.invulnTimer = 1.05;
            if (this.upgradeLevels.hoverboard >= 3) {
              for (let k = this.obstacles.length - 1; k >= 0; k--) {
                const adj = this.obstacles[k];
                if (adj.kind !== 'rail_gap' && adj.z >= -12 && adj.z <= 4) {
                  this.removeObstacleAt(k);
                }
              }
            }
            if (this.upgradeLevels.hoverboard >= 5) {
              this.score += 120 * scoreMult;
            }
            this.hitstopTimer = 0.045;
            this.shakeIntensity = 0.34;
            soundManager.playShieldSave('hoverboard');
            this.showNotice('HOVERBOARD SAVED YOU!', '#65ff2e', 1.4);
            this.particles.spawn(this.playerX, this.playerY + 0.7, 0, 0x65ff2e, 24, 11);
          } else if (this.activeForm !== 'ben') {
            this.invulnTimer = 0.9;
            this.revertToBen(true);
          } else {
            this.bossRig.update(false, elapsed, this.bossWarningLanes, false, this.bossKind);
            this.triggerCrash('boss_laser');
            return;
          }
        }
        if (this.bossPhaseTimer <= 0) {
          this.bossSalvosRemaining -= 1;
          if (this.bossSalvosRemaining <= 0) {
            this.bossActive = false;
            this.bossPhase = 'idle';
            this.bossWarningLanes[0] = false;
            this.bossWarningLanes[1] = false;
            this.bossWarningLanes[2] = false;
            this.sentryBossesDefeated += 1;
            this.score += TUNING.SENTRY_BOSS_SCORE * scoreMult;
            this.coinsEarned += TUNING.SENTRY_BOSS_COINS;
            this.nextSpawnZ = -86;
            soundManager.playBossDefeat();
            this.particles.spawn(0, 3.3, -15, 0x39e600, 28, 12);
            this.showNotice(
              `${this.bossName} DEFEATED! +${TUNING.SENTRY_BOSS_SCORE} PTS · +${TUNING.SENTRY_BOSS_COINS} ORBS`,
              '#39e600',
              2.2
            );
          } else {
            this.bossPhase = 'cooldown';
            this.bossPhaseTimer = TUNING.SENTRY_BOSS_COOLDOWN_SEC;
            this.bossWarningLanes[0] = false;
            this.bossWarningLanes[1] = false;
            this.bossWarningLanes[2] = false;
          }
        }
      } else if (this.bossPhase === 'cooldown' && this.bossPhaseTimer <= 0) {
        this.bossPhase = 'warn';
        this.bossPhaseTimer = TUNING.SENTRY_BOSS_WARN_SEC;
        this.pickBossTargetLanes();
        soundManager.playBossWarning();
      }
    } else {
      // Advance spawn frontier & generate new waves with footprint-aware spacing
      this.nextSpawnZ += stepZ;
      while (this.nextSpawnZ > -175) {
        this.nextSpawnZ = this.spawnWave(this.nextSpawnZ);
      }
    }

    this.bossRig.update(
      this.bossActive,
      elapsed,
      this.bossWarningLanes,
      this.bossPhase === 'fire',
      this.bossKind
    );

    // Spawn ongoing sky orbs while jetpack flight is active (Upgrade Lv3+ spawns denser streams)
    if (isFlying && this.jetpackTimer > 1.2) {
      this.jetpackOrbAccum += stepZ;
      const jetOrbStep = this.upgradeLevels.jetpack >= 3 ? 2.8 : 4.2;
      if (this.jetpackOrbAccum >= jetOrbStep) {
        this.jetpackOrbAccum = 0;
        const skyLane = Math.floor(this.runRng() * 3);
        const skyOrb = this.entityBuilder.acquireCollectible('orb', skyLane, 4.65, -48);
        this.collectibles.push(skyOrb);
        this.scene.add(skyOrb.mesh);
      }
    }

    // Player horizontal/depth collision dimensions (shared across support & collision substeps)
    const playerHalfW = 0.28;
    const playerHalfZ = 0.30;
    const hasJumpShoes = this.jumpShoesTimer > 0;
    const baseMagnetRange =
      this.magnetTimer > 0
        ? this.upgradeLevels.magnet >= 5
          ? 9.0
          : this.upgradeLevels.magnet >= 3
            ? 6.3
            : 3.8
        : this.activeForm === 'xlr8'
          ? 4.4
          : this.activeForm === 'upgrade'
            ? 3.8
            : this.activeForm === 'fourarms'
              ? 3.2
              : hasJumpShoes && this.upgradeLevels.jump_shoes >= 5 && !this.isGrounded
                ? 2.8
                : 1.45;
    const magnetRange = isSurging ? Math.max(baseMagnetRange, 3.6) : baseMagnetRange;
    const magnetZRange =
      this.magnetTimer > 0
        ? this.upgradeLevels.magnet >= 5
          ? 16.0
          : 12.5
        : isSurging
          ? 6.5
          : 4.5;
    const magnetDamp = this.magnetTimer > 0 && this.upgradeLevels.magnet >= 4 ? 22 : 15;

    // Plumber Blaster: auto-track & auto-zap hazards ahead in the current lane
    if (this.laserBlasterTimer > 0 && !isFlying) {
      const blasterRange = this.upgradeLevels.laser_blaster >= 3 ? 28 : 20;
      const trackRange = blasterRange + 12;
      let bestIdx = -1;
      let bestZ = -Infinity;
      let lookIdx = -1;
      let lookZ = -Infinity;
      for (let i = 0; i < this.obstacles.length; i++) {
        const obs = this.obstacles[i];
        if (obs.smashed || obs.lane !== this.lane) continue;
        if (obs.z >= -1.2 || obs.z <= -trackRange) continue;
        if (
          obs.kind === 'low_barrier' ||
          obs.kind === 'laser_gate' ||
          obs.kind === 'drone' ||
          obs.kind === 'saw_blade' ||
          obs.kind === 'spike_pit' ||
          obs.kind === 'shock_pylon'
        ) {
          if (obs.z > lookZ) {
            lookZ = obs.z;
            lookIdx = i;
          }
          if (obs.z > -blasterRange && obs.z > bestZ) {
            bestZ = obs.z;
            bestIdx = i;
          }
        }
      }

      if (lookIdx >= 0) {
        const lookObs = this.obstacles[lookIdx];
        this.blasterTargetX = lookObs.x;
        this.blasterTargetY = Math.max(0.85, lookObs.minY + 0.5);
        this.blasterTargetZ = lookObs.z;
      } else if (this.blasterBeamTimer <= 0) {
        this.blasterTargetX = this.playerX;
        this.blasterTargetY = this.playerY + 1.05;
        this.blasterTargetZ = -16;
      }

      this.blasterFireTimer -= dt;
      if (this.blasterFireTimer <= 0) {
        if (bestIdx >= 0) {
          const target = this.obstacles[bestIdx];
          const ox = target.x;
          const oy = Math.max(0.85, target.minY + 0.5);
          const oz = target.z;
          this.removeObstacleAt(bestIdx);
          this.smashedCount += 1;
          const zapPts = this.upgradeLevels.laser_blaster >= 4 ? 150 : 125;
          this.score += zapPts * scoreMult;
          if (this.upgradeLevels.laser_blaster >= 5) {
            this.addSurgeCharge(4);
          }
          this.blasterRecoil = 1;
          this.blasterBeamTimer = 0.17;
          this.blasterImpactX = ox;
          this.blasterImpactY = oy;
          this.blasterImpactZ = oz;
          this.blasterTargetX = ox;
          this.blasterTargetY = oy;
          this.blasterTargetZ = oz;
          this.blasterFireTimer = this.upgradeLevels.laser_blaster >= 3 ? 0.36 : 0.52;
          this.shakeIntensity = Math.max(this.shakeIntensity, 0.15);
          const blasterPan = Math.max(-0.85, Math.min(0.85, (ox / 2.7) * 0.55));
          soundManager.playLaserShot(blasterPan);
          soundManager.play('smash', 1.24, blasterPan);
          const mount = this.hero.getBlasterMountOffset?.(
            this.slideTimer > 0 && this.isGrounded && !isFlying,
            _blasterMountScratch
          ) ?? _blasterMountScratch;
          this.particles.spawn(this.playerX - mount.x, this.playerY + mount.y, mount.z, 0xfef08a, 4, 5.5);
          this.particles.spawn(this.playerX + mount.x, this.playerY + mount.y, mount.z, 0xfef08a, 4, 5.5);
          this.particles.spawn(ox, oy, oz, 0xf43f5e, 18, 10.5);
          this.particles.spawn(ox, oy + 0.1, oz, 0xfacc15, 10, 8.5);
          this.particles.spawn(ox, oy, oz * 0.5, 0xf43f5e, 5, 4.5);
        } else {
          this.blasterFireTimer = 0.06;
        }
      }
    }

    // Fixed-step physics + swept collision substeps (<= 1/60s each; 1 substep at 60 FPS)
    const { count: substeps, stepDt } = computePhysicsSubsteps(dt);
    const subStepZ = this.currentSpeed * stepDt;
    const subBaseElapsed = elapsed - dt;
    const prevTrainWarningLane = this.trainWarningLane;
    let nextTrainWarningLane: number | null = this.trainWarningLane;
    const laneDamp = isTimeSlowed && this.upgradeLevels.time_slow >= 4 ? 21 : 17;

    for (let sub = 0; sub < substeps; sub++) {
      if (this.phase !== 'playing') return;
      if (this.hitstopTimer > 0) break;

      const subElapsed = subBaseElapsed + (sub + 1) * stepDt;
      nextTrainWarningLane = null;
      let bestTrainWarnTime = Infinity;

      // Capture player X before lane damping for swept X checks & approach-side push direction
      const prevPlayerX = this.playerX;
      const targetX = LANE_X[this.lane];
      this.playerX = THREE.MathUtils.damp(this.playerX, targetX, laneDamp, stepDt);
      if (Math.abs(this.playerX - targetX) < 0.08) {
        this.prevLane = this.lane;
      }
      this.leanX = THREE.MathUtils.damp(this.leanX, (this.playerX - targetX) * 0.25, 14, stepDt);

      // STEP 1: Advance all obstacles BEFORE computing ramp/train roof support & collisions
      for (let i = this.obstacles.length - 1; i >= 0; i--) {
        const o = this.obstacles[i];
        o.prevZ = o.z;
        const activeSpeedOffset =
          o.kind === 'moving_train' && o.z < -56 ? 0 : o.speedOffset;
        o.z += subStepZ + activeSpeedOffset * stepDt;

        // Runtime safety invariant: moving train never clips into any obstacle ahead in its lane
        if (o.kind === 'moving_train' && !o.smashed && activeSpeedOffset > 0) {
          for (let j = 0; j < this.obstacles.length; j++) {
            if (j === i) continue;
            const ahead = this.obstacles[j];
            if (ahead.smashed || ahead.lane !== o.lane || ahead.z <= o.z) continue;
            const maxFrontZ = ahead.z - ahead.halfZ - 0.8;
            if (o.z + o.halfZ > maxFrontZ) {
              o.z = maxFrontZ - o.halfZ;
              o.speedOffset = 0;
            }
          }
        }

        o.mesh.position.z = o.z;

        if (o.kind === 'drone') {
          if (o.z > -80) {
            const hover = Math.sin(subElapsed * 3.8 + o.id) * 0.05;
            o.mesh.position.y = hover;
            if (o.mesh.rotation) {
              o.mesh.rotation.z = Math.sin(subElapsed * 3.8 + o.id) * 0.14;
              o.mesh.rotation.x = 0.12 + Math.cos(subElapsed * 3.2 + o.id) * 0.06;
            }
            o.minY = 1.24 + hover;
            o.maxY = 1.82 + hover;
            if (o.rotorA) o.rotorA.rotation.y += stepDt * 22;
            if (o.rotorB) o.rotorB.rotation.y -= stepDt * 22;
          }

          // Heatblast Passive: Flame aura incinerates nearby drones automatically
          if (
            TUNING.HEATBLAST_FIRE_TRAIL &&
            this.activeForm === 'heatblast' &&
            !o.smashed &&
            Math.abs(o.z) < 3.6 &&
            Math.abs(this.playerX - o.x) < 1.35
          ) {
            const ox = o.x;
            const oz = o.z;
            this.removeObstacleAt(i);
            this.smashedCount += 1;
            this.score += 150 * scoreMult;
            soundManager.play('smash');
            this.particles.spawn(ox, 1.5, oz, 0xf97316, 16, 9);
            continue;
          }
        } else if (o.kind === 'laser_gate' && o.beamMesh && o.z > -80) {
          const pulse = 1 + Math.sin(subElapsed * 16 + o.id) * 0.18;
          o.beamMesh.scale.set(pulse, 1, pulse * 1.15);
          if (o.beamMesh.rotation) o.beamMesh.rotation.x += stepDt * 6;
        } else if (o.kind === 'saw_blade' && o.z > -80) {
          if (o.sawDisc?.rotation) {
            o.sawDisc.rotation.z -= stepDt * 18;
          }
          if (o.sawCarriage) {
            o.sawCarriage.position.x = Math.sin(subElapsed * 4.4 + o.id) * 0.34;
          }
        } else if (o.kind === 'spike_pit' && o.spikeArray?.scale && o.z > -80) {
          const sp = 1 + Math.sin(subElapsed * 6.5 + o.id) * 0.08;
          o.spikeArray.scale.set(1, sp, 1);
        } else if (o.kind === 'shock_pylon' && o.pylonArcs && o.z > -80) {
          const arcPulse = 1 + Math.sin(subElapsed * 22 + o.id) * 0.14;
          for (let a = 0; a < o.pylonArcs.length; a++) {
            const arc = o.pylonArcs[a];
            arc.scale?.set(1, arcPulse, arcPulse);
          }
        } else if (o.kind === 'hover_train' && !o.smashed && o.z > -75) {
          o.mesh.position.y = Math.sin(subElapsed * 3.2 + o.id) * 0.024;
          if (o.prevZ + o.halfZ < -1.2 && o.z + o.halfZ >= -1.2 && Math.abs(this.playerX - o.x) > 0.6) {
            soundManager.playTrainPassBy((o.lane - 1) * 0.65, false);
          }
        } else if (o.kind === 'moving_train' && !o.smashed) {
          if (o.z > -75) {
            if (o.mesh.rotation) {
              o.mesh.rotation.z = Math.sin(subElapsed * 16 + o.id) * 0.013;
            }
            if (o.headlightBeam?.scale) {
              const hb = 1 + Math.sin(subElapsed * 24 + o.id) * 0.09;
              o.headlightBeam.scale.set(hb, 1, hb);
            }
          }
          const closingSpeed = Math.max(1, this.currentSpeed + activeSpeedOffset);
          const frontZ = o.z + o.halfZ;
          const trainPan = (o.lane - 1) * 0.6;
          if (frontZ >= -34 && o.z - o.halfZ < 0 && this.playerY < 4.0) {
            soundManager.playTrainRumbleTick(trainPan);
          }
          if (o.prevZ + o.halfZ < -1.2 && frontZ >= -1.2 && Math.abs(this.playerX - o.x) > 0.6) {
            soundManager.playTrainPassBy(trainPan, true);
          }
          const timeToImpact = -frontZ / closingSpeed;
          if (o.z >= -58 && frontZ < 1.5 && timeToImpact <= TUNING.MOVING_TRAIN_WARN_SEC) {
            if (!o.warningFired) {
              o.warningFired = true;
              if (subElapsed - this.lastHornElapsed > 0.75) {
                this.lastHornElapsed = subElapsed;
                soundManager.playHorn(trainPan);
              }
            }
            if (o.z - o.halfZ < 0.5 && timeToImpact < bestTrainWarnTime) {
              bestTrainWarnTime = timeToImpact;
              nextTrainWarningLane = o.lane;
            }
          }
        }

        if (o.z > 20) {
          this.removeObstacleAt(i);
        }
      }

      // STEP 2: Compute ground support height beneath player (check ramps first so train roof handoff is order-independent)
      if (this.rampGraceTimer > 0) {
        this.rampGraceTimer = Math.max(0, this.rampGraceTimer - stepDt);
        if (this.rampGraceTimer === 0) this.rampGraceLane = -1;
      }
      let supportY = 0;
      let rampSurfaceY = 0;
      let onRampNow = false;
      let rampLane = -1;
      for (let i = 0; i < this.obstacles.length; i++) {
        const o = this.obstacles[i];
        if (o.smashed || o.kind !== 'ramp') continue;
        const inRampSupportX =
          Math.abs(this.playerX - o.x) < o.halfW + playerHalfW + 0.08 ||
          computeSweptXOverlap(prevPlayerX, this.playerX, playerHalfW, o.x, o.halfW);
        if (inRampSupportX) {
          const onZ = o.z + o.halfZ >= -playerHalfZ - 0.16 && o.prevZ - o.halfZ <= playerHalfZ + 0.16;
          if (!onZ) continue;
          const t = THREE.MathUtils.clamp((o.z + o.halfZ) / (o.halfZ * 2), 0, 1);
          const rampH = t * 3.04;
          const continuingSameRampClimb =
            this.rampGraceTimer > 0 && this.rampGraceLane === o.lane && this.lane === o.lane;
          if (this.playerY >= rampH - 1.35 || continuingSameRampClimb) {
            supportY = Math.max(supportY, rampH);
            rampSurfaceY = Math.max(rampSurfaceY, rampH);
            onRampNow = true;
            rampLane = o.lane;
          } else if (
            rampH > 1.35 &&
            computeSweptXOverlap(prevPlayerX, this.playerX, playerHalfW, o.x, o.halfW) &&
            computeSweptZOverlap(o.prevZ, o.z, o.halfZ, playerHalfZ)
          ) {
            const pushDir = resolveSidePushDir(prevPlayerX, this.playerX, o.x);
            const bounceLane = o.lane + pushDir;
            const isSwitchingLanes =
              this.lane !== this.prevLane ||
              Math.abs(this.playerX - LANE_X[this.lane]) > 0.35 ||
              Math.abs(prevPlayerX - LANE_X[this.lane]) > 0.35;
            if (
              this.invulnTimer <= 0 &&
              this.postJetpackGrace <= 0 &&
              this.sideBounceCooldown <= 0 &&
              bounceLane >= 0 &&
              bounceLane <= 2 &&
              isSwitchingLanes
            ) {
              // Side-glance bounce if switching sideways into the tall flank of a ramp
              this.lane = bounceLane;
              this.prevLane = bounceLane;
              this.laneQueue = [];
              this.playerX = o.x + pushDir * (o.halfW + playerHalfW + 0.1);
              this.hero.wrapper.position.x = this.playerX;
              this.triggerSideDizzy(pushDir, this.playerY + 0.8, 'ramp');
            } else {
              // Option (a): While invulnerable, in grace/cooldown, or overlapping the tall ramp
              // flank without dizzy bounce, push sideways to the nearest valid ramp edge so the
              // hero never visually clips through the ramp mesh (avoids jarring upward teleports).
              const validPushDir: -1 | 1 =
                bounceLane >= 0 && bounceLane <= 2 ? pushDir : ((-pushDir) as -1 | 1);
              const validBounceLane = o.lane + validPushDir;
              this.lane = validBounceLane;
              this.prevLane = validBounceLane;
              this.laneQueue = [];
              this.playerX = o.x + validPushDir * (o.halfW + playerHalfW + 0.08);
              this.hero.wrapper.position.x = this.playerX;
            }
          }
        }
      }
      if (onRampNow) {
        this.rampGraceTimer = 0.16;
        this.rampGraceLane = rampLane;
      }
      for (let i = 0; i < this.obstacles.length; i++) {
        const o = this.obstacles[i];
        if (o.smashed || (o.kind !== 'hover_train' && o.kind !== 'moving_train')) continue;
        const inTrainSupportX =
          Math.abs(this.playerX - o.x) < o.halfW + playerHalfW + 0.08 ||
          computeSweptXOverlap(prevPlayerX, this.playerX, playerHalfW, o.x, o.halfW);
        if (inTrainSupportX) {
          const onZ = o.z + o.halfZ >= -playerHalfZ - 0.18 && o.prevZ - o.halfZ <= playerHalfZ + 0.18;
          if (!onZ) continue;
          // Seamless ramp-to-roof handoff: bridge same-lane ramp climbers across the ramp-to-train seam
          const rampBridge =
            o.kind === 'hover_train' &&
            ((onRampNow && rampLane === o.lane && supportY >= 2.25) ||
              (this.rampGraceTimer > 0 &&
                this.rampGraceLane === o.lane &&
                this.lane === o.lane &&
                this.playerY >= 2.0));
          if (this.playerY >= o.maxY - 0.36 || rampBridge) {
            supportY = Math.max(supportY, o.maxY);
          }
        }
      }
      const prevGroundY = this.groundY;
      this.groundY = supportY;
      if (prevGroundY < 2.4 && supportY >= 2.95) {
        this.awardStyle('ROOF TRANSFER!', 120, '#38bdf8', 5);
      }

      // Coyote time, Jump Shoes Super-Jump + Double-Jump & jump/slide buffers (suppressed while flying with jetpack)
      if (isFlying) {
        this.jumpBuffer = 0;
        this.slideBuffer = 0;
        this.slideTimer = 0;
        this.fastFallActive = false;
        this.fastFallLandTimer = 0;
        this.coyoteTimer = 0;
        this.airJumpsRemaining = 0;
        this.minAirJumpDelay = 0;
        this.doubleJumpSpinTimer = 0;
        this.velY = 0;
        const climbDamp = this.upgradeLevels.jetpack >= 4 ? 15 : 8;
        const hoverTargetY = 4.6 + Math.sin(subElapsed * 4.2) * 0.12;
        this.playerY = THREE.MathUtils.damp(this.playerY, hoverTargetY, climbDamp, stepDt);
        this.isGrounded = false;
      } else {
        if (this.isGrounded) {
          this.coyoteTimer = 0.095;
          this.airJumpsRemaining = hasJumpShoes ? 1 : 0;
          this.minAirJumpDelay = 0;
        } else {
          this.coyoteTimer = Math.max(0, this.coyoteTimer - stepDt);
          this.minAirJumpDelay = Math.max(0, this.minAirJumpDelay - stepDt);
        }

        if (this.jumpBuffer > 0) {
          this.jumpBuffer -= stepDt;
          if (this.coyoteTimer > 0) {
            const jumpBase = this.activeForm === 'stinkfly' ? 16.5 : 14.5;
            const shoeJump = this.upgradeLevels.jump_shoes >= 3 ? 19.0 : 17.5;
            this.velY = hasJumpShoes ? shoeJump : jumpBase;
            this.isGrounded = false;
            this.coyoteTimer = 0;
            this.jumpBuffer = 0;
            if (subElapsed - this.lastSlideElapsed < 0.65) {
              this.awardStyle('VAULT COMBO!', 90, '#4ade80', 4);
            }
            this.slideTimer = 0;
            this.fastFallActive = false;
            this.fastFallLandTimer = 0;
            this.airJumpsRemaining = hasJumpShoes ? 1 : 0;
            this.minAirJumpDelay = 0.1;
            this.doubleJumpSpinTimer = 0;
            this.squashY = hasJumpShoes ? 1.32 : 1.26;
            soundManager.play('jump');
            if (hasJumpShoes && this.upgradeLevels.jump_shoes >= 4) {
              this.score += 35 * scoreMult;
            }
            this.particles.spawn(
              this.playerX,
              this.playerY + 0.15,
              0,
              hasJumpShoes ? 0xa3ff33 : 0x86efac,
              hasJumpShoes ? 12 : 8,
              hasJumpShoes ? 6.5 : 5
            );
          } else if (
            hasJumpShoes &&
            this.airJumpsRemaining > 0 &&
            this.minAirJumpDelay <= 0
          ) {
            this.velY = 14.4;
            this.airJumpsRemaining = 0;
            this.jumpBuffer = 0;
            this.slideTimer = 0;
            this.fastFallActive = false;
            this.fastFallLandTimer = 0;
            this.doubleJumpSpinTimer = 0.42;
            this.squashY = 1.28;
            soundManager.play('jump', 1.24);
            this.particles.spawn(this.playerX, this.playerY + 0.1, 0, 0x38bdf8, 12, 6.5);
            this.particles.spawn(this.playerX, this.playerY + 0.12, 0, 0xa3ff33, 8, 5.5);
          }
        }

        // Slide / Fast-Fall buffer (airborne Down triggers fast-fall dive & never enters a ground slide on landing)
        if (this.slideBuffer > 0) {
          this.slideBuffer -= stepDt;
          if (this.isGrounded) {
            const wasSliding = this.slideTimer > 0;
            this.fastFallActive = false;
            this.fastFallLandTimer = 0;
            this.slideTimer = 0.7;
            this.slideBuffer = 0;
            this.lastSlideElapsed = subElapsed;
            soundManager.play('slide');
            if (!wasSliding) {
              this.slidesCount += 1;
              this.squashY = 0.84;
              const slideAccent = this.getFormAccentHex(this.activeForm);
              this.particles.spawn(this.playerX, this.playerY + 0.14, 0.1, slideAccent, 9, 5.8);
              this.particles.spawn(this.playerX, this.playerY + 0.10, 0.15, 0xfacc15, 6, 4.8);
            }
          } else {
            const wasFastFalling = this.fastFallActive;
            this.velY = Math.min(this.velY, -26.5);
            this.fastFallActive = true;
            this.fastFallLandTimer = 0;
            this.slideTimer = 0;
            this.slideBuffer = 0;
            this.doubleJumpSpinTimer = 0;
            if (!wasFastFalling) {
              this.squashY = 1.18;
              soundManager.play('slide', 1.32);
              const diveAccent = this.getFormAccentHex(this.activeForm);
              this.particles.spawn(this.playerX, this.playerY + 0.85, 0, diveAccent, 10, 6.2);
              this.particles.spawn(this.playerX, this.playerY + 0.55, 0, 0xe2e8f0, 6, 4.8);
              if (this.playerY > 1.8) {
                this.awardStyle('FAST-FALL SLAM!', 80, '#facc15', 4);
              }
            }
          }
        }

        if (this.slideTimer > 0) {
          this.slideTimer = Math.max(0, this.slideTimer - stepDt);
        }
        if (this.fastFallLandTimer > 0) {
          this.fastFallLandTimer = Math.max(0, this.fastFallLandTimer - stepDt);
        }
        if (this.doubleJumpSpinTimer > 0) {
          this.doubleJumpSpinTimer = Math.max(0, this.doubleJumpSpinTimer - stepDt);
        }

        // STEP 3: Vertical gravity integration (Stinkfly glides gently while descending unless fast-falling)
        const gravRate =
          this.activeForm === 'stinkfly' && this.velY < 0 && !this.fastFallActive
            ? 22
            : this.fastFallActive
              ? 46
              : 38;
        this.velY -= gravRate * stepDt;
        this.playerY += this.velY * stepDt;

        const steppingOntoRoof =
          supportY >= 3.0 &&
          this.playerY >= 2.68 &&
          this.playerY <= supportY + 0.36 &&
          this.velY <= 0.5;
        if (
          this.playerY <= this.groundY ||
          (onRampNow && this.velY <= 3.5 && this.playerY < this.groundY + 0.48) ||
          steppingOntoRoof
        ) {
          if (!this.isGrounded) {
            if (this.fastFallActive) {
              this.fastFallActive = false;
              this.fastFallLandTimer = 0.22;
              this.slideTimer = 0;
              this.slideBuffer = 0;
              this.squashY = 0.68;
              this.shakeIntensity = Math.max(this.shakeIntensity, 0.16);
              soundManager.playSlamThud(false);
              soundManager.triggerHaptic(14);
              const landAccent = this.getFormAccentHex(this.activeForm);
              this.particles.spawn(this.playerX, this.groundY + 0.12, 0, landAccent, 12, 6.5);
              this.particles.spawn(this.playerX, this.groundY + 0.08, 0, 0xcbd5e1, 10, 5.2);
            } else if (this.velY < -8) {
              this.squashY = 0.76;
              soundManager.playLand(this.velY < -14, this.groundY > 1.5);
              this.particles.spawn(this.playerX, this.groundY + 0.1, 0, 0x94a3b8, 6, 3.5);
            }
          }
          this.playerY = this.groundY;
          this.velY = 0;
          this.isGrounded = true;
          this.airJumpsRemaining = hasJumpShoes ? 1 : 0;
          this.minAirJumpDelay = 0;
          this.doubleJumpSpinTimer = 0;
          if (!onRampNow && this.groundY < 0.5) {
            this.rampGraceTimer = 0;
            this.rampGraceLane = -1;
          }
        } else {
          if (onRampNow && this.playerY < rampSurfaceY) {
            // Keep jumping hero above the rising ramp deck so they launch off the stair instead of sinking underneath
            this.playerY = rampSurfaceY;
          }
          this.isGrounded = false;
        }
      }

      // Keep slide active while directly under an overhead laser_gate or drone to prevent last-millisecond standup clips
      if (this.slideTimer > 0 && this.slideTimer < 0.08 && this.isGrounded && !isFlying) {
        for (let i = 0; i < this.obstacles.length; i++) {
          const o = this.obstacles[i];
          if (o.smashed || (o.kind !== 'laser_gate' && o.kind !== 'drone')) continue;
          if (
            computeSweptXOverlap(prevPlayerX, this.playerX, playerHalfW, o.x, o.halfW) &&
            o.z + o.halfZ >= -playerHalfZ - 0.3 &&
            o.prevZ - o.halfZ <= playerHalfZ + 0.2
          ) {
            this.slideTimer = 0.12;
            break;
          }
        }
      }

      this.squashY = THREE.MathUtils.damp(this.squashY, 1, 14, stepDt);
      this.hero.wrapper.position.set(this.playerX, this.playerY, 0);

      // STEP 4: Player collision bounds & swept collision checks (X, Y at this substep, and Z)
      const isSliding = this.slideTimer > 0 && this.isGrounded && !isFlying;
      const playerMinY = this.playerY;
      const playerMaxY = this.playerY + (isSliding ? 0.80 : 1.72);

      for (let i = this.obstacles.length - 1; i >= 0; i--) {
        if (i >= this.obstacles.length) continue;
        const o = this.obstacles[i];
        if (!o || o.smashed || o.kind === 'ramp') continue;

        const isTrain = o.kind === 'hover_train' || o.kind === 'moving_train';
        const roofClearance = isTrain
          ? 0.36
          : o.kind === 'drone'
            ? 0.22
            : o.kind === 'rail_gap'
              ? 0.04
              : 0.14;
        const overlapX = computeSweptXOverlap(prevPlayerX, this.playerX, playerHalfW, o.x, o.halfW);
        const overlapZ = computeSweptZOverlap(o.prevZ, o.z, o.halfZ, playerHalfZ);
        const overlapY =
          o.kind === 'rail_gap'
            ? playerMinY <= o.maxY - roofClearance
            : playerMaxY > o.minY + 0.06 && playerMinY < o.maxY - roofClearance;

        if (overlapX && overlapZ && overlapY) {
          // Seamless ramp-top to train-roof transition (including jumps on the stair & seam exit frames)
          const fromSameLaneRamp =
            o.kind === 'hover_train' &&
            ((onRampNow && rampLane === o.lane) ||
              (this.rampGraceTimer > 0 && this.rampGraceLane === o.lane && this.lane === o.lane)) &&
            this.playerY >= 1.35;
          if (fromSameLaneRamp) {
            if (this.velY > 3.5) {
              this.playerY = o.maxY + 0.04;
              this.groundY = o.maxY;
              this.isGrounded = false;
            } else {
              this.playerY = o.maxY;
              this.groundY = o.maxY;
              this.velY = 0;
              this.isGrounded = true;
            }
            this.hero.wrapper.position.y = this.playerY;
            continue;
          }

          // Galvan Hoverboard glides safely over open rail_gap pits!
          if (isHoverboarding && o.kind === 'rail_gap') {
            if (!o.nearMissAwarded) {
              o.nearMissAwarded = true;
              this.particles.spawn(this.playerX, 0.25, o.z, 0x22d3ee, 10, 6);
            }
            continue;
          }

          // Brief post-shield / post-save invulnerability clears non-trains and vaults over trains/gaps
          if (this.invulnTimer > 0 || this.postJetpackGrace > 0) {
            if (isTrain) {
              this.slideTimer = 0;
              this.playerY = o.maxY + 0.08;
              this.groundY = o.maxY;
              this.velY = 5.0;
              this.isGrounded = false;
              this.hero.wrapper.position.y = this.playerY;
            } else if (o.kind === 'rail_gap') {
              this.slideTimer = 0;
              this.playerY = 0.35;
              this.velY = 10.5;
              this.isGrounded = false;
              this.hero.wrapper.position.y = this.playerY;
            } else {
              const ox = o.x;
              const oz = o.z;
              const oy = Math.max(1.0, o.minY + 0.5);
              this.removeObstacleAt(i);
              if (isSurging) {
                this.smashedCount += 1;
                this.score += 150 * scoreMult;
                soundManager.play('smash');
              }
              this.particles.spawn(ox, oy, oz, isSurging ? 0xfacc15 : 0x65ff2e, 14, 8);
            }
            continue;
          }

          // Ghostfreak Passive: Spectral phase cleanly through barriers, laser gates & drones
          // Temporary Omnitrix Core phases freely; permanent equipped Ghostfreak uses a timed burst + cooldown
          if (
            this.activeForm === 'ghostfreak' &&
            !isTrain &&
            o.kind !== 'rail_gap'
          ) {
            const canPhase =
              !this.formPermanent ||
              this.ghostPhaseTimer > 0 ||
              this.ghostPhaseCooldown <= 0;
            if (canPhase) {
              if (this.formPermanent && this.ghostPhaseTimer <= 0) {
                this.ghostPhaseTimer = TUNING.GHOSTFREAK_PHASE_DURATION;
                this.emitHud();
              }
              if (!o.nearMissAwarded) {
                o.nearMissAwarded = true;
                this.smashedCount += 1;
                soundManager.playGhostPhase();
                this.awardStyle('SPECTRAL PHASE!', 180, '#c084fc', 6);
                this.particles.spawn(o.x, Math.max(0.8, o.minY + 0.5), o.z, 0xc084fc, 14, 7.5);
              }
              continue;
            }
          }

          // Four Arms Passive: Smash 1 oncoming Moving Train per Four Arms transformation
          if (
            TUNING.FOURARMS_TRAIN_SMASH &&
            this.activeForm === 'fourarms' &&
            !this.fourArmsTrainSmashUsed &&
            o.kind === 'moving_train'
          ) {
            this.fourArmsTrainSmashUsed = true;
            const ox = o.x;
            const oz = o.z;
            this.removeObstacleAt(i);
            this.smashedCount += 1;
            this.score += 350 * scoreMult;
            this.hitstopTimer = 0.055;
            this.shakeIntensity = 0.42;
            soundManager.playTrainSmash();
            soundManager.triggerHaptic(32);
            this.particles.spawn(ox, 1.4, oz, 0xef4444, 30, 12);
            this.showNotice('TITAN TRAIN SMASH!', '#ef4444', 1.4);
            this.emitHud();
            continue;
          }

          // Diamondhead & Four Arms smash straight through barriers, laser gates, and drones (never rail_gap pits)
          if (
            (this.activeForm === 'diamondhead' || this.activeForm === 'fourarms') &&
            !isTrain &&
            o.kind !== 'rail_gap'
          ) {
            const ox = o.x;
            const oz = o.z;
            const oy = Math.max(0.8, o.minY + 0.5);
            this.removeObstacleAt(i);
            this.smashedCount += 1;
            const smashBonus = this.activeForm === 'fourarms' ? 250 : 200;
            this.score += smashBonus * scoreMult;
            this.addSurgeCharge(5);
            this.hitstopTimer = 0.04;
            this.shakeIntensity = 0.28;
            soundManager.play('smash');
            soundManager.triggerHaptic(24);
            const smashColor = this.activeForm === 'fourarms' ? 0xef4444 : 0x2dd4bf;
            this.particles.spawn(ox, oy, oz, smashColor, 22, 11);
            this.emitHud();
            continue;
          }

          // Side-glance bounce if switching sideways into the flank of an active train
          const pushDir = resolveSidePushDir(prevPlayerX, this.playerX, o.x);
          const bounceLane = o.lane + pushDir;
          const isSwitchingLanes =
            this.lane !== this.prevLane ||
            Math.abs(this.playerX - LANE_X[this.lane]) > 0.35 ||
            Math.abs(prevPlayerX - LANE_X[this.lane]) > 0.35;
          const enteredFromFlank =
            Math.abs(prevPlayerX - o.x) >= o.halfW + playerHalfW ||
            Math.abs(this.playerX - o.x) > o.halfW * 0.42;
          if (
            isTrain &&
            this.sideBounceCooldown <= 0 &&
            bounceLane >= 0 &&
            bounceLane <= 2 &&
            isSwitchingLanes &&
            o.prevZ + o.halfZ > -playerHalfZ + 0.35 &&
            enteredFromFlank
          ) {
            this.lane = bounceLane;
            this.prevLane = bounceLane;
            this.laneQueue = [];
            this.playerX = o.x + pushDir * (o.halfW + playerHalfW + 0.10);
            this.hero.wrapper.position.x = this.playerX;
            this.triggerSideDizzy(pushDir, this.playerY + 1.05, 'train');
            continue;
          }

          // Active Energy Shield absorbs 1 crash of any kind!
          if (this.shieldTimer > 0) {
            this.shieldTimer = 0;
            this.invulnTimer = this.upgradeLevels.shield >= 4 ? 1.35 : 0.9;
            this.slideTimer = 0;
            if (isTrain) {
              this.playerY = o.maxY + 0.1;
              this.groundY = o.maxY;
              this.velY = 5.5;
              this.isGrounded = false;
              this.hero.wrapper.position.y = this.playerY;
            } else if (o.kind === 'rail_gap') {
              this.playerY = 0.35;
              this.velY = 11.0;
              this.isGrounded = false;
              this.hero.wrapper.position.y = this.playerY;
            } else {
              this.removeObstacleAt(i);
            }
            if (this.upgradeLevels.shield >= 3) {
              for (let k = this.obstacles.length - 1; k >= 0; k--) {
                const adj = this.obstacles[k];
                if (adj !== o && adj.kind !== 'rail_gap' && adj.z >= -12 && adj.z <= 4) {
                  this.removeObstacleAt(k);
                  if (k < i) {
                    i -= 1;
                  }
                }
              }
            }
            if (this.upgradeLevels.shield >= 5) {
              this.score += 150 * scoreMult;
            }
            this.hitstopTimer = 0.045;
            this.shakeIntensity = 0.36;
            soundManager.playShieldSave('shield');
            soundManager.triggerHaptic([28, 16, 40]);
            this.showNotice('OMNI-SHIELD SAVED YOU!', '#2dd4bf', 1.4);
            this.particles.spawn(this.playerX, this.playerY + 1.1, 0, 0x2dd4bf, 26, 12);
            this.emitHud();
            continue;
          }

          // Active Galvan Hoverboard absorbs 1 crash and vaults cleanly!
          if (this.hoverboardTimer > 0) {
            this.hoverboardTimer = 0;
            this.invulnTimer = 1.05;
            this.slideTimer = 0;
            if (isTrain) {
              this.playerY = o.maxY + 0.1;
              this.groundY = o.maxY;
              this.velY = 5.5;
              this.isGrounded = false;
              this.hero.wrapper.position.y = this.playerY;
            } else if (o.kind === 'rail_gap') {
              this.playerY = 0.35;
              this.velY = 11.0;
              this.isGrounded = false;
              this.hero.wrapper.position.y = this.playerY;
            } else {
              this.removeObstacleAt(i);
            }
            if (this.upgradeLevels.hoverboard >= 3) {
              for (let k = this.obstacles.length - 1; k >= 0; k--) {
                const adj = this.obstacles[k];
                if (adj !== o && adj.kind !== 'rail_gap' && adj.z >= -12 && adj.z <= 4) {
                  this.removeObstacleAt(k);
                  if (k < i) {
                    i -= 1;
                  }
                }
              }
            }
            if (this.upgradeLevels.hoverboard >= 5) {
              this.score += 120 * scoreMult;
            }
            this.hitstopTimer = 0.045;
            this.shakeIntensity = 0.34;
            soundManager.playShieldSave('hoverboard');
            soundManager.triggerHaptic([26, 16, 36]);
            this.showNotice('HOVERBOARD SAVED YOU!', '#65ff2e', 1.4);
            this.particles.spawn(this.playerX, this.playerY + 0.6, 0, 0x65ff2e, 24, 11);
            this.particles.spawn(this.playerX, this.playerY + 0.7, 0, 0x22d3ee, 14, 9);
            this.emitHud();
            continue;
          }

          // Alien form absorbs impact as a shield!
          if (this.activeForm !== 'ben') {
            this.invulnTimer = 0.9;
            this.slideTimer = 0;
            if (isTrain) {
              this.playerY = o.maxY + 0.1;
              this.groundY = o.maxY;
              this.velY = 5.5;
              this.isGrounded = false;
              this.hero.wrapper.position.y = this.playerY;
            } else if (o.kind === 'rail_gap') {
              this.playerY = 0.35;
              this.velY = 11.0;
              this.isGrounded = false;
              this.hero.wrapper.position.y = this.playerY;
            } else {
              this.removeObstacleAt(i);
            }
            this.revertToBen(true);
            continue;
          }

          // Game Over crash! Stop any further physics substeps this frame.
          this.triggerCrash(o.kind);
          return;
        }

        // Near-miss check (Wildmutt & Chrono-Watch Lv3+ widen dodge detection)
        if (!o.nearMissAwarded && !isFlying && overlapZ && this.invulnTimer <= 0) {
          const timeSlowPad = isTimeSlowed && this.upgradeLevels.time_slow >= 3 ? 0.25 : 0;
          const horizPad = (this.activeForm === 'wildmutt' ? 0.35 : 0) + timeSlowPad;
          const horizGap = Math.abs(this.playerX - o.x) - (playerHalfW + o.halfW);
          const closeHoriz =
            !overlapX &&
            horizGap >= 0 &&
            horizGap < TUNING.NEAR_MISS_HORIZ_MARGIN + horizPad &&
            overlapY;
          const closeAbove =
            !isTrain &&
            overlapX &&
            !overlapY &&
            playerMinY >= o.maxY - roofClearance &&
            playerMinY - o.maxY < TUNING.NEAR_MISS_VERT_MARGIN + horizPad * 0.5;
          const closeUnder =
            overlapX &&
            !overlapY &&
            o.minY > 0.5 &&
            playerMaxY <= o.minY + 0.06 &&
            o.minY - playerMaxY < TUNING.NEAR_MISS_VERT_MARGIN + horizPad * 0.5;

          if (closeHoriz || closeAbove || closeUnder) {
            o.nearMissAwarded = true;
            this.nearMissesCount += 1;
            this.nearMissChain += 1;
            this.nearMissChainTimer = 3.5;
            const wildMult = this.activeForm === 'wildmutt' ? 2 : 1;
            this.score += TUNING.NEAR_MISS_POINTS * scoreMult * wildMult;
            this.addSurgeCharge(6 * wildMult);
            this.closeCall = { id: this.closeSeq++ };
            this.closeCallTimer = TUNING.NEAR_MISS_POPUP_DURATION;
            soundManager.playNearMiss(Math.max(-0.75, Math.min(0.75, ((o.x - this.playerX) / 2.7) * 0.55)));
            if (this.nearMissChain >= 3) {
              this.awardStyle('UNTOUCHABLE x3!', 240, '#facc15', 8);
            } else if (this.nearMissChain === 2) {
              this.awardStyle('PERFECT DODGE!', 140, '#38bdf8', 6);
            } else {
              soundManager.triggerHaptic(14);
            }
            if (TUNING.XLR8_DODGE_SLOWMO && this.activeForm === 'xlr8') {
              this.slowMoTimer = TUNING.XLR8_SLOWMO_DURATION;
            }
            this.particles.spawn(this.playerX, this.playerY + 0.9, 0, 0xfacc15, 8, 5.5);
          }
        }
      }

      // Update collectibles & magnet pull with swept X/Z check + Upgrade Tree magnet milestones
      const magnetMaxTrailZ =
        this.magnetTimer > 0 || isSurging || magnetRange > 2.0 ? 1.8 : 0.65;
      for (let i = this.collectibles.length - 1; i >= 0; i--) {
        const c = this.collectibles[i];
        const prevZ = c.z;
        c.z += subStepZ;

        if (
          c.kind === 'orb' &&
          prevZ < magnetMaxTrailZ &&
          c.z > -magnetZRange &&
          Math.abs(this.playerX - c.x) < magnetRange
        ) {
          c.x = THREE.MathUtils.damp(c.x, this.playerX, magnetDamp, stepDt);
          c.y = THREE.MathUtils.damp(c.y, this.playerY + 1.0, magnetDamp, stepDt);
          if (c.z > 0) {
            // Pull trailing magnetized orbs back to z=0 faster than track scroll so they never hover behind the player
            const dampedZ = THREE.MathUtils.damp(Math.max(0, prevZ), 0, magnetDamp, stepDt);
            c.z = Math.max(0, dampedZ - 6 * stepDt);
          } else {
            c.z = THREE.MathUtils.damp(c.z, 0, magnetDamp, stepDt);
          }
          if (this.magnetTimer > 0 && this.effectiveQuality === 'high' && Math.random() < stepDt * 6) {
            this.particles.spawn(c.x, c.y, c.z, 0x38bdf8, 1, 3.0, 0.2);
          }
        }

        if (c.kind === 'speed_pad' || c.z < -72) {
          c.mesh.position.set(c.x, c.y, c.z);
        } else if (c.kind === 'orb') {
          c.mesh.position.set(c.x, c.y + Math.sin(subElapsed * 4 + c.id) * 0.1, c.z);
          c.mesh.rotation.y += stepDt * (this.magnetTimer > 0 ? 9 : 3.4);
        } else {
          c.mesh.position.set(c.x, c.y + Math.sin(subElapsed * 4.4 + c.id) * 0.13, c.z);
          c.mesh.rotation.y += stepDt * 2.8;
          c.mesh.rotation.z = Math.sin(subElapsed * 3.8 + c.id) * 0.14;
          if (c.kind === 'mystery_box') {
            c.mesh.rotation.x = Math.sin(subElapsed * 3.1 + c.id) * 0.22;
          }
          const puScale = 1 + Math.sin(subElapsed * 5.2 + c.id) * 0.06;
          c.mesh.scale.set(puScale, puScale, puScale);
        }

        if (c.z > 16) {
          this.removeCollectibleAt(i);
          continue;
        }

        const inCollectX = computeSweptXOverlap(prevPlayerX, this.playerX, 0.5, c.x, 0.5);
        const inVerticalBody =
          c.kind === 'speed_pad'
            ? Math.abs(this.playerY - 0) < 0.85
            : c.y >= playerMinY - 0.4 && c.y <= playerMaxY + 0.5;
        const zPad = c.kind === 'speed_pad' ? 1.55 : 0.65;
        const sweptZ = computeSweptZOverlap(prevZ, c.z, zPad, playerHalfZ);
        if (inCollectX && inVerticalBody && sweptZ) {
          const cx = c.x;
          const cy = c.y;
          const cz = c.z;
          const kind = c.kind;
          this.removeCollectibleAt(i);

          if (kind === 'orb') {
            this.orbs += 1;
            this.orbComboCount += 1;
            if (this.orbComboCount > this.maxCombo) {
              this.maxCombo = this.orbComboCount;
            }
            if (this.activeForm === 'heatblast') {
              this.orbsAsHeatblast += 1;
            }
            this.orbComboTimer =
              this.multiplierTimer > 0 && this.upgradeLevels.multiplier >= 4
                ? TUNING.COMBO_WINDOW + 0.5
                : TUNING.COMBO_WINDOW;
            const comboMult = this.getComboMultiplier();
            this.coinsEarned += this.activeForm === 'heatblast' ? 2 : 1;
            const upgradeScoreBoost = this.activeForm === 'upgrade' ? 1.5 : 1.0;
            const chronoOrbMult = isTimeSlowed && this.upgradeLevels.time_slow >= 5 ? 1.3 : 1.0;
            const multMastery =
              this.multiplierTimer > 0 && this.upgradeLevels.multiplier >= 5 ? 25 : 0;
            this.score +=
              Math.round(
                (TUNING.ORB_BASE_SCORE * upgradeScoreBoost + multMastery) *
                  scoreMult *
                  comboMult *
                  chronoOrbMult
              );
            const multSurge =
              this.multiplierTimer > 0 && this.upgradeLevels.multiplier >= 3 ? 3 : 2;
            this.addSurgeCharge(multSurge);
            const orbPitch = Math.min(1.58, 1.0 + Math.min(14, this.orbComboCount) * 0.036);
            soundManager.play('orb', orbPitch, Math.max(-0.6, Math.min(0.6, (cx / 2.7) * 0.35)));
            if (this.orbComboCount % 10 === 0) {
              soundManager.triggerHaptic(12);
            }
            this.particles.spawn(
              cx,
              cy,
              cz,
              this.activeForm === 'heatblast' ? 0xf97316 : 0x65ff2e,
              8,
              5.5
            );
          } else if (kind === 'speed_pad') {
            this.turboTimer = 2.2;
            this.score += 100 * scoreMult;
            this.addSurgeCharge(8);
            soundManager.playTurboPad();
            soundManager.triggerHaptic(18);
            this.showNotice('TURBO BOOST!', '#39e600', 1.15);
            this.particles.spawn(this.playerX, 0.35, 0, 0x39e600, 16, 8.5);
          } else if (kind === 'core') {
            this.pickupsCount += 1;
            this.score += 150 * scoreMult;
            this.addSurgeCharge(6);
            this.triggerTransform();
          } else if (kind === 'mystery_box') {
            this.pickupsCount += 1;
            soundManager.playMysteryBox();
            soundManager.triggerHaptic([18, 16, 26]);
            const boxRoll = this.runRng();
            if (boxRoll < 0.30) {
              this.coinsEarned += 45;
              this.showNotice('MYSTERY BOX! +45 ORB COINS', '#facc15', 1.8);
            } else if (boxRoll < 0.56) {
              const puList: readonly PowerUpKind[] = [
                'jetpack',
                'magnet',
                'multiplier',
                'shield',
                'jump_shoes',
                'time_slow',
                'hoverboard',
                'laser_blaster',
              ];
              const pu = puList[Math.floor(this.runRng() * puList.length)];
              this.activatePowerUp(pu, false);
              this.showNotice('MYSTERY BOX! GEAR DROP', '#c084fc', 1.6);
            } else if (boxRoll < 0.82) {
              this.triggerTransform(FORM_DURATION, 'MYSTERY CORE! ALIEN SHIFT');
              this.addSurgeCharge(50);
            } else {
              this.coinsEarned += 25;
              this.score += 500 * scoreMult;
              this.showNotice('MYSTERY JACKPOT! +500 PTS · +25 ORBS', '#38bdf8', 1.8);
            }
            this.particles.spawn(cx, cy, cz, 0xc084fc, 22, 10);
          } else {
            this.pickupsCount += 1;
            this.addSurgeCharge(6);
            this.activatePowerUp(kind);
          }
        }
      }

      if (this.phase !== 'playing') return;
      if (this.hitstopTimer > 0) break;
    }

    this.trainWarningLane = nextTrainWarningLane;
    if (this.trainWarningLane !== prevTrainWarningLane) {
      this.emitHud();
    }

    // Hero animation, active 3D power-up rigs, hero accent light, speed lines & particle trails (once per frame)
    const isSliding = this.slideTimer > 0 && this.isGrounded && !isFlying;
    const aimSrcX = this.blasterBeamTimer > 0 ? this.blasterImpactX : this.blasterTargetX;
    const aimSrcY = this.blasterBeamTimer > 0 ? this.blasterImpactY : this.blasterTargetY;
    const aimSrcZ = this.blasterBeamTimer > 0 ? this.blasterImpactZ : this.blasterTargetZ;
    this.hero.setPowerVisuals(
      {
        jetpack: isFlying,
        magnet: this.magnetTimer > 0,
        shield: this.shieldTimer > 0,
        multiplier: this.multiplierTimer > 0,
        jumpShoes: this.jumpShoesTimer > 0,
        overdrive: isSurging,
        timeSlow: isTimeSlowed,
        hoverboard: isHoverboarding,
        laserBlaster: this.laserBlasterTimer > 0,
        blasterRecoil: this.blasterRecoil,
        blasterAimX: aimSrcX - this.playerX,
        blasterAimY: aimSrcY - this.playerY,
        blasterAimZ: aimSrcZ,
        isGrounded: this.isGrounded,
        isSliding,
        velY: this.velY,
      },
      elapsed
    );
    this.updateBlasterBeamFx(isSliding, elapsed);

    const accentHex = isSurging ? 0xfacc15 : this.getFormAccentHex(this.activeForm);
    this.heroLight.color.setHex(
      isFlying
        ? 0xfb923c
        : isTimeSlowed
          ? 0x818cf8
          : isHoverboarding
            ? 0x22d3ee
            : this.laserBlasterTimer > 0
              ? 0xf43f5e
              : accentHex
    );
    this.heroLight.position.set(this.playerX, this.playerY + 1.5, 0.8);
    this.heroLight.intensity = isSurging ? 2.0 : isFlying ? 2.2 : 1.7;

    const lineIntensity = isSurging
      ? 0.8
      : isFlying
        ? 0.88
        : isTurbo || isHoverboarding || this.activeForm === 'xlr8'
          ? 0.72
          : isSliding
            ? 0.58
            : Math.max(0, Math.min(0.6, (this.currentSpeed - 23) / 18));
    this.speedLines.update(
      dt,
      lineIntensity,
      isFlying ? 0x7dd3fc : isTimeSlowed ? 0x818cf8 : isHoverboarding ? 0x22d3ee : accentHex
    );

    const dizzyIntensity = this.dizzyTimer > 0 ? Math.min(1, this.dizzyTimer / 0.45) : 0;
    const doubleJumpSpin =
      this.doubleJumpSpinTimer > 0 ? 1 - this.doubleJumpSpinTimer / 0.42 : 0;

    const fastFallLand =
      this.fastFallLandTimer > 0 ? Math.min(1, this.fastFallLandTimer / 0.22) : 0;
    const slideProgress = isSliding
      ? Math.max(0, Math.min(1, 1 - this.slideTimer / 0.7))
      : 0;

    this.hero.updateAnimation(
      dt,
      elapsed,
      this.currentSpeed,
      this.isGrounded,
      isSliding,
      false,
      this.squashY,
      this.leanX,
      isFlying,
      0,
      dizzyIntensity,
      this.dizzyDir,
      this.velY,
      doubleJumpSpin,
      isHoverboarding,
      !this.isGrounded && this.fastFallActive,
      fastFallLand,
      slideProgress
    );

    if (this.effectiveQuality === 'high') {
      if (dizzyIntensity > 0.2 && Math.random() < dt * 11) {
        this.particles.spawn(this.playerX, this.playerY + 1.65, 0.2, 0xfacc15, 2, 3.2);
      } else if (isSurging && Math.random() < dt * 32) {
        this.particles.spawn(this.playerX, this.playerY + 0.9, 0.45, 0xfacc15, 2, 4.5);
      } else if (isFlying) {
        if (Math.random() < dt * 34) {
          this.particles.spawn(this.playerX - 0.2, this.playerY + 0.92, 0.45, 0xf97316, 2, 4.8, 0.25);
          this.particles.spawn(this.playerX + 0.2, this.playerY + 0.92, 0.45, 0xfacc15, 2, 4.8, 0.25);
        }
        if (Math.random() < dt * 18) {
          this.particles.spawn(this.playerX, this.playerY + 1.0, 0.55, accentHex, 1, 5.2, 0.12);
        }
      } else if (!this.isGrounded && this.fastFallActive && Math.random() < dt * 38) {
        this.particles.spawn(this.playerX, this.playerY + 0.75, 0.35, accentHex, 2, 5.4, 0.18);
        this.particles.spawn(this.playerX, this.playerY + 0.65, 0.3, 0xe2e8f0, 1, 4.4, 0.16);
      } else if (isHoverboarding && Math.random() < dt * 28) {
        this.particles.spawn(this.playerX, this.playerY + 0.14, 0.45, 0x22d3ee, 2, 4.2, 0.2);
        this.particles.spawn(this.playerX, this.playerY + 0.14, 0.5, 0x65ff2e, 1, 3.6, 0.18);
      } else if (isSliding && Math.random() < dt * 42) {
        const sparkColor = isHoverboarding ? 0x22d3ee : accentHex;
        this.particles.spawn(this.playerX + this.leanX * 0.4, this.playerY + 0.08, 0.35, sparkColor, 2, 4.9);
        this.particles.spawn(this.playerX, this.playerY + 0.07, 0.42, isHoverboarding ? 0xa5f3fc : 0xfef08a, 2, 4.1);
      } else if (this.jumpShoesTimer > 0 && Math.random() < dt * 20) {
        this.particles.spawn(this.playerX, this.playerY + 0.18, 0.3, 0xa3ff33, 2, 3.4);
      } else if (this.laserBlasterTimer > 0 && Math.random() < dt * 16) {
        this.particles.spawn(this.playerX, this.playerY + 1.35, 0.2, 0xf43f5e, 1, 3.4);
      } else if (isTimeSlowed && Math.random() < dt * 16) {
        this.particles.spawn(this.playerX, this.playerY + 1.05, 0.35, 0x818cf8, 1, 3.0);
      } else if (this.magnetTimer > 0 && Math.random() < dt * 16) {
        this.particles.spawn(this.playerX, this.playerY + 1.05, 0.35, 0x38bdf8, 1, 3.6);
      } else if (this.multiplierTimer > 0 && Math.random() < dt * 16) {
        this.particles.spawn(this.playerX, this.playerY + 1.05, 0.35, 0xfacc15, 1, 3.6);
      } else if (this.shieldTimer > 0 && Math.random() < dt * 14) {
        this.particles.spawn(this.playerX, this.playerY + 0.95, 0.45, 0x2dd4bf, 1, 3.0);
      } else if (this.activeForm !== 'ben' && Math.random() < dt * 26) {
        this.particles.spawn(this.playerX, this.playerY + 0.6, 0.45, accentHex, 2, 3.5);
      } else if (this.equippedTrailColor !== 0x65ff2e && Math.random() < dt * 18) {
        this.particles.spawn(this.playerX, this.playerY + 0.35, 0.4, this.equippedTrailColor, 2, 3.0);
      }
    }

    // Dynamic chase camera + speed FOV widening + flight launch surge & banking
    const jetElapsed = isFlying ? Math.max(0, this.jetpackDuration - this.jetpackTimer) : 99;
    const slideRecover = isSliding && slideProgress > 0.83 ? (slideProgress - 0.83) / 0.17 : 0;
    const slideEase = isSliding ? 1 - slideRecover * 0.7 : 0;
    const slideFov = isSliding && !this.reducedMotion ? 3.4 * slideEase : 0;
    const targetFov = (isSurging
      ? 75
      : isFlying
        ? (jetElapsed < 0.45 ? 77 : 73)
        : isTurbo
          ? 73
          : this.activeForm === 'xlr8'
            ? 72
            : this.activeForm === 'heatblast'
              ? 66
              : 60 + (this.currentSpeed - 19) * 0.42) + slideFov;
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 7, dt);
      this.camera.updateProjectionMatrix();
    }

    this.shakeIntensity = Math.max(0, this.shakeIntensity - dt * 1.3);
    const shakeScale = this.reducedMotion ? TUNING.REDUCED_MOTION_SHAKE_MULT : 1;
    const dizzyCamX = dizzyIntensity > 0 ? Math.sin(elapsed * 14) * 0.14 * dizzyIntensity * shakeScale : 0;
    const dizzyCamY = dizzyIntensity > 0 ? Math.cos(elapsed * 18) * 0.08 * dizzyIntensity * shakeScale : 0;
    const sx = (Math.random() - 0.5) * this.shakeIntensity * shakeScale + dizzyCamX;
    const sy = (Math.random() - 0.5) * this.shakeIntensity * shakeScale + dizzyCamY;

    const targetSlideDip = isSliding && !this.reducedMotion ? -0.52 * slideEase : 0;
    this.slideCamDip = THREE.MathUtils.damp(this.slideCamDip, targetSlideDip, 16, dt);
    const landDip = Math.max(-0.18, (this.squashY - 1) * 0.22);
    const targetCamZ = isFlying ? 8.15 : isSurging || isTurbo ? 6.72 : isSliding && !this.reducedMotion ? 6.78 + slideRecover * 0.24 : 7.1;
    _camTarget.set(this.playerX * 0.58 + sx, 4.35 + this.playerY * 0.72 + landDip + this.slideCamDip + sy, targetCamZ);
    this.camera.position.lerp(_camTarget, 1 - Math.exp(-10 * dt));
    _lookTarget.set(this.playerX * 0.72, 1.55 + this.playerY * 0.85 + this.slideCamDip * 0.62, -8.5);
    this.camera.lookAt(_lookTarget);
    const targetCamRoll = !this.reducedMotion ? -this.leanX * (isFlying ? 0.13 : isSliding ? 0.068 : 0.045) : 0;
    this.flightCamRoll = THREE.MathUtils.damp(this.flightCamRoll, targetCamRoll, 10, dt);
    if (Math.abs(this.flightCamRoll) > 0.0004 && typeof this.camera.rotateZ === 'function') {
      this.camera.rotateZ(this.flightCamRoll);
    }

    this.hudSyncAccum += dt;
    if (this.hudSyncAccum >= 0.06) {
      this.hudSyncAccum = 0;
      this.emitHud();
    }
  }

  private triggerSideDizzy(
    pushDir: -1 | 1,
    hitY: number,
    source: 'train' | 'ramp' | 'wall' = 'train'
  ): void {
    this.dizzyTimer = TUNING.SIDE_DIZZY_DURATION;
    this.dizzyDir = pushDir;
    this.sideBounceCooldown = 0.32;
    this.shakeIntensity = Math.max(
      this.shakeIntensity,
      source === 'train' ? 0.32 : source === 'wall' ? 0.26 : 0.24
    );
    this.squashY = 0.8;
    this.leanX = pushDir * 0.42;
    const minDizzySpeed = Math.max(
      TUNING.BASE_START_SPEED * 0.78,
      this.baseSpeed * 0.76
    );
    this.currentSpeed = Math.max(
      minDizzySpeed,
      this.currentSpeed * TUNING.SIDE_DIZZY_SPEED_MULT
    );
    soundManager.play('smash');
    const sparkX = source === 'wall' ? this.playerX - pushDir * 0.45 : this.playerX;
    this.particles.spawn(sparkX, hitY, 0, 0xfacc15, source === 'train' ? 14 : 12, 7);
    this.particles.spawn(sparkX, hitY + 0.35, 0, 0xfb923c, 6, 5.5);
    const notice =
      source === 'wall'
        ? 'TRACK WALL! DIZZY!'
        : source === 'ramp'
          ? 'SIDE GRAZE! DIZZY!'
          : 'TRAIN GRAZE! DIZZY!';
    this.showNotice(notice, '#facc15', 1.15);
  }

  private triggerCrash(cause: DeathCause = 'hover_train'): void {
    this.orbComboCount = 0;
    this.orbComboTimer = 0;
    this.slowMoTimer = 0;
    this.swipePointerId = null;
    this.swipeConsumed = false;
    this.jetpackTimer = 0;
    this.magnetTimer = 0;
    this.multiplierTimer = 0;
    this.shieldTimer = 0;
    this.jumpShoesTimer = 0;
    this.timeSlowTimer = 0;
    this.hoverboardTimer = 0;
    this.laserBlasterTimer = 0;
    this.blasterFireTimer = 0;
    this.blasterRecoil = 0;
    this.turboTimer = 0;
    this.surgeTimer = 0;
    this.doubleJumpSpinTimer = 0;
    this.slideTimer = 0;
    this.fastFallActive = false;
    this.fastFallLandTimer = 0;
    this.dizzyTimer = 0;
    this.dizzyDir = 1;
    this.invulnTimer = 0;
    this.closeCall = null;
    this.styleCallout = null;
    this.recentPickup = null;
    this.hudNotice = null;
    this.bossWarningLanes[0] = false;
    this.bossWarningLanes[1] = false;
    this.bossWarningLanes[2] = false;
    this.bossRig?.update(
      false,
      this.clock?.elapsedTime ?? 0,
      this.bossWarningLanes,
      false,
      this.bossKind
    );
    this.speedLines?.update(0, 0, 0x84ff4d);
    this.blasterBeamTimer = 0;
    if (this.blasterBeamRig) {
      this.blasterBeamRig.group.visible = false;
    }
    this.hero.setPowerVisuals(
      {
        jetpack: false,
        magnet: false,
        shield: false,
        multiplier: false,
        jumpShoes: false,
        overdrive: false,
        timeSlow: false,
        hoverboard: false,
        laserBlaster: false,
        blasterRecoil: 0,
      },
      this.clock.elapsedTime
    );
    this.hero.wrapper.visible = true;
    this.hitstopTimer =
      cause === 'moving_train' || cause === 'boss_laser' || cause === 'shock_pylon'
        ? 0.095
        : cause === 'rail_gap'
          ? 0.05
          : 0.08;
    this.shakeIntensity =
      cause === 'moving_train'
        ? 0.92
        : cause === 'boss_laser'
          ? 0.88
          : cause === 'shock_pylon'
            ? 0.82
            : cause === 'rail_gap'
              ? 0.58
              : 0.74;
    this.phase = 'dying';
    this.deathElapsed = 0;
    this.deathCause = cause;
    let nextVariant = Math.floor(Math.random() * 4) as DeathVariant;
    if (nextVariant === this.lastDeathVariant) {
      nextVariant = ((nextVariant + 1 + Math.floor(Math.random() * 3)) % 4) as DeathVariant;
    }
    this.deathVariant = nextVariant;
    this.lastDeathVariant = nextVariant;
    this.deathFallDir = this.lane === 0 ? 1 : this.lane === 2 ? -1 : Math.random() < 0.5 ? -1 : 1;
    this.deathSlamDone = false;
    this.deathOverloadTriggered = false;
    this.deathKnockZ = 0;
    this.deathStartY = this.playerY;
    this.deathStartX = this.playerX;
    this.deathDriftX =
      cause === 'rail_gap'
        ? 0
        : cause === 'saw_blade'
          ? this.deathFallDir *
            (nextVariant === 3 ? 0.34 : nextVariant === 2 ? 0.72 : nextVariant === 1 ? 0.42 : 0.56)
          : cause === 'spike_pit'
            ? this.deathFallDir *
              (nextVariant === 3 ? 0.58 : nextVariant === 2 ? 0.36 : nextVariant === 1 ? 0.22 : 0.30)
            : cause === 'shock_pylon'
              ? this.deathFallDir *
                (nextVariant === 3 ? 0.44 : nextVariant === 2 ? 0.18 : nextVariant === 1 ? 0.52 : 0.28)
              : cause === 'low_barrier'
                ? this.deathFallDir *
                  (nextVariant === 3 ? 0.72 : nextVariant === 2 ? 0.28 : nextVariant === 1 ? 0.68 : 0.48)
                : cause === 'drone'
                  ? this.deathFallDir * (nextVariant === 3 ? 0.24 : nextVariant === 2 ? 0.36 : 0.46)
                  : cause === 'moving_train' || cause === 'boss_laser'
                    ? this.deathFallDir *
                      (nextVariant === 3 ? 0.26 : nextVariant === 2 ? 0.68 : nextVariant === 1 ? 0.54 : 0.36)
                    : cause === 'laser_gate'
                      ? this.deathFallDir *
                        (nextVariant === 3 ? 0.32 : nextVariant === 2 ? 0.16 : nextVariant === 1 ? 0.42 : 0.2)
                      : this.deathFallDir *
                        (nextVariant === 3 ? 0.62 : nextVariant === 2 ? 0.3 : nextVariant === 1 ? 0.56 : 0.25);
    this.deathSparkAccum = 0;
    soundManager.play('crash');
    soundManager.triggerHaptic([45, 30, 75]);
    soundManager.setMusicContext('none');
    this.weatherPool?.update(0, 0);

    // Cause-specific initial impact flash & particle burst
    if (cause === 'laser_gate') {
      this.heroLight.color.setHex(0x38bdf8);
      this.heroLight.intensity = 3.2;
      this.particles.spawn(this.playerX, this.playerY + 1.1, 0, 0x38bdf8, 28, 12);
      this.particles.spawn(this.playerX, this.playerY + 1.0, 0, 0xef4444, 14, 9);
    } else if (cause === 'shock_pylon') {
      this.heroLight.color.setHex(0xe879f9);
      this.heroLight.intensity = 3.4;
      this.particles.spawn(this.playerX, this.playerY + 1.15, 0, 0xe879f9, 26, 12.5);
      this.particles.spawn(this.playerX, this.playerY + 1.0, 0, 0x38bdf8, 18, 10.5);
    } else if (cause === 'saw_blade') {
      this.heroLight.color.setHex(0xf97316);
      this.heroLight.intensity = 3.0;
      this.particles.spawn(this.playerX, this.playerY + 0.7, 0, 0xf97316, 26, 12);
      this.particles.spawn(this.playerX, this.playerY + 0.8, 0, 0xfacc15, 16, 10);
    } else if (cause === 'spike_pit') {
      this.heroLight.color.setHex(0x10b981);
      this.heroLight.intensity = 2.6;
      this.particles.spawn(this.playerX, this.playerY + 0.5, 0, 0x10b981, 22, 10);
      this.particles.spawn(this.playerX, this.playerY + 0.6, 0, 0x22d3ee, 14, 8.5);
    } else if (cause === 'boss_laser') {
      this.heroLight.color.setHex(0xf97316);
      this.heroLight.intensity = 3.6;
      this.particles.spawn(this.playerX, this.playerY + 1.2, 0, 0xef4444, 34, 14);
      this.particles.spawn(this.playerX, this.playerY + 1.1, 0, 0xfb923c, 22, 11);
    } else if (cause === 'moving_train') {
      this.heroLight.color.setHex(0xef4444);
      this.heroLight.intensity = 3.4;
      this.particles.spawn(this.playerX, this.playerY + 1.0, 0, 0xef4444, 34, 14);
      this.particles.spawn(this.playerX, this.playerY + 1.1, 0, 0xfacc15, 18, 11);
    } else if (cause === 'low_barrier') {
      this.heroLight.color.setHex(0xfacc15);
      this.heroLight.intensity = 2.6;
      this.particles.spawn(this.playerX, this.playerY + 0.6, 0, 0xfacc15, 24, 10);
      this.particles.spawn(this.playerX, this.playerY + 0.7, 0, 0xfb923c, 12, 8);
    } else if (cause === 'drone') {
      this.heroLight.color.setHex(0xef4444);
      this.heroLight.intensity = 2.8;
      this.particles.spawn(this.playerX, this.playerY + 1.2, 0, 0xef4444, 24, 11);
      this.particles.spawn(this.playerX, this.playerY + 1.1, 0, 0x38bdf8, 14, 9);
    } else if (cause === 'rail_gap') {
      this.heroLight.color.setHex(0x65ff2e);
      this.heroLight.intensity = 2.2;
      this.particles.spawn(this.playerX, 0.25, 0, 0x94a3b8, 18, 7.5);
      this.particles.spawn(this.playerX, 0.3, 0, 0xef4444, 10, 6);
    } else {
      this.heroLight.color.setHex(0xfbbf24);
      this.heroLight.intensity = 2.8;
      this.particles.spawn(this.playerX, this.playerY + 1.0, 0, 0xef4444, 28, 12);
      this.particles.spawn(this.playerX, this.playerY + 0.9, 0, 0xfacc15, 14, 8.5);
    }

    this.saveRecords();
    this.persistRunCheckpoint();
    this.emitHud();
  }

  private restoreHeroMaterialsAfterCrash(): void {
    this.mats.omniGlow.emissiveIntensity = 1.35;
    this.mats.heroAccentGlow.emissiveIntensity = 1.35;
    this.mats.omnitrixDial.emissiveIntensity = 0.85;
    this.mats.setHeroSkin(this.equippedHeroSkinHex);
    this.camera.rotation.z = 0;
  }

  private updateDying(dt: number, elapsed: number): void {
    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
      this.shakeIntensity = Math.max(0, this.shakeIntensity - dt * 0.8);
      return;
    }

    // Bullet-time impact pacing: slow-mo airborne launch apex then snap fast into ground slam
    const prevP = Math.min(1, this.deathElapsed / TUNING.DEATH_ANIM_DURATION);
    const timeScale =
      prevP >= 0.08 && prevP < 0.38
        ? 0.64
        : prevP >= 0.38 && prevP < 0.64
          ? 1.28
          : 1.0;
    this.deathElapsed += dt * timeScale;
    const p = Math.min(1, this.deathElapsed / TUNING.DEATH_ANIM_DURATION);
    const cause = this.deathCause;
    const variant = this.deathVariant;
    const alt = variant === 1;

    // Cause-tailored knockback slide along +Z, lateral drift & vertical drop/pit fall
    const knockTargetZ =
      cause === 'moving_train'
        ? variant === 3
          ? 2.85
          : variant === 2
            ? 3.45
            : 3.25
        : cause === 'boss_laser'
          ? variant === 3
            ? 1.75
            : variant === 2
              ? 3.1
              : 2.85
          : cause === 'hover_train'
            ? variant === 3
              ? 2.65
              : variant === 2
                ? 2.85
                : alt
                  ? 2.75
                  : 2.5
            : cause === 'drone'
              ? variant === 3
                ? 1.85
                : 2.5
              : cause === 'low_barrier'
                ? variant === 3
                  ? 2.3
                  : variant === 2
                    ? 1.75
                    : 1.95
                : cause === 'laser_gate'
                  ? variant === 3
                    ? 1.65
                    : variant === 2
                      ? 1.3
                      : alt
                        ? 1.95
                        : 1.15
                  : cause === 'saw_blade'
                    ? variant === 3
                      ? 1.85
                      : variant === 2
                        ? 2.45
                        : variant === 1
                          ? 2.55
                          : 2.2
                    : cause === 'spike_pit'
                      ? variant === 3
                        ? 1.95
                        : variant === 2
                          ? 1.55
                          : variant === 1
                            ? 1.8
                            : 1.35
                      : cause === 'shock_pylon'
                        ? variant === 3
                          ? 1.75
                          : variant === 2
                            ? 1.25
                            : variant === 1
                              ? 2.15
                              : 1.45
                        : 0;
    // Pause knockback briefly during cab-face/windshield splat or saw-rim snag before peeling back
    const knockP =
      cause === 'hover_train' && variant === 0
        ? p < 0.13
          ? 0
          : (p - 0.13) / 0.87
        : cause === 'moving_train' && variant === 3
          ? p < 0.20
            ? 0
            : (p - 0.20) / 0.80
          : cause === 'saw_blade' && variant === 0
            ? p < 0.14
              ? 0
              : (p - 0.14) / 0.86
            : p;
    const knockEase = 1 - Math.pow(1 - knockP, 2.5);
    this.deathKnockZ = knockTargetZ * knockEase;
    const currentX = THREE.MathUtils.clamp(
      this.deathStartX + this.deathDriftX * knockEase,
      -3.2,
      3.2
    );
    this.playerX = currentX;

    let currentY: number;
    if (cause === 'rail_gap') {
      // Brief mid-air hang before plummeting into the void pit
      const hangP = variant === 3 ? 0.16 : variant === 2 ? 0.04 : variant === 1 ? 0.06 : 0.12;
      const dropP = p < hangP ? 0 : Math.min(1, (p - hangP) / (0.56 - hangP));
      currentY = THREE.MathUtils.lerp(this.deathStartY, -1.55, dropP * dropP);
    } else if (cause === 'laser_gate') {
      if (variant === 3) {
        const dropT = p < 0.34 ? 0 : Math.min(1, (p - 0.34) / 0.34);
        currentY = THREE.MathUtils.lerp(this.deathStartY, 0, dropT * dropT);
      } else if (variant === 2) {
        const dropT = p < 0.32 ? 0 : Math.min(1, (p - 0.32) / 0.34);
        currentY = THREE.MathUtils.lerp(this.deathStartY, 0, dropT * dropT);
      } else if (alt) {
        const dropT = p < 0.24 ? 0 : Math.min(1, (p - 0.24) / 0.40);
        currentY = THREE.MathUtils.lerp(this.deathStartY, 0, dropT * dropT);
      } else if (p < 0.42) {
        currentY = this.deathStartY;
      } else {
        const dropT = Math.min(1, (p - 0.42) / 0.30);
        currentY = THREE.MathUtils.lerp(this.deathStartY, 0, dropT * dropT);
      }
    } else if (cause === 'shock_pylon') {
      if (variant === 3) {
        const dropT = p < 0.36 ? 0 : Math.min(1, (p - 0.36) / 0.32);
        currentY = THREE.MathUtils.lerp(this.deathStartY, 0, dropT * dropT);
      } else if (variant === 2) {
        const dropT = p < 0.34 ? 0 : Math.min(1, (p - 0.34) / 0.32);
        currentY = THREE.MathUtils.lerp(this.deathStartY, 0, dropT * dropT);
      } else if (alt) {
        const dropT = p < 0.24 ? 0 : Math.min(1, (p - 0.24) / 0.40);
        currentY = THREE.MathUtils.lerp(this.deathStartY, 0, dropT * dropT);
      } else if (p < 0.40) {
        currentY = this.deathStartY;
      } else {
        const dropT = Math.min(1, (p - 0.40) / 0.30);
        currentY = THREE.MathUtils.lerp(this.deathStartY, 0, dropT * dropT);
      }
    } else if (cause === 'boss_laser') {
      if (variant === 2) {
        const fallT = Math.min(1, p / 0.56);
        currentY = THREE.MathUtils.lerp(this.deathStartY, 0, fallT * fallT);
      } else if (variant === 3) {
        if (p < 0.34) {
          currentY = THREE.MathUtils.lerp(this.deathStartY, this.deathStartY * 0.56, p / 0.34);
        } else {
          const dropT = Math.min(1, (p - 0.34) / 0.32);
          currentY = THREE.MathUtils.lerp(this.deathStartY * 0.56, 0, dropT * dropT);
        }
      } else if (p < 0.28) {
        currentY = this.deathStartY;
      } else {
        const dropT = Math.min(1, (p - 0.28) / 0.28);
        currentY = THREE.MathUtils.lerp(this.deathStartY, 0, dropT * dropT);
      }
    } else {
      const fallDur =
        cause === 'moving_train' && variant === 3
          ? 0.58
          : cause === 'low_barrier' && variant === 3
            ? 0.50
            : cause === 'drone' && variant === 2
              ? 0.50
              : cause === 'saw_blade'
                ? variant === 3
                  ? 0.68
                  : variant === 1
                    ? 0.50
                    : 0.52
                : cause === 'spike_pit'
                  ? variant === 2
                    ? 0.56
                    : variant === 0
                      ? 0.54
                      : 0.52
                  : 0.48;
      const fallT = Math.min(1, p / fallDur);
      currentY = THREE.MathUtils.lerp(this.deathStartY, 0, fallT * fallT);
    }

    this.playerY = currentY;
    this.hero.wrapper.position.set(currentX, currentY, this.deathKnockZ);

    this.hero.updateDeathAnimation(
      this.deathElapsed,
      TUNING.DEATH_ANIM_DURATION,
      this.deathFallDir,
      elapsed,
      cause,
      this.deathVariant
    );

    // Omnitrix overload red-alert burst & chime when dial shorts out
    if (!this.deathOverloadTriggered && p >= 0.20) {
      this.deathOverloadTriggered = true;
      soundManager.playOmnitrixTimeout();
      this.particles.spawn(currentX, Math.max(0.4, currentY + 0.9), this.deathKnockZ, 0xff2d20, 16, 8.5);
      this.particles.spawn(currentX, Math.max(0.4, currentY + 0.9), this.deathKnockZ, 0x65ff2e, 10, 7.0);
    }

    // Ground slam / pit void dust & spark burst at impact moment
    const slamP =
      cause === 'laser_gate'
        ? variant === 3
          ? 0.68
          : variant === 2
            ? 0.66
            : alt
              ? 0.64
              : 0.72
        : cause === 'shock_pylon'
          ? variant === 3
            ? 0.68
            : variant === 2
              ? 0.66
              : alt
                ? 0.64
                : 0.70
          : cause === 'boss_laser'
            ? variant === 3
              ? 0.66
              : 0.56
            : cause === 'rail_gap'
              ? 0.56
              : cause === 'saw_blade'
                ? variant === 3
                  ? 0.68
                  : variant === 1
                    ? 0.50
                    : 0.52
                : cause === 'spike_pit'
                  ? variant === 2
                    ? 0.56
                    : variant === 0
                      ? 0.54
                      : 0.52
                  : cause === 'moving_train'
                    ? variant === 3
                      ? 0.58
                      : 0.54
                    : cause === 'low_barrier'
                      ? variant === 3
                        ? 0.50
                        : 0.46
                      : cause === 'drone'
                        ? variant === 3
                          ? 0.72
                          : 0.50
                        : 0.48;
    if (!this.deathSlamDone && p >= slamP) {
      this.deathSlamDone = true;
      if (cause === 'rail_gap') {
        soundManager.playSlamThud(false);
        this.particles.spawn(currentX, 0.12, 0, 0x65ff2e, 16, 7.2);
        this.particles.spawn(currentX, 0.2, 0, 0x94a3b8, 18, 6.2);
        this.particles.spawn(currentX, 0.25, 0, 0xff2d20, 10, 5.8);
      } else {
        const heavy = cause === 'moving_train' || cause === 'boss_laser' || cause === 'shock_pylon';
        soundManager.playSlamThud(heavy);
        this.shakeIntensity = Math.max(this.shakeIntensity, heavy ? 0.58 : 0.44);
        this.particles.spawn(currentX, 0.2, this.deathKnockZ, 0x94a3b8, heavy ? 32 : 24, heavy ? 10.5 : 8.2);
        this.particles.spawn(currentX, 0.3, this.deathKnockZ, 0xfacc15, heavy ? 16 : 10, heavy ? 12.0 : 9.5);
        this.particles.spawn(
          currentX,
          0.35,
          this.deathKnockZ,
          cause === 'laser_gate'
            ? 0x38bdf8
            : cause === 'shock_pylon'
              ? 0xe879f9
              : cause === 'saw_blade' || cause === 'boss_laser'
                ? 0xf97316
                : cause === 'spike_pit'
                  ? 0x10b981
                  : cause === 'low_barrier'
                    ? 0xfacc15
                    : 0xef4444,
          heavy ? 24 : 18,
          heavy ? 11.5 : 9.2
        );
      }
    }

    // High-voltage electrocution strobe & airborne spark/smoke trail
    if ((cause === 'laser_gate' || cause === 'shock_pylon') && p < 0.46) {
      this.heroLight.color.setHex(
        Math.sin(elapsed * 52) > 0 ? 0x38bdf8 : cause === 'shock_pylon' ? 0xe879f9 : 0xef4444
      );
      this.heroLight.position.set(currentX, currentY + 1.2, this.deathKnockZ + 0.5);
      this.heroLight.intensity = 2.8 + Math.sin(elapsed * 65) * 1.0;
      this.deathSparkAccum += dt;
      if (this.deathSparkAccum >= 0.05) {
        this.deathSparkAccum = 0;
        this.particles.spawn(
          currentX,
          currentY + 1.0,
          this.deathKnockZ,
          cause === 'shock_pylon' && Math.sin(elapsed * 40) > 0 ? 0xe879f9 : 0x38bdf8,
          6,
          7.2
        );
      }
    } else {
      this.heroLight.position.set(currentX, Math.max(0.4, currentY + 1.1), this.deathKnockZ + 0.6);
      this.heroLight.intensity = THREE.MathUtils.damp(
        this.heroLight.intensity,
        p > 0.2 && p < 0.72 ? (Math.sin(p * 36) > 0 ? 2.4 : 0.9) : 1.35,
        8,
        dt
      );
      if (p > 0.2 && p < 0.72) {
        this.heroLight.color.setHex(Math.sin(p * 36) > 0 ? 0xff2d20 : 0x65ff2e);
      }
      this.deathSparkAccum += dt;
      const sparkInterval = p < slamP ? 0.065 : 0.14;
      if (this.deathSparkAccum >= sparkInterval) {
        this.deathSparkAccum = 0;
        if (cause === 'rail_gap') {
          this.particles.spawn(currentX, 0.18, 0, 0x65ff2e, 4, 5.2);
        } else if (p < slamP) {
          this.particles.spawn(currentX, Math.max(0.28, currentY + 0.55), this.deathKnockZ, 0x94a3b8, 3, 4.8);
          this.particles.spawn(
            currentX,
            Math.max(0.32, currentY + 0.65),
            this.deathKnockZ,
            cause === 'boss_laser' || cause === 'saw_blade'
              ? 0xfb923c
              : cause === 'spike_pit'
                ? 0x10b981
                : cause === 'shock_pylon'
                  ? 0xe879f9
                  : 0xff2d20,
            3,
            5.6
          );
        } else {
          this.particles.spawn(
            currentX,
            Math.max(0.25, currentY + 0.35),
            this.deathKnockZ,
            Math.sin(elapsed * 20) > 0 ? 0xff2d20 : 0x65ff2e,
            3,
            4.2
          );
        }
      }
    }

    // Iconic Omnitrix Timeout Red strobe & power-down dim
    if (p > 0.14 && p <= 0.74) {
      const redAlert = Math.sin(p * 36) > 0;
      const alertHex = redAlert ? 0xff2d20 : 0x5c1111;
      this.mats.heroAccentGlow.emissive.setHex(alertHex);
      this.mats.omnitrixDial.emissive.setHex(alertHex);
      const pulseAmp = redAlert ? 1.75 : 0.42;
      this.mats.omniGlow.emissiveIntensity = redAlert ? 1.1 : 0.38;
      this.mats.heroAccentGlow.emissiveIntensity = pulseAmp;
      this.mats.omnitrixDial.emissiveIntensity = pulseAmp * 0.9;
    } else if (p > 0.74) {
      const fade = Math.max(0.18, 1 - (p - 0.74) / 0.26);
      this.mats.heroAccentGlow.emissive.setHex(0x6b1414);
      this.mats.omnitrixDial.emissive.setHex(0x6b1414);
      this.mats.omniGlow.emissiveIntensity = 0.25 + 0.2 * fade;
      this.mats.heroAccentGlow.emissiveIntensity = 0.25 + 0.45 * fade;
      this.mats.omnitrixDial.emissiveIntensity = 0.22 + 0.35 * fade;
    }

    // Dynamic orbiting low-angle crash camera + punchy FOV + subtle Dutch roll
    this.shakeIntensity = Math.max(0, this.shakeIntensity - dt * 1.45);
    const deathShakeScale = this.reducedMotion ? TUNING.REDUCED_MOTION_SHAKE_MULT : 1;
    const sx = (Math.random() - 0.5) * this.shakeIntensity * deathShakeScale;
    const sy = (Math.random() - 0.5) * this.shakeIntensity * deathShakeScale;
    const orbitEase = 1 - Math.pow(1 - p, 2.2);
    const orbitSweep = (this.reducedMotion ? 0.24 : 0.68) * this.deathFallDir * orbitEase;

    if (cause === 'rail_gap') {
      const radius = 4.9 - orbitEase * 0.65;
      _camTarget.set(
        currentX * 0.72 + Math.sin(orbitSweep * 0.65) * 1.65 + sx,
        3.85 - orbitEase * 0.55 + sy,
        radius
      );
      _lookTarget.set(currentX, -0.55 - orbitEase * 0.25, -0.15);
    } else {
      const baseRadius =
        cause === 'moving_train' || cause === 'boss_laser'
          ? 6.9
          : cause === 'laser_gate'
            ? 5.2
            : cause === 'shock_pylon'
              ? 5.55
              : 6.0;
      const radius = baseRadius - orbitEase * 0.85;
      const lowHeight =
        cause === 'moving_train' || cause === 'boss_laser'
          ? 2.85 - orbitEase * 0.85
          : cause === 'laser_gate' || cause === 'shock_pylon'
            ? 2.35 - orbitEase * 0.65
            : 2.65 - orbitEase * 0.78;
      _camTarget.set(
        currentX * 0.76 + Math.sin(orbitSweep) * radius * 0.58 + this.deathFallDir * 0.55 + sx,
        Math.max(1.25, lowHeight + sy),
        this.deathKnockZ + Math.cos(orbitSweep) * radius
      );
      _lookTarget.set(currentX, 0.42 + currentY * 0.4, this.deathKnockZ - 0.25);
    }
    this.camera.position.lerp(_camTarget, 1 - Math.exp(-9.5 * dt));
    this.camera.lookAt(_lookTarget);
    if (!this.reducedMotion && typeof this.camera.rotateZ === 'function') {
      const dutchRoll =
        -this.deathFallDir *
        0.085 *
        Math.sin(Math.min(1, p * 1.15) * Math.PI) *
        (cause === 'rail_gap' ? 0.45 : 1);
      this.camera.rotateZ(dutchRoll);
    }

    const targetCrashFov = p < 0.14 ? 67 : THREE.MathUtils.lerp(62, 49, orbitEase);
    if (Math.abs(this.camera.fov - targetCrashFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetCrashFov, 7, dt);
      this.camera.updateProjectionMatrix();
    }

    if (this.deathElapsed >= TUNING.DEATH_ANIM_DURATION) {
      if (this.revivesUsedInRun < TUNING.MAX_REVIVES_PER_RUN) {
        this.phase = 'revivePrompt';
        this.reviveCountdown = TUNING.REVIVE_COUNTDOWN_SEC;
        this.revivePaused =
          typeof document !== 'undefined' && (document.hidden || !document.hasFocus?.());
        this.reviveHudAccum = 0;
        this.persistRunCheckpoint();
        this.emitHud();
      } else {
        this.finalizeGameOver();
      }
    }
  }

  private finalizeGameOver(): void {
    this.phase = 'gameover';
    this.revivePaused = false;
    this.slowMoTimer = 0;
    soundManager.setMusicContext('none');
    this.reviveCountdown = 0;
    this.saveRecords();
    this.finishAndRecordRun(false);
    this.emitHud();
  }

  private updateCountdown(dt: number, elapsed: number): void {
    this.countdownTimer = Math.max(0, this.countdownTimer - dt);
    const p = 1 - this.countdownTimer / Math.max(0.1, this.countdownDuration);

    this.hero.wrapper.rotation.y = THREE.MathUtils.damp(this.hero.wrapper.rotation.y, 0, 14, dt);
    this.hero.setPowerVisuals(
      {
        jetpack: false,
        magnet: this.magnetTimer > 0,
        shield: this.shieldTimer > 0,
        multiplier: this.multiplierTimer > 0,
        jumpShoes: this.jumpShoesTimer > 0,
        overdrive: false,
      },
      elapsed
    );
    const jogSpeed = 10 + p * 12;
    this.hero.updateAnimation(dt, elapsed, jogSpeed, true, false, false, 1, 0);

    // Gently start scrolling station & track chunks during departure countdown
    const stepZ = (5.5 + p * 12) * dt;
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
    }
    for (let i = 0; i < this.obstacles.length; i++) {
      const o = this.obstacles[i];
      o.prevZ = o.z;
      o.z += stepZ;
      o.mesh.position.z = o.z;
    }
    for (let i = 0; i < this.collectibles.length; i++) {
      const c = this.collectibles[i];
      c.z += stepZ;
      c.mesh.position.z = c.z;
    }

    _camTarget.set(0, 4.35, 7.1);
    this.camera.position.lerp(_camTarget, 1 - Math.exp(-9 * dt));
    _lookTarget.set(0, 1.55, -8.5);
    this.camera.lookAt(_lookTarget);
    if (Math.abs(this.camera.fov - 60) > 0.05) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, 60, 7, dt);
      this.camera.updateProjectionMatrix();
    }

    this.countdownHudAccum += dt;
    if (this.countdownHudAccum >= 0.06) {
      this.countdownHudAccum = 0;
      this.emitHud();
    }

    if (this.countdownTimer <= 0) {
      const hasWindowFocus =
        !this.blurredDuringCountdown &&
        (typeof document === 'undefined' ||
          (!document.hidden && (typeof document.hasFocus !== 'function' || document.hasFocus())));
      this.blurredDuringCountdown = false;
      this.phase = hasWindowFocus ? 'playing' : 'paused';
      if (hasWindowFocus) {
        soundManager.play('start');
      } else {
        this.swipePointerId = null;
        this.swipeConsumed = false;
        soundManager.setMusicContext('none');
      }
      if (this.pendingStartBoosters.length > 0) {
        const usedBoosters = [...this.pendingStartBoosters];
        this.pendingStartBoosters = [];
        if (usedBoosters.includes('headstart')) {
          this.armedBoosters.headstart = false;
          this.activatePowerUp('jetpack', true);
          this.activatePowerUp('multiplier', true);
        }
        if (usedBoosters.includes('startShield')) {
          this.armedBoosters.startShield = false;
          this.activatePowerUp('shield', true);
        }
        if (usedBoosters.includes('headstart') && usedBoosters.includes('startShield')) {
          this.showNotice('HEADSTART + SHIELD ACTIVE!', '#39e600', 1.8);
        } else if (usedBoosters.includes('headstart')) {
          this.showNotice('HEADSTART BOOST ACTIVE!', '#39e600', 1.8);
        } else {
          this.showNotice('OMNI-SHIELD ARMED!', '#39e600', 1.8);
        }
        this.onBoostersConsumed?.(usedBoosters);
      }
      this.clock.getDelta();
      this.emitHud();
    }
  }

  private updateTitleCamera(dt: number, elapsed: number): void {
    // Update station digital departure board & subtle ceiling LED flicker
    this.stationLobby.update(elapsed);

    // 24-second animated shuttle train cycle on left track (lane 0) with sliding doors
    if (this.lobbyShuttleTrain && this.lobbyShuttleDoors) {
      const cycle = elapsed % 24;
      let trainZ = -48;
      let doorOpen = 0;
      if (cycle < 4.5) {
        const t = cycle / 4.5;
        const ease = 1 - Math.pow(1 - t, 3);
        trainZ = -48 + ease * (48 - 5.8);
      } else if (cycle < 6.0) {
        trainZ = -5.8;
        doorOpen = (cycle - 4.5) / 1.5;
      } else if (cycle < 15.0) {
        trainZ = -5.8;
        doorOpen = 1;
      } else if (cycle < 16.5) {
        trainZ = -5.8;
        doorOpen = 1 - (cycle - 15.0) / 1.5;
      } else if (cycle < 21.5) {
        const t = (cycle - 16.5) / 5.0;
        trainZ = -5.8 + t * t * 38;
      } else {
        trainZ = -48;
      }
      this.lobbyShuttleTrain.z = trainZ;
      this.lobbyShuttleTrain.mesh.position.z = trainZ;
      this.lobbyShuttleDoors.setOpenProgress(doorOpen);
    }

    // Gentle low-gravity drifting dust/steam motes in station air (zero per-frame allocs)
    this.lobbyDustAccum += dt;
    if (this.lobbyDustAccum >= 0.24) {
      this.lobbyDustAccum = 0;
      const dx = (Math.random() - 0.5) * 7.5;
      const dz = -8 + Math.random() * 10;
      this.particles.spawn(dx, 0.4, dz, 0x94a3b8, 2, 0.55, 0.03);
    }

    // 0.4s emissive pulse flash on hero form switch (disabled under prefers-reduced-motion)
    if (!this.reducedMotion && this.formFlashTimer > 0) {
      this.formFlashTimer = Math.max(0, this.formFlashTimer - dt);
      const pulse = Math.sin((this.formFlashTimer / 0.4) * Math.PI);
      this.mats.omniGlow.emissiveIntensity = 1.35 + pulse * 1.55;
      this.mats.heroAccentGlow.emissiveIntensity = 1.35 + pulse * 1.55;
      this.mats.omnitrixDial.emissiveIntensity = 0.85 + pulse * 1.3;
    } else if (
      this.mats.omniGlow.emissiveIntensity !== 1.35 ||
      this.mats.heroAccentGlow.emissiveIntensity !== 1.35
    ) {
      this.formFlashTimer = 0;
      this.mats.omniGlow.emissiveIntensity = 1.35;
      this.mats.heroAccentGlow.emissiveIntensity = 1.35;
      this.mats.omnitrixDial.emissiveIntensity = 0.85;
    }

    // Interactive hero drag rotation + tap pose
    if (!this.lobbyDragging) {
      this.lobbyYawOffset = THREE.MathUtils.damp(this.lobbyYawOffset, 0, 5.5, dt);
    }
    this.hero.wrapper.rotation.y = this.lobbyYawOffset;
    if (this.lobbyPoseTimer > 0) {
      this.lobbyPoseTimer = Math.max(0, this.lobbyPoseTimer - dt);
    }

    const previewHex = this.getFormAccentHex(this.previewForm);
    this.heroLight.color.setHex(previewHex);
    this.heroLight.position.set(0, 1.65, 1.2);
    this.heroLight.intensity = 2.0;

    // Showcase the Bellwood Central Subway Waiting Lobby, parked SVG Subway Express trains & hero
    this.hero.updateAnimation(dt, elapsed, 10, true, false, true, 1, 0, false, this.lobbyPoseTimer);
    const panRate = this.reducedMotion ? TUNING.REDUCED_MOTION_PAN_SPEED : 0.42;
    const panAmpX = this.reducedMotion ? TUNING.REDUCED_MOTION_PAN_AMP : 1.45;
    const panAmpZ = this.reducedMotion ? 0.14 : 0.45;
    const panX = Math.sin(elapsed * panRate) * panAmpX;
    const panZ = 5.4 + Math.cos(elapsed * panRate * 0.76) * panAmpZ;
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
    if (this.disposed || this.contextLost || this.isContextLost()) return;
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (this.pendingSync) {
      gl.deleteSync?.(this.pendingSync);
      this.pendingSync = null;
    }
    const sync = typeof gl.fenceSync === 'function' ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
    if (!sync) {
      this.timerId = window.setTimeout(cb, 80);
      return;
    }
    this.pendingSync = sync;
    gl.flush();
    const poll = () => {
      if (this.disposed || this.contextLost || gl.isContextLost()) {
        if (this.pendingSync === sync) this.pendingSync = null;
        return;
      }
      const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.timerId = window.setTimeout(poll, 5);
      } else {
        gl.deleteSync(sync);
        if (this.pendingSync === sync) this.pendingSync = null;
        this.timerId = window.setTimeout(cb, 80);
      }
    };
    this.timerId = window.setTimeout(poll, 5);
  }

  private tick = (): void => {
    if (this.disposed || this.contextLost) return;
    if (this.isContextLost()) {
      this.contextLost = true;
      return;
    }
    const nowMs = performance.now();
    if (
      this.devMinFrameMs > 0 &&
      this.lastTickStamp > 0 &&
      nowMs - this.lastTickStamp < this.devMinFrameMs - 1.5
    ) {
      if (this.isSoftwareGl) {
        this.afterDraw(this.tick);
      } else {
        this.rafId = requestAnimationFrame(this.tick);
      }
      return;
    }
    const frameMs = this.lastTickStamp > 0 ? Math.min(250, nowMs - this.lastTickStamp) : 16.7;
    this.lastTickStamp = nowMs;
    this.avgFrameMs = this.avgFrameMs * 0.92 + frameMs * 0.08;

    const rawDt = this.clock.getDelta();
    const dt = Math.min(rawDt, 0.05);
    const elapsed = this.clock.elapsedTime;

    if (this.phase === 'playing') {
      let simDt = dt;
      if (this.slowMoTimer > 0) {
        this.slowMoTimer = Math.max(0, this.slowMoTimer - dt);
        simDt = dt * TUNING.XLR8_SLOWMO_TIME_SCALE;
      }
      this.updatePlaying(simDt, elapsed);
    } else if (this.phase === 'dying') {
      this.updateDying(dt, elapsed);
    } else if (this.phase === 'countdown') {
      this.updateCountdown(dt, elapsed);
    } else if (this.phase === 'title') {
      this.updateTitleCamera(dt, elapsed);
    } else if (this.phase === 'revivePrompt') {
      this.deathElapsed += dt;
      this.hero.updateDeathAnimation(
        this.deathElapsed,
        TUNING.DEATH_ANIM_DURATION,
        this.deathFallDir,
        elapsed,
        this.deathCause,
        this.deathVariant
      );
      this.shakeIntensity = Math.max(0, this.shakeIntensity - dt * 1.6);
      const orbitAmp = this.reducedMotion ? 0.12 : 0.42;
      const baseOrbit = (this.reducedMotion ? 0.24 : 0.68) * this.deathFallDir;
      const slowAngle = baseOrbit + Math.sin(elapsed * 0.65) * orbitAmp;
      if (this.deathCause === 'rail_gap') {
        _camTarget.set(this.playerX * 0.72 + Math.sin(slowAngle * 0.65) * 1.65, 3.3, 4.25);
        _lookTarget.set(this.playerX, -0.78, -0.15);
      } else {
        const r = this.deathCause === 'moving_train' || this.deathCause === 'boss_laser' ? 6.05 : 5.15;
        _camTarget.set(
          this.playerX * 0.76 + Math.sin(slowAngle) * r * 0.58 + this.deathFallDir * 0.55,
          1.95,
          this.deathKnockZ + Math.cos(slowAngle) * r
        );
        _lookTarget.set(this.playerX, 0.42, this.deathKnockZ - 0.25);
      }
      this.camera.position.lerp(_camTarget, 1 - Math.exp(-3.5 * dt));
      this.camera.lookAt(_lookTarget);
      // Heartbeat red Omnitrix low-battery pulse while revive countdown runs
      const heartbeat = Math.pow(Math.max(0, Math.sin(elapsed * 4.2)), 4);
      this.mats.omnitrixDial.emissiveIntensity = 0.25 + heartbeat * 0.65;
      // Bug #3 fix: only tick down reviveCountdown while window/tab is focused & visible
      if (!this.revivePaused) {
        this.reviveCountdown = Math.max(0, this.reviveCountdown - dt);
        this.reviveHudAccum += dt;
        if (this.reviveCountdown <= 0) {
          this.declineRevive();
        } else if (this.reviveHudAccum >= 0.06) {
          this.reviveHudAccum = 0;
          this.emitHud();
        }
      }
    } else if (this.phase === 'gameover') {
      this.deathElapsed += dt;
      this.hero.updateDeathAnimation(
        this.deathElapsed,
        TUNING.DEATH_ANIM_DURATION,
        this.deathFallDir,
        elapsed,
        this.deathCause,
        this.deathVariant
      );
      this.deathSparkAccum += dt;
      if (this.deathSparkAccum >= 0.55) {
        this.deathSparkAccum = 0;
        this.particles.spawn(
          this.playerX,
          this.deathCause === 'rail_gap' ? 0.15 : 0.3,
          this.deathKnockZ,
          this.deathCause === 'laser_gate'
            ? 0x38bdf8
            : this.deathCause === 'shock_pylon'
              ? 0xe879f9
              : this.deathCause === 'saw_blade'
                ? 0xfb923c
                : this.deathCause === 'spike_pit'
                  ? 0x10b981
                  : 0xff2d20,
          3,
          3.4
        );
      }
      this.shakeIntensity = Math.max(0, this.shakeIntensity - dt * 1.4);
      const sx =
        (Math.random() - 0.5) *
        this.shakeIntensity *
        (this.reducedMotion ? TUNING.REDUCED_MOTION_SHAKE_MULT : 0.4);
      const orbitAmp = this.reducedMotion ? 0.14 : 0.48;
      const baseOrbit = (this.reducedMotion ? 0.24 : 0.68) * this.deathFallDir;
      const driftAngle = baseOrbit + Math.sin(elapsed * 0.42) * orbitAmp;
      if (this.deathCause === 'rail_gap') {
        _camTarget.set(this.playerX * 0.72 + Math.sin(driftAngle * 0.65) * 1.65 + sx, 3.35, 4.35);
        this.camera.position.lerp(_camTarget, 1 - Math.exp(-3.5 * dt));
        _lookTarget.set(this.playerX, -0.78, -0.15);
      } else {
        const r = this.deathCause === 'moving_train' || this.deathCause === 'boss_laser' ? 6.15 : 5.3;
        _camTarget.set(
          this.playerX * 0.76 + Math.sin(driftAngle) * r * 0.58 + this.deathFallDir * 0.55 + sx,
          2.05,
          this.deathKnockZ + Math.cos(driftAngle) * r
        );
        this.camera.position.lerp(_camTarget, 1 - Math.exp(-3.5 * dt));
        _lookTarget.set(this.playerX, 0.42, this.deathKnockZ - 0.25);
      }
      this.camera.lookAt(_lookTarget);
      const dimPulse = 0.18 + Math.max(0, Math.sin(elapsed * 2.5)) * 0.28;
      this.mats.omnitrixDial.emissiveIntensity = dimPulse;
    }

    this.particles.update(dt);
    this.renderer.render(this.scene, this.camera);

    // Auto quality benchmark during the first 3 seconds of lobby play
    if (this.quality === 'auto' && !this.autoProbeDone && this.phase === 'title') {
      if (frameMs < 240) {
        this.autoProbeTime += frameMs / 1000;
        this.autoProbeFrames += 1;
      }
      if (this.autoProbeTime >= TUNING.AUTO_QUALITY_WINDOW_SEC && this.autoProbeFrames >= 12) {
        this.autoProbeDone = true;
        const avgFps = this.autoProbeFrames / this.autoProbeTime;
        if (avgFps < TUNING.AUTO_QUALITY_MIN_FPS || this.isSoftwareGl) {
          this.quality = 'low';
          this.applyQualityMode('low');
          this.onAutoQualitySwitch?.();
        }
      }
    }

    this.debugStats.frameTimeMs = frameMs;
    this.debugStats.avgFrameMs = this.avgFrameMs;
    this.debugStats.fps = this.avgFrameMs > 0 ? Math.round(1000 / this.avgFrameMs) : 60;
    this.debugStats.effectiveQuality = this.effectiveQuality;
    this.debugStats.dpr = this.renderer.getPixelRatio();
    this.debugStats.drawCalls = this.renderer.info.render.calls;
    this.debugStats.triangles = this.renderer.info.render.triangles;
    this.debugStats.phase = this.phase;

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.rafId = requestAnimationFrame(this.tick);
    }
  };

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    clearTimeout(this.timerId);
    if (this.pendingSync) {
      if (!this.contextLost && !this.isContextLost()) {
        const gl = this.renderer.getContext() as WebGL2RenderingContext;
        gl.deleteSync?.(this.pendingSync);
      }
      this.pendingSync = null;
    }
    this.reducedMotionQuery?.removeEventListener('change', this.handleReducedMotionChange);
    this.unbindEvents();
    this.clearLobbyTrains();
    this.clearEntities();
    this.disposeChunks();
    this.stationLobby.dispose();
    this.entityBuilder.dispose();
    this.bossRig.dispose();
    this.blasterBeamRig?.dispose();
    this.hero.dispose();
    this.particles.dispose();
    this.speedLines?.dispose();
    this.weatherPool?.dispose();
    this.mats.dispose();
    this.envTexture?.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
    this.renderer.dispose();
  }

  private createBlasterBeamFx() {
    const group = new THREE.Group();
    group.visible = false;

    const outerGeo = new THREE.CylinderGeometry(0.068, 0.036, 1, 8, 1, true);
    outerGeo.translate(0, 0.5, 0);
    outerGeo.rotateX(Math.PI / 2);

    const coreGeo = new THREE.CylinderGeometry(0.028, 0.015, 1, 8, 1, true);
    coreGeo.translate(0, 0.5, 0);
    coreGeo.rotateX(Math.PI / 2);

    const impactOrbGeo = new THREE.IcosahedronGeometry(0.38, 1);
    const impactRingGeo = new THREE.TorusGeometry(0.42, 0.045, 8, 20);

    const outerMat = new THREE.MeshBasicMaterial({
      color: 0xf43f5e,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.96,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xfb7185,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    const buildSideBeam = () => {
      const beam = new THREE.Group();
      const outer = new THREE.Mesh(outerGeo, outerMat);
      const core = new THREE.Mesh(coreGeo, coreMat);
      beam.add(outer, core);
      group.add(beam);
      return beam;
    };

    const leftBeam = buildSideBeam();
    const rightBeam = buildSideBeam();
    const impactOrb = new THREE.Mesh(impactOrbGeo, coreMat);
    const impactRing = new THREE.Mesh(impactRingGeo, ringMat);
    group.add(impactOrb, impactRing);

    return {
      group,
      leftBeam,
      rightBeam,
      impactOrb,
      impactRing,
      outerMat,
      coreMat,
      ringMat,
      dispose: () => {
        outerGeo.dispose();
        coreGeo.dispose();
        impactOrbGeo.dispose();
        impactRingGeo.dispose();
        outerMat.dispose();
        coreMat.dispose();
        ringMat.dispose();
      },
    };
  }

  private updateBlasterBeamFx(isSliding: boolean, elapsed: number): void {
    if (!this.blasterBeamRig) return;
    if (this.blasterBeamTimer <= 0 || this.laserBlasterTimer <= 0) {
      this.blasterBeamRig.group.visible = false;
      return;
    }

    const rig = this.blasterBeamRig;
    rig.group.visible = true;
    const norm = Math.max(0, Math.min(1, this.blasterBeamTimer / 0.17));
    const fade = Math.pow(norm, 0.7);
    const pulse = 0.85 + Math.sin(elapsed * 65) * 0.25;
    const widthScale = (0.45 + norm * 0.85) * pulse;

    rig.outerMat.opacity = 0.86 * fade;
    rig.coreMat.opacity = 0.98 * fade;
    rig.ringMat.opacity = 0.88 * norm;

    const mount =
      this.hero.getBlasterMountOffset?.(isSliding, _blasterMountScratch) ?? _blasterMountScratch;
    _beamEnd.set(this.blasterImpactX, this.blasterImpactY, this.blasterImpactZ);

    // Left converging plasma beam
    _beamStart.set(this.playerX - mount.x, this.playerY + mount.y, mount.z);
    const leftDist = Math.max(0.2, _beamStart.distanceTo(_beamEnd));
    rig.leftBeam.position.copy(_beamStart);
    rig.leftBeam.lookAt(_beamEnd);
    rig.leftBeam.scale.set(widthScale, widthScale, leftDist);

    // Right converging plasma beam
    _beamStart.set(this.playerX + mount.x, this.playerY + mount.y, mount.z);
    const rightDist = Math.max(0.2, _beamStart.distanceTo(_beamEnd));
    rig.rightBeam.position.copy(_beamStart);
    rig.rightBeam.lookAt(_beamEnd);
    rig.rightBeam.scale.set(widthScale, widthScale, rightDist);

    // Target plasma detonation core + expanding shockwave ring
    const blastProg = 1 - norm;
    rig.impactOrb.position.copy(_beamEnd);
    rig.impactOrb.scale.setScalar((0.55 + blastProg * 1.45) * pulse);
    rig.impactOrb.rotation.set(elapsed * 9, elapsed * 11, 0);

    rig.impactRing.position.copy(_beamEnd);
    rig.impactRing.scale.setScalar(0.5 + blastProg * 2.8);
    rig.impactRing.rotation.set(0.18, elapsed * 4, elapsed * 7);
  }
}
