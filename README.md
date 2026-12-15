<div align="center">

<img src="./public/icon.svg" alt="Ben 10 Run Omnitrix Icon" width="104" height="104" />

# Ben 10 Run

**High-speed 3D Subway-Surfers-style endless runner built with React 19, TypeScript, Three.js, Motion, and Tailwind CSS v4.**

Sprint out of **Bellwood Central (Line 10 Express)** as **Ben Tennyson**, unlock and transform into **XLR8**, **Diamondhead**, **Heatblast**, and **Four Arms**, ride multi-car train rooftops across **4 custom-rigged 3D express train classes**, leap hazards with **Cyber Jump Shoes**, unleash **Omnitrix Surge**, survive **Sentry Drone Boss** laser salvos across **3 cycling skyline zones**, and install/play offline as a full **PWA** on **Vercel** or **Netlify Drop**.

<p>
  <a href="./LICENSE"><img src="./src/assets/gif/badge.gif" alt="Badge" width="22" height="22" align="absmiddle" /></a>
  &nbsp;
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT%202027-22c55e?style=for-the-badge" alt="License: MIT 2027" /></a>
  <a href="./vercel.json"><img src="https://img.shields.io/badge/Vercel-Ready-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Vercel Ready" /></a>
  <a href="./netlify.toml"><img src="https://img.shields.io/badge/Netlify%20Drop-Ready-00C7B7?style=for-the-badge&logo=netlify&logoColor=white" alt="Netlify Drop Ready" /></a>
  <a href="./vite.config.ts"><img src="https://img.shields.io/badge/PWA-Offline%20Ready-38bdf8?style=for-the-badge" alt="PWA Offline" /></a>
  <a href="https://t.me/King_Boom_69"><img src="https://img.shields.io/badge/Developer-%40King__Boom__69-26A5E4?style=for-the-badge&logo=telegram&logoColor=white" alt="Developer Telegram" /></a>
</p>

<p>
  <img src="./src/assets/gif/ben.gif" alt="Ben Tennyson" width="38" height="38" title="Ben Tennyson" />&nbsp;
  <img src="./src/assets/gif/xlr8.gif" alt="XLR8" width="38" height="38" title="XLR8" />&nbsp;
  <img src="./src/assets/gif/diamondhead.gif" alt="Diamondhead" width="38" height="38" title="Diamondhead" />&nbsp;
  <img src="./src/assets/gif/heatblast.gif" alt="Heatblast" width="38" height="38" title="Heatblast" />&nbsp;
  <img src="./src/assets/gif/fourarms.gif" alt="Four Arms" width="38" height="38" title="Four Arms" />&nbsp;
  <img src="./src/assets/gif/omnitrix.gif" alt="Omnitrix Core" width="38" height="38" title="Omnitrix Core" />&nbsp;
  <img src="./src/assets/gif/surge.gif" alt="Omnitrix Surge" width="38" height="38" title="Omnitrix Surge" />&nbsp;
  <img src="./src/assets/gif/orb.gif" alt="Omnitrix Orb" width="38" height="38" title="Omnitrix Orb" />&nbsp;
  <img src="./src/assets/gif/trophy.gif" alt="Hall of Fame" width="38" height="38" title="Hall of Fame" />
</p>

<br />

<img src="./src/assets/images/readme_hero_banner_1797322968459.jpg" alt="Ben 10 Run 3D Key Art Banner" width="100%" />

</div>

---

## Table of Contents

1. [Visual Showcase & OpenGraph Social Card](#visual-showcase--opengraph-social-card)
2. [Playable Heroes & Omnitrix Forms (Animated GIFs)](#playable-heroes--omnitrix-forms-animated-gifs)
3. [Power-Ups, Upgrade Paths & Consumable Boosters (GIFs)](#power-ups-upgrade-paths--consumable-boosters-gifs)
4. [Complete 24-GIF Animated Asset Gallery](#complete-24-gif-animated-asset-gallery)
5. [3D Express Fleet, Vector SVGs & Texture Pipeline](#3d-express-fleet-vector-svgs--texture-pipeline)
6. [Deep Gameplay Systems & Mechanics](#deep-gameplay-systems--mechanics)
7. [Progressive Wave Patterns & Zone Cycling](#progressive-wave-patterns--zone-cycling)
8. [Economy, XP Leveling, Missions & 12 Achievements](#economy-xp-leveling-missions--12-achievements)
9. [Hybrid Audio (MP3 + WebAudio), Accessibility & PWA Engine](#hybrid-audio-mp3--webaudio-accessibility--pwa-engine)
10. [Controls](#controls)
11. [Tuning Guide](#tuning-guide)
12. [Environment Variables & Deploy (Vercel / Netlify Drop)](#environment-variables--deploy-vercel--netlify-drop)
13. [Local Development, Tests & Project Structure](#local-development-tests--project-structure)
14. [Troubleshooting & Browser Support](#troubleshooting--browser-support)
15. [Developer](#developer)
16. [License (2027)](#license-2027)

---

## Visual Showcase & OpenGraph Social Card

<table>
  <thead>
    <tr>
      <th align="center" width="50%">Bellwood Central 3D Station Lobby</th>
      <th align="center" width="50%">High-Speed Alien Forms &amp; Rooftop Sprint</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="center">
        <img src="./src/assets/images/readme_station_lobby_1797322967862.jpg" alt="Bellwood Central Station Lobby Showcase" width="100%" />
      </td>
      <td align="center">
        <img src="./src/assets/images/readme_powerup_action_1797322969199.jpg" alt="High-Speed Alien Transformation and Drone Dodge Showcase" width="100%" />
      </td>
    </tr>
    <tr>
      <td>
        <strong>Animated 3D Subway Waiting Lobby</strong> — Vaulted canopy arches, flickering overhead LED strips, digital departure board, a <code>24s</code> arriving/departing shuttle train with animated sliding doors, and interactive touch/mouse hero drag-rotate &amp; tap poses.
      </td>
      <td>
        <strong>60 FPS Swept-Collision Runner</strong> — Climb sloped steel ramps onto <code>y = 3.04m</code> multi-car train roofs, side-transfer between coupled cars, double-jump with Cyber Jump Shoes, duck under drones &amp; laser gates, and unleash Omnitrix Surge.
      </td>
    </tr>
  </tbody>
</table>

<details>
<summary><strong>Preview Production OpenGraph Social Card &amp; PWA Icons</strong> (<code>public/og-image.jpg</code> &amp; <code>public/*.png</code>)</summary>
<br />
<p align="center">
  <img src="./public/og-image.jpg" alt="Ben 10 Run OpenGraph Social Share Card (1200x630)" width="85%" />
</p>
<table align="center">
  <thead>
    <tr>
      <th align="center">Vector Icon (<code>icon.svg</code>)</th>
      <th align="center">PWA 192px (<code>pwa-192x192.png</code>)</th>
      <th align="center">Maskable 512px (<code>pwa-maskable-512x512.png</code>)</th>
      <th align="center">Apple Touch (<code>apple-touch-icon.png</code>)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="center"><img src="./public/icon.svg" alt="Vector Omnitrix Icon" width="64" height="64" /></td>
      <td align="center"><img src="./public/pwa-192x192.png" alt="PWA 192 Icon" width="64" height="64" /></td>
      <td align="center"><img src="./public/pwa-maskable-512x512.png" alt="PWA Maskable Icon" width="64" height="64" /></td>
      <td align="center"><img src="./public/apple-touch-icon.png" alt="Apple Touch Icon" width="64" height="64" /></td>
    </tr>
  </tbody>
</table>
</details>

---

## Playable Heroes & Omnitrix Forms (Animated GIFs)

Unlock and permanently equip all **5 articulated 3D heroes** in the **Bellwood Station Shop** or Loadout Drawer, or morph mid-run for **`9.0s`** by collecting spinning **Omnitrix Cores**:

| GIF | Hero | Unlock Cost | 5-Bar Stats (`SPD / MAG / SHD / SPC`) | Combat Passives & Run Bonuses |
| :---: | :--- | :---: | :---: | :--- |
| <img src="./src/assets/gif/ben.gif" alt="Ben Tennyson GIF" width="60" height="60" /> | **Ben Tennyson**<br />*(Starter)* | **Free** | `3 / 2 / 2 / 3` | Classic balanced runner (`1.5x` distance score multiplier, `1.45m` orb pickup radius), always ready to morph with any Omnitrix Core. |
| <img src="./src/assets/gif/xlr8.gif" alt="XLR8 GIF" width="60" height="60" /> | **XLR8**<br />*(Kineceleran)* | **`150` Orbs** | `5 / 5 / 3 / 4` | **`1.42x`** sprint speed, `72°` turbo FOV, **`4.4m`** passive orb magnet, **`0.3s` (`0.55x` timescale)** slow-mo on close-call dodges, absorbs 1 crash. |
| <img src="./src/assets/gif/diamondhead.gif" alt="Diamondhead GIF" width="60" height="60" /> | **Diamondhead**<br />*(Petrosapien)* | **`250` Orbs** | `3 / 2 / 5 / 4` | **`1.12x`** speed + **Crystal Smasher** — shatters low barriers, laser gates &amp; hover drones for **`+200`** base pts &amp; `+5%` Surge, absorbs 1 crash. |
| <img src="./src/assets/gif/heatblast.gif" alt="Heatblast GIF" width="60" height="60" /> | **Heatblast**<br />*(Pyronite)* | **`400` Orbs** | `4 / 2 / 3 / 5` | **`1.18x` Flame Dash** + **2X Orb Coins** (`+2` wallet coins per orb) + **Flame Aura** incinerating nearby drones (`+150` base pts), absorbs 1 crash. |
| <img src="./src/assets/gif/fourarms.gif" alt="Four Arms GIF" width="60" height="60" /> | **Four Arms**<br />*(Tetramand)* | **`550` Orbs** | `3 / 4 / 5 / 5` | **`1.10x`** speed, **`3.2m`** pull + **Titan Smash** (`+250` base pts) + smashes **1 oncoming Moving Express Train** per transform (`+350` base pts), absorbs 1 crash. |

### Alien Armor vs. Timed Morph Revert Mechanics

- **Natural Timer Expiration**: Collecting an **Omnitrix Core** mid-run transforms you into a different alien for `9.0s`. When the timer reaches `0.0s`, Ben returns to Ben while players with an unlocked **Equipped Alien Hero** cleanly revert back to their equipped permanent alien form.
- **Alien Armor Impact Absorption**: Taking a fatal collision while in **any alien form** breaks Alien Armor, grants **`0.9s`** of invulnerability, safely vaults over trains (`velY = 5.5`) or rail gaps (`velY = 11.0`), clears non-train hazards, and drops to **Ben Tennyson** until the next Omnitrix Core pickup restores alien power.

---

## Power-Ups, Upgrade Paths & Consumable Boosters (GIFs)

Every core power-up upgrades across **Lv. 1–5** in the Station Shop (`UPGRADE_COSTS = [90, 160, 250, 360, 500]` Orb Coins) and emits pooled 3D particle bursts + active character rigs:

<table>
  <thead>
    <tr>
      <th align="center">GIF</th>
      <th align="left">Power-Up / Booster</th>
      <th align="left">Base &rarr; Max Duration / Cost</th>
      <th align="left">Mechanics &amp; 3D Rig</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="center"><img src="./src/assets/gif/jetpack.gif" alt="Jetpack GIF" width="48" height="48" /></td>
      <td><strong>Jetpack</strong></td>
      <td><code>6.5s</code> &rarr; <code>14.0s</code><br />(<code>+1.5s</code> / Lv)</td>
      <td>Twin-thruster flight at <code>y = 4.6m</code> above all track hazards, spawning skyway orb streams every <code>4.2m</code> plus <code>0.85s</code> post-landing vault grace.</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/jump_shoes.gif" alt="Jump Shoes GIF" width="48" height="48" /></td>
      <td><strong>Cyber Jump Shoes</strong></td>
      <td><code>9.5s</code> &rarr; <code>18.5s</code><br />(<code>+1.8s</code> / Lv)</td>
      <td>3D glowing spring boots granting <strong>Super-Leap</strong> (<code>17.5 m/s</code> vs <code>14.5</code>) and a mid-air <strong>Double Jump</strong> (<code>14.4 m/s</code>) onto train rooftops.</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/magnet.gif" alt="Orb Magnet GIF" width="48" height="48" /></td>
      <td><strong>Orb Magnet</strong></td>
      <td><code>8.0s</code> &rarr; <code>17.0s</code><br />(<code>+1.8s</code> / Lv)</td>
      <td>3D horseshoe magnet rig sweeping orbs smoothly across all 3 lanes within a <code>9.5m x 12.5m</code> magnetic capture envelope.</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/multiplier.gif" alt="2X Score Core GIF" width="48" height="48" /></td>
      <td><strong>2X Score Boost</strong></td>
      <td><code>9.0s</code> &rarr; <code>18.0s</code><br />(<code>+1.8s</code> / Lv)</td>
      <td>Doubles run score multiplier across distance ticks, orbs, near-misses, obstacle smashes, speed pads, and boss survival payouts.</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/shield.gif" alt="Omni-Shield GIF" width="48" height="48" /></td>
      <td><strong>Omni-Shield</strong></td>
      <td><code>14.0s</code> &rarr; <code>26.5s</code><br />(<code>+2.5s</code> / Lv)</td>
      <td>Rotating wireframe energy dome absorbing 1 fatal hit of any kind—including Sentry Boss laser beams and Rail Gap pits—with <code>0.9s</code> invulnerability.</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/omnitrix.gif" alt="Omnitrix Core GIF" width="48" height="48" /></td>
      <td><strong>Omnitrix Core</strong></td>
      <td><code>9.0s</code> morph<br />(<code>+150</code> base pts)</td>
      <td>Mid-run transformation burst into a new alien hero with <code>+6%</code> Surge charge and hero-colored particle shockwave.</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/surge.gif" alt="Omnitrix Surge GIF" width="48" height="48" /></td>
      <td><strong>Omnitrix Surge</strong></td>
      <td><code>2.8s</code> Overdrive<br />(<code>100%</code> Meter)</td>
      <td>Charge via orbs (<code>+2%</code>), close calls (<code>+6%</code>), pickups (<code>+6%</code>), smashes (<code>+5%</code>), &amp; speed pads (<code>+8%</code>); trigger (<code>E</code>/<code>Shift</code>/Tap) for invulnerable shockwave + <code>1.14x</code> burst.</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/speed.gif" alt="Turbo Speed Pad GIF" width="48" height="48" /></td>
      <td><strong>Track Turbo Pad</strong></td>
      <td><code>2.2s</code> Turbo<br />(<code>+100</code> base pts)</td>
      <td>Chevron boost strip on open lanes firing <code>1.28x</code> speed boost, <code>73°</code> FOV stretch, neon speed lines, and <code>+8%</code> Surge charge.</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/headstart.gif" alt="Sky Headstart GIF" width="48" height="48" /></td>
      <td><strong>Sky Headstart</strong><br />*(Pre-Run Booster)*</td>
      <td><strong><code>75</code> Orbs</strong><br />(Single-Run)</td>
      <td>Launches straight into Jetpack flight + 2X Score once countdown finishes. (Cancelled countdowns keep boosters armed!)</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/shield.gif" alt="Start Omni-Shield GIF" width="48" height="48" /></td>
      <td><strong>Start Omni-Shield</strong><br />*(Pre-Run Booster)*</td>
      <td><strong><code>60</code> Orbs</strong><br />(Single-Run)</td>
      <td>Arms an active Omni-Shield forcefield right at departure. Only deducted from inventory when the run actually starts.</td>
    </tr>
  </tbody>
</table>

---

## Complete 24-GIF Animated Asset Gallery

All **24 bespoke animated GIF badges** in `src/assets/gif/` are rendered via `AnimatedIcon.tsx` (`loading="lazy"` on off-lobby modals for instant boot, eager decode for active HUD):

<table>
  <tbody>
    <tr>
      <td align="center" width="16%"><img src="./src/assets/gif/ben.gif" alt="ben.gif" width="44" height="44" /><br /><sub><code>ben.gif</code><br />Starter Hero</sub></td>
      <td align="center" width="16%"><img src="./src/assets/gif/xlr8.gif" alt="xlr8.gif" width="44" height="44" /><br /><sub><code>xlr8.gif</code><br />Speed Alien</sub></td>
      <td align="center" width="16%"><img src="./src/assets/gif/diamondhead.gif" alt="diamondhead.gif" width="44" height="44" /><br /><sub><code>diamondhead.gif</code><br />Crystal Tank</sub></td>
      <td align="center" width="16%"><img src="./src/assets/gif/heatblast.gif" alt="heatblast.gif" width="44" height="44" /><br /><sub><code>heatblast.gif</code><br />Flame 2X</sub></td>
      <td align="center" width="16%"><img src="./src/assets/gif/fourarms.gif" alt="fourarms.gif" width="44" height="44" /><br /><sub><code>fourarms.gif</code><br />Titan Smash</sub></td>
      <td align="center" width="16%"><img src="./src/assets/gif/omnitrix.gif" alt="omnitrix.gif" width="44" height="44" /><br /><sub><code>omnitrix.gif</code><br />Core Morph</sub></td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/jetpack.gif" alt="jetpack.gif" width="44" height="44" /><br /><sub><code>jetpack.gif</code><br />Sky Flight</sub></td>
      <td align="center"><img src="./src/assets/gif/jump_shoes.gif" alt="jump_shoes.gif" width="44" height="44" /><br /><sub><code>jump_shoes.gif</code><br />Double Jump</sub></td>
      <td align="center"><img src="./src/assets/gif/magnet.gif" alt="magnet.gif" width="44" height="44" /><br /><sub><code>magnet.gif</code><br />Orb Pull</sub></td>
      <td align="center"><img src="./src/assets/gif/multiplier.gif" alt="multiplier.gif" width="44" height="44" /><br /><sub><code>multiplier.gif</code><br />2X Score</sub></td>
      <td align="center"><img src="./src/assets/gif/shield.gif" alt="shield.gif" width="44" height="44" /><br /><sub><code>shield.gif</code><br />Forcefield</sub></td>
      <td align="center"><img src="./src/assets/gif/headstart.gif" alt="headstart.gif" width="44" height="44" /><br /><sub><code>headstart.gif</code><br />Booster</sub></td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/surge.gif" alt="surge.gif" width="44" height="44" /><br /><sub><code>surge.gif</code><br />Overdrive</sub></td>
      <td align="center"><img src="./src/assets/gif/speed.gif" alt="speed.gif" width="44" height="44" /><br /><sub><code>speed.gif</code><br />Turbo Pad</sub></td>
      <td align="center"><img src="./src/assets/gif/smash.gif" alt="smash.gif" width="44" height="44" /><br /><sub><code>smash.gif</code><br />Smash Stat</sub></td>
      <td align="center"><img src="./src/assets/gif/orb.gif" alt="orb.gif" width="44" height="44" /><br /><sub><code>orb.gif</code><br />Currency</sub></td>
      <td align="center"><img src="./src/assets/gif/shop.gif" alt="shop.gif" width="44" height="44" /><br /><sub><code>shop.gif</code><br />Station Shop</sub></td>
      <td align="center"><img src="./src/assets/gif/mission.gif" alt="mission.gif" width="44" height="44" /><br /><sub><code>mission.gif</code><br />Daily Quests</sub></td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/badge.gif" alt="badge.gif" width="44" height="44" /><br /><sub><code>badge.gif</code><br />Achievements</sub></td>
      <td align="center"><img src="./src/assets/gif/trophy.gif" alt="trophy.gif" width="44" height="44" /><br /><sub><code>trophy.gif</code><br />Top 5 Runs</sub></td>
      <td align="center"><img src="./src/assets/gif/gift.gif" alt="gift.gif" width="44" height="44" /><br /><sub><code>gift.gif</code><br />7-Day Streak</sub></td>
      <td align="center"><img src="./src/assets/gif/settings.gif" alt="settings.gif" width="44" height="44" /><br /><sub><code>settings.gif</code><br />Settings</sub></td>
      <td align="center"><img src="./src/assets/gif/sparkle.gif" alt="sparkle.gif" width="44" height="44" /><br /><sub><code>sparkle.gif</code><br />Rewards / New Best</sub></td>
      <td align="center"><img src="./src/assets/gif/lock.gif" alt="lock.gif" width="44" height="44" /><br /><sub><code>lock.gif</code><br />Locked Gear</sub></td>
    </tr>
  </tbody>
</table>

---

## 3D Express Fleet, Vector SVGs & Texture Pipeline

### Standalone Vector SVG Files (`public/` & `src/assets/svg/`)

All standalone SVGs are zero-404 local assets. Static `.svg` files are rasterized asynchronously via `urlToCanvasTexture()` (`THREE.SRGBColorSpace`, up to `8x` anisotropy) straight onto Three.js meshes:

| Preview | File Path | Resolution / Role |
| :---: | :--- | :--- |
| <img src="./public/icon.svg" alt="Omnitrix Vector Icon" width="76" height="76" /> | `public/icon.svg` | Browser favicon, PWA vector icon, manifest badge &amp; brand emblem |
| <img src="./src/assets/svg/subway-station-sign.svg" alt="Bellwood Central Station Signboard" width="280" /> | `src/assets/svg/subway-station-sign.svg` | Hanging overhead platform signboard inside the Bellwood Central waiting station |
| <img src="./src/assets/svg/subway-train-front.svg" alt="Line 10 Express Front Cab" width="128" /> | `src/assets/svg/subway-train-front.svg` | Front &amp; rear illuminated cab textures on `metro_classic` commuter cars |
| <img src="./src/assets/svg/subway-train-side.svg" alt="Bellwood Subway 10 Side Livery" width="260" /> | `src/assets/svg/subway-train-side.svg` | Brushed steel body, tinted passenger windows, sliding doors &amp; Line 10 livery |

### 4 Distinct 3D Express Train Classes (`TRAIN_VARIANTS`)

Pooled `10.56m` trains (`halfZ = 5.28`, `carSpacing = 10.65m`) spawn dynamically with flat `y = 3.04m` walkable rooftops for multi-car sprints and side-by-side roof transfers:

| Variant ID | Express Class | Visual & Structural Rig (`worldBuilder.ts`) |
| :--- | :--- | :--- |
| `metro_classic` | **Metro Classic 10** | Brushed steel Bellwood commuter car, `subway-train-front.svg` / `subway-train-side.svg` livery, roof AC pods &amp; bogies. |
| `galvan_bullet` | **Galvan Prime Maglev Bullet** | Aerodynamic tapered dual noses, glowing cyan maglev induction pods &amp; twin plasma stabilizer fins (`GALVAN_TRAIN_*_SVG`). |
| `plumber_cargo` | **Plumber Armored Cargo Freight** | Heavy exoskeletal hull ribs, side-mounted pressurized plasma canisters &amp; armored corner sensor pods (`PLUMBER_TRAIN_*_SVG`). |
| `rust_tanker` | **Sector 10 Reactor Tanker** | Industrial flatbed carrier, central cylindrical reactor drum, glowing coolant pipes, handrails &amp; amber beacons (`RUST_TANKER_*_SVG`). |

### 12 Inline Vector SVGs & React SVG Components

- **12 Inline 3D Mesh SVG Textures (`src/game/svgAssets.ts`)**: `OMNITRIX_SVG`, `BEN_FACE_SVG`, `JACKET_10_SVG`, `HAZARD_BARRIER_SVG`, `HOVER_TRAIN_SVG`, `DRONE_CREST_SVG`, `GALVAN_TRAIN_SIDE_SVG`, `GALVAN_TRAIN_FRONT_SVG`, `PLUMBER_TRAIN_SIDE_SVG`, `PLUMBER_TRAIN_FRONT_SVG`, `RUST_TANKER_SIDE_SVG`, and `RUST_TANKER_FRONT_SVG` — rasterized cleanly with `svgToCanvasTexture()`.
- **Custom React UI SVGs (`src/components/SvgIcons.tsx`)**: Extruded metallic `Ben10TitleLockup` SVG hero logo and `OmnitrixEmblemSvg` crest used across modals and the lobby header.

---

## Deep Gameplay Systems & Mechanics

- **Orb Rush (`1,000m`)**: Every `1,000m`, upcoming obstacles clear cleanly ahead of the player for a **`5.0s`** unobstructed 3-lane sky/ground **Orb Rush** stream (`4.5m` row spacing).
- **Sentry Drone Boss (`1,500m`)**: Every `1,500m` (outside Orb Rush), the aerial **Sentry Boss Rig** deploys overhead and fires **`3` telegraphed laser salvos** (`0.8s` warning -> `0.6s` beam -> `0.45s` cooldown), always guaranteeing **at least `1` safe lane**. Surviving pays **`+500` base pts &amp; `+25` Orb Coins**.
- **Compact Non-Blocking Hazard Bar**: Oncoming Express Trains (`1.35s` advance warning + synthesized horn) and Sentry Boss locks display in a slim single-row `L | C | R` alert pinned to the **top-center header** on tablet/desktop (`0px` track overlap) and cleanly tucked under the top bar above active power-ups on mobile, keeping the horizon clear.
- **Side-Glance Dizzy Stumble & Outer Track Wall Bump**: Switching sideways into a train flank, tall ramp side, or outer road wall triggers a **non-lethal side bounce** (`1.65s` dizzy stumble at `0.84x` speed, spark burst &amp; camera wobble) instead of an instant crash.
- **Combo Tiers & Near-Misses**:
  - **Orb Streak Combos**: Chain orbs within `1.2s` to trigger **`COMBO x2`** (`10+` orbs) and **`COMBO x3`** (`25+` orbs) on orb scores (`25` base pts × score mult × combo mult).
  - **Close-Call Near-Misses**: Narrowly dodging beside, leaping over, or sliding under obstacles awards **`+50` base pts**, **`+6%` Surge**, and triggers **XLR8's `0.3s` dodge slow-mo**.
- **7 Distinct 3D Death Animations (`2` Variants Each) &amp; KO Halo (`characterModels.ts`)**:
  - Tailored impact physics &amp; camera angles for `hover_train`, `moving_train`, `low_barrier`, `laser_gate`, `drone`, `rail_gap`, and `boss_laser`, paired with `45–85ms` hitstop, expanding shockwave rings, Omnitrix glitch dimming, and an orbiting **3D KO Dizzy Stars Halo**.
  - **Second-Chance Revives**: Up to `3` revives per run (`50 -> 100 -> 200` Orb Coins) during a `5.0s` prompt, clearing `40m` ahead, slowing pace (`0.85x` for `2.0s`), and granting `2.5s` invulnerability.

---

## Progressive Wave Patterns & Zone Cycling

### 3 Cycling Environment Zones (`500m` Intervals)

Smooth `2.0s` color, directional/hemisphere lighting, fog, building facade, and track accent interpolation (`ZONE_PALETTES` in `src/game/RunnerEngine.ts`):

| Zone | Interval | Sky / Fog | Accent Glow (Standard) | Colorblind Track Glow |
| :--- | :---: | :--- | :--- | :--- |
| **Zone 1 · Bellwood Central** | `0m` (Cycles) | `#0b1623` | `#65ff2e` Neon Omnitrix | `#38bdf8` High-Contrast Sky |
| **Zone 2 · Neon Industrial** | `+500m` | `#160d29` | `#38bdf8` Electric Cyan | `#38bdf8` High-Contrast Sky |
| **Zone 3 · Sunset Overpass** | `+1000m` | `#2a141c` | `#facc15` Solar Amber | `#38bdf8` High-Contrast Sky |

### 11 Deterministic Wave Patterns (`P0`–`P10` in `waveGenerator.ts`)

Every wave uses unbiased Fisher–Yates lane shuffling (`shuffleLanesInto`), anti-repeat memory (`lastPatternA` / `lastPatternB`), speed-scaled corridor gaps (`>= 25m`), and runtime anti-clipping clamping so express trains never overtake stationary cars ahead in the same lane:

| Pattern | Distance Tier | Layout &amp; Obstacle Design |
| :--- | :---: | :--- |
| `P0` | `0–199m` | Single Low Barrier + jump orb + open-lane 4-orb trail |
| `P1` | All (`2`-car at `140m+`) | Climbable Ramp flush with Hover-Train nose + multi-car rooftop orbs (`+` side barrier at `200m+`) |
| `P2` | All (`train` at `100m+`) | Omnitrix Core / Power-Up lane + Standing Train &amp; Laser Gate (`200m+`) |
| `P3` | `200m+` (`3`-car at `500m+`) | **Side-by-Side Roof Transfer**: ramp onto Lane A roof, switch sideways onto Lane B multi-car train |
| `P4` | `200m+` (`drone` at `600m+`) | **Trio**: Laser Gate (slide) + Low Barrier (jump) + Hover Drone (slide/dodge at `600m+`) |
| `P5` | `200m+` (`ramp` at `300m+`) | Two-lane Standing Train Canyon with `1` guaranteed clear lane &amp; rooftop climb (`300m+`) |
| `P6` | `600m+` | **Stair Zigzag**: `3` staggered barrier steps shifting the open lane diagonally |
| `P7` | `200m+` (`MOVING_TRAIN_MIN_DIST`) | **Running Express Train** (`+14.0 m/s` closing speed) + Standing Train / Ramp + clear lane |
| `P8` | `200m+` (`2` gaps at `600m+`) | **Missing Rail Gap** track pit (`halfZ = 1.55m`) with hover-jump orb &amp; solid escape lane |
| `P9` | All (`3`-car at `450m+`) | **Station Yard Express**: Ramp -> `2`–`3` car roof run alongside flanking trains &amp; open orb lane |
| `P10` | `450m+` (`2x` weight `1200m+`) | **Dual Running Express Trains** staggered across 2 lanes with `1` guaranteed safe corridor |

---

## Economy, XP Leveling, Missions & 12 Achievements

Managed in `src/game/progression.ts` (`PROGRESSION_VERSION = 6`, stored in `ben10run_progression_v1` with automatic v1–v6 schema migrations and `ben10run_best_runs` Top-5 Hall of Fame):

- **Distance Coin Bonus**: `+5` Orb Coins banked every `100m` (`DISTANCE_BONUS_STEP_METERS = 100`), stacked with collected Orbs (`2x` as Heatblast) and boss clear bonuses (`+25`).
- **XP &amp; Level-Up System**: Earn `floor(distance / 10 + orbs)` XP per run, `+25` XP per daily mission claim, and `+35` XP per achievement claim. Advancing from Level `N` to `N + 1` requires `100 * N` XP and pays **`+50` Orb Coins** on every level-up.
- **7-Day Login Streak (`DAILY_STREAK_REWARDS`)**: `[20, 30, 40, 60, 80, 100, 200]` Orb Coins across consecutive daily logins (resets cleanly to Day 1 if a calendar day is missed).
- **4 Seeded Daily Missions**: Deterministically picked per local calendar date from 11 templates (`distance`, `orbs`, `powerups`, `highscore`, `smashes`, `near_misses`, `combos`, `no_slide_300`, `xlr8_run`, `heatblast_orbs`, `revives`) and scaled dynamically by player XP level.
- **Extensible Leaderboard (`leaderboard.ts`)**: `LeaderboardProvider` interface backed by `LocalLeaderboardProvider` (`ben10run_leaderboard_v1`, top 20 runs), ready to swap for Firebase/Supabase.

<details>
<summary><strong>Full Table of All 12 Career Achievements</strong> (<code>ACHIEVEMENT_CATALOG</code> in <code>src/game/progression.ts</code>)</summary>
<br />

| Achievement | Requirement | Target | Orb Reward |
| :--- | :--- | :---: | :---: |
| **First Boarding** (`first_run`) | Complete 1 Bellwood Express run | `1` run | `+40` Orbs |
| **Track Rookie** (`runner_500`) | Reach 500m in a single run | `500m` | `+50` Orbs |
| **Galvan Sprinter** (`runner_1500`) | Reach 1,500m in a single run | `1,500m` | `+120` Orbs |
| **Orb Gatherer** (`orbs_100`) | Collect 100 Omnitrix Orbs lifetime | `100` Orbs | `+60` Orbs |
| **Omnitrix Vault** (`orbs_1000`) | Collect 1,000 Omnitrix Orbs lifetime | `1,000` Orbs | `+180` Orbs |
| **Bellwood Ace** (`score_10k`) | Score 10,000 points in a single run | `10,000` pts | `+110` Orbs |
| **Crystal Wrecking Crew** (`smash_25`) | Smash 25 obstacles with alien forms | `25` smashes | `+80` Orbs |
| **Razor Reflexes** (`close_20`) | Earn 20 Close-Call near misses | `20` close calls | `+85` Orbs |
| **Combo Legend** (`combo_25`) | Hit a 25+ Orb Combo streak | `25x` combo | `+95` Orbs |
| **Watch Master** (`heroes_3`) | Unlock 3 playable runners in Shop | `3` heroes | `+100` Orbs |
| **Full Omnitrix Playlist** (`heroes_all`) | Unlock all 5 heroes in Bellwood Station | `5` heroes | `+200` Orbs |
| **Sentry Buster** (`boss_1`) | Survive 1 Sentry Drone Boss wave (`1,500m+`) | `1` boss | `+150` Orbs |

</details>

---

## Hybrid Audio (MP3 + WebAudio), Accessibility & PWA Engine

### Hybrid Audio Pipeline (`src/game/audio.ts`)

Combines **8 pooled HTML5/WebAudio-decoded MP3 effects** (`src/assets/sfx/`), synthesized oncoming train horns (`playHorn()`), and dynamic procedural WebAudio background synth loops (`lobby` chill groove vs. `run` high-energy bassline + arp), controlled by independent **Music** (`42%` default) and **SFX** (`78%` default) volume sliders + mute toggle:

| Sound Key | File | Pool Size | Trigger Event |
| :--- | :--- | :---: | :--- |
| `start` | `src/assets/sfx/start.mp3` | `2` | Countdown finishes &amp; hero sprints onto track |
| `orb` | `src/assets/sfx/orb.mp3` | `6` | Rapid-fire Orb collection &amp; combo streaks |
| `lane` | `src/assets/sfx/lane.mp3` | `4` | Lane switch &amp; lobby tap hero pose |
| `jump` | `src/assets/sfx/jump.mp3` | `3` | Ground leap &amp; Jump Shoes mid-air double-jump |
| `slide` | `src/assets/sfx/slide.mp3` | `3` | Ground slide &amp; aerial fast-fall |
| `transform` | `src/assets/sfx/transform.mp3` | `2` | Omnitrix Core, Power-Ups, Surge, Boss clear &amp; Orb Rush |
| `smash` | `src/assets/sfx/smash.mp3` | `3` | Alien smash, side-graze stumble, shield break &amp; boss fire |
| `crash` | `src/assets/sfx/crash.mp3` | `2` | Fatal collision impact |

### Accessibility, Performance & PWA Architecture

- **Graphics Quality (`Auto / High / Low`)**: `Auto` benchmarks lobby FPS for `3.0s` (`45 FPS` threshold) and steps down cleanly to `Low` (`1x` DPR, no shadows/toneMapping, `0.35x` particle density) on slower GPUs or software GL (`SwiftShader` / `llvmpipe`); honors `prefers-reduced-motion`.
- **Touch, One-Hand &amp; Colorblind Accessibility**: Choose `Swipe + Arrows`, `Arrows Only`, or `Swipe Only`, plus **One-Hand Mode** (`Split`, `Left Thumb`, or `Right Thumb`, `>= 44px` hit targets). **Colorblind Mode** switches green/red hazards, track borders &amp; warning chips to high-contrast **Okabe-Ito Blue / Orange** with geometric markers (`▲` / `●`).
- **Focus-Trapped Modals (`useAccessibleModal.ts`)**: Keyboard `Tab` / `Shift+Tab` cycling, focus restoration on close, and `Esc` dismissal on all dialogs.
- **PWA Offline Caching (`vite.config.ts` &amp; `PwaStatus.tsx`)**: Pre-caches core app shell/JS/SFX/SVG bundles and applies `CacheFirst` runtime caching to animated GIFs, audio, and fonts, paired with in-app install prompts, iOS Safari instructions, update notifications, and an offline mode banner.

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

All core gameplay numbers live in `TUNING` (`src/game/RunnerEngine.ts`), `WAVE_TUNING` (`src/game/waveGenerator.ts`), and catalog constants (`src/game/progression.ts`):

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
| `src/game/waveGenerator.ts` | `MOVING_TRAIN_MIN_DIST` / `HIGH_WEIGHT_DIST` | `200` / `1200` | Express Train &amp; Rail Gap start (`200m`) and heavy wave ramp (`1200m`) |
| `src/game/progression.ts` | `UPGRADE_COSTS` / `DAILY_STREAK_REWARDS` | `[90..500]` / `[20..200]` | Shop upgrade pricing and 7-day login coin payouts |

---

## Environment Variables & Deploy (Vercel / Netlify Drop)

This app is **100% static client-side** (no backend server or API keys required) and pre-configured for zero-config hosting on both **Vercel** and **Netlify**.

### Optional Environment Variable (`.env.example`)

Copy `.env.example` if you want to pin an explicit canonical site origin for build-time OpenGraph / Twitter Card tags:

```env
VITE_SITE_URL=https://your-production-domain.com
```

When omitted, `vite.config.ts` automatically resolves production origins (`SITE_URL`, `URL`, `DEPLOY_PRIME_URL`, `VERCEL_PROJECT_PRODUCTION_URL`, `VERCEL_URL`, `APP_URL`), and falls back at runtime in `index.html` to `window.location.origin + window.location.pathname`.

### Option 1 — Deploy on Netlify Drop (Drag &amp; Drop `dist/`)

1. Install dependencies and build the production bundle:
   ```bash
   npm ci
   npm run build
   ```
2. Open **[Netlify Drop](https://app.netlify.com/drop)** in your browser.
3. Drag and drop the generated **`dist/`** folder onto the page.
   - `public/_redirects` and `public/_headers` are automatically copied into `dist/_redirects` and `dist/_headers` during `npm run build`, providing SPA routing, PWA service worker headers (`no-cache` on `sw.js`, `manifest.webmanifest`, `index.html`), and 1-year immutable asset caching.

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

- [ ] **Station Lobby**: Lobby UI renders before/during Three.js boot, hero drag-rotate &amp; tap pose work, Daily Reward claim grants Orbs, Loadout drawer shows Hero 4-bar stats &amp; arms Boosters without deducting them if countdown is canceled.
- [ ] **Controls &amp; Accessibility**: Swipe, Split Arrows, One-Hand Left/Right Thumb pads all respond cleanly (`>= 44px` hit targets); `Tab` / `Shift+Tab` and `Esc` trap &amp; close every modal; Colorblind mode switches red/green hazards &amp; orbs to Blue/Orange + `▲`/`●` badges.
- [ ] **Core Gameplay**: Moving Train triggers compact top-center `EXPRESS [L|C|R]` alert + horn (`200m+`) without blocking horizon sightlines, Rail Gaps require jump/shield (`200m+`), Jump Shoes grant Super-Leap + mid-air Double Jump, Sentry Boss spawns at `1500m+` with `>= 1` safe lane, Near-Miss `"CLOSE! +50"` and `"COMBO x2/x3"` popups appear, Side-graze triggers dizzy bounce, Revive prompt deducts `50 -> 100 -> 200` from wallet.
- [ ] **Death Animations**: All 7 crash causes (`hover_train`, `moving_train`, `low_barrier`, `laser_gate`, `drone`, `rail_gap`, `boss_laser`) play distinct impact animations + variants with KO dizzy stars above the hero.
- [ ] **Persistence &amp; PWA**: Top-5 Best Runs, 12 Achievements, Shop heroes/upgrades, and Daily Missions stay synced with HUD personal bests across reload; offline mode shows `Offline Mode — Playing from cache`; `?debug=1` shows live FPS/DPR/draw calls.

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
        ├── svgAssets.ts             # 12 inline SVGs & SVG-to-CanvasTexture helpers
        ├── audio.ts                 # Pooled MP3 SFX, horn pitch & WebAudio dynamic music
        └── __tests__/
            └── progression.test.ts  # Automated unit test suite (Vitest)
```

---

## Troubleshooting & Browser Support

- **WebGL Unavailable or Low FPS**: Requires a WebGL2-capable browser (Chrome/Edge/Firefox/Safari 15+). When running under software rendering (`SwiftShader` / `llvmpipe`) or below `45 FPS` in `Auto` mode, the engine automatically steps down to `Low` quality. You can also switch **Graphics Quality -> Low** manually in Settings (reloading disables WebGL antialiasing if needed).
- **Private Browsing / Restricted Storage**: If browser `localStorage` throws quota or security errors, `src/game/storage.ts` transparently activates an in-memory session store and emits a single non-blocking notice banner so runs continue uninterrupted.
- **No Audio on First Click**: Browsers suspend WebAudio until the first pointer/key gesture; `soundManager.unlock()` binds capture listeners automatically on the first tap or keystroke.

---

## Developer

- **Telegram:** [@King_Boom_69](https://t.me/King_Boom_69)

---

## License (2027)

Licensed under the **MIT License (2027)** — see [`LICENSE`](./LICENSE) for the full text.
