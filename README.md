<div align="center">

<img src="./public/icon.svg" alt="Ben 10 Run Omnitrix Icon" width="96" height="96" />

# Ben 10 Run

**High-speed 3D Subway-Surfers-style endless runner built with React 19, TypeScript, Three.js, Motion, and Tailwind CSS v4.**

Sprint out of **Bellwood Central (Line 10 Express)** as **Ben Tennyson**, unlock and transform into **XLR8**, **Diamondhead**, **Heatblast**, and **Four Arms**, ride multi-car train rooftops across **4 distinct express train designs**, double-jump with **Jump Shoes**, unleash **Omnitrix Surge**, chain near-misses and orb combos across 3 cycling zones, and deploy instantly as an offline-ready PWA on **Vercel** or **Netlify Drop**.

[![License: MIT 2027](https://img.shields.io/badge/License-MIT%202027-22c55e?style=for-the-badge)](./LICENSE)
[![Vercel Ready](https://img.shields.io/badge/Vercel-Ready-000000?style=for-the-badge&logo=vercel&logoColor=white)](./vercel.json)
[![Netlify Drop Ready](https://img.shields.io/badge/Netlify%20Drop-Ready-00C7B7?style=for-the-badge&logo=netlify&logoColor=white)](./netlify.toml)
[![PWA Offline](https://img.shields.io/badge/PWA-Offline%20Ready-38bdf8?style=for-the-badge)](./vite.config.ts)
[![Developer Telegram](https://img.shields.io/badge/Developer-%40King__Boom__69-26A5E4?style=for-the-badge&logo=telegram&logoColor=white)](https://t.me/King_Boom_69)

<br />

<img src="./src/assets/images/readme_hero_banner_1797322968459.jpg" alt="Ben 10 Run 3D Key Art Banner" width="100%" />

</div>

---

## Table of Contents

1. [Visual Showcase (Images)](#visual-showcase-images)
2. [Playable Heroes & Omnitrix Forms (GIFs)](#playable-heroes--omnitrix-forms-gifs)
3. [Power-Ups, Boosters & Station UI (GIFs)](#power-ups-boosters--station-ui-gifs)
4. [3D Express Fleet & SVG Texture Pipeline](#3d-express-fleet--svg-texture-pipeline)
5. [Gameplay Systems & Mechanics](#gameplay-systems--mechanics)
6. [Economy, XP Leveling & Progression](#economy-xp-leveling--progression)
7. [Hybrid Audio, Accessibility & Performance](#hybrid-audio-accessibility--performance)
8. [Controls](#controls)
9. [Tuning Guide](#tuning-guide)
10. [Environment Variables & Deploy (Vercel / Netlify Drop)](#environment-variables--deploy-vercel--netlify-drop)
11. [Local Development, Tests & Project Structure](#local-development-tests--project-structure)
12. [Troubleshooting & Browser Support](#troubleshooting--browser-support)
13. [Developer](#developer)
14. [License (2027)](#license-2027)

---

## Visual Showcase (Images)

| Bellwood Central Station Lobby | High-Speed Alien Action & Power-Ups |
| :---: | :---: |
| <img src="./src/assets/images/readme_station_lobby_1797322967862.jpg" alt="Bellwood Central Station Lobby Showcase" width="100%" /> | <img src="./src/assets/images/readme_powerup_action_1797322969199.jpg" alt="High-Speed Alien Transformation and Drone Dodge Showcase" width="100%" /> |
| **Animated 3D Subway Waiting Lobby** — Vaulted canopy arches, flickering LED strips, live departure screen, arriving/departing shuttle train with sliding doors, and interactive hero drag-rotate preview. | **60 FPS Swept-Collision Runner** — Climb ramps onto multi-car train roofs, double-jump with Cyber Jump Shoes, duck under laser gates & sentry drones, and unleash Omnitrix Surge. |

---

## Playable Heroes & Omnitrix Forms (GIFs)

Unlock and equip all **5 articulated 3D heroes** in the Bellwood Station Shop or morph mid-run for `9.0s` by collecting spinning **Omnitrix Cores**:

| Preview | Hero | Unlock Cost | Passive & Active Abilities |
| :---: | :--- | :---: | :--- |
| <img src="./src/assets/gif/ben.gif" alt="Ben Tennyson GIF" width="56" height="56" /> | **Ben Tennyson** | Free (Starter) | Classic balanced runner (`1.5x` distance score rate) ready for any Omnitrix Core pickup. |
| <img src="./src/assets/gif/xlr8.gif" alt="XLR8 GIF" width="56" height="56" /> | **XLR8** | `150` Orbs | `1.42x` turbo sprint speed, wide FOV, `4.4m` passive orb magnet, `0.3s` (`0.55x` timescale) dodge slow-mo on close calls, absorbs 1 crash. |
| <img src="./src/assets/gif/diamondhead.gif" alt="Diamondhead GIF" width="56" height="56" /> | **Diamondhead** | `250` Orbs | `1.12x` speed + **Crystal Smasher** — shatters barriers, laser gates & drones for `+200` pts & `+5%` Surge, absorbs 1 crash. |
| <img src="./src/assets/gif/heatblast.gif" alt="Heatblast GIF" width="56" height="56" /> | **Heatblast** | `400` Orbs | `1.18x` **Flame Dash** speed boost + **2X Orb Coins** (`+2` wallet coins/orb) + passive flame aura burning nearby drones (`+150` pts), absorbs 1 crash. |
| <img src="./src/assets/gif/fourarms.gif" alt="Four Arms GIF" width="56" height="56" /> | **Four Arms** | `550` Orbs | `1.10x` speed, `3.2m` pull + **Titan Smash** (`+250` pts) + smashes **1 oncoming Moving Express Train** per transform (`+350` pts), absorbs 1 crash. |

### Alien Armor vs. Timed Form Reverting

- **Timed Morph Expiration**: Picking up an Omnitrix Core transforms the hero for `9.0s`. When the timer expires naturally, **Ben** reverts to Ben while equipped alien runners cleanly restore their permanent equipped alien form.
- **Alien Armor Impact Absorption**: Taking a fatal hit in **any alien form** breaks Alien Armor, vaults safely over trains/rail gaps (or shatters barriers/drones), grants `0.9s` of post-hit invulnerability, and reverts to **Ben Tennyson** until you collect another Omnitrix Core.

---

## Power-Ups, Boosters & Station UI (GIFs)

All **24 animated GIF badges** from `src/assets/gif/` power the HUD timers, pickup toasts, Station Shop, Loadout Drawer, Settings, Achievements, and Daily Missions (zero UI emojis):

<table>
  <thead>
    <tr>
      <th align="center">Icon</th>
      <th align="left">Item</th>
      <th align="left">Effect &amp; Upgrade Path</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="center"><img src="./src/assets/gif/jetpack.gif" alt="Jetpack GIF" width="44" height="44" /></td>
      <td><strong>Jetpack</strong></td>
      <td>Sky flight (<code>y = 4.6m</code>) above obstacles with aerial orb streams and <code>0.85s</code> post-landing grace (<code>6.5s</code> base, <code>+1.5s</code>/Lv up to Lv. 5).</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/jump_shoes.gif" alt="Jump Shoes GIF" width="44" height="44" /></td>
      <td><strong>Jump Shoes</strong></td>
      <td>Equips 3D spring boots for <strong>Super-Leap</strong> (<code>17.5</code> m/s) + mid-air <strong>Double Jump</strong> (<code>14.4</code> m/s) onto train roofs (<code>9.5s</code> base, <code>+1.8s</code>/Lv).</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/magnet.gif" alt="Orb Magnet GIF" width="44" height="44" /></td>
      <td><strong>Orb Magnet</strong></td>
      <td>Pulls orbs across all 3 lanes automatically within a <code>9.5m x 12.5m</code> sweep (<code>8.0s</code> base, <code>+1.8s</code>/Lv).</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/multiplier.gif" alt="2X Score Core GIF" width="44" height="44" /></td>
      <td><strong>2X Score Boost</strong></td>
      <td>Doubles run score multiplier across distance, orbs, smashes, near-misses &amp; boss clears (<code>9.0s</code> base, <code>+1.8s</code>/Lv).</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/shield.gif" alt="Omni-Shield GIF" width="44" height="44" /></td>
      <td><strong>Omni-Shield</strong></td>
      <td>Rotating wireframe energy dome that absorbs 1 fatal impact including Sentry Boss lasers and Rail Gaps (<code>14.0s</code> base, <code>+2.5s</code>/Lv).</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/headstart.gif" alt="Sky Headstart GIF" width="44" height="44" /></td>
      <td><strong>Sky Headstart Booster</strong></td>
      <td>Pre-run consumable (<code>75</code> Orbs): activates Jetpack flight + 2X Score the moment the departure countdown finishes.</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/omnitrix.gif" alt="Omnitrix Core GIF" width="44" height="44" /></td>
      <td><strong>Omnitrix Core</strong></td>
      <td>Morphs into a different alien hero mid-run with transformation burst &amp; SFX (<code>+150</code> base pts, <code>+6%</code> Surge charge).</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/surge.gif" alt="Omnitrix Surge GIF" width="44" height="44" /></td>
      <td><strong>Omnitrix Surge</strong></td>
      <td>Fill meter to 100% via orbs (<code>+2%</code>), near-misses (<code>+6%</code>), pickups (<code>+6%</code>) &amp; speed pads (<code>+8%</code>), then trigger (<code>E</code>/<code>Shift</code>/Tap) for a <code>2.8s</code> invulnerable overdrive shockwave.</td>
    </tr>
  </tbody>
</table>

> **Start Omni-Shield Booster (`60` Orbs)**: Also available in the Shop / Loadout Drawer — launches your run protected by an active forcefield, and is only deducted once the starting countdown finishes (`armedBoosters` stay intact if you cancel back to lobby during countdown).

### Station & HUD Animated GIF Badges

<p align="center">
  <img src="./src/assets/gif/orb.gif" alt="Orb Coin" width="40" title="Orb Coin" />&nbsp;&nbsp;
  <img src="./src/assets/gif/shop.gif" alt="Station Shop" width="40" title="Station Shop" />&nbsp;&nbsp;
  <img src="./src/assets/gif/mission.gif" alt="Daily Missions" width="40" title="Daily Missions" />&nbsp;&nbsp;
  <img src="./src/assets/gif/badge.gif" alt="Achievements" width="40" title="Achievements" />&nbsp;&nbsp;
  <img src="./src/assets/gif/trophy.gif" alt="Personal Best" width="40" title="Personal Best" />&nbsp;&nbsp;
  <img src="./src/assets/gif/gift.gif" alt="Daily Streak" width="40" title="Daily Streak" />&nbsp;&nbsp;
  <img src="./src/assets/gif/settings.gif" alt="Settings" width="40" title="Settings" />&nbsp;&nbsp;
  <img src="./src/assets/gif/smash.gif" alt="Alien Smash" width="40" title="Alien Smash" />&nbsp;&nbsp;
  <img src="./src/assets/gif/speed.gif" alt="Turbo Speed" width="40" title="Turbo Speed" />&nbsp;&nbsp;
  <img src="./src/assets/gif/sparkle.gif" alt="Best Bonus" width="40" title="Best Bonus" />&nbsp;&nbsp;
  <img src="./src/assets/gif/lock.gif" alt="Locked Item" width="40" title="Locked Item" />
</p>

---

## 3D Express Fleet & SVG Texture Pipeline

Pooled `10.56m` trains spawn across **4 distinct 3D chassis & livery designs** (`TRAIN_VARIANTS` in `src/game/worldBuilder.ts`), all featuring flat `y = 3.04m` walkable rooftops for multi-car sprints and side-by-side roof transfers:

- **Metro Classic 10** (`metro_classic`): Brushed steel Bellwood commuter car with custom SVG cab nose & side livery, roof AC pods, and classic bogie wheels.
- **Galvan Prime Maglev Bullet** (`galvan_bullet`): Aerodynamic tapered dual noses, glowing maglev levitation induction pods, and twin plasma stabilizer fins.
- **Plumber Armored Cargo Freight** (`plumber_cargo`): Heavy exoskeletal hull ribs, side-mounted pressurized plasma canisters, and armored corner sensor pods.
- **Sector 10 Reactor Tanker** (`rust_tanker`): Industrial flatbed carrier with central cylindrical reactor drum, glowing coolant pipes, handrails, and amber beacons.

Vector SVGs from `src/assets/svg/` and `public/` are rasterized via `urlToCanvasTexture()` (`THREE.SRGBColorSpace`, up to `8x` anisotropy) straight onto Three.js meshes:

| Asset | Preview | Usage in 3D Scene / App |
| :--- | :---: | :--- |
| **Omnitrix App Icon** (`public/icon.svg`) | <img src="./public/icon.svg" alt="Omnitrix App Icon SVG" width="72" height="72" /> | Browser favicon, PWA vector icon, and brand crest |
| **Station Signboard** (`src/assets/svg/subway-station-sign.svg`) | <img src="./src/assets/svg/subway-station-sign.svg" alt="Bellwood Central Station Sign SVG" width="260" /> | Hanging overhead platform sign inside the Bellwood Central waiting station |
| **Train Front Nose** (`src/assets/svg/subway-train-front.svg`) | <img src="./src/assets/svg/subway-train-front.svg" alt="Line 10 Express Front SVG" width="120" /> | Front & rear cab textures on the `metro_classic` express cars |
| **Train Side Livery** (`src/assets/svg/subway-train-side.svg`) | <img src="./src/assets/svg/subway-train-side.svg" alt="Bellwood Subway 10 Side SVG" width="240" /> | Brushed steel hull, sliding doors, tinted glass, and Bellwood 10 livery |

---

## Gameplay Systems & Mechanics

- **3 Cycling Environment Zones (`500m` each)**: Smooth `2.0s` color/lighting interpolation across **Bellwood Central** (`#4ade80`), **Neon Industrial** (`#38bdf8`), and **Sunset Overpass** (`#fb923c`).
- **11 Fair Progressive Wave Patterns (`src/game/waveGenerator.ts`)**:
  - Speed-scaled wave spacing (`>= 25m`), unbiased Fisher–Yates lane shuffling, anti-repeat pattern memory (`lastPatternA` / `lastPatternB`), `2`-to-`3` car standing train rooftop sprints, side-by-side roof transfers, and stair-step barriers.
  - **Oncoming Express Trains (`200m+`)**: High-closing-speed trains with glowing headlights, runtime anti-clipping speed clamping behind slower cars ahead in the same lane, horn SFX (`playHorn()`), and a `1.35s` lane warning banner (plus **Dual Express** waves at `450m+`).
  - **Missing Rail Gaps (`200m+`)**: Recessed subway track pits cleared by jumping, Jump Shoes double-jumping, or absorbing a hit with Omni-Shield / Alien Armor.
- **Orb Rush (`1000m`) & Sentry Drone Boss (`1500m`)**:
  - Every `1,000m`, upcoming obstacles clear cleanly for a `5.0s` **3-lane Orb Rush** bonus corridor.
  - Every `1,500m` (when not in Orb Rush), the **Sentry Drone Boss** locks overhead and fires `3` telegraphed laser salvos (`0.8s` lane warning -> `0.6s` beam -> `0.45s` cooldown), always leaving at least `1` open lane. Surviving awards `+500` base pts & `+25` Orb Coins.
- **Forgiving Side-Glance Dizzy & Outer Wall Bump**:
  - Switching sideways into the flank of a train, tall ramp side, or outer track boundary triggers a **non-lethal side bounce** (`1.65s` dizzy stumble at `0.84x` speed with sparks + camera wobble) rather than an unfair instant crash.
- **Combos, Near-Misses & Speed Pads**:
  - **Orb Streak Combos**: Chain orbs within a `1.2s` window to reach **COMBO x2** (`10+` orbs) and **COMBO x3** (`25+` orbs) on orb score pickups.
  - **Close-Call Near-Misses**: Narrowly dodging beside, jumping over, or sliding beneath hazards awards `+50` base pts, `+6%` Surge charge, and triggers **XLR8's `0.3s` dodge slow-mo**.
  - **Turbo Speed Pads**: Track pads grant a `2.2s` `1.28x` speed surge (`+100` base pts, `+8%` Surge).
- **7 Distinct 3D Death Animations + Variants & KO Stars Halo (`src/game/characterModels.ts`)**:
  - Cause-aware animations for `hover_train`, `moving_train`, `low_barrier`, `laser_gate`, `drone`, `rail_gap`, and `boss_laser` (`2` variants each), `75ms` impact hitstop, dual expanding shockwave rings, Omnitrix glitch power-down, and an orbiting **3D KO Dizzy Stars Halo**.

---

## Economy, XP Leveling & Progression

Managed in `src/game/progression.ts` with `PROGRESSION_VERSION = 6` (`ben10run_progression_v1`), automatic v1–v6 schema migrations, and mirrored personal bests into `RunnerEngine` (`ben10run_best_score`, `ben10run_best_dist`) plus local run history (`ben10run_leaderboard_v1`):

- **Distance Payouts**: `+5` bonus Orb Coins banked automatically for every `100m` traveled (`DISTANCE_BONUS_STEP_METERS = 100`), stacked on top of collected Orbs (`2x` when Heatblast) and boss clear rewards (`+25`).
- **XP & Level-Up Bonuses**: Earn `floor(distance / 10 + orbs)` XP per run, `+25` XP per claimed Daily Mission, and `+35` XP per claimed Achievement. Level `N` requires `100 * N` XP and grants **`+50` Orb Coins** on every level-up.
- **7-Day Login Streak**: Escalating daily rewards `[20, 35, 50, 75, 100, 140, 200]` Orb Coins; consecutive days advance the streak and missed days reset cleanly to Day 1.
- **Daily Seeded Missions & 12 Career Achievements**: 4 deterministic daily missions seeded by local calendar date and scaled by player XP level, plus 12 lifetime achievements (First Boarding, 500m, 1,500m, 100 Orbs, 1,000 Orbs, 10k Score, 25 Smashes, 20 Near-Misses, 25x Combo, 3 Heroes, Full Roster, Sentry Buster).
- **Second-Chance Revives**: Up to `3` wallet-orb revives per run (`50 -> 100 -> 200` Orbs) with a `5.0s` countdown, clearing `40m` ahead, easing speed (`0.85x` for `2.0s`), and granting `2.5s` invulnerability.

---

## Hybrid Audio, Accessibility & Performance

- **Hybrid Audio Pipeline (`src/game/audio.ts`)**: Pools 8 compressed MP3 clips from `src/assets/sfx/` (`start`, `orb`, `lane`, `jump`, `slide`, `transform`, `smash`, `crash`) with per-event cooldown debouncing, plus synthesized WebAudio oncoming train horns (`playHorn()`) and dynamic procedural background music (`lobby` chill groove vs. `run` driving bassline/arp) with independent **Music** / **SFX** sliders and global mute (`ben10run_settings_v1`).
- **Graphics Quality (`Auto / High / Low`)**: `Auto` probes lobby FPS for `3.0s` and automatically drops to `Low` (`1x` DPR, no dynamic shadows/tone mapping, `0.35x` particle density) on software GL (`SwiftShader`/`llvmpipe`) or below `45 FPS`; respects `prefers-reduced-motion`.
- **Input, One-Hand & Colorblind Accessibility**:
  - Choose `Swipe + Arrows`, `Arrows Only`, or `Swipe Only`, plus **One-Hand Mode** (`Split`, `Left Thumb`, or `Right Thumb`) with `>= 44px` hit targets.
  - **Colorblind-Friendly Mode** swaps green/red hazards & pickups to high-contrast **Okabe-Ito Blue / Orange** with distinct geometric lane indicators (`▲` danger / `●` boss target).
  - Keyboard-trapped accessible modals (`useAccessibleModal.ts`) supporting `Tab` / `Shift+Tab` cycling, focus restoration, and `Esc` close.
- **Offline-Ready PWA (`vite.config.ts`)**: Precaches core app shell/JS/SFX/SVG assets and applies `CacheFirst` runtime caching to animated GIFs, audio, and Google Fonts, with live install prompt, iOS Safari guide, update toast, and offline indicator (`src/components/PwaStatus.tsx`).

---

## Controls

| Action | Touch / On-Screen | Keyboard |
| :--- | :--- | :--- |
| **Switch Left / Right** | Swipe Left/Right, Split Arrows, or One-Hand Thumb Pad | `←` / `→` or `A` / `D` |
| **Jump / Double-Jump (Jump Shoes)** | Swipe Up or `↑` Touch Arrow (tap again in mid-air with Jump Shoes) | `↑`, `W`, or `Space` |
| **Slide / Fast-Fall** | Swipe Down or `↓` Touch Arrow | `↓` or `S` |
| **Omnitrix Surge (100% Charge)** | Tap HUD Surge Button | `E` or `Shift` |
| **Pause / Resume** | Top-Right Pause Button | `Esc` or `P` |
| **Station Hero Preview** | Drag Hero to Rotate · Tap Hero for Pose | — |
| **Perf Overlay (Dev/QA)** | Append `?debug=1` to URL | — |

---

## Tuning Guide

Core gameplay numbers live in `TUNING` (`src/game/RunnerEngine.ts`), `WAVE_TUNING` (`src/game/waveGenerator.ts`), and catalog constants (`src/game/progression.ts`):

| File | Constant / Field | Default | Effect |
| :--- | :--- | :--- | :--- |
| `src/game/RunnerEngine.ts` | `BASE_START_SPEED` / `MAX_RAMP_SPEED` | `19.5` / `39.0` | Base run speed (m/s) and top speed cap |
| `src/game/RunnerEngine.ts` | `WAVE_MIN_GAP` / `WAVE_SPEED_GAP_MULT` | `25` / `1.15` | Minimum Z spacing between obstacle waves |
| `src/game/RunnerEngine.ts` | `DEFAULT_JUMP_SHOES_DURATION` / `SURGE_DURATION` | `9.5` / `2.8` | Base Jump Shoes timer (s) and Omnitrix Surge duration (s) |
| `src/game/RunnerEngine.ts` | `REVIVE_COSTS` | `[50, 100, 200]` | Wallet orb cost per revive (max `3` per run) |
| `src/game/RunnerEngine.ts` | `MOVING_TRAIN_WARN_SEC` | `1.35` | Advance visual + horn warning before oncoming express |
| `src/game/RunnerEngine.ts` | `SENTRY_BOSS_INTERVAL_DIST` | `1500` | Distance interval between Sentry Boss encounters |
| `src/game/RunnerEngine.ts` | `SIDE_DIZZY_DURATION` / `SIDE_DIZZY_SPEED_MULT` | `1.65` / `0.84` | Side-graze dizzy stumble duration (s) and speed multiplier |
| `src/game/RunnerEngine.ts` | `HEATBLAST_FIRE_TRAIL` / `FOURARMS_TRAIN_SMASH` / `XLR8_DODGE_SLOWMO` | `true` | Feature flags for alien combat passives |
| `src/game/RunnerEngine.ts` | `AUTO_QUALITY_MIN_FPS` | `45` | FPS threshold for `Auto` -> `Low` fallback |
| `src/game/waveGenerator.ts` | `MOVING_TRAIN_MIN_DIST` / `HIGH_WEIGHT_DIST` | `200` / `1200` | Express Train & Rail Gap start (`200m`) and heavy wave ramp (`1200m`) |
| `src/game/progression.ts` | `UPGRADE_COSTS` / `DAILY_STREAK_REWARDS` | `[90..500]` / `[20..200]` | Shop upgrade pricing and 7-day login coin payouts |

---

## Environment Variables & Deploy (Vercel / Netlify Drop)

This app is **100% static client-side** (no backend server or API keys required) and pre-configured for zero-config hosting on both **Vercel** and **Netlify**.

### Optional Environment Variable (`.env.example`)

Copy `.env.example` if you want to pin an explicit canonical site origin for build-time OpenGraph / Twitter Card tags:

```env
VITE_SITE_URL=https://your-production-domain.com
```

When omitted, `vite.config.ts` automatically checks hosting variables (`SITE_URL`, `URL`, `DEPLOY_PRIME_URL`, `VERCEL_PROJECT_PRODUCTION_URL`, `VERCEL_URL`, `APP_URL`), and falls back at runtime in `index.html` to `window.location.origin + window.location.pathname`.

### Option 1 — Deploy on Netlify Drop (Drag & Drop `dist/`)

1. Install dependencies and build the production bundle:
   ```bash
   npm ci
   npm run build
   ```
2. Open **[Netlify Drop](https://app.netlify.com/drop)** in your browser.
3. Drag and drop the generated **`dist/`** folder onto the page.
   - `public/_redirects` and `public/_headers` are automatically copied into `dist/_redirects` and `dist/_headers` during `npm run build`, giving you instant SPA routing, PWA service worker headers (`no-cache` on `sw.js`, `manifest.webmanifest`, `index.html`), and 1-year immutable asset caching.

*(If connecting a Git repository to Netlify instead of Drop, [`netlify.toml`](./netlify.toml) handles `npm run build`, `dist` publish directory, redirects, and headers automatically.)*

### Option 2 — Deploy on Vercel

1. **Via Vercel Dashboard (Git)**: Import this repository on [vercel.com/new](https://vercel.com/new) — [`vercel.json`](./vercel.json) automatically configures the Vite preset, `npm run build`, `dist` output, SPA rewrites, and PWA headers.
2. **Via Vercel CLI**:
   ```bash
   npx vercel --prod
   ```

---

## Local Development, Tests & Project Structure

**Requirements:** Node.js `20+` and `npm 10+`.

```bash
npm ci                                                # Clean deterministic install
npm run dev                                           # Start Vite dev server at http://localhost:3000
npm run lint                                          # TypeScript strict check (tsc --noEmit)
npm test                                              # Run Vitest unit suite (progression, settings, storage, waves, leaderboard)
node --experimental-strip-types scripts/sim-waves.mjs # Run 2,000-seed wave fairness simulator (14,000 waves)
npm run build                                         # Build production + PWA bundle into dist/
npm run preview                                       # Preview built dist/ locally
npm run clean                                         # Remove dist/ and dev-dist/
```

### Manual QA Checklist

- [ ] **Station Lobby**: Lobby UI renders before/during Three.js boot, hero drag-rotate & tap pose work, Daily Reward claim grants Orbs, Loadout drawer shows Hero 4-bar stats & arms Boosters without deducting them if countdown is canceled.
- [ ] **Controls & Accessibility**: Swipe, Split Arrows, One-Hand Left/Right Thumb pads all respond cleanly (`>= 44px` hit targets); `Tab` / `Shift+Tab` and `Esc` trap & close every modal; Colorblind mode switches red/green hazards & orbs to Blue/Orange + `▲`/`●` badges.
- [ ] **Core Gameplay**: Moving Train triggers `1.35s` warning + horn (`200m+`), Rail Gaps require jump/shield (`200m+`), Jump Shoes grant Super-Leap + mid-air Double Jump, Sentry Boss spawns at `1500m+` with `>= 1` safe lane, Near-Miss `"CLOSE! +50"` and `"COMBO x2/x3"` popups appear, Side-graze triggers dizzy bounce, Revive prompt deducts `50 -> 100 -> 200` from wallet.
- [ ] **Death Animations**: All 7 crash causes (`hover_train`, `moving_train`, `low_barrier`, `laser_gate`, `drone`, `rail_gap`, `boss_laser`) play distinct impact animations + variants with KO dizzy stars above the hero.
- [ ] **Persistence & PWA**: Top-5 Best Runs, 12 Achievements, Shop heroes/upgrades, and Daily Missions stay synced with HUD personal bests across reload; offline mode shows `Offline Mode — Playing from cache`; `?debug=1` shows live FPS/DPR/draw calls.

```text
.
├── .env.example                     # Optional VITE_SITE_URL for canonical/OG metadata
├── LICENSE                          # MIT License (2027)
├── index.html                       # Entry HTML, PWA/iOS meta, OpenGraph & Schema.org tags
├── metadata.json                    # App manifest metadata
├── netlify.toml                     # Netlify Git/CLI build, redirect & cache config
├── vercel.json                      # Vercel Vite build, SPA rewrite & cache config
├── .vercelignore                    # Excludes build caches & local files on Vercel CLI
├── package.json                     # Scripts & dependencies (React 19, Three.js, Vite 8, Vitest)
├── tsconfig.json                    # TypeScript compiler config
├── vite.config.ts                   # Vite + Tailwind v4 + VitePWA + vendor chunk splitting
├── scripts/
│   └── sim-waves.mjs                # 2,000-seed deterministic wave passability verifier
├── public/
│   ├── _headers                     # Copied to dist/_headers for Netlify Drop caching
│   ├── _redirects                   # Copied to dist/_redirects for Netlify Drop SPA routing
│   ├── icon.svg                     # Omnitrix vector emblem
│   ├── og-image.jpg                 # Social OpenGraph preview card
│   ├── robots.txt                   # Search engine crawl directives
│   └── pwa-*.png / apple-touch-icon.png / favicon.ico
└── src/
    ├── App.tsx                      # Station lobby, HUD, revive prompt, tutorial & controls
    ├── index.css                    # Tailwind CSS v4 entry & custom animations/sliders
    ├── main.tsx                     # React 19 root mount
    ├── components/
    │   ├── AnimatedIcon.tsx         # Lazy-decoded animated GIF badge component (24 icons)
    │   ├── DebugOverlay.tsx         # Optional ?debug=1 FPS, DPR & draw call HUD
    │   ├── PwaStatus.tsx            # Install prompt, iOS guide, update toast & offline banner
    │   ├── StationOverlays.tsx      # Shop, Missions, Achievements, Top 5, Loadout & Settings
    │   ├── SvgIcons.tsx             # Inline React SVG title lockup & hero emblems
    │   └── useAccessibleModal.ts    # Focus trap, focus restore & Escape key handler
    ├── assets/
    │   ├── gif/                     # 24 animated hero, power-up, booster & station badge GIFs
    │   ├── images/                  # Key art & gameplay showcase renders
    │   ├── sfx/                     # 8 pooled MP3 sound effects
    │   └── svg/                     # Station sign & express train SVG textures
    └── game/
        ├── RunnerEngine.ts          # Main loop, zones, swept collision, boss, death anim, camera
        ├── waveGenerator.ts         # Fair wave builder, distance tiers, Express Trains & Rail Gaps
        ├── characterModels.ts       # 3D Ben, XLR8, Diamondhead, Heatblast & Four Arms + KO rigs
        ├── worldBuilder.ts          # Station lobby, 4 express train designs, boss rig & particles
        ├── progression.ts           # Economy, hero stats, upgrades, achievements, streaks, missions
        ├── leaderboard.ts           # LeaderboardProvider interface + LocalLeaderboardProvider
        ├── storage.ts               # Safe localStorage wrapper with in-memory fallback & warning
        ├── settings.ts              # Audio, graphics quality, control mode, one-hand & colorblind
        ├── materials.ts             # Procedural CanvasTextures, PBR materials & colorblind palette
        ├── svgAssets.ts             # Inline SVGs & SVG-to-CanvasTexture helpers
        ├── audio.ts                 # Pooled MP3 SFX, horn pitch & WebAudio dynamic music
        └── __tests__/
            └── progression.test.ts  # Automated unit test suite (Vitest)
```

---

## Troubleshooting & Browser Support

- **WebGL Unavailable or Low FPS**: Requires a WebGL2-capable browser (Chrome/Edge/Firefox/Safari 15+). When running under software rendering (`SwiftShader`/`llvmpipe`) or below `45 FPS` in `Auto` mode, the engine automatically switches to `Low` quality. You can also toggle **Graphics Quality -> Low** manually in Settings (a quick reload disables WebGL antialiasing if needed).
- **Private Browsing / Restricted Storage**: If browser `localStorage` throws quota or security errors, `src/game/storage.ts` transparently switches to an in-memory session store and shows a one-time notice banner so gameplay continues uninterrupted.
- **No Audio on First Click**: Browsers suspend WebAudio until the first pointer/key gesture; `soundManager.unlock()` binds capture listeners automatically on the first tap or keystroke.

---

## Developer

- **Telegram:** [@King_Boom_69](https://t.me/King_Boom_69)

---

## License (2027)

Licensed under the **MIT License (2027)** — see [`LICENSE`](./LICENSE) for the full text.
