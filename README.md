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
5. [Gameplay Systems & Architecture](#gameplay-systems--architecture)
6. [Controls](#controls)
7. [Tuning Guide](#tuning-guide)
8. [Deploy to Vercel & Netlify Drop](#deploy-to-vercel--netlify-drop)
9. [Local Development, Tests & Project Structure](#local-development-tests--project-structure)
10. [Developer](#developer)
11. [License (2027)](#license-2027)

---

## Visual Showcase (Images)

| Bellwood Central Station Lobby | High-Speed Alien Action & Power-Ups |
| :---: | :---: |
| <img src="./src/assets/images/readme_station_lobby_1797322967862.jpg" alt="Bellwood Central Station Lobby Showcase" width="100%" /> | <img src="./src/assets/images/readme_powerup_action_1797322969199.jpg" alt="High-Speed Alien Transformation and Drone Dodge Showcase" width="100%" /> |
| **Animated 3D Subway Waiting Lobby** — Vaulted canopy arches, flickering LED strips, live departure screen, arriving/departing shuttle train, and interactive hero drag-rotate preview. | **60 FPS Swept-Collision Runner** — Climb ramps onto multi-car train roofs, double-jump with Cyber Jump Shoes, duck under laser gates & sentry drones, and unleash Omnitrix Surge. |

---

## Playable Heroes & Omnitrix Forms (GIFs)

Unlock and equip all **5 articulated 3D heroes** in the Bellwood Station Shop or morph mid-run for `9.0s` by collecting spinning **Omnitrix Cores**:

| Preview | Hero | Unlock Cost | Passive & Active Abilities |
| :---: | :--- | :---: | :--- |
| <img src="./src/assets/gif/ben.gif" alt="Ben Tennyson GIF" width="56" height="56" /> | **Ben Tennyson** | Free (Starter) | Classic balanced runner (`1.5x` distance score rate) ready for any Omnitrix Core pickup. |
| <img src="./src/assets/gif/xlr8.gif" alt="XLR8 GIF" width="56" height="56" /> | **XLR8** | `150` Orbs | `1.42x` turbo sprint speed, wide FOV, `4.4m` passive orb magnet, `0.3s` close-call dodge slow-mo, absorbs 1 crash. |
| <img src="./src/assets/gif/diamondhead.gif" alt="Diamondhead GIF" width="56" height="56" /> | **Diamondhead** | `250` Orbs | `1.12x` speed + **Crystal Smasher** — shatters barriers, laser gates & drones for `+200` pts, absorbs 1 crash. |
| <img src="./src/assets/gif/heatblast.gif" alt="Heatblast GIF" width="56" height="56" /> | **Heatblast** | `400` Orbs | `1.18x` **Flame Dash** speed boost + **2X Orb Coins** + passive flame aura burning nearby drones, absorbs 1 crash. |
| <img src="./src/assets/gif/fourarms.gif" alt="Four Arms GIF" width="56" height="56" /> | **Four Arms** | `550` Orbs | `1.10x` speed, `3.2m` pull + **Titan Smash** (`+250` pts) + smashes 1 oncoming express train per transform, absorbs 1 crash. |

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
      <td>Sky flight above obstacles with aerial orb lines (<code>6.5s</code> base, upgradable Lv. 1–5).</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/jump_shoes.gif" alt="Jump Shoes GIF" width="44" height="44" /></td>
      <td><strong>Jump Shoes</strong></td>
      <td>Equips 3D spring boots for <strong>Super-Leap</strong> (<code>17.5</code> m/s) + mid-air <strong>Double Jump</strong> onto train roofs (<code>9.5s</code> base, Lv. 1–5).</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/magnet.gif" alt="Orb Magnet GIF" width="44" height="44" /></td>
      <td><strong>Orb Magnet</strong></td>
      <td>Pulls orbs across all 3 lanes automatically (<code>8.0s</code> base, upgradable Lv. 1–5).</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/multiplier.gif" alt="2X Score Core GIF" width="44" height="44" /></td>
      <td><strong>2X Score Boost</strong></td>
      <td>Doubles run score multiplier (<code>9.0s</code> base, upgradable Lv. 1–5).</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/shield.gif" alt="Omni-Shield GIF" width="44" height="44" /></td>
      <td><strong>Omni-Shield</strong></td>
      <td>Rotating wireframe energy dome that absorbs 1 fatal impact (<code>14.0s</code> base, upgradable Lv. 1–5).</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/headstart.gif" alt="Sky Headstart GIF" width="44" height="44" /></td>
      <td><strong>Sky Headstart Booster</strong></td>
      <td>Pre-run consumable (<code>75</code> Orbs): launches directly into Jetpack flight + 2X Score.</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/omnitrix.gif" alt="Omnitrix Core GIF" width="44" height="44" /></td>
      <td><strong>Omnitrix Core</strong></td>
      <td>Morphs into a featured alien hero mid-run with transformation burst &amp; SFX.</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/surge.gif" alt="Omnitrix Surge GIF" width="44" height="44" /></td>
      <td><strong>Omnitrix Surge</strong></td>
      <td>Fill meter to 100% via orbs, near-misses &amp; pickups, then trigger (<code>E</code>/<code>Shift</code>/Tap) for a <code>2.8s</code> overdrive blast.</td>
    </tr>
  </tbody>
</table>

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

## Gameplay Systems & Architecture

- **3 Cycling Environment Zones (`500m` each)**: Smoothly interpolates sky, exponential fog, directional/hemisphere lighting, building facades, and track accents across **Bellwood Central**, **Neon Industrial**, and **Sunset Overpass**.
- **11 Fair Progressive Wave Patterns (`src/game/waveGenerator.ts`)**:
  - Speed-scaled wave spacing (`>= 25m`), unbiased Fisher–Yates lane shuffling, anti-repeat pattern memory, `2`-to-`3` car standing train rooftop sprints, side-by-side roof transfers, stair-step barriers, and **Orb Rush** bonus trails every `1000m`.
  - **Oncoming Express Trains (`200m+`)**: High-closing-speed trains with glowing headlights, anti-clipping speed clamping behind slower cars, horn SFX (`playHorn()`), and a `1.35s` lane warning banner (plus **Dual Express** waves at `450m+`).
  - **Missing Rail Gaps (`200m+`)**: Recessed subway track pits cleared by jumping, double-jumping, or absorbing a hit with Omni-Shield.
  - **Sentry Drone Boss (`1500m+`)**: Multi-salvo aerial boss firing 3 telegraphed laser sweeps (`0.8s` warning -> `0.6s` beam) while guaranteeing at least 1 safe lane (`+500` pts & `+25` Orbs on survival).
- **7 Distinct 3D Death Animations + Variants & KO Stars Halo (`src/game/characterModels.ts`)**:
  - Dedicated cause-aware animations for `hover_train` (cab splat/peel-back or corner ricochet), `moving_train` (tall backflip launch or tornado corkscrew), `low_barrier` (hurdle somersault or ankle-clip cartwheel), `laser_gate` (high-voltage freeze crumple or plasma repulse snap), `drone` (helicopter spin or nose-dive tailspin), `rail_gap` (Wile-E.-Coyote air scramble or headfirst void dive), and `boss_laser` (orbital beam levitation spin -> slam).
  - Features `75ms` impact hitstop, dual expanding shockwave rings, cause-colored sparks, Omnitrix glitch power-down, dynamic crash camera angles, an orbiting **3D KO Dizzy Stars Halo** over defeated heroes, and up to `3` wallet-orb revives (`50 / 100 / 200` Orbs) with `2.5s` invulnerability.
- **Station Progression, Achievements & Hall of Fame (`src/game/progression.ts`)**:
  - Versioned persistence (`PROGRESSION_VERSION = 7` in `ben10run_progression_v1`) with backward-compatible migrations and a safe in-memory fallback (`src/game/storage.ts`) if browser storage is restricted.
  - 7-day login streaks, player XP levels (`+50` Orbs per level-up), 4 daily seeded missions, 12 career achievements, Top-5 Best Runs Hall of Fame, Web Share / clipboard score sharing, and a `LeaderboardProvider` interface (`src/game/leaderboard.ts`).
- **Performance, Lazy Loading & Accessibility**:
  - **Graphics Modes (`Auto / High / Low`)**: `Auto` benchmarks lobby FPS over `3.0s` and switches smoothly to `Low` (`1x` DPR, no shadows/PMREM/toneMapping, reduced particles) if below `45 FPS`; respects `prefers-reduced-motion`.
  - **Touch, One-Hand & Colorblind Accessibility**: Choose `Swipe + Arrows`, `Arrows Only`, or `Swipe Only`; optional **One-Hand Mode** (`Split / Left Thumb / Right Thumb`); **Colorblind-Friendly Mode** switching red/green hazards & pickups to high-contrast Okabe-Ito **Orange / Blue** with geometric lane markers (`▲` / `●`); focus-trapped accessible modals (`Esc` + `Tab`) and visible keyboard focus outlines.
  - **PWA & Asset Optimization**: Code-split lazy `RunnerEngine` + `three` chunk, pooled Three.js obstacle/collectible geometries, `AnimatedIcon` GIF badges with `loading="lazy"` on off-lobby drawers, and Workbox `CacheFirst` runtime caching (`sw.js` & `manifest` uncached; `/assets/*` immutable 1 year).

---

## Controls

| Action | Touch / On-Screen | Keyboard |
| :--- | :--- | :--- |
| **Switch Left / Right** | Swipe Left/Right, Split Arrows, or One-Hand Thumb Pad | `←` / `→` or `A` / `D` |
| **Jump / Double-Jump (Jump Shoes)** | Swipe Up or `↑` Touch Arrow (tap again in mid-air with Jump Shoes) | `↑`, `W`, or `Space` |
| **Slide / Fast-Fall** | Swipe Down or `↓` Touch Arrow | `↓` or `S` |
| **Omnitrix Surge (100% Charge)** | Tap HUD Surge Pill | `E` or `Shift` |
| **Pause / Resume** | Top-Right Pause Button | `Esc` or `P` |
| **Station Hero Preview** | Drag Hero to Rotate · Tap Hero for Pose | — |
| **Perf Overlay (Dev/QA)** | Append `?debug=1` to URL | — |

---

## Tuning Guide

All core gameplay numbers live in `TUNING` (`src/game/RunnerEngine.ts`), `WAVE_TUNING` (`src/game/waveGenerator.ts`), and catalog constants (`src/game/progression.ts`):

| File | Constant / Field | Default | Effect |
| :--- | :--- | :--- | :--- |
| `src/game/RunnerEngine.ts` | `BASE_START_SPEED` / `MAX_RAMP_SPEED` | `19.5` / `39.0` | Base run speed (m/s) and top speed cap |
| `src/game/RunnerEngine.ts` | `WAVE_MIN_GAP` / `WAVE_SPEED_GAP_MULT` | `25` / `1.15` | Minimum Z spacing between obstacle waves |
| `src/game/RunnerEngine.ts` | `DEFAULT_JUMP_SHOES_DURATION` / `SURGE_DURATION` | `9.5` / `2.8` | Base Jump Shoes timer (s) and Omnitrix Surge duration (s) |
| `src/game/RunnerEngine.ts` | `REVIVE_COSTS` | `[50, 100, 200]` | Wallet orb cost per revive (max `3` per run) |
| `src/game/RunnerEngine.ts` | `MOVING_TRAIN_WARN_SEC` | `1.35` | Advance visual + horn warning before oncoming express |
| `src/game/RunnerEngine.ts` | `SENTRY_BOSS_INTERVAL_DIST` | `1500` | Distance interval between Sentry Boss encounters |
| `src/game/RunnerEngine.ts` | `HEATBLAST_FIRE_TRAIL` / `FOURARMS_TRAIN_SMASH` / `XLR8_DODGE_SLOWMO` | `true` | Feature flags for alien combat passives |
| `src/game/RunnerEngine.ts` | `AUTO_QUALITY_MIN_FPS` | `45` | FPS threshold for `Auto` -> `Low` fallback |
| `src/game/waveGenerator.ts` | `MOVING_TRAIN_MIN_DIST` / `HIGH_WEIGHT_DIST` | `200` / `1200` | Express Train & Rail Gap start (`200m`) and heavy wave ramp (`1200m`) |
| `src/game/progression.ts` | `UPGRADE_COSTS` / `DAILY_STREAK_REWARDS` | `[90..500]` / `[20..200]` | Shop upgrade pricing and 7-day login coin payouts |

---

## Deploy to Vercel & Netlify Drop

This app is **100% static client-side** (no backend server or API keys required) and pre-configured for zero-config hosting on both **Vercel** and **Netlify**.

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
npm ci                                        # Clean deterministic install
npm run dev                                   # Start Vite dev server at http://localhost:3000
npm run lint                                  # TypeScript strict check (tsc --noEmit)
npm test                                      # Run unit tests (progression, storage, waves)
node --experimental-strip-types scripts/sim-waves.mjs  # Run 2,000-seed wave fairness simulator
npm run build                                 # Build production + PWA bundle into dist/
npm run preview                               # Preview built dist/ locally
npm run clean                                 # Remove dist/ and dev-dist/
```

### Manual QA Checklist

- [ ] **Station Lobby**: Lobby UI renders before/during Three.js boot, hero drag-rotate & tap pose work, Daily Reward claim grants Orbs, Loadout drawer shows Hero 4-bar stats & arms Boosters.
- [ ] **Controls & Accessibility**: Swipe, Split Arrows, One-Hand Left/Right Thumb pads all respond cleanly (`>= 44px` hit targets); `Tab` / `Shift+Tab` and `Esc` trap & close every modal; Colorblind mode switches red/green hazards & orbs to Orange/Blue + `▲`/`●` badges.
- [ ] **Core Gameplay**: Moving Train triggers `1.35s` warning + horn (`200m+`), Rail Gaps require jump/shield (`200m+`), Jump Shoes grant Super-Leap + mid-air Double Jump, Sentry Boss spawns at `1500m+` with `>= 1` safe lane, Near-Miss `"CLOSE! +50"` and `"COMBO x2/x3"` popups appear, Revive prompt deducts `50 -> 100 -> 200` from wallet.
- [ ] **Death Animations**: All 7 crash causes (`hover_train`, `moving_train`, `low_barrier`, `laser_gate`, `drone`, `rail_gap`, `boss_laser`) play distinct impact animations + variants with KO dizzy stars above the hero.
- [ ] **Persistence & PWA**: Top-5 Best Runs, 12 Achievements, Shop heroes/upgrades, and Daily Missions persist across reload; offline mode shows `Offline Mode — Playing from cache`; `?debug=1` shows live FPS/DPR/draw calls.

```text
.
├── LICENSE                          # MIT License (2027)
├── netlify.toml                     # Netlify Git/CLI build, redirect & cache config
├── vercel.json                      # Vercel Vite build, SPA rewrite & cache config
├── .vercelignore                    # Excludes build caches & local files on Vercel CLI
├── index.html                       # Entry HTML, PWA/iOS meta tags & fonts
├── package.json                     # Scripts & dependencies (React 19, Three.js, Vite 8)
├── vite.config.ts                   # Vite + Tailwind v4 + VitePWA + vendor chunk splitting
├── scripts/
│   └── sim-waves.mjs                # 2,000-seed deterministic wave passability verifier
├── public/
│   ├── _headers                     # Copied to dist/_headers for Netlify Drop caching
│   ├── _redirects                   # Copied to dist/_redirects for Netlify Drop SPA routing
│   ├── icon.svg                     # Omnitrix vector emblem
│   ├── og-image.jpg                 # Social OpenGraph preview card
│   └── pwa-*.png / apple-touch-icon.png / favicon.ico
└── src/
    ├── App.tsx                      # Station lobby, HUD, revive prompt, tutorial & controls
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

## Developer

- **Telegram:** [@King_Boom_69](https://t.me/King_Boom_69)

---

## License (2027)

Licensed under the **MIT License (2027)** — see [`LICENSE`](./LICENSE) for the full text.
