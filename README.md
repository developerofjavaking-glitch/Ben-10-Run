# Ben 10 Run

A high-speed 3D Subway-Surfers-style endless runner built with **React 19**, **TypeScript**, **Three.js**, and **Tailwind CSS v4**. Sprint out of **Bellwood Central (Line 10 Express)** as **Ben Tennyson**, transform into **XLR8** and **Diamondhead** with Omnitrix Cores, ride train rooftops via ramps, dodge laser gates and sentry drones, and activate animated power-ups across a 60 FPS WebGL track.

---

## Table of Contents

1. [Key Features](#key-features)
2. [Project Structure](#project-structure)
3. [Animations, GIFs, SVGs & Effects](#animations-gifs-svgs--effects)
   - [Animated GIF Assets](#animated-gif-assets)
   - [SVG Art & WebGL Texture Pipeline](#svg-art--webgl-texture-pipeline)
   - [3D Character & World Animations](#3d-character--world-animations)
   - [3D Power-Up Rigs, Particles & Camera FX](#3d-power-up-rigs-particles--camera-fx)
   - [MP3 Sound Effects System](#mp3-sound-effects-system)
4. [Code Architecture & Technical Details](#code-architecture--technical-details)
   - [Physics, Lane Kinematics & Input Buffering](#physics-lane-kinematics--input-buffering)
   - [Obstacle Dimensions & Swept Collision Engine](#obstacle-dimensions--swept-collision-engine)
   - [Endless Track Chunking & Wave Patterns](#endless-track-chunking--wave-patterns)
   - [Rendering & Performance Optimizations](#rendering--performance-optimizations)
5. [Controls & Gameplay Mechanics](#controls--gameplay-mechanics)
6. [Website Setup & Deployment](#website-setup--deployment)

---

## Key Features

- **3D Bellwood Central Subway Lobby**: Animated waiting station featuring hanging SVG station signboards, vaulted canopy beams, flickering linear LED strips, live departure board, an arriving/departing shuttle train with animated sliding doors, drifting air motes, interactive 3D hero drag-rotate & tap-pose, and an instant **Loadout** drawer.
- **5 Playable Heroes & Omnitrix Transformations**: Unlock and equip alien heroes in the Station Shop or collect spinning **Omnitrix Cores** mid-run to morph temporarily (`9.0s`):
  - **Ben Tennyson**: Balanced runner (`1.5x` distance score rate).
  - **XLR8 (`150` Orbs)**: `1.42x` turbo sprint boost, wide FOV, speed particles, and `4.4m` passive orb magnet (`2.5x` distance score rate, absorbs 1 crash).
  - **Diamondhead (`250` Orbs)**: `1.12x` speed boost and Crystal Smasher ability—shatters `low_barrier`, `laser_gate`, and `drone` obstacles on contact for `+200` bonus points (`2.5x` distance score rate, absorbs 1 crash).
  - **Heatblast (`400` Orbs)**: `1.18x` Flame Dash speed boost and `2X` Orb Coin earnings (`2` coins per orb collected, absorbs 1 crash).
  - **Four Arms (`550` Orbs)**: `1.10x` speed, `3.2m` passive orb pull, and Titan Smash ability—shatters obstacles on contact for `+250` bonus points (absorbs 1 crash).
- **Bellwood Station Shop, Upgrades, Boosters & Daily Streaks**:
  - **Heroes**: Unlock and equip any of the 5 runners with Orb Coins and preview their 3D rigs live in the station.
  - **Power-Up Upgrades (Lv. 1–5)**: Extend active durations for **Jetpack** (`6.5s` base), **Orb Magnet** (`8.0s` base), **2X Score Core** (`9.0s` base), and **Omni-Shield** (`14.0s` base).
  - **Pre-Run Boosters**: Purchase and arm **Sky Headstart** (launches with Jetpack + 2X Boost) and **Start Omni-Shield** (absorbs 1 crash from the start).
  - **7-Day Login Streak, XP Leveling & Second-Chance Revives**: Claim daily Orb rewards, earn XP toward player levels (+50 Orb level-up bonus), and spend wallet Orbs (`50 / 100 / 200`, max 3 per run) to revive with 2.5s invulnerability.
- **11 Daily Mission Templates & Scoring Depth**: Deterministic daily 4-mission rotation covering distance, orbs, pickups, high score, alien smashes, close-call near-misses (`+50` pts), orb combos (`x1` / `x2` / `x3`), no-slide runs, XLR8 sprints, Heatblast harvests, and revives—plus `+5` bonus coins every `100m` run.
- **3 Cycling Environment Zones**: Smoothly transitions sky, fog, lighting, building facades, and track accents every `500m` between **Bellwood Central**, **Neon Industrial**, and **Sunset Overpass**.
- **Installable Offline-Ready PWA**: Includes a Web App Manifest, Workbox precaching for all assets/audio/GIFs, in-app install button & iOS guide, offline status banner, and split Three.js/Motion/React vendor chunks.
- **On-Screen Arrow Controls + Swipe + Keyboard + Station Settings**: Responsive touch arrows and swipe gestures (configurable in Settings alongside High/Low graphics and Music/SFX sliders) plus full `Arrow Keys` / `WASD` / `Space` / `Esc` / `P` keyboard support.
- **Local Persistence**: Automatically saves versioned Orb Coin progression (`ben10run_progression_v1`), audio/graphics/control preferences (`ben10run_settings_v1`), and high scores in `localStorage`.

---

## Project Structure

```text
.
├── index.html                        # Entry HTML, PWA/iOS meta tags & Google Fonts
├── metadata.json                     # App metadata & capabilities
├── package.json                      # Dependencies & npm scripts (dev, build, preview, lint)
├── public/                           # PWA SVG, PNG (192/512/maskable/apple-touch), and ICO icons
├── tsconfig.json                     # TypeScript configuration
├── vite.config.ts                    # Vite + React + Tailwind v4 + VitePWA + vendor code splitting
└── src/
    ├── main.tsx                      # React root mount
    ├── index.css                     # Tailwind CSS v4 & touch-action / font utilities
    ├── App.tsx                       # HUD, Subway Waiting Lobby, Revive Modal, Tutorial & Controls
    ├── components/
    │   ├── PwaStatus.tsx             # In-app PWA install prompt, iOS guide & offline indicator
    │   ├── StationOverlays.tsx       # Shop, Daily Missions, Loadout Drawer & Settings Modal
    │   └── SvgIcons.tsx              # React SVG components (Title Lockup, Omnitrix Emblem, Portraits)
    ├── assets/
    │   ├── gif/                      # Looping animated hero, power-up & station UI icons
    │   │   ├── ben.gif / xlr8.gif / diamondhead.gif / heatblast.gif / fourarms.gif
    │   │   ├── jetpack.gif / magnet.gif / multiplier.gif / shield.gif
    │   │   ├── omnitrix.gif / orb.gif / smash.gif / speed.gif / trophy.gif
    │   │   └── shop.gif / mission.gif / headstart.gif
    │   ├── svg/                      # Standalone SVG textures mapped onto 3D meshes
    │   │   ├── subway-station-sign.svg
    │   │   ├── subway-train-front.svg
    │   │   └── subway-train-side.svg
    │   └── sfx/                      # Pooled MP3 sound effects
    │       ├── crash.mp3
    │       ├── jump.mp3
    │       ├── lane.mp3
    │       ├── orb.mp3
    │       ├── slide.mp3
    │       ├── smash.mp3
    │       ├── start.mp3
    │       └── transform.mp3
    └── game/
        ├── RunnerEngine.ts           # Main Three.js loop, zones, physics, spawning, revive, camera
        ├── characterModels.ts        # Articulated 3D Ben, XLR8, Diamondhead, Heatblast & Four Arms rigs
        ├── progression.ts            # Orb Coin economy, Shop catalog, XP levels, Streak & 11 Missions
        ├── settings.ts               # Music/SFX volumes, graphics quality & touch control mode
        ├── worldBuilder.ts           # Subway station lobby, shuttle train, track chunks, particle pool
        ├── materials.ts              # Procedural CanvasTextures + SVG-to-CanvasTexture material library
        ├── svgAssets.ts              # Inline cartoon SVGs & SVG-to-CanvasTexture loaders
        └── audio.ts                  # Pooled HTMLAudioElement SFX + WebAudio lobby/run music manager
```

---

## Animations, GIFs, SVGs & Effects

### Animated GIF Assets

Located in `src/assets/gif/` and imported statically in `src/App.tsx` so Vite bundles them cleanly:

| File | Power-Up | Where Displayed |
| :--- | :--- | :--- |
| `jetpack.gif` | **Jetpack** | Lobby power-up strip, active top-left HUD countdown bar, and bottom center pickup activation toast |
| `magnet.gif` | **Orb Magnet** | Lobby power-up strip, active top-left HUD countdown bar, and pickup toast |
| `multiplier.gif` | **2X Boost** | Lobby power-up strip, active top-left HUD countdown bar, and pickup toast |
| `shield.gif` | **Omni-Shield** | Lobby power-up strip, active top-left HUD countdown bar, and pickup toast |

---

### SVG Art & WebGL Texture Pipeline

The game combines **file-based SVGs**, **inline Three.js SVG textures**, and **React SVG UI components**:

1. **Standalone SVG Files (`src/assets/svg/`)** converted via `urlToCanvasTexture()` in `src/game/svgAssets.ts` with `THREE.SRGBColorSpace` and up to `8x` anisotropic filtering:
   - `subway-train-side.svg` (`1024x512`): Brushed steel hull gradient, double sliding doors with window glare, panoramic glass, green Omnitrix livery stripe, hazard chevrons, and `"BELLWOOD SUBWAY 10"` crest.
   - `subway-train-front.svg` (`512x512`): `"LINE 10 · EXPRESS"` LED header, twin windshield, green chevron nose band, center Omnitrix badge, twin headlights, and `"METRO 10"` hazard bumper.
   - `subway-station-sign.svg` (`1024x256`): Hanging `"BELLWOOD CENTRAL · SUBWAY EXPRESS · TRACKS 1 - 3"` station sign with green route circle `10`.
2. **Inline SVG Assets (`src/game/svgAssets.ts`)** rasterized via `svgToCanvasTexture()`:
   - `OMNITRIX_SVG`: Metallic dial bezel + glowing radial green hourglass crest mapped onto wrist/chest dials and Omnitrix Core pickups.
   - `BEN_FACE_SVG`: Cartoon face with brown hair shadow, green irises, and smirk.
   - `JACKET_10_SVG`: Green jacket with vertical black/white stripe and `"10"` chest emblem.
   - `HAZARD_BARRIER_SVG`: Diagonal yellow/black warning stripes with red `"DANGER"` badge.
   - `DRONE_CREST_SVG`: Crimson optic eye crest mounted on hovering sentry drones.
3. **React UI SVG Components (`src/components/SvgIcons.tsx`)**:
   - `Ben10TitleLockup`: Athletic italic title lockup paired with an Omnitrix emblem crest.
   - `OmnitrixEmblemSvg`: Crisp badge icon used beside the orb counter and Game Over modal.
   - `HeroPortraitSvg`: Form-specific portrait badges for `ben`, `xlr8`, and `diamondhead`.

---

### 3D Character & World Animations

All character animations are driven procedurally in `src/game/characterModels.ts`:

- **Articulated Joints**: Separate `bodyPivot`, `headGroup`, `leftArm`, `rightArm`, `leftLeg`, `rightLeg`, plus XLR8's `CatmullRomCurve3` `TubeGeometry` raptor `tailGroup`.
- **State Machine Poses**:
  - **Lobby Idle**: Smooth sinusoidal breathing bob (`Math.sin(elapsed * 2.4)`), slight Omnitrix dial inspection pose, and swaying tail.
  - **Sprint Cycle**: Speed-scaled limb swing (`0.42 * runSpeed`), bounce cadence, forward aerodynamic pitch (`-0.34` rad for XLR8, `-0.16` rad for Ben/Diamondhead), and banking lean (`leanX`) on lane switches.
  - **Jump & Landing Squash/Stretch**: Mid-air arm/leg tuck (`velY = 14.5`, gravity `-38`), jump launch stretch (`squashY = 1.26`), and impact compression (`squashY = 0.76`) damped back to `1.0`.
  - **Slide / Fast-Fall**: Low aerodynamic tilt (`bodyPivot.rotation.x = 1.08`, height lowered from `1.72m` to `0.80m`) or rapid dive (`velY <= -25`) when triggered mid-air.
  - **Jetpack Flight**: Forward sky-flight tilt (`-0.42` rad) with high-altitude hover oscillation and hidden ground contact shadow.
- **World Obstacle & Collectible Animations (`RunnerEngine.ts`)**:
  - **Hovering Drones**: Vertical sine oscillation (`±0.08m`) with dual counter-rotating rotor blades (`±22 rad/s`).
  - **Laser Gates**: High-frequency beam pulse (`1 + Math.sin(elapsed * 16) * 0.18`).
  - **Collectibles**: Floating vertical bob + continuous Y-axis spin (`3.4 rad/s` for orbs, `2.6 rad/s` for power-ups/cores).

---

### 3D Power-Up Rigs, Particles & Camera FX

- **Attached 3D Power-Up Rigs (`characterModels.ts`)**:
  - **Jetpack Rig**: Twin brushed-steel dorsal cylinders with glowing green caps and flickering yellow flame cones (`Math.sin(elapsed * 42)`).
  - **Omni-Shield Rig**: Rotating wireframe `IcosahedronGeometry` forcefield dome (`1.18m` radius) pulsing gently around the runner.
  - **Magnet Ring**: Oscillating cyan induction `TorusGeometry` spinning around the torso.
  - **2X Boost Aura**: Pulsing golden ring orbiting at the hero's feet.
- **Instanced GPU Particle Pool (`createParticleBurstPool` in `worldBuilder.ts`)**:
  - Pre-allocated `InstancedMesh` pool of **120** octahedron shards with zero per-frame garbage collection, per-instance color assignment, and gravity integration.
  - Triggers bursts for orb pickups (`0x65ff2e`), alien transformations (`0x38bdf8` / `0x2dd4bf`), jump dust, landing dust, side-bounce sparks (`0xfacc15`), Crystal Smashes, Jetpack flames (`0xf97316`), XLR8 trail sparks, and crashes (`0xef4444`).
- **Camera, Lighting & Hit-Feel (`RunnerEngine.ts`)**:
  - **3-Point Lighting + PMREM Environment**: `RoomEnvironment` IBL reflections, warm shadow-casting directional key light (`1024x1024` `PCFSoftShadowMap`), sky/ground `HemisphereLight`, and sci-fi green rim light.
  - **ACES Filmic Tone Mapping & Exponential Fog**: `THREE.ACESFilmicToneMapping` (`exposure = 1.12`) blended into `FogExp2(0x0b1623, 0.0115)`.
  - **Dynamic Chase Camera**: Orbiting lobby showcase on the title screen; during runs, smoothly tracks lane X (`playerX * 0.58`) and height (`4.35 + playerY * 0.72`), widens FOV up to `72°` (XLR8) or `74°` (Jetpack), and applies **hitstop freeze frames** (`40–60ms`) plus **decaying camera shake** on smashes and collisions.

---

### MP3 Sound Effects System

Managed by `SoundManager` (`src/game/audio.ts`) using pre-warmed `HTMLAudioElement` round-robin pools (to allow overlapping rapid pickups without clipping) and mobile gesture unlocking:

| File | Pool Size | Volume | Trigger |
| :--- | :---: | :---: | :--- |
| `start.mp3` | 2 | `0.60` | Starting or restarting a run |
| `lane.mp3` | 4 | `0.42` | Switching lanes (`-1` / `+1`) and priming iOS/Android audio unlock |
| `jump.mp3` | 3 | `0.55` | Jumping from ground, ramp, train roof, or coyote window |
| `slide.mp3` | 3 | `0.50` | Ground slide or airborne fast-fall dive |
| `orb.mp3` | 6 | `0.45` | Collecting green energy orbs |
| `transform.mp3` | 2 | `0.70` | Collecting an Omnitrix Core, activating a power-up, or previewing forms in lobby |
| `smash.mp3` | 3 | `0.65` | Diamondhead obstacle smash, shield break, or train side-glance rebound |
| `crash.mp3` | 2 | `0.72` | Fatal obstacle collision triggering Game Over |

---

## Code Architecture & Technical Details

### Physics, Lane Kinematics & Input Buffering

Implemented in `RunnerEngine.ts`:

- **Track Lanes**: 3 lanes at `LANE_X = [-2.55, 0, 2.55]` meters (`2.55m` center-to-center spacing).
- **Speed Curve**: Starts at `19.5 m/s` (`~70 km/h`) and ramps with distance up to `39 m/s` (`rampSpeed = Math.min(39, 19.5 + distance * 0.016)`), scaled further by form (`1.42x` XLR8, `1.12x` Diamondhead) and Jetpack (`1.35x`).
- **Forgiving Controls**:
  - `coyoteTimer = 0.095s` lets players jump moments after running off a train roof or ramp edge.
  - `jumpBuffer = 0.15s`, `slideBuffer = 0.15s`, and `laneBufferTimer = 0.14s` buffer inputs pressed slightly before landing or lane alignment.
  - Exponential frame-rate-independent smoothing via `THREE.MathUtils.damp(...)`.

---

### Obstacle Dimensions & Swept Collision Engine

All obstacles (`worldBuilder.ts`) are sized to fit within the `2.55m` lane width and collide using swept Z-axis intervals (`prevZ` to `z`) against the player (`playerHalfW = 0.28`, `playerHalfZ = 0.30`, standing height `1.72m`, sliding height `0.80m`):

| Obstacle | Mesh Width / Height / Depth | Hitbox (`halfW`, `minY..maxY`, `halfZ`) | Counterplay |
| :--- | :--- | :--- | :--- |
| `low_barrier` | `1.94m × 1.04m × 0.24m` | `0.86`, `0 .. 1.02`, `0.26` | Jump over, switch lane, or smash as Diamondhead |
| `laser_gate` | `1.96m × 2.95m × 0.26m` (beams at `1.18m`, `1.78m`) | `0.88`, `1.12 .. 2.90`, `0.26` | Slide underneath (`playerMaxY = 0.80 < 1.12`), switch lane, or smash |
| `hover_train` | `1.98m × 3.04m × 10.56m` (12-part SVG express car) | `0.94`, `0 .. 3.04`, `5.28` | Climb via front ramp, jump/run across rooftop (`y = 3.04m`), or switch lane |
| `ramp` | `1.96m × 3.04m × 5.0m` angled deck | `0.95`, `0 .. 3.04`, `2.02` | Run smoothly up from `y = 0` to `3.04m` directly onto train roof |
| `drone` | `0.84m` sphere + twin rotors (`x = ±0.46`) | `0.72`, `1.06 .. 1.92` (`±0.08` hover), `0.42` | Slide underneath, jump over, switch lane, or smash |

**Key Collision Guarantees (`RunnerEngine.ts`)**:
- Obstacles update `prevZ` and `z` **before** support and collision checks run, eliminating single-frame ramp sinking or edge clipping.
- Ground/rooftop `supportY` uses a slightly wider horizontal envelope (`o.halfW + playerHalfW + 0.06`) than the crash `overlapX` (`o.halfW + playerHalfW`) and checks `o.maxY - 0.30` so landing on or steering along train edges behaves predictably.
- **Side-Glance Rebound**: Switching sideways into the flank of a train bounces the hero back to `prevLane`, pushes `playerX` cleanly outside `o.x ± (o.halfW + playerHalfW + 0.08)`, applies a `0.28s` cooldown, triggers yellow sparks, and prevents instant second-frame side-clip crashes.

---

### Endless Track Chunking & Wave Patterns

- **7 Recycling Track Chunks (`CHUNK_LEN = 30m`, total `210m`)**: Each chunk includes the 3-lane rail ballast texture, raised tiled platforms, tactile yellow edges, guardrails, glowing green pylons, alternating overhead metro gantry arches, and parallax lit Bellwood skyline towers.
- **5 Guaranteed-Passable Wave Patterns** spaced at least `26–30m` apart:
  1. **Ramp + Rooftop Train**: Ramp placed flush at `z + 7.28` leading onto a `hover_train` with roof orbs + adjacent low barrier.
  2. **Two-Lane Train Blockade**: Two static trains with at least 1 guaranteed open lane filled with orbs.
  3. **Action Trio**: Slide `laser_gate` (`orb` at `y = 0.68`) + Jump `low_barrier` (`orb` at `y = 2.15`) + `drone`.
  4. **Slalom Mix**: Staggered `low_barrier`, `drone`, and `laser_gate`.
  5. **Power-Up / Omnitrix Core Run**: Spawns an Omnitrix Core or 1 of the 4 Power-Ups alongside a train and laser gate.

---

### Rendering & Performance Optimizations

- **Zero Per-Frame Allocations**: Scratch `THREE.Vector3` instances (`_camTarget`, `_lookTarget`), pooled instanced particles, and shared obstacle/chunk `BufferGeometry` + `Material` libraries with full cleanup on `dispose()`.
- **Software WebGL Detection**: Automatically detects `SwiftShader` / `llvmpipe` / software renderers in `initScene()`, disabling `antialias` and `shadowMap`, clamping `devicePixelRatio` to `1`, and synchronizing frames via `gl.fenceSync` (`afterDraw`) so headless/VM environments stay responsive.
- **Arrow Button Deduplication**: `App.tsx` tracks `lastArrowBtnAtRef` (`350ms` threshold) across `onPointerDown` and `onClick` so mobile touch taps trigger immediately without double-firing on synthetic clicks.

---

## Controls & Gameplay Mechanics

| Action | On-Screen Button | Keyboard | Notes |
| :--- | :---: | :---: | :--- |
| **Move Left** | Bottom-Left `<` (`ArrowLeft`) | `←` or `A` | Instant lane buffer (`-1`) |
| **Move Right** | Bottom-Left `>` (`ArrowRight`) | `→` or `D` | Instant lane buffer (`+1`) |
| **Slide / Fast-Fall** | Bottom-Right `↓` (`ArrowDown`) | `↓` or `S` | Ducks under lasers/drones on ground; fast-falls in air |
| **Jump** | Bottom-Right `↑` (`ArrowUp`) | `↑`, `W`, or `Space` | Works with `95ms` coyote time; starts run on Title/Game Over |
| **Pause / Resume** | Top-Right Pause Icon | `Esc` or `P` | Also auto-pauses on window blur or tab switch |
| **Mute / Unmute** | Top-Right Speaker Icon | — | Saved in `localStorage` (`ben10run_muted`) |

---

## Website Setup & Deployment

### Prerequisites

- **Node.js** `20+` (or `22 LTS` recommended)
- **npm** `10+`

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Variables (Optional)

The client game runs completely standalone in the browser with no external backend or API keys required to play. If hosting in a platform environment that references `.env`, copy `.env.example`:

```bash
cp .env.example .env
```

Variables in `.env.example`:
- `APP_URL`: Optional hosted application URL placeholder.

### 3. Run Local Development Server

Starts Vite on `0.0.0.0:3000`:

```bash
npm run dev
```

Open **http://localhost:3000** in your browser (or your local network IP for mobile testing).

### 4. Typecheck & Production Build

Verify TypeScript types (`tsc --noEmit`):

```bash
npm run lint
```

Build optimized production bundle into `dist/` (note: `vite.config.ts` includes a `copy-unbundled-src-assets` plugin and Vite automatically hashes & bundles imported `.gif`, `.svg`, and `.mp3` assets):

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

### 5. Hosting & Deployment

Deploy the generated `dist/` directory to any static host (**Vercel**, **Netlify**, **Cloudflare Pages**, **Firebase Hosting**, **GitHub Pages**, or **Nginx**):
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Clean Build Artifacts**: `npm run clean`
