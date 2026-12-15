<div align="center">

<img src="./public/icon.svg" alt="Ben 10 Run Omnitrix Icon" width="96" height="96" />

# Ben 10 Run

**High-speed 3D Subway-Surfers-style endless runner built with React 19, TypeScript, Three.js, Motion, and Tailwind CSS v4.**

Sprint out of **Bellwood Central (Line 10 Express)** as **Ben Tennyson**, unlock and transform into **XLR8**, **Diamondhead**, **Heatblast**, and **Four Arms**, ride train rooftops via ramps, chain near-misses and orb combos across 3 cycling zones, and deploy instantly as an offline-ready PWA on **Vercel** or **Netlify Drop**.

[![License: MIT 2027](https://img.shields.io/badge/License-MIT%202027-22c55e?style=for-the-badge)](./LICENSE)
[![Vercel Ready](https://img.shields.io/badge/Vercel-Ready-000000?style=for-the-badge&logo=vercel&logoColor=white)](./vercel.json)
[![Netlify Drop Ready](https://img.shields.io/badge/Netlify%20Drop-Ready-00C7B7?style=for-the-badge&logo=netlify&logoColor=white)](./netlify.toml)
[![PWA Offline](https://img.shields.io/badge/PWA-Offline%20Ready-38bdf8?style=for-the-badge)](./vite.config.ts)

<br />

<img src="./src/assets/images/readme_hero_banner_1797322968459.jpg" alt="Ben 10 Run 3D Key Art Banner" width="100%" />

</div>

---

## Table of Contents

1. [Visual Showcase (Images)](#visual-showcase-images)
2. [Playable Heroes & Omnitrix Forms (GIFs)](#playable-heroes--omnitrix-forms-gifs)
3. [Power-Ups, Boosters & Station UI (GIFs)](#power-ups-boosters--station-ui-gifs)
4. [3D SVG Art & Texture Pipeline (SVGs)](#3d-svg-art--texture-pipeline-svgs)
5. [Gameplay Systems & Architecture](#gameplay-systems--architecture)
6. [Controls](#controls)
7. [Deploy to Vercel & Netlify Drop](#deploy-to-vercel--netlify-drop)
8. [Local Development & Project Structure](#local-development--project-structure)
9. [License (2027)](#license-2027)

---

## Visual Showcase (Images)

| Bellwood Central Station Lobby | High-Speed Alien Action & Power-Ups |
| :---: | :---: |
| <img src="./src/assets/images/readme_station_lobby_1797322967862.jpg" alt="Bellwood Central Station Lobby Showcase" width="100%" /> | <img src="./src/assets/images/readme_powerup_action_1797322969199.jpg" alt="High-Speed Alien Transformation and Drone Dodge Showcase" width="100%" /> |
| **Animated 3D Subway Waiting Lobby** — Vaulted canopy arches, flickering LED strips, live departure screen, arriving/departing shuttle train, and interactive hero drag-rotate preview. | **60 FPS Swept-Collision Runner** — Ride train ramps, duck under laser gates & sentry drones, trigger 3D forcefields & jetpacks, and blast through obstacles with alien smashes. |

---

## Playable Heroes & Omnitrix Forms (GIFs)

Unlock and equip all **5 articulated 3D heroes** in the Bellwood Station Shop or morph mid-run for `9.0s` by collecting spinning **Omnitrix Cores**:

| Preview | Hero | Unlock Cost | Passive & Active Abilities |
| :---: | :--- | :---: | :--- |
| <img src="./src/assets/gif/ben.gif" alt="Ben Tennyson GIF" width="56" height="56" /> | **Ben Tennyson** | Free (Starter) | Classic balanced runner (`1.5x` distance score rate) ready for any Omnitrix Core pickup. |
| <img src="./src/assets/gif/xlr8.gif" alt="XLR8 GIF" width="56" height="56" /> | **XLR8** | `150` Orbs | `1.42x` turbo sprint speed, wide FOV, `4.4m` passive orb magnet, `2.5x` score rate, absorbs 1 crash. |
| <img src="./src/assets/gif/diamondhead.gif" alt="Diamondhead GIF" width="56" height="56" /> | **Diamondhead** | `250` Orbs | `1.12x` speed + **Crystal Smasher** — shatters barriers, laser gates & drones for `+200` pts (`2.5x` score rate, absorbs 1 crash). |
| <img src="./src/assets/gif/heatblast.gif" alt="Heatblast GIF" width="56" height="56" /> | **Heatblast** | `400` Orbs | `1.18x` **Flame Dash** speed boost + **2X Orb Coins** (`2` wallet coins banked per orb, absorbs 1 crash). |
| <img src="./src/assets/gif/fourarms.gif" alt="Four Arms GIF" width="56" height="56" /> | **Four Arms** | `550` Orbs | `1.10x` speed, `3.2m` passive orb pull + **Titan Smash** (`+250` pts per obstacle shattered, absorbs 1 crash). |

---

## Power-Ups, Boosters & Station UI (GIFs)

All animated GIF badges from `src/assets/gif/` power the HUD timers, pickup toasts, Station Shop, Loadout Drawer, and Daily Missions:

<table>
  <thead>
    <tr>
      <th align="center">Icon</th>
      <th align="left">Item</th>
      <th align="left">Effect & Upgrade Path</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="center"><img src="./src/assets/gif/jetpack.gif" alt="Jetpack GIF" width="44" height="44" /></td>
      <td><strong>Jetpack</strong></td>
      <td>Sky flight above obstacles with aerial orb lines (<code>6.5s</code> base, upgradable Lv. 1–5).</td>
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
  </tbody>
</table>

### Station & HUD Animated Badges

<p align="center">
  <img src="./src/assets/gif/orb.gif" alt="Orb Coin" width="42" title="Orb Coin" />&nbsp;&nbsp;
  <img src="./src/assets/gif/shop.gif" alt="Station Shop" width="42" title="Station Shop" />&nbsp;&nbsp;
  <img src="./src/assets/gif/mission.gif" alt="Daily Missions" width="42" title="Daily Missions" />&nbsp;&nbsp;
  <img src="./src/assets/gif/smash.gif" alt="Alien Smash" width="42" title="Alien Smash" />&nbsp;&nbsp;
  <img src="./src/assets/gif/speed.gif" alt="Turbo Speed" width="42" title="Turbo Speed" />&nbsp;&nbsp;
  <img src="./src/assets/gif/trophy.gif" alt="Personal Best" width="42" title="Personal Best" />
</p>

---

## 3D SVG Art & Texture Pipeline (SVGs)

Vector SVGs from `src/assets/svg/` and `public/` are rasterized via `urlToCanvasTexture()` (`THREE.SRGBColorSpace`, up to `8x` anisotropy) straight onto Three.js meshes—zero external image dependencies:

| Asset | Preview | Usage in 3D Scene / App |
| :--- | :---: | :--- |
| **Omnitrix App Icon** (`public/icon.svg`) | <img src="./public/icon.svg" alt="Omnitrix App Icon SVG" width="72" height="72" /> | Browser favicon, PWA vector icon, and brand crest |
| **Station Signboard** (`src/assets/svg/subway-station-sign.svg`) | <img src="./src/assets/svg/subway-station-sign.svg" alt="Bellwood Central Station Sign SVG" width="260" /> | Hanging overhead platform sign inside the Bellwood Central waiting station |
| **Train Front Nose** (`src/assets/svg/subway-train-front.svg`) | <img src="./src/assets/svg/subway-train-front.svg" alt="Line 10 Express Front SVG" width="120" /> | Front & rear cab textures on the `10.56m` 12-part express metro cars |
| **Train Side Livery** (`src/assets/svg/subway-train-side.svg`) | <img src="./src/assets/svg/subway-train-side.svg" alt="Bellwood Subway 10 Side SVG" width="240" /> | Brushed steel hull, sliding doors, tinted glass, and Bellwood 10 livery |

---

## Gameplay Systems & Architecture

- **3 Cycling Environment Zones (`500m` each)**: Smoothly interpolates sky, exponential fog, directional/hemisphere lighting, building facades, and track accents across **Bellwood Central**, **Neon Industrial**, and **Sunset Overpass**.
- **Progressive Wave Spawner & Orb Rush**: Speed-scaled wave spacing (`>= 25m`), Fisher–Yates lane shuffling, anti-repeat pattern memory, stair-step barriers, ramp-to-rooftop trains, and **Orb Rush** bonus trails every `1000m`.
- **Near-Miss & Orb Combo Scoring**: Passing within `0.35m` laterally or `0.25m` vertically triggers a `CLOSE! +50` spark bonus; rapid orb pickups build `x1` / `x2` (`10+`) / `x3` (`25+`) orb score combos.
- **Dramatic 3D Death Animation & Second-Chance Revive**: Impact hitstop (`75ms`), knockback tumble out of obstacles, expanding red ground-slam shockwave + sparks, Omnitrix power-down flicker, low crash camera angle, and up to `3` wallet-orb revives (`50 / 100 / 200` Orbs) with `2.5s` invulnerability.
- **Station Progression & 11 Daily Missions**: Local-only persistence (`ben10run_progression_v1` & `ben10run_settings_v1`) supporting 7-day login streaks, player XP levels (`+50` Orbs per level-up), 4 daily rotating missions, pre-run loadout drawer, and `+5` bonus coins every `100m`.
- **Zero Per-Frame Allocations & Pooled Audio**: Pre-allocated 120-shard `InstancedMesh` GPU particle pool, reusable scratch `Vector3` math, automatic `SwiftShader`/software WebGL fallback, and pooled MP3 SFX (`start`, `lane`, `jump`, `slide`, `orb`, `transform`, `smash`, `crash`) + synthesized WebAudio lobby/run music.

---

## Controls

| Action | Touch / On-Screen | Keyboard |
| :--- | :--- | :--- |
| **Switch Left / Right** | Swipe Left/Right or `<` / `>` Touch Arrows | `←` / `→` or `A` / `D` |
| **Jump** | Swipe Up or `↑` Touch Arrow | `↑`, `W`, or `Space` |
| **Slide / Fast-Fall** | Swipe Down or `↓` Touch Arrow | `↓` or `S` |
| **Pause / Resume** | Top-Right Pause Button | `Esc` or `P` |
| **Station Hero Preview** | Drag Hero to Rotate · Tap Hero for Pose | — |

---

## Deploy to Vercel & Netlify Drop

This app is **100% static client-side** (no backend server or API keys required) and pre-configured for zero-config hosting on both **Vercel** and **Netlify**.

### Option 1 — Deploy on Netlify Drop (Drag & Drop `dist/`)

1. Install dependencies and build the production bundle:
   ```bash
   npm install
   npm run build
   ```
2. Open **[Netlify Drop](https://app.netlify.com/drop)** in your browser.
3. Drag and drop the generated **`dist/`** folder onto the page.
   - `public/_redirects` and `public/_headers` are automatically copied into `dist/_redirects` and `dist/_headers` during `npm run build`, giving you instant SPA routing, PWA service worker headers, and immutable asset caching with zero extra configuration.

*(If connecting a Git repository to Netlify instead of Drop, [`netlify.toml`](./netlify.toml) handles `npm run build`, `dist` publish directory, redirects, and headers automatically.)*

### Option 2 — Deploy on Vercel

1. **Via Vercel Dashboard (Git)**: Import this repository on [vercel.com/new](https://vercel.com/new) — [`vercel.json`](./vercel.json) automatically configures the Vite preset, `npm run build`, `dist` output, SPA rewrites, and PWA headers.
2. **Via Vercel CLI**:
   ```bash
   npx vercel --prod
   ```

---

## Local Development & Project Structure

**Requirements:** Node.js `20+` (22 LTS recommended) and `npm 10+`.

```bash
npm install        # Install dependencies
npm run dev        # Start Vite dev server at http://localhost:3000
npm run lint       # Run TypeScript check (tsc --noEmit)
npm run build      # Build production + PWA bundle into dist/
npm run preview    # Preview built dist/ locally
npm run clean      # Remove dist/ and dev-dist/
```

```text
.
├── LICENSE                          # MIT License (2027)
├── netlify.toml                     # Netlify Git/CLI build, redirect & cache config
├── vercel.json                      # Vercel Vite build, SPA rewrite & cache config
├── .vercelignore                    # Excludes build caches & local files on Vercel CLI
├── index.html                       # Entry HTML, PWA/iOS meta tags & fonts
├── package.json                     # Scripts & dependencies (React 19, Three.js, Vite 8)
├── vite.config.ts                   # Vite + Tailwind v4 + VitePWA + vendor chunk splitting
├── public/
│   ├── _headers                     # Copied to dist/_headers for Netlify Drop caching
│   ├── _redirects                   # Copied to dist/_redirects for Netlify Drop SPA routing
│   ├── icon.svg                     # Omnitrix vector emblem
│   └── pwa-*.png / apple-touch-icon.png / favicon.ico
└── src/
    ├── App.tsx                      # Station lobby, HUD, revive prompt, tutorial & controls
    ├── components/
    │   ├── PwaStatus.tsx            # Install prompt, iOS install guide & offline banner
    │   ├── StationOverlays.tsx      # Shop, Daily Missions, Loadout Drawer & Settings Modal
    │   └── SvgIcons.tsx             # Inline React SVG title lockup & hero emblems
    ├── assets/
    │   ├── gif/                     # 17 animated hero, power-up & station badge GIFs
    │   ├── images/                  # Key art & gameplay showcase renders
    │   ├── sfx/                     # 8 pooled MP3 sound effects
    │   └── svg/                     # Station sign & express train SVG textures
    └── game/
        ├── RunnerEngine.ts          # Main loop, zones, swept collision, death anim, camera
        ├── characterModels.ts       # 3D Ben, XLR8, Diamondhead, Heatblast & Four Arms rigs
        ├── worldBuilder.ts          # Station lobby, shuttle train, track chunks & GPU particles
        ├── progression.ts           # Economy, 5 heroes, upgrades, boosters, streaks & missions
        ├── settings.ts              # Audio volumes, graphics quality & touch control mode
        ├── materials.ts             # Procedural CanvasTextures & PBR materials
        ├── svgAssets.ts             # Inline SVGs & SVG-to-CanvasTexture helpers
        └── audio.ts                 # Pooled MP3 SFX & WebAudio dynamic music
```

---

## License (2027)

Licensed under the **MIT License (2027)** — see [`LICENSE`](./LICENSE) for the full text.
