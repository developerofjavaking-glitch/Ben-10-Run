<div align="center">

<img src="./public/icon.svg" alt="Ben 10 Run Omnitrix Icon" width="112" height="112" />

# Ben 10 Run

**High-speed 3D Subway-Surfers-style endless runner built with React 19, TypeScript, Three.js, Motion, and Tailwind CSS v4.**

Sprint out of **Bellwood Central (Line 10 Express)** as **Ben Tennyson**, unlock and permanently equip **9 articulated 3D heroes** (**Ben**, **XLR8**, **Diamondhead**, **Stinkfly**, **Heatblast**, **Ghostfreak**, **Four Arms**, **Upgrade**, and **Wildmutt**), ride multi-car rooftops across **4 custom-rigged 3D express train classes**, upgrade **Lv. 1–5 Mastery Gear**, collect **12 Skins, Particle Trails & Train Liveries**, unleash **Omnitrix Surge**, battle **4 Rotating Bosses** across **5 Cycling Atmosphere Zones**, compete on **Daily Seeded Tracks**, and deploy anywhere as an offline **PWA** (**Vercel**, **Netlify / Drop**, **Cloudflare Pages**, **Firebase Hosting**, **Render**, **Surge.sh**, or **GitHub Pages**).

<p>
  <a href="./LICENSE"><img src="./src/assets/gif/badge.gif" alt="Badge" width="22" height="22" align="absmiddle" /></a>
  &nbsp;
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT%202027-22c55e?style=for-the-badge" alt="License: MIT 2027" /></a>
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=081018" alt="React 19" />
  <img src="https://img.shields.io/badge/Three.js-0.187-000000?style=for-the-badge&logo=threedotjs&logoColor=white" alt="Three.js" />
  <img src="https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vitest-35%20Passing-6E9F18?style=for-the-badge&logo=vitest&logoColor=white" alt="Vitest 35 Passing" />
  <a href="./vercel.json"><img src="https://img.shields.io/badge/Vercel-Ready-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Vercel Ready" /></a>
  <a href="./netlify.toml"><img src="https://img.shields.io/badge/Netlify-Ready-00C7B7?style=for-the-badge&logo=netlify&logoColor=white" alt="Netlify Ready" /></a>
  <a href="./public/_headers"><img src="https://img.shields.io/badge/Cloudflare%20Pages-Ready-F38020?style=for-the-badge&logo=cloudflarepages&logoColor=white" alt="Cloudflare Pages Ready" /></a>
  <a href="./firebase.json"><img src="https://img.shields.io/badge/Firebase%20Hosting-Ready-FFCA28?style=for-the-badge&logo=firebase&logoColor=081018" alt="Firebase Hosting Ready" /></a>
  <a href="./render.yaml"><img src="https://img.shields.io/badge/Render-Ready-46E3B7?style=for-the-badge&logo=render&logoColor=081018" alt="Render Ready" /></a>
  <a href="./.github/workflows/deploy-pages.yml"><img src="https://img.shields.io/badge/GitHub%20Pages-Ready-222222?style=for-the-badge&logo=githubpages&logoColor=white" alt="GitHub Pages Ready" /></a>
  <a href="#option-6--deploy-on-surgesh"><img src="https://img.shields.io/badge/Surge.sh-Ready-00A88F?style=for-the-badge" alt="Surge.sh Ready" /></a>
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
  <img src="./src/assets/gif/badge.gif" alt="Station Badges" width="38" height="38" title="Station Badges" />&nbsp;
  <img src="./src/assets/gif/trophy.gif" alt="Hall of Fame" width="38" height="38" title="Hall of Fame" />
</p>

<br />

<img src="./src/assets/images/readme_hero_banner_1797322968459.jpg" alt="Ben 10 Run 3D Key Art Banner" width="100%" />

</div>

---

## Table of Contents

1. [Engine Highlights & Architecture Philosophy](#engine-highlights--architecture-philosophy)
2. [Visual Showcase & OpenGraph Social Card](#visual-showcase--opengraph-social-card)
3. [Complete 9-Hero Omnitrix Roster & Morph Physics](#complete-9-hero-omnitrix-roster--morph-physics)
4. [Power-Ups, 5-Tier Upgrade Mastery Trees, Mystery Boxes & Boosters](#power-ups-5-tier-upgrade-mastery-trees-mystery-boxes--boosters)
5. [Complete 24-GIF Animated Asset Gallery](#complete-24-gif-animated-asset-gallery)
6. [Station Cosmetics Armory (12 Skins, Trails & Train Liveries)](#station-cosmetics-armory-12-skins-trails--train-liveries)
7. [3D Express Fleet, 4 Rotating Bosses, SVGs & Texture Pipeline](#3d-express-fleet-4-rotating-bosses-svgs--texture-pipeline)
8. [Deep Gameplay Systems, Style Tricks, Combos & Daily Seeded Runs](#deep-gameplay-systems-style-tricks-combos--daily-seeded-runs)
9. [5 Cycling Atmosphere Zones & 11 Fair Wave Patterns (`P0`–`P10`)](#5-cycling-atmosphere-zones--11-fair-wave-patterns-p0p10)
10. [Progression Economy, XP Leveling, 7-Day Welcome Pack, Missions & 12 Badges](#progression-economy-xp-leveling-7-day-welcome-pack-missions--12-badges)
11. [Hybrid Audio (MP3 + WebAudio), Accessibility, HUD & PWA Engine](#hybrid-audio-mp3--webaudio-accessibility-hud--pwa-engine)
12. [Controls & Interactive 3D Lobby](#controls--interactive-3d-lobby)
13. [Comprehensive Tuning & Settings Reference](#comprehensive-tuning--settings-reference)
14. [Testing, 14,000-Wave Fairness Simulator & QA Checklist](#testing-14000-wave-fairness-simulator--qa-checklist)
15. [Environment Variables & Deploy (7 Hosting Platforms)](#environment-variables--deploy-7-hosting-platforms)
16. [Local Development & Complete Project Structure](#local-development--complete-project-structure)
17. [Troubleshooting & Browser Support](#troubleshooting--browser-support)
18. [Developer & License (2027)](#developer--license-2027)

---

## Engine Highlights & Architecture Philosophy

`Ben 10 Run` is engineered from scratch without an external 3D game framework wrapper—putting a dedicated TypeScript **Three.js** simulation engine (`RunnerEngine.ts`) beside a reactive, accessible **React 19 + Motion** HUD and Station UI (`App.tsx` + `StationOverlays.tsx`):

- **Zero-GC Frame Loop**: Pre-allocated scratch vectors (`_camTarget`, `_lookTarget`), pooled `ActiveObstacle` / `ActiveCollectible` / `ParticleBurstPool` / `SpeedLinePool` / `WeatherPool` instances, and shader pre-warming during boot eliminate mid-run allocation spikes and stutter.
- **Swept Vertical & Lateral Collision**: Continuous swept-height checks (`prevY` -> `playerY`) catch landings accurately onto `y = 3.04m` train roofs and inclined steel ramps (`y = 0m` to `3.04m`) even at `39.0 m/s` (`140 km/h`) peak speed or low frame rates.
- **Instant Lobby Boot**: The Bellwood Central waiting station UI mounts immediately while WebGL2 shaders, RoomEnvironment PMREM lighting, SVG CanvasTextures, and 9 articulated 3D hero rigs initialize.
- **Resilient Persistence & Two-Tab Protection**: `PROGRESSION_VERSION = 7` tracks per-tab `tabId` (`sessionStorage`) + `runId` checkpoint heartbeats (`15s` staleness threshold + settled-run deduplication) so interrupted runs recover safely without ever double-crediting coins across open tabs.
- **Pure Static PWA**: Zero backend dependencies—deploys cleanly to Vercel, Netlify Drop, or any static CDN with offline Workbox caching.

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
        <strong>60 FPS Swept-Collision Runner</strong> — Climb sloped steel ramps onto <code>y = 3.04m</code> multi-car train roofs, side-transfer between coupled cars, double-jump with Cyber Jump Shoes, unleash Omnitrix Surge, and survive multi-boss laser salvos.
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

## Complete 9-Hero Omnitrix Roster & Morph Physics

Unlock and permanently equip all **9 custom-rigged articulated 3D heroes** in the **Bellwood Station Armory** or **Loadout Drawer**, or morph mid-run for **`9.0s`** by collecting spinning **Omnitrix Cores**:

| Hero & Species | Unlock Cost | 5-Bar Stats (`SPD / MAG / SHD / SPC`) | Accent | Combat Passives & Unique Run Mechanics |
| :--- | :---: | :---: | :---: | :--- |
| **Ben Tennyson**<br />*(Human · Starter)* | **Free** | `3 / 2 / 2 / 3` | `#4ade80` | Classic balanced runner ready to morph with any Omnitrix Core. Compact frame makes tight rail gaps and lane transfers clean. |
| **XLR8**<br />*(Kineceleran)* | **`150` Orbs** | `5 / 5 / 3 / 4` | `#38bdf8` | **`1.42x`** sprint speed, dynamic turbo FOV, **`4.4m`** passive orb magnet, **`0.3s` (`0.55x` timescale)** slow-mo on close-call dodges, absorbs 1 hit. |
| **Diamondhead**<br />*(Petrosapien)* | **`250` Orbs** | `3 / 2 / 5 / 4` | `#2dd4bf` | **Crystal Smasher** — shatters low barriers, laser gates &amp; hover drones on contact for **`+200`** base pts &amp; `+5%` Surge, absorbs 1 hit. |
| **Stinkfly**<br />*(Lepidopterran)* | **`300` Orbs** | `4 / 2 / 2 / 5` | `#84cc16` | **High Leap + Wing Hover Glide** — elevated jump arc with slowed mid-air descent (`0.42x` gravity while gliding) to sail cleanly over trains and rail gaps. |
| **Heatblast**<br />*(Pyronite)* | **`400` Orbs** | `4 / 2 / 3 / 5` | `#f97316` | **`1.18x` Flame Dash** + **2X Orb Coins** (`+2` wallet coins per orb) + **Flame Burn Aura** incinerating nearby hover drones (`+150` base pts), absorbs 1 hit. |
| **Ghostfreak**<br />*(Ectonurite)* | **`450` Orbs** | `4 / 3 / 5 / 5` | `#c084fc` | **Spectral Phase (`+180` pts)** — phases straight through barriers, laser gates &amp; drones! Unlimited during `9.0s` Core morph; balanced **`1.5s` phase burst / `6.5s` cooldown** when permanently equipped. |
| **Four Arms**<br />*(Tetramand)* | **`550` Orbs** | `3 / 4 / 5 / 5` | `#ef4444` | **`3.2m`** passive orb pull + **Titan Smash (`+250` base pts)** + smashes **1 oncoming Moving Express Train** per transformation (**`TITAN TRAIN SMASH!` +350** pts), absorbs 1 hit. |
| **Upgrade**<br />*(Galvanic Mechamorph)* | **`600` Orbs** | `3 / 5 / 3 / 5` | `#22d3ee` | **`3.8m` Tech Pull** + **`1.5x` Orb Score Multiplier** + **`+20%` extended Power-Up timers** across all core pickups (`Jetpack`, `Magnet`, `Shield`, `Multiplier`, `Jump Shoes`). |
| **Wildmutt**<br />*(Vulpimancer)* | **`700` Orbs** | `5 / 3 / 4 / 4` | `#f59e0b` | **`1.24x` Feral Sprint** + heightened radar widens near-miss dodge detection for **2X Near-Miss bonus (`+100` base pts)** and **`1.5x` Surge charge speed**. |

### Transformation, Ghostfreak Phase & Glitch Shift Rules

- **Mid-Run Core Morphs (`9.0s`)**: Picking up an Omnitrix Core transforms your runner into a distinct alien form (`+150` base pts, `+6%` Surge). When the timer hits `0.0s`, players revert to Ben—or back to their permanently equipped alien hero.
- **Post-Expiry Safety Grace (`0.75s`)**: Whenever any timed form or Glitch Shift expires naturally, the engine grants **`0.75s`** of invulnerability (`FORM_REVERT_INVULN_DURATION`) so players phasing or hovering inside an obstacle never suffer an unfair sudden crash.
- **Omnitrix Timeout Glitch Shift (`28%` Chance)**: When a timed alien form ends naturally (without an armor break), there is a **`28%` chance** the Omnitrix malfunctions into an unstable **`4.5s` Glitch Shift** (`OMNITRIX TIMEOUT! GLITCH SHIFT +200`) into another alien before reverting (never chains infinitely).
- **Ghostfreak Balance (`1.5s` Burst / `6.5s` Recharge)**: While a timed Omnitrix Core / Glitch Shift Ghostfreak phases continuously for its duration, permanently equipping Ghostfreak activates a tactical **`1.5s` Spectral Phase** whenever crossing an obstacle followed by a **`6.5s` cooldown** (`SPECTRAL PHASE READY!` HUD meter & notice), keeping leaderboards fair across all heroes.
- **Alien Armor Impact Absorption**: Taking a fatal hit in **any alien form** breaks Alien Armor, triggers `45ms` hitstop + shockwave, grants **`0.9s`** invulnerability, safely vaults over trains (`velY = 5.5`) or rail gaps (`velY = 11.0`), clears non-train hazards, and drops to Ben Tennyson until the next Omnitrix Core pickup.

---

## Power-Ups, 5-Tier Upgrade Mastery Trees, Mystery Boxes & Boosters

Every core power-up upgrades across **Lv. 1–5** in the Station Armory (`UPGRADE_COSTS = [90, 160, 250, 360, 500]` Orb Coins) and renders pooled 3D character rigs + particle emitters:

<table>
  <thead>
    <tr>
      <th align="center">GIF</th>
      <th align="left">Power-Up / Event</th>
      <th align="left">Base &rarr; Max / Cost</th>
      <th align="left">Gameplay Mechanics &amp; 3D Visuals</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="center"><img src="./src/assets/gif/jetpack.gif" alt="Jetpack GIF" width="46" height="46" /></td>
      <td><strong>Omnitrix Jetpack</strong></td>
      <td><code>6.5s</code> &rarr; <code>14.0s</code><br />(<code>+1.5s</code> / Lv)</td>
      <td>Twin-thruster flight at <code>y = 4.6m</code> above all track hazards, spawning skyway orb arcs every <code>4.2m</code> plus <code>0.85s</code> post-landing vault grace.</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/jump_shoes.gif" alt="Jump Shoes GIF" width="46" height="46" /></td>
      <td><strong>Cyber Jump Shoes</strong></td>
      <td><code>9.5s</code> &rarr; <code>18.5s</code><br />(<code>+1.8s</code> / Lv)</td>
      <td>Glowing 3D spring boots granting <strong>Super-Leap</strong> (<code>17.5 m/s</code> vs <code>14.5</code>) and a mid-air <strong>Double Jump</strong> (<code>14.4 m/s</code>) onto train rooftops.</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/magnet.gif" alt="Orb Magnet GIF" width="46" height="46" /></td>
      <td><strong>Orb Magnet</strong></td>
      <td><code>8.0s</code> &rarr; <code>17.0s</code><br />(<code>+1.8s</code> / Lv)</td>
      <td>3D horseshoe magnet rig pulling orbs smoothly across all 3 lanes inside a wide capture envelope.</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/multiplier.gif" alt="2X Score Core GIF" width="46" height="46" /></td>
      <td><strong>2X Score Core</strong></td>
      <td><code>9.0s</code> &rarr; <code>18.0s</code><br />(<code>+1.8s</code> / Lv)</td>
      <td>Doubles run score multiplier across distance ticks, orbs, near-misses, smashes, style tricks, speed pads, and boss survival payouts.</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/shield.gif" alt="Omni-Shield GIF" width="46" height="46" /></td>
      <td><strong>Omni-Shield</strong></td>
      <td><code>14.0s</code> &rarr; <code>26.5s</code><br />(<code>+2.5s</code> / Lv)</td>
      <td>Rotating wireframe dome absorbing 1 fatal hit of any kind—including Boss lasers and Rail Gap pits—with <code>0.9s</code> invulnerability.</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/omnitrix.gif" alt="Omnitrix Core GIF" width="46" height="46" /></td>
      <td><strong>Omnitrix Core</strong></td>
      <td><code>9.0s</code> morph<br />(<code>+150</code> base pts)</td>
      <td>Mid-run transformation into a different alien hero with <code>+6%</code> Surge charge and hero-tinted shockwave particles.</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/surge.gif" alt="Omnitrix Surge GIF" width="46" height="46" /></td>
      <td><strong>Omnitrix Surge</strong></td>
      <td><code>2.8s</code> Overdrive<br />(<code>100%</code> Meter)</td>
      <td>Charge via orbs (<code>+2%</code>), close calls (<code>+6%</code>), pickups (<code>+6%</code>), smashes (<code>+5%</code>), &amp; speed pads (<code>+8%</code>); activate for shockwave barrier clear + <code>1.14x</code> speed + invuln burst.</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/speed.gif" alt="Turbo Speed Pad GIF" width="46" height="46" /></td>
      <td><strong>Track Turbo Pad</strong></td>
      <td><code>2.2s</code> Turbo<br />(<code>+100</code> base pts)</td>
      <td>Chevron boost strip on open lanes firing <code>1.28x</code> speed boost, <code>73°</code> FOV stretch, neon speed lines, and <code>+8%</code> Surge charge.</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/sparkle.gif" alt="Mystery Box GIF" width="46" height="46" /></td>
      <td><strong>Mystery Box</strong><br />*(Mid-Run Drop)*</td>
      <td><code>4</code> Weighted Rolls</td>
      <td>Purple-gold cube rolling: <strong>30%</strong> <code>+45 Orb Coins</code> · <strong>26%</strong> <code>Instant Gear Drop</code> · <strong>26%</strong> <code>+50% Surge + Alien Shift</code> · <strong>18%</strong> <code>Jackpot (+500 pts &amp; +25 Orbs)</code>.</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/headstart.gif" alt="Sky Headstart GIF" width="46" height="46" /></td>
      <td><strong>Sky Headstart</strong><br />*(Pre-Run Booster)*</td>
      <td><strong><code>75</code> Orbs</strong><br />(Single-Run)</td>
      <td>Launches straight into Jetpack flight + 2X Score once countdown finishes. (Canceled countdowns keep boosters safely armed!)</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/shield.gif" alt="Start Omni-Shield GIF" width="46" height="46" /></td>
      <td><strong>Start Omni-Shield</strong><br />*(Pre-Run Booster)*</td>
      <td><strong><code>60</code> Orbs</strong><br />(Single-Run)</td>
      <td>Arms an active Omni-Shield forcefield right at departure. Deducted from inventory only when the run actually starts.</td>
    </tr>
  </tbody>
</table>

<details>
<summary><strong>Full Lv. 1–5 Upgrade Perk Trees</strong> (<code>UPGRADE_TREE_PERKS</code> in <code>src/game/progression.ts</code>)</summary>
<br />

| Upgrade | Lv. 1 (`90` Orbs) | Lv. 2 (`160` Orbs) | Lv. 3 Milestone (`250` Orbs) | Lv. 4 (`360` Orbs) | Lv. 5 Mastery (`500` Orbs) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Omnitrix Jetpack** | **Booster Thrusters**<br />`8.0s` flight | **Sky Stream**<br />`9.5s` flight | **Orb Cyclone**<br />`11.0s` + `35%` denser sky orb streams | **Afterburner Jet**<br />`12.5s` + faster climb altitude | **Galvan Overflight**<br />`14.0s` + `1.55x` flight sprint speed |
| **Omni Jump Shoes** | **Spring Coils**<br />`11.3s` duration | **Vault Struts**<br />`13.1s` duration | **Gyro Leap**<br />`14.9s` + higher train-clear vault | **Kinetic Pads**<br />`16.7s` + bonus jump style score | **Anti-Grav Boots**<br />`18.5s` + `+10%` air orb magnet |
| **Orb Magnet** | **Pulse Coil**<br />`9.8s` magnetic pull | **Wide Field**<br />`11.6s` magnetic pull | **Multi-Lane Arc**<br />`13.4s` + `+2.5m` suction radius | **High Flux**<br />`15.2s` + faster orb snap velocity | **Omnitrix Singularity**<br />`17.0s` + pulls cross-track orbs |
| **2X Score Core** | **Dual Core**<br />`10.8s` 2X score & orbs | **Sync Amplifier**<br />`12.6s` 2X score & orbs | **Surge Capacitor**<br />`14.4s` + `+35%` Surge gain on orbs | **Overcharge Bus**<br />`16.2s` + combo window buffer | **Prime Matrix**<br />`18.0s` + `+25` bonus score per orb |
| **Omni-Shield** | **Hex Lattice**<br />`16.5s` crash shield | **Reinforced Dome**<br />`19.0s` crash shield | **Shockwave Burst**<br />`21.5s` + wider crash blast clear | **Phase Buffer**<br />`24.0s` + extended post-hit grace | **Plumber Aegis**<br />`26.5s` + `+150` pts on shield absorb |

</details>

---

## Complete 24-GIF Animated Asset Gallery

All **24 bespoke animated GIF assets** in `src/assets/gif/` are rendered via `AnimatedIcon.tsx` across the Lobby, Armory Shop, Daily Missions, Station Badges (`AchievementsModal`), 7-Day Welcome Pack, Hall of Fame, Settings, and Active Gameplay HUD:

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
      <td align="center"><img src="./src/assets/gif/badge.gif" alt="badge.gif" width="44" height="44" /><br /><sub><code>badge.gif</code><br />Station Badges</sub></td>
      <td align="center"><img src="./src/assets/gif/trophy.gif" alt="trophy.gif" width="44" height="44" /><br /><sub><code>trophy.gif</code><br />Hall of Fame</sub></td>
      <td align="center"><img src="./src/assets/gif/gift.gif" alt="gift.gif" width="44" height="44" /><br /><sub><code>gift.gif</code><br />Welcome Drops</sub></td>
      <td align="center"><img src="./src/assets/gif/settings.gif" alt="settings.gif" width="44" height="44" /><br /><sub><code>settings.gif</code><br />Settings</sub></td>
      <td align="center"><img src="./src/assets/gif/sparkle.gif" alt="sparkle.gif" width="44" height="44" /><br /><sub><code>sparkle.gif</code><br />Claim / Best</sub></td>
      <td align="center"><img src="./src/assets/gif/lock.gif" alt="lock.gif" width="44" height="44" /><br /><sub><code>lock.gif</code><br />Locked Gear</sub></td>
    </tr>
  </tbody>
</table>

---

## Station Cosmetics Armory (12 Skins, Trails & Train Liveries)

Customize your runner's Omnitrix suit dial, 3D sprint particle wake, and the Bellwood Express fleet inside the **Styles** tab of the Station Armory (`COSMETIC_CATALOG` in `src/game/progression.ts`):

| Category | Cosmetic Item | Cost | Swatch | Visual Effect in 3D Engine |
| :--- | :--- | :---: | :---: | :--- |
| **Omnitrix Suit Skins** | **Classic Omni Green** (`skin_classic`) | **Free** | `#4ade80` | Standard Bellwood green Omnitrix dial &amp; suit trim |
| | **Galvan Titanium** (`skin_galvan_silver`) | **`180` Orbs** | `#38bdf8` | Polished Azmuth prototype cyan-silver dial finish |
| | **Albedo Crimson** (`skin_albedo_crimson`) | **`320` Orbs** | `#f43f5e` | Ultimatrix red overdrive core &amp; scarlet visor trim |
| | **Magister Gold** (`skin_plumber_gold`) | **`450` Orbs** | `#facc15` | Elite Plumber Commander gold trim &amp; amber watch glow |
| **Sprint Particle Trails** | **Omni Neon Trail** (`trail_omni_green`) | **Free** | `#65ff2e` | Signature green Omnitrix sprint sparks |
| | **Kineceleran Arc** (`trail_plasma_blue`) | **`140` Orbs** | `#22d3ee` | High-voltage electric cyan speed bursts |
| | **Pyronite Ember** (`trail_hellfire_orange`) | **`220` Orbs** | `#f97316` | Blazing magma ember wake behind your boots |
| | **Null Void Prism** (`trail_void_violet`) | **`300` Orbs** | `#c084fc` | Ectonurite violet dimensional particle trail |
| **Express Train Liveries** | **Bellwood Transit** (`train_standard`) | **Free** | `#64748b` | Original Bellwood Central metallic subway livery |
| | **Plumber Express Red** (`train_plumber_red`) | **`200` Orbs** | `#dc2626` | Armored crimson transit fleet paint scheme |
| | **Galvan Prime Cobalt** (`train_galvan_cobalt`) | **`280` Orbs** | `#2563eb` | Sleek sapphire cyber-bullet rail livery |
| | **Golden Line 10** (`train_gold_express`) | **`400` Orbs** | `#eab308` | Championship gold-plated express commuter cars |

---

## 3D Express Fleet, 4 Rotating Bosses, SVGs & Texture Pipeline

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

| Variant ID | Express Class | Visual &amp; Structural Rig (`worldBuilder.ts`) |
| :--- | :--- | :--- |
| `metro_classic` | **Metro Classic 10** | Brushed steel Bellwood commuter car, `subway-train-front.svg` / `subway-train-side.svg` livery, roof AC pods &amp; bogies. |
| `galvan_bullet` | **Galvan Prime Maglev Bullet** | Aerodynamic tapered dual noses, glowing cyan maglev induction pods &amp; twin plasma stabilizer fins (`GALVAN_TRAIN_*_SVG`). |
| `plumber_cargo` | **Plumber Armored Cargo Freight** | Heavy exoskeletal hull ribs, side-mounted pressurized plasma canisters &amp; armored corner sensor pods (`PLUMBER_TRAIN_*_SVG`). |
| `rust_tanker` | **Sector 10 Reactor Tanker** | Industrial flatbed carrier, central cylindrical reactor drum, glowing coolant pipes, handrails &amp; amber beacons (`RUST_TANKER_*_SVG`). |

### 4 Rotating Boss Encounters (`1,500m` Intervals)

Every `1,500m` (outside active Orb Rush), a boss deploys overhead (`createSentryBossRig` in `worldBuilder.ts`) and fires **`3` telegraphed laser salvos** (`0.8s` warning &rarr; `0.6s` beam &rarr; `0.45s` cooldown), always guaranteeing **at least `1` safe lane**. Surviving pays **`+500` base pts &amp; `+25` Orb Coins**:

| Encounter Order | Boss Name (`BossKind`) | Accent | Telegraph &amp; Weapon Pattern |
| :---: | :--- | :---: | :--- |
| **1** | **SENTRY DRONE** (`sentry`) | `#ef4444` | Aerial orbital security rig sweeping locked rail targeting beams |
| **2** | **VILGAX DREADNOUGHT** (`vilgax`) | `#f97316` | Warlord heavy gunship barrage across multi-lane rail corridors |
| **3** | **KEVIN 11 AMALGAM** (`kevin11`) | `#a855f7` | Amalgamated mutant energy surges locking dual tracks |
| **4** | **HEX ARCANE** (`hex`) | `#e879f9` | Mystic mana sigil arrays raining crimson-violet arcane beams |

### 12 Inline Vector SVGs & React SVG Components

- **12 Inline 3D Mesh SVG Textures (`src/game/svgAssets.ts`)**: `OMNITRIX_SVG`, `BEN_FACE_SVG`, `JACKET_10_SVG`, `HAZARD_BARRIER_SVG`, `HOVER_TRAIN_SVG`, `DRONE_CREST_SVG`, `GALVAN_TRAIN_SIDE_SVG`, `GALVAN_TRAIN_FRONT_SVG`, `PLUMBER_TRAIN_SIDE_SVG`, `PLUMBER_TRAIN_FRONT_SVG`, `RUST_TANKER_SIDE_SVG`, and `RUST_TANKER_FRONT_SVG` — rasterized cleanly with `svgToCanvasTexture()`.
- **Custom React UI SVGs (`src/components/SvgIcons.tsx`)**: Extruded metallic `Ben10TitleLockup` SVG hero logo, `OmnitrixEmblemSvg` crest, `DailyChallengeSvg`, `CosmeticsPaletteSvg`, and `HeroAvatarIcon` used across modals and the lobby header.

---

## Deep Gameplay Systems, Style Tricks, Combos & Daily Seeded Runs

- **Orb Rush (`1,000m`)**: Every `1,000m`, upcoming obstacles clear cleanly ahead of the player for a **`5.0s`** unobstructed 3-lane sky/ground **Orb Rush** stream (`4.5m` row spacing).
- **Non-Blocking Play HUD**: Pickup and event alerts render as slim, translucent single-line chips tucked high in the upper sky well above the track horizon on mobile and integrated into the top-center bar on tablet/desktop (`0px` track obstruction), keeping oncoming trains and the runner completely clear.
- **Style Trick Callouts (`styleCallout`)**:
  - **`ROOF TRANSFER! +120`** (`+5%` Surge) — Side-hopping directly from one train rooftop onto an adjacent train rooftop.
  - **`VAULT COMBO! +90`** (`+4%` Surge) — Springing cleanly up onto an elevated train roof or ramp crest.
  - **`FAST-FALL SLAM! +80`** (`+4%` Surge) — Slamming downward onto a train roof with fast-fall slide.
  - **`SPECTRAL PHASE! +180`** (`+6%` Surge) — Phasing cleanly through barriers, laser gates, or drones as Ghostfreak.
  - **`PERFECT DODGE! +140`** (`+6%` Surge) &amp; **`UNTOUCHABLE x3! +240`** (`+8%` Surge) — Consecutive close-call streaks without taking damage.
- **Combo Tiers &amp; Near-Misses**:
  - **Orb Streak Combos**: Chain orbs within `1.2s` to trigger **`COMBO x2`** (`10+` orbs) and **`COMBO x3`** (`25+` orbs) on orb scores (`25` base pts × score mult × combo mult).
  - **Close-Call Near-Misses**: Narrowly dodging beside, leaping over, or sliding under obstacles awards **`+50` base pts** (`2x` as Wildmutt), **`+6%` Surge**, and triggers **XLR8's `0.3s` dodge slow-mo**.
- **Side-Glance Dizzy Stumble &amp; Outer Wall Bump**: Switching sideways into a train flank, tall ramp side, or outer road wall triggers a **non-lethal side bounce** (`1.65s` dizzy stumble at `0.84x` speed, spark burst &amp; camera wobble) instead of an instant crash.
- **7 Distinct 3D Death Animations (`2` Variants Each) &amp; KO Halo (`characterModels.ts`)**:
  - Tailored impact physics &amp; camera angles for `hover_train`, `moving_train`, `low_barrier`, `laser_gate`, `drone`, `rail_gap`, and `boss_laser`, paired with `45–85ms` hitstop, expanding shockwave rings, Omnitrix glitch dimming, and an orbiting **3D KO Dizzy Stars Halo**.
- **Second-Chance Revives**: Up to `3` revives per run (`50 -> 100 -> 200` Orb Coins) during a `5.0s` prompt, clearing `40m` ahead, slowing pace (`0.85x` for `2.0s`), and granting `2.5s` invulnerability.
- **Daily Seeded Challenge Mode**: Launch a daily challenge run (`DAILY · YYYY-MM-DD`) backed by deterministic `hashSeed` + `Mulberry32` PRNG so every player faces the identical wave layout, moving trains, and Mystery Box sequence for that calendar day, tracked in a separate **Daily Challenge** leaderboard tab.

---

## 5 Cycling Atmosphere Zones & 11 Fair Wave Patterns (`P0`–`P10`)

### 5 Cycling Environment Zones (`500m` Intervals)

Smooth `2.0s` sky, fog, hemisphere/key lighting, building facade, roof, and track accent interpolation (`ZONE_PALETTES` in `src/game/RunnerEngine.ts`) paired with pooled dynamic rain/storm weather effects (`WeatherPool`):

| Zone | Interval | Sky / Fog Hex | Accent Glow (Standard) | Colorblind Track Glow |
| :--- | :---: | :---: | :--- | :--- |
| **Zone 1 · Bellwood Central** | `0m` (Cycles) | `#0b1623` | `#65ff2e` Neon Omnitrix | `#38bdf8` High-Contrast Sky |
| **Zone 2 · Neon Industrial** | `+500m` | `#160d29` | `#38bdf8` Electric Cyan | `#38bdf8` High-Contrast Sky |
| **Zone 3 · Sunset Overpass** | `+1000m` | `#2a141c` | `#facc15` Solar Amber | `#38bdf8` High-Contrast Sky |
| **Zone 4 · Night Tunnel** | `+1500m` | `#040714` | `#34d399` Emerald Tunnel | `#38bdf8` High-Contrast Sky |
| **Zone 5 · Storm Sector** | `+2000m` | `#0a1926` | `#38bdf8` Storm Cyan + Rain | `#38bdf8` High-Contrast Sky |

### 11 Deterministic Wave Patterns (`P0`–`P10` in `waveGenerator.ts`)

Every wave uses unbiased Fisher–Yates lane shuffling (`shuffleLanesInto`), anti-repeat memory (`lastPatternA` / `lastPatternB`), speed-scaled corridor gaps (`>= 25m`), and runtime anti-clipping clamping so express trains never overtake stationary cars ahead in the same lane:

| Pattern | Distance Tier | Layout &amp; Obstacle Design |
| :--- | :---: | :--- |
| `P0` | `0–199m` | Single Low Barrier + jump orb + open-lane 4-orb trail |
| `P1` | All (`2`-car at `140m+`) | Climbable Ramp flush with Hover-Train nose + multi-car rooftop orbs (`+` side barrier at `200m+`) |
| `P2` | All (`train` at `100m+`) | Omnitrix Core / Power-Up / Mystery Box lane + Standing Train &amp; Laser Gate (`200m+`) |
| `P3` | `200m+` (`3`-car at `500m+`) | **Side-by-Side Roof Transfer**: ramp onto Lane A roof, switch sideways onto Lane B multi-car train |
| `P4` | `200m+` (`drone` at `600m+`) | **Trio**: Laser Gate (slide) + Low Barrier (jump) + Hover Drone (slide/dodge at `600m+`) |
| `P5` | `200m+` (`ramp` at `300m+`) | Two-lane Standing Train Canyon with `1` guaranteed clear lane &amp; rooftop climb (`300m+`) |
| `P6` | `600m+` | **Stair Zigzag**: `3` staggered barrier steps shifting the open lane diagonally |
| `P7` | `200m+` (`MOVING_TRAIN_MIN_DIST`) | **Running Express Train** (`+14.0 m/s` closing speed) + Standing Train / Ramp + clear lane |
| `P8` | `200m+` (`2` gaps at `600m+`) | **Missing Rail Gap** track pit (`halfZ = 1.55m`) with hover-jump orb &amp; solid escape lane |
| `P9` | All (`3`-car at `450m+`) | **Station Yard Express**: Ramp &rarr; `2`–`3` car roof run alongside flanking trains &amp; open orb lane |
| `P10` | `450m+` (`2x` weight `1200m+`) | **Dual Running Express Trains** staggered across 2 lanes with `1` guaranteed safe corridor |

---

## Progression Economy, XP Leveling, 7-Day Welcome Pack, Missions & 12 Badges

Managed in `src/game/progression.ts` (`PROGRESSION_VERSION = 7`, persisted in `ben10run_progression_v1` with automatic v1–v7 migrations and `ben10run_best_runs` Top-5 Hall of Fame):

- **Two-Tab Checkpoint Safety**: Active runs write checkpoints tagged with a per-tab `tabId` (`sessionStorage`) and `runId`. Recovery only settles abandoned runs older than `15s` (`PENDING_RUN_STALE_MS`), notes in the recovery toast when distance bonus coins are omitted, and tracks settled `runId`s so coins are never double-counted across multiple open tabs.
- **Distance Coin Bonus**: `+5` Orb Coins banked every `100m` (`DISTANCE_BONUS_STEP_METERS = 100`), stacked with collected Orbs (`2x` as Heatblast), Mystery Boxes, and boss survival payouts (`+25`).
- **XP &amp; Level-Up System**: Earn `floor(distance / 10 + orbs)` XP per run, `+25` XP per Daily Mission claim, and `+35` XP per Station Badge claim. Leveling from `N` to `N + 1` requires `100 * N` XP and pays **`+50` Orb Coins** on every level-up.
- **7-Day Login Streak (`DAILY_STREAK_REWARDS`)**: `[20, 30, 40, 60, 80, 100, 200]` Orb Coins across consecutive daily logins (resets cleanly to Day 1 if a day is missed).
- **4 Seeded Daily Missions**: Deterministically picked per local calendar date from **11 mission templates** (`distance`, `orbs`, `powerups`, `highscore`, `smashes`, `near_misses`, `combos`, `no_slide_300`, `xlr8_run`, `heatblast_orbs`, `revives`) and scaled dynamically by player XP level.
- **Extensible Leaderboard (`leaderboard.ts`)**: `LeaderboardProvider` interface backed by `LocalLeaderboardProvider` (`ben10run_leaderboard_v1`, top 20 entries across `standard` and `daily` challenge filters), ready to swap for Firebase/Supabase.

<details>
<summary><strong>7-Day Season Welcome Pack Drops</strong> (<code>WELCOME_BONUS_REWARDS</code> in <code>src/game/progression.ts</code>)</summary>
<br />

| Day | Supply Drop Title | Orb Coins | Bonus Pre-Run Boosters |
| :---: | :--- | :---: | :--- |
| **Day 1** | **Cadet Ration** | `+35` Orbs | — |
| **Day 2** | **Shield Pack** | `+45` Orbs | `+1x` Start Omni-Shield |
| **Day 3** | **Sky Fuel** | `+65` Orbs | `+1x` Sky Headstart |
| **Day 4** | **Plumber Grant** | `+90` Orbs | — |
| **Day 5** | **Dual Gear Drop** | `+110` Orbs | `+2x` Start Omni-Shield |
| **Day 6** | **Turbo Reserve** | `+150` Orbs | `+2x` Sky Headstart |
| **Day 7** | **Omnitrix Vault** | `+260` Orbs | `+2x` Sky Headstart |

</details>

<details>
<summary><strong>Full Table of All 12 Animated Station Badges</strong> (<code>ACHIEVEMENT_CATALOG</code> + GIF Badges)</summary>
<br />

Each badge in the **Station Badges** modal (`AchievementsModal`) pairs a staggered entrance animation, live progress bar, and ready-to-claim shimmer with its own dedicated animated GIF:

| GIF | Station Badge | Requirement | Target | Orb Reward |
| :---: | :--- | :--- | :---: | :---: |
| <img src="./src/assets/gif/ben.gif" alt="First Boarding GIF" width="32" height="32" /> | **First Boarding** (`first_run`) | Complete 1 Bellwood Express run | `1` run | `+40` Orbs |
| <img src="./src/assets/gif/jump_shoes.gif" alt="Track Rookie GIF" width="32" height="32" /> | **Track Rookie** (`runner_500`) | Reach 500m in a single run | `500m` | `+50` Orbs |
| <img src="./src/assets/gif/xlr8.gif" alt="Galvan Sprinter GIF" width="32" height="32" /> | **Galvan Sprinter** (`runner_1500`) | Reach 1,500m in a single run | `1,500m` | `+120` Orbs |
| <img src="./src/assets/gif/orb.gif" alt="Orb Gatherer GIF" width="32" height="32" /> | **Orb Gatherer** (`orbs_100`) | Collect 100 Omnitrix Orbs lifetime | `100` Orbs | `+60` Orbs |
| <img src="./src/assets/gif/magnet.gif" alt="Omnitrix Vault GIF" width="32" height="32" /> | **Omnitrix Vault** (`orbs_1000`) | Collect 1,000 Omnitrix Orbs lifetime | `1,000` Orbs | `+180` Orbs |
| <img src="./src/assets/gif/trophy.gif" alt="Bellwood Ace GIF" width="32" height="32" /> | **Bellwood Ace** (`score_10k`) | Score 10,000 points in a single run | `10,000` pts | `+110` Orbs |
| <img src="./src/assets/gif/smash.gif" alt="Crystal Wrecking Crew GIF" width="32" height="32" /> | **Crystal Wrecking Crew** (`smash_25`) | Smash 25 obstacles with alien forms | `25` smashes | `+80` Orbs |
| <img src="./src/assets/gif/speed.gif" alt="Razor Reflexes GIF" width="32" height="32" /> | **Razor Reflexes** (`close_20`) | Earn 20 Close-Call near misses | `20` close calls | `+85` Orbs |
| <img src="./src/assets/gif/multiplier.gif" alt="Combo Legend GIF" width="32" height="32" /> | **Combo Legend** (`combo_25`) | Hit a 25+ Orb Combo streak | `25x` combo | `+95` Orbs |
| <img src="./src/assets/gif/omnitrix.gif" alt="Watch Master GIF" width="32" height="32" /> | **Watch Master** (`heroes_3`) | Unlock 3 playable runners in Shop | `3` heroes | `+100` Orbs |
| <img src="./src/assets/gif/fourarms.gif" alt="Full Omnitrix Playlist GIF" width="32" height="32" /> | **Full Omnitrix Playlist** (`heroes_all`) | Unlock all 9 heroes in Bellwood Station | `9` heroes | `+250` Orbs |
| <img src="./src/assets/gif/surge.gif" alt="Sentry Buster GIF" width="32" height="32" /> | **Sentry Buster** (`boss_1`) | Survive 1 Boss wave (`1,500m+`) | `1` boss | `+150` Orbs |

</details>

---

## Hybrid Audio (MP3 + WebAudio), Accessibility, HUD & PWA Engine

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
- **Touch Reachability & Tuning**: Choose `Swipe + Arrows`, `Arrows Only`, or `Swipe Only`; **One-Hand Mode** (`Split`, `Left Thumb`, or `Right Thumb`); **On-Screen Button Size** (`Compact`, `Normal`, `Large`, all `>= 44px` hit targets); **Swipe Sensitivity** (`0.60x–1.60x`); **Jump/Slide Input Buffer** (`80–260ms`); and **Haptic Vibration** toggle.
- **Colorblind-Friendly Mode**: Switches red/green hazards, track borders &amp; warning chips to high-contrast **Okabe-Ito Blue / Orange** with geometric markers (`▲` / `●`).
- **Focus-Trapped Modals (`useAccessibleModal.ts`)**: Keyboard `Tab` / `Shift+Tab` cycling, focus restoration on close, and `Esc` dismissal on every dialog.
- **PWA Offline Caching (`vite.config.ts` &amp; `PwaStatus.tsx`)**: Pre-caches core app shell/JS/SFX/SVG bundles and applies `CacheFirst` runtime caching to animated GIFs, audio, and fonts, paired with in-app install prompts, iOS Safari instructions, update notifications, and an offline mode banner.

---

## Controls & Interactive 3D Lobby

| Action | Touch / On-Screen | Keyboard / Mouse |
| :--- | :--- | :--- |
| **Switch Left / Right** | Swipe Left/Right, Split Arrows, or One-Hand Thumb Pad | `←` / `→` or `A` / `D` |
| **Jump / Double-Jump / Glide** | Swipe Up or `↑` Touch Arrow (tap again in mid-air with Jump Shoes / Stinkfly) | `↑`, `W`, or `Space` |
| **Slide / Fast-Fall** | Swipe Down or `↓` Touch Arrow | `↓` or `S` |
| **Omnitrix Surge (`100%` Charge)** | Tap HUD `SURGE [E]` Button | `E` or `Shift` |
| **Pause / Resume** | Top-Right Pause Button | `Esc` or `P` |
| **Station Hero Preview** | Drag Hero to Rotate · Tap Hero for Pose | Click + Drag / Tap Hero |
| **Perf Overlay (Dev/QA)** | Append `?debug=1` to URL | Shows FPS, Frame Time, Quality, DPR, Draw Calls &amp; Triangles |

---

## Comprehensive Tuning & Settings Reference

All core gameplay constants live in `TUNING` (`src/game/RunnerEngine.ts`), `WAVE_TUNING` (`src/game/waveGenerator.ts`), `DEFAULT_SETTINGS` (`src/game/settings.ts`), and catalog constants (`src/game/progression.ts`):

| File | Constant / Field | Default | Effect |
| :--- | :--- | :---: | :--- |
| `src/game/RunnerEngine.ts` | `BASE_START_SPEED` / `MAX_RAMP_SPEED` | `19.5` / `39.0` | Base run speed (m/s) and top speed cap (`+0.016/m`) |
| `src/game/RunnerEngine.ts` | `WAVE_MIN_GAP` / `WAVE_SPEED_GAP_MULT` | `25` / `1.15` | Minimum Z spacing between obstacle waves |
| `src/game/RunnerEngine.ts` | `FORM_DURATION` / `FORM_REVERT_INVULN_DURATION` | `9.0` / `0.75` | Mid-run Core morph length (s) &amp; post-expiry invuln grace |
| `src/game/RunnerEngine.ts` | `GHOSTFREAK_PHASE_DURATION` / `COOLDOWN` | `1.5` / `6.5` | Equipped Ghostfreak Spectral Phase burst &amp; recharge timers (s) |
| `src/game/RunnerEngine.ts` | `DEFAULT_JUMP_SHOES_DURATION` / `SURGE_DURATION` | `9.5` / `2.8` | Base Jump Shoes timer (s) and Omnitrix Surge duration (s) |
| `src/game/RunnerEngine.ts` | `REVIVE_COSTS` | `[50, 100, 200]` | Wallet orb cost per revive (max `3` per run, `2.5s` invuln) |
| `src/game/RunnerEngine.ts` | `MOVING_TRAIN_WARN_SEC` | `1.35` | Advance visual + horn warning before oncoming express |
| `src/game/RunnerEngine.ts` | `SENTRY_BOSS_INTERVAL_DIST` / `SALVOS` | `1500` / `3` | Distance interval between Boss encounters &amp; laser salvos |
| `src/game/RunnerEngine.ts` | `SIDE_DIZZY_DURATION` / `SIDE_DIZZY_SPEED_MULT` | `1.65` / `0.84` | Side-graze dizzy stumble duration (s) and speed multiplier |
| `src/game/RunnerEngine.ts` | `AUTO_QUALITY_MIN_FPS` | `45` | FPS threshold for `Auto` &rarr; `Low` fallback |
| `src/game/waveGenerator.ts` | `MOVING_TRAIN_MIN_DIST` / `HIGH_WEIGHT_DIST` | `200` / `1200` | Express Train &amp; Rail Gap start (`200m`) and heavy wave ramp (`1200m`) |
| `src/game/progression.ts` | `UPGRADE_COSTS` / `DAILY_STREAK_REWARDS` | `[90..500]` / `[20..200]` | Shop upgrade pricing and 7-day login coin payouts |
| `src/game/settings.ts` | `DEFAULT_SETTINGS` | `music: 0.42`, `sfx: 0.78`, `buffer: 160ms` | Default audio levels, `both` controls, `normal` scale |

---

## Testing, 14,000-Wave Fairness Simulator & QA Checklist

### Automated Test Suites (`35` Tests Across `4` Vitest Suites)

- `src/game/__tests__/progression.test.ts` (**18 tests**) — Legacy schema v1–v7 migrations, XP level-up payouts, hero/cosmetic unlocks, Lv.1–5 upgrade paths, Welcome Pack, daily streak reset logic, seeded mission scaling, and two-tab checkpoint `tabId`/`runId` deduplication.
- `src/game/__tests__/runnerEngine.test.ts` (**12 tests**) — Ghostfreak expiry &amp; Glitch Shift `0.75s` invulnerability grace, permanent Ghostfreak phase burst/cooldown, countdown guard on `finishAndRecordRun()`, power-up stacking, and revive accounting.
- `src/game/__tests__/waveGenerator.test.ts` (**2 tests**) — Deterministic `hashSeed` / `Mulberry32` reproducibility and pattern generation constraints across distance tiers.
- `src/game/__tests__/leaderboard.test.ts` (**3 tests**) — Local leaderboard ranking, standard vs. daily challenge filtering, and top-entry capping.
- `scripts/sim-waves.mjs` — Executes **`2,000` full simulated runs × `7` distance checkpoints (`14,000` waves)** verifying zero impossible 3-lane train walls, zero `rail_gap` + overhead combos, zero Z overlaps, and zero colliding pickups.

### Manual QA Checklist

- [ ] **Station Lobby**: Lobby UI renders before/during Three.js boot, hero drag-rotate &amp; tap pose work, Daily Reward / Welcome Drops grant Orbs, Loadout drawer shows Hero 4-bar stats &amp; arms Boosters without deducting them if countdown is canceled.
- [ ] **Station Badges &amp; Missions**: All 12 Station Badges display animated GIFs, smooth progress bars, and pulsing ready-to-claim glows; Daily Missions update accurately after runs.
- [ ] **Controls &amp; Accessibility**: Swipe, Split Arrows, One-Hand Left/Right Thumb pads all respond cleanly (`>= 44px` hit targets); `Tab` / `Shift+Tab` and `Esc` trap &amp; close every modal; Colorblind mode switches red/green hazards &amp; orbs to Blue/Orange + `▲`/`●` badges.
- [ ] **Core Gameplay**: Notifications stay compact in the upper sky without blocking the runner; Moving Train triggers `EXPRESS [L|C|R]` alert + horn (`200m+`), Rail Gaps require jump/shield (`200m+`), Jump Shoes grant Super-Leap + Double Jump, Bosses rotate at `1500m+` with `>= 1` safe lane, Near-Miss `"CLOSE! +50"` and Style Trick callouts appear, Side-graze triggers dizzy bounce, Revive prompt deducts `50 -> 100 -> 200`.
- [ ] **Death Animations**: All 7 crash causes (`hover_train`, `moving_train`, `low_barrier`, `laser_gate`, `drone`, `rail_gap`, `boss_laser`) play distinct impact animations + variants with KO dizzy stars above the hero.
- [ ] **Persistence &amp; PWA**: Top-5 Best Runs, Daily Leaderboard, 12 Badges, 9 Heroes, 12 Cosmetics, Upgrades, and Missions stay synced across reload and never double-count across tabs; offline mode shows `Offline Mode — Playing from cache`; `?debug=1` shows live FPS/DPR/draw calls.

---

## Environment Variables & Deploy (7 Hosting Platforms)

This app is **100% static client-side** (no backend server or API keys required) and comes pre-configured with zero-config builds, SPA rewrites, and PWA cache headers for **Vercel**, **Netlify / Netlify Drop**, **Cloudflare Pages**, **Firebase Hosting**, **Render**, **Surge.sh**, and **GitHub Pages**.

| Platform | Config File / Fallback Included | Build Command | Publish Dir | Notes |
| :--- | :--- | :--- | :---: | :--- |
| **Vercel** | [`vercel.json`](./vercel.json) | `npm run build` | `dist` | Auto Vite preset, SPA rewrites &amp; PWA headers |
| **Netlify / Drop** | [`netlify.toml`](./netlify.toml), `public/_headers`, `public/_redirects` | `npm run build` | `dist` | Drag-and-drop `dist/` or connect Git |
| **Cloudflare Pages** | `public/_headers`, `public/_redirects` | `npm run build` | `dist` | Auto-resolves `CF_PAGES_URL` for OG meta |
| **Firebase Hosting** | [`firebase.json`](./firebase.json) | `npm run build` | `dist` | Global CDN, SPA rewrite &amp; `sw.js` headers |
| **Render** | [`render.yaml`](./render.yaml) | `npm ci && npm run build` | `dist` | Static Site Blueprint + `RENDER_EXTERNAL_URL` |
| **Surge.sh** | Auto-generated `dist/200.html` (`vite.config.ts`) | `npm run build` | `dist` | Instant 1-command CLI static deploy |
| **GitHub Pages** | [`.github/workflows/deploy-pages.yml`](./.github/workflows/deploy-pages.yml) + `dist/404.html` | `npm run build` | `dist` | Supports root custom domains &amp; `/repo/` subpaths |

### Optional Environment Variables (`.env.example`)

Copy `.env.example` if you want to pin an explicit canonical origin or subpath:

```env
VITE_SITE_URL=https://your-production-domain.com
VITE_BASE_PATH=/
```

- **`VITE_SITE_URL`**: Pins OpenGraph &amp; canonical URLs at build time. When omitted, `vite.config.ts` automatically resolves platform URLs (`SITE_URL`, `URL`, `DEPLOY_PRIME_URL`, `CF_PAGES_URL`, `RENDER_EXTERNAL_URL`, `VERCEL_PROJECT_PRODUCTION_URL`, `VERCEL_URL`, `APP_URL`), and falls back at runtime in `index.html` to `window.location.origin + window.location.pathname`.
- **`VITE_BASE_PATH`**: Defaults to `/`. Set to `/your-repo-name/` when deploying to a **GitHub Pages project subpath** (handled automatically by the included GitHub Actions workflow).

---

### Option 1 — Deploy on Netlify / Netlify Drop

1. **Via Netlify Drop (Drag &amp; Drop `dist/`)**:
   ```bash
   npm ci
   npm run build
   ```
   Open **[Netlify Drop](https://app.netlify.com/drop)** and drag the generated **`dist/`** folder onto the page (`public/_redirects` and `public/_headers` are copied into `dist/` automatically).
2. **Via Git Integration**: Connect the repository in Netlify — [`netlify.toml`](./netlify.toml) configures Node `22`, `npm run build`, `dist` publish directory, SPA rewrites, and PWA `no-cache` / immutable asset headers.

### Option 2 — Deploy on Vercel

1. **Via Vercel Dashboard (Git)**: Import this repository on [vercel.com/new](https://vercel.com/new) — [`vercel.json`](./vercel.json) automatically sets the Vite preset, `npm run build`, `dist` output, SPA rewrites, and PWA headers.
2. **Via Vercel CLI**:
   ```bash
   npx vercel --prod
   ```

### Option 3 — Deploy on Cloudflare Pages

Cloudflare Pages natively reads `dist/_headers` and `dist/_redirects` (copied from `public/` during `npm run build`):

1. **Via Cloudflare Dashboard (Git)**: Create a Pages project with:
   - **Framework preset**: `Vite`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - *(Optional)* Environment variable: `NODE_VERSION = 22`
2. **Via Wrangler CLI**:
   ```bash
   npm run build
   npx wrangler pages deploy dist --project-name=ben-10-run
   ```

### Option 4 — Deploy on Firebase Hosting

[`firebase.json`](./firebase.json) is pre-configured with `"public": "dist"`, SPA rewrites, and PWA headers:

1. Install dependencies &amp; build:
   ```bash
   npm ci
   npm run build
   ```
2. Log in and select/set your Firebase project (one-time setup):
   ```bash
   npx firebase-tools login
   npx firebase-tools use --add
   ```
3. Deploy to Firebase Hosting:
   ```bash
   npx firebase-tools deploy --only hosting
   ```

### Option 5 — Deploy on Render (Static Site)

1. **Via Render Blueprint ([`render.yaml`](./render.yaml))**: Push to GitHub/GitLab, open **Render Dashboard &rarr; New &rarr; Blueprint**, and select this repo — [`render.yaml`](./render.yaml) configures `npm ci && npm run build`, `dist` publish directory, `/* -> /index.html` rewrite, and PWA cache headers.
2. **Via Manual Static Site**:
   - **Build Command**: `npm ci && npm run build`
   - **Publish Directory**: `dist`
   - **Redirect/Rewrite Rule**: Source `/*` &rarr; Destination `/index.html` (**Action**: `Rewrite`)

### Option 6 — Deploy on Surge.sh

`vite.config.ts` automatically generates **`dist/200.html`** (copy of `index.html`) during `npm run build` so client-side routing works seamlessly on Surge.sh:

```bash
npm ci
npm run build
npx surge dist
```
*(Follow the prompt to pick or enter your `*.surge.sh` domain, or pass it directly: `npx surge dist ben10run.surge.sh`.)*

### Option 7 — Deploy on GitHub Pages

1. **Automated via GitHub Actions (Recommended)**:
   - Push to `main` and go to **Settings &rarr; Pages &rarr; Source: GitHub Actions**.
   - [`.github/workflows/deploy-pages.yml`](./.github/workflows/deploy-pages.yml) automatically sets `VITE_BASE_PATH` and `VITE_SITE_URL`, builds `dist/`, and publishes to GitHub Pages.
2. **Manual via `gh-pages` CLI**:
   - For a **project subpath** (`https://<user>.github.io/<repo>/`):
     ```bash
     VITE_BASE_PATH=/Ben-10-Run/ npm run build
     npx gh-pages -d dist
     ```
   - For a **custom domain** (`/` root):
     ```bash
     npm run build
     npx gh-pages -d dist
     ```
   - `vite.config.ts` also generates **`dist/404.html`** automatically as a GitHub Pages SPA fallback.

---

## Local Development & Complete Project Structure

**Requirements:** Node.js `20+` and `npm 10+`.

```bash
npm ci                                                # Clean deterministic install
npm run dev                                           # Start Vite dev server at http://localhost:3000
npm run lint                                          # TypeScript strict check (tsc --noEmit)
npm test                                              # Run all 35 Vitest unit tests across 4 test suites
node --experimental-strip-types scripts/sim-waves.mjs # Run 2,000-seed wave fairness simulator (14,000 waves)
npm run build                                         # Build production + PWA bundle into dist/
npm run preview                                       # Preview built dist/ locally
npm run clean                                         # Remove dist/ and dev-dist/
```

```text
.
├── .env.example                     # Optional VITE_SITE_URL & VITE_BASE_PATH
├── .github/
│   └── workflows/
│       └── deploy-pages.yml         # Automated GitHub Pages build & deploy workflow
├── LICENSE                          # MIT License (2027)
├── index.html                       # Entry HTML, PWA/iOS meta, OpenGraph & Schema.org tags
├── metadata.json                    # App manifest metadata
├── firebase.json                    # Firebase Hosting SPA rewrite & PWA cache config
├── netlify.toml                     # Netlify Git/CLI build, redirect & cache config
├── render.yaml                      # Render Static Site Blueprint, rewrite & cache config
├── vercel.json                      # Vercel Vite build, SPA rewrite & cache config
├── .vercelignore                    # Excludes build caches & local files on Vercel CLI
├── package.json                     # Scripts & dependencies (React 19, Three.js, Vite 8, Vitest 5)
├── tsconfig.json                    # TypeScript compiler config
├── vite.config.ts                   # Vite + Tailwind v4 + VitePWA + 200.html/404.html fallbacks
├── scripts/
│   └── sim-waves.mjs                # 2,000-seed deterministic wave passability verifier (14,000 waves)
├── public/
│   ├── _headers                     # Copied to dist/_headers for Netlify Drop caching
│   ├── _redirects                   # Copied to dist/_redirects for Netlify Drop SPA routing
│   ├── icon.svg                     # Omnitrix vector emblem
│   ├── og-image.jpg                 # Social OpenGraph preview card (1200x630)
│   ├── robots.txt                   # Search engine crawl directives
│   └── pwa-*.png / apple-touch-icon.png / favicon.ico
└── src/
    ├── App.tsx                      # Station lobby, non-blocking HUD, revive prompt, tutorial & controls
    ├── index.css                    # Tailwind CSS v4 entry & custom animations/sliders
    ├── main.tsx                     # React 19 root mount
    ├── components/
    │   ├── AnimatedIcon.tsx         # GIF badge/HUD renderer (24 animated icons)
    │   ├── DebugOverlay.tsx         # Optional ?debug=1 FPS, DPR & draw call profiler HUD
    │   ├── PwaStatus.tsx            # Install prompt, iOS guide, update toast & offline banner
    │   ├── StationOverlays.tsx      # Shop (4 tabs), Missions, Animated Badges, Top 5, Welcome Pack, Loadout & Settings
    │   ├── SvgIcons.tsx             # Inline React SVG title lockup, emblems & hero avatar icons
    │   └── useAccessibleModal.ts    # Focus trap, focus restore & Escape key handler
    ├── assets/
    │   ├── gif/                     # 24 animated hero, power-up, booster & station badge GIFs
    │   ├── images/                  # Key art & gameplay showcase renders
    │   ├── sfx/                     # 8 pooled MP3 sound effects
    │   └── svg/                     # Station sign & express train SVG textures
    └── game/
        ├── RunnerEngine.ts          # Main loop, 5 zones, swept collision, 4 bosses, glitch shifts, camera
        ├── waveGenerator.ts         # Fair wave builder (P0-P10), Mulberry32 PRNG, Express Trains & Rail Gaps
        ├── characterModels.ts       # All 9 articulated 3D heroes + power-up rigs + 7x2 KO death rigs
        ├── worldBuilder.ts          # Station lobby, 4 express train designs, 4 bosses, weather & particle pools
        ├── progression.ts           # Economy, 9 heroes, Lv.1-5 perk trees, 12 cosmetics, 12 badges, missions, two-tab sync
        ├── leaderboard.ts           # LeaderboardProvider interface + LocalLeaderboardProvider (Standard/Daily)
        ├── storage.ts               # Safe localStorage wrapper with in-memory fallback & warning banner
        ├── settings.ts              # Audio, graphics quality, control mode, sensitivity, buffer & colorblind
        ├── materials.ts             # Procedural CanvasTextures, PBR materials & Okabe-Ito colorblind palette
        ├── svgAssets.ts             # 12 inline SVGs & SVG-to-CanvasTexture helpers
        ├── audio.ts                 # Pooled MP3 SFX, horn pitch & WebAudio dynamic music loops
        └── __tests__/
            ├── leaderboard.test.ts  # Leaderboard ranking & daily mode filter tests
            ├── progression.test.ts  # Economy, upgrades, migrations & two-tab checkpoint tests
            ├── runnerEngine.test.ts # Engine invuln grace, Ghostfreak cooldown & countdown guards
            └── waveGenerator.test.ts# Seeded PRNG & wave fairness constraint tests
```

---

## Troubleshooting & Browser Support

- **WebGL Unavailable or Low FPS**: Requires a WebGL2-capable browser (Chrome/Edge/Firefox/Safari 15+). When running under software rendering (`SwiftShader` / `llvmpipe`) or below `45 FPS` in `Auto` mode, the engine automatically steps down to `Low` quality. You can also switch **Graphics Quality &rarr; Low** manually in Settings (reloading disables WebGL antialiasing if needed).
- **Private Browsing / Restricted Storage**: If browser `localStorage` throws quota or security errors, `src/game/storage.ts` transparently activates an in-memory session store and emits a single non-blocking notice banner so runs continue uninterrupted.
- **No Audio on First Click**: Browsers suspend WebAudio until the first pointer/key gesture; `soundManager.unlock()` binds capture listeners automatically on the first tap or keystroke.

---

## Developer & License (2027)

- **Developer Telegram:** [@King_Boom_69](https://t.me/King_Boom_69)
- **License:** **MIT License (2027)** — see [`LICENSE`](./LICENSE) for the full text.
