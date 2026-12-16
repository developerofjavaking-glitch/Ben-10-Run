<div align="center">

<img src="./public/icon.svg" alt="Ben 10 Run Omnitrix Icon" width="112" height="112" />

# Ben 10 Run

**High-speed 3D Subway-Surfers-style endless runner built with React 19, TypeScript, Three.js, Motion, and Tailwind CSS v4.**

Sprint out of **Bellwood Central (Line 10 Express)** as **Ben Tennyson**, unlock and permanently equip **9 articulated 3D heroes** (**Ben**, **XLR8**, **Diamondhead**, **Stinkfly**, **Heatblast**, **Ghostfreak**, **Four Arms**, **Upgrade**, and **Wildmutt**), ride multi-car rooftops across **4 custom-rigged 3D express train classes**, master **8 Lv. 1–5 Upgradeable Power-Ups** (including **Chrono-Watch**, **Galvan Hoverboard**, and **Plumber Laser Blaster**), collect **12 Skins, Particle Trails & Train Liveries**, unleash **Omnitrix Surge**, battle **4 Rotating Bosses** across **5 Cycling Atmosphere Zones** & **14 Fair Wave Patterns (`P0`–`P13`)**, compete on **Daily Seeded Tracks**, and deploy anywhere as an offline **PWA** (**Vercel**, **Netlify / Drop**, **Cloudflare Pages**, **Firebase Hosting**, **Render**, **Surge.sh**, or **GitHub Pages**).

<p>
  <a href="./LICENSE"><img src="./src/assets/gif/badge.gif" alt="Badge" width="22" height="22" align="absmiddle" /></a>
  &nbsp;
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT%202027-22c55e?style=for-the-badge" alt="License: MIT 2027" /></a>
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=081018" alt="React 19" />
  <img src="https://img.shields.io/badge/Three.js-0.187-000000?style=for-the-badge&logo=threedotjs&logoColor=white" alt="Three.js" />
  <img src="https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vitest-65%20Passing-6E9F18?style=for-the-badge&logo=vitest&logoColor=white" alt="Vitest 65 Passing" />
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

<img src="./src/assets/images/hero_key_art_1797412866528.jpg" alt="Ben 10 Run 3D Key Art Banner" width="100%" />

</div>

---

## Table of Contents

1. [Engine Highlights & Architecture Philosophy](#engine-highlights--architecture-philosophy)
2. [Visual Showcase & OpenGraph Social Card](#visual-showcase--opengraph-social-card)
3. [Complete 9-Hero Omnitrix Roster & Morph Physics](#complete-9-hero-omnitrix-roster--morph-physics)
4. [Power-Ups, 5-Tier Upgrade Mastery Trees, Mystery Boxes & Boosters](#power-ups-5-tier-upgrade-mastery-trees-mystery-boxes--boosters)
5. [Complete 27-GIF Animated Asset Gallery](#complete-27-gif-animated-asset-gallery)
6. [Station Cosmetics Armory (12 Skins, Trails & Train Liveries)](#station-cosmetics-armory-12-skins-trails--train-liveries)
7. [3D Express Fleet, 4 Rotating Bosses, SVGs & Texture Pipeline](#3d-express-fleet-4-rotating-bosses-svgs--texture-pipeline)
8. [Deep Gameplay Systems, 3D Slide Choreography, Style Tricks & Daily Runs](#deep-gameplay-systems-3d-slide-choreography-style-tricks--daily-runs)
9. [5 Cycling Atmosphere Zones & 14 Fair Wave Patterns (`P0`–`P13`)](#5-cycling-atmosphere-zones--14-fair-wave-patterns-p0p13)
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
      <th align="center" width="50%">High-Speed Alien Forms &amp; Omnitrix Surge</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="center">
        <img src="./src/assets/images/station_lobby_art_1797412867803.jpg" alt="Bellwood Central Station Lobby Showcase" width="100%" />
      </td>
      <td align="center">
        <img src="./src/assets/images/powerup_surge_art_1797412868969.jpg" alt="High-Speed Alien Transformation and Omnitrix Surge Showcase" width="100%" />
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
    <tr>
      <td colspan="2" align="center">
        <img src="./src/assets/images/boss_showdown_art_1797412870419.jpg" alt="Bellwood Express Boss Encounters Showcase" width="100%" />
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

<p align="center">
  <img src="./src/assets/gif/ben.gif" alt="Ben Tennyson GIF" width="44" height="44" title="Ben Tennyson" />&nbsp;
  <img src="./src/assets/gif/xlr8.gif" alt="XLR8 GIF" width="44" height="44" title="XLR8" />&nbsp;
  <img src="./src/assets/gif/diamondhead.gif" alt="Diamondhead GIF" width="44" height="44" title="Diamondhead" />&nbsp;
  <img src="./src/assets/svg/hero-stinkfly.svg" alt="Stinkfly SVG" width="44" height="44" title="Stinkfly" />&nbsp;
  <img src="./src/assets/gif/heatblast.gif" alt="Heatblast GIF" width="44" height="44" title="Heatblast" />&nbsp;
  <img src="./src/assets/svg/hero-ghostfreak.svg" alt="Ghostfreak SVG" width="44" height="44" title="Ghostfreak" />&nbsp;
  <img src="./src/assets/gif/fourarms.gif" alt="Four Arms GIF" width="44" height="44" title="Four Arms" />&nbsp;
  <img src="./src/assets/svg/hero-upgrade.svg" alt="Upgrade SVG" width="44" height="44" title="Upgrade" />&nbsp;
  <img src="./src/assets/svg/hero-wildmutt.svg" alt="Wildmutt SVG" width="44" height="44" title="Wildmutt" />&nbsp;
  <img src="./src/assets/gif/omnitrix.gif" alt="Omnitrix Core GIF" width="44" height="44" title="Omnitrix Core Morph" />
</p>

<table>
  <thead>
    <tr>
      <th align="center">GIF / SVG</th>
      <th align="left">Hero &amp; Species</th>
      <th align="center">Unlock Cost</th>
      <th align="center">Stats (<code>SPD / MAG / SHD / SPC</code>)</th>
      <th align="left">Combat Passives &amp; Unique Run Mechanics</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="center"><img src="./src/assets/gif/ben.gif" alt="Ben Tennyson GIF" width="44" height="44" /></td>
      <td><strong>Ben Tennyson</strong><br /><em>Human · Starter</em></td>
      <td align="center"><strong>Free</strong><br /><code>#4ade80</code></td>
      <td align="center"><code>3 / 2 / 2 / 3</code></td>
      <td>Classic balanced runner ready to morph with any Omnitrix Core. Compact frame makes tight rail gaps and lane transfers clean.</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/xlr8.gif" alt="XLR8 GIF" width="44" height="44" /></td>
      <td><strong>XLR8</strong><br /><em>Kineceleran</em></td>
      <td align="center"><strong><code>150</code> Orbs</strong><br /><code>#38bdf8</code></td>
      <td align="center"><code>5 / 5 / 3 / 4</code></td>
      <td><strong><code>1.42x</code></strong> sprint speed, dynamic turbo FOV, <strong><code>4.4m</code></strong> passive orb magnet, <strong><code>0.3s</code> (<code>0.55x</code> timescale)</strong> slow-mo on close-call dodges, absorbs 1 hit.</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/diamondhead.gif" alt="Diamondhead GIF" width="44" height="44" /></td>
      <td><strong>Diamondhead</strong><br /><em>Petrosapien</em></td>
      <td align="center"><strong><code>250</code> Orbs</strong><br /><code>#2dd4bf</code></td>
      <td align="center"><code>3 / 2 / 5 / 4</code></td>
      <td><strong>Crystal Smasher</strong> — shatters low barriers, laser gates &amp; hover drones on contact for <strong><code>+200</code></strong> base pts &amp; <code>+5%</code> Surge, absorbs 1 hit.</td>
    </tr>
    <tr>
      <td align="center">
        <img src="./src/assets/svg/hero-stinkfly.svg" alt="Stinkfly SVG" width="40" height="40" />
        <img src="./src/assets/gif/jump_shoes.gif" alt="Jump Hover GIF" width="24" height="24" />
      </td>
      <td><strong>Stinkfly</strong><br /><em>Lepidopterran</em></td>
      <td align="center"><strong><code>300</code> Orbs</strong><br /><code>#84cc16</code></td>
      <td align="center"><code>4 / 2 / 2 / 5</code></td>
      <td><strong>High Leap + Wing Hover Glide</strong> — elevated jump arc with slowed mid-air descent (<code>0.42x</code> gravity while gliding) to sail cleanly over trains and rail gaps.</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/heatblast.gif" alt="Heatblast GIF" width="44" height="44" /></td>
      <td><strong>Heatblast</strong><br /><em>Pyronite</em></td>
      <td align="center"><strong><code>400</code> Orbs</strong><br /><code>#f97316</code></td>
      <td align="center"><code>4 / 2 / 3 / 5</code></td>
      <td><strong><code>1.18x</code> Flame Dash</strong> + <strong>2X Orb Coins</strong> (<code>+2</code> wallet coins per orb) + <strong>Flame Burn Aura</strong> incinerating nearby hover drones (<code>+150</code> base pts), absorbs 1 hit.</td>
    </tr>
    <tr>
      <td align="center">
        <img src="./src/assets/svg/hero-ghostfreak.svg" alt="Ghostfreak SVG" width="40" height="40" />
        <img src="./src/assets/gif/omnitrix.gif" alt="Spectral Phase GIF" width="24" height="24" />
      </td>
      <td><strong>Ghostfreak</strong><br /><em>Ectonurite</em></td>
      <td align="center"><strong><code>450</code> Orbs</strong><br /><code>#c084fc</code></td>
      <td align="center"><code>4 / 3 / 5 / 5</code></td>
      <td><strong>Spectral Phase (<code>+180</code> pts)</strong> — phases straight through barriers, laser gates &amp; drones! Unlimited during <code>9.0s</code> Core morph; balanced <strong><code>1.5s</code> phase burst / <code>6.5s</code> cooldown</strong> when permanently equipped.</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/fourarms.gif" alt="Four Arms GIF" width="44" height="44" /></td>
      <td><strong>Four Arms</strong><br /><em>Tetramand</em></td>
      <td align="center"><strong><code>550</code> Orbs</strong><br /><code>#ef4444</code></td>
      <td align="center"><code>3 / 4 / 5 / 5</code></td>
      <td><strong><code>3.2m</code></strong> passive orb pull + <strong>Titan Smash (<code>+250</code> base pts)</strong> + smashes <strong>1 oncoming Moving Express Train</strong> per transformation (<strong><code>TITAN TRAIN SMASH!</code> +350</strong> pts), absorbs 1 hit.</td>
    </tr>
    <tr>
      <td align="center">
        <img src="./src/assets/svg/hero-upgrade.svg" alt="Upgrade SVG" width="40" height="40" />
        <img src="./src/assets/gif/magnet.gif" alt="Tech Pull GIF" width="24" height="24" />
      </td>
      <td><strong>Upgrade</strong><br /><em>Galvanic Mechamorph</em></td>
      <td align="center"><strong><code>600</code> Orbs</strong><br /><code>#22d3ee</code></td>
      <td align="center"><code>3 / 5 / 3 / 5</code></td>
      <td><strong><code>3.8m</code> Tech Pull</strong> + <strong><code>1.5x</code> Orb Score Multiplier</strong> + <strong><code>+20%</code> extended Power-Up timers</strong> across all core pickups (<code>Jetpack</code>, <code>Magnet</code>, <code>Shield</code>, <code>Multiplier</code>, <code>Jump Shoes</code>).</td>
    </tr>
    <tr>
      <td align="center">
        <img src="./src/assets/svg/hero-wildmutt.svg" alt="Wildmutt SVG" width="40" height="40" />
        <img src="./src/assets/gif/speed.gif" alt="Feral Sprint GIF" width="24" height="24" />
      </td>
      <td><strong>Wildmutt</strong><br /><em>Vulpimancer</em></td>
      <td align="center"><strong><code>700</code> Orbs</strong><br /><code>#f59e0b</code></td>
      <td align="center"><code>5 / 3 / 4 / 4</code></td>
      <td><strong><code>1.24x</code> Feral Sprint</strong> + heightened radar widens near-miss dodge detection for <strong>2X Near-Miss bonus (<code>+100</code> base pts)</strong> and <strong><code>1.5x</code> Surge charge speed</strong>.</td>
    </tr>
  </tbody>
</table>

### Transformation, Ghostfreak Phase & Glitch Shift Rules

<p>
  <img src="./public/icon.svg" alt="Omnitrix Vector Icon" width="28" height="28" align="absmiddle" />&nbsp;
  <img src="./src/assets/gif/omnitrix.gif" alt="Omnitrix Core GIF" width="28" height="28" align="absmiddle" />&nbsp;
  <img src="./src/assets/svg/hero-ghostfreak.svg" alt="Ghostfreak Phase SVG" width="28" height="28" align="absmiddle" />&nbsp;
  <img src="./src/assets/gif/shield.gif" alt="Armor Safety Grace GIF" width="28" height="28" align="absmiddle" />&nbsp;
  <img src="./src/assets/gif/sparkle.gif" alt="Glitch Shift GIF" width="28" height="28" align="absmiddle" />&nbsp;
  <img src="./src/assets/gif/surge.gif" alt="Omnitrix Surge GIF" width="28" height="28" align="absmiddle" />
</p>

- <img src="./src/assets/gif/omnitrix.gif" alt="Omnitrix Core" width="18" height="18" align="absmiddle" /> **Mid-Run Core Morphs (`9.0s`)**: Picking up an Omnitrix Core transforms your runner into a distinct alien form (`+150` base pts, `+6%` Surge). When the timer hits `0.0s`, players revert to Ben—or back to their permanently equipped alien hero.
- <img src="./src/assets/gif/shield.gif" alt="Safety Grace" width="18" height="18" align="absmiddle" /> **Post-Expiry Safety Grace (`0.75s`)**: Whenever any timed form or Glitch Shift expires naturally, the engine grants **`0.75s`** of invulnerability (`FORM_REVERT_INVULN_DURATION`) so players phasing or hovering inside an obstacle never suffer an unfair sudden crash.
- <img src="./src/assets/gif/sparkle.gif" alt="Glitch Shift" width="18" height="18" align="absmiddle" /> **Omnitrix Timeout Glitch Shift (`28%` Chance)**: When a timed alien form ends naturally (without an armor break), there is a **`28%` chance** the Omnitrix malfunctions into an unstable **`4.5s` Glitch Shift** (`OMNITRIX TIMEOUT! GLITCH SHIFT +200`) into another alien before reverting (never chains infinitely).
- <img src="./src/assets/svg/hero-ghostfreak.svg" alt="Ghostfreak Phase" width="18" height="18" align="absmiddle" /> **Ghostfreak Balance (`1.5s` Burst / `6.5s` Recharge)**: While a timed Omnitrix Core / Glitch Shift Ghostfreak phases continuously for its duration, permanently equipping Ghostfreak activates a tactical **`1.5s` Spectral Phase** whenever crossing an obstacle followed by a **`6.5s` cooldown** (`SPECTRAL PHASE READY!` HUD meter &amp; notice), keeping leaderboards fair across all heroes.
- <img src="./src/assets/gif/smash.gif" alt="Alien Armor" width="18" height="18" align="absmiddle" /> **Alien Armor Impact Absorption**: Taking a fatal hit in **any alien form** breaks Alien Armor, triggers `45ms` hitstop + shockwave, grants **`0.9s`** invulnerability, safely vaults over trains (`velY = 5.5`) or rail gaps (`velY = 11.0`), clears non-train hazards, and drops to Ben Tennyson until the next Omnitrix Core pickup.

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
      <td align="center"><img src="./src/assets/gif/time_slow.gif" alt="Chrono-Watch Time Slow GIF" width="46" height="46" /></td>
      <td><strong>Chrono-Watch (Time Slow)</strong></td>
      <td><code>7.0s</code> &rarr; <code>13.0s</code><br />(<code>+1.2s</code> / Lv)</td>
      <td>Dilates track obstacle &amp; express-train speed into crisp tactical bullet-time while keeping lane snap responsive (<code>+30%</code> orb score at Lv. 5).</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/hoverboard.gif" alt="Galvan Hoverboard GIF" width="46" height="46" /></td>
      <td><strong>Galvan Hoverboard</strong></td>
      <td><code>10.0s</code> &rarr; <code>18.0s</code><br />(<code>+1.6s</code> / Lv)</td>
      <td>Mag-lev energy surfboard hovering over <code>rail_gap</code> &amp; <code>spike_pit</code> traps with limbo-carve slides, <strong><code>1</code> free crash save</strong>, and <code>1.22x</code> sprint speed at Lv. 5.</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/laser_blaster.gif" alt="Plumber Laser Blaster GIF" width="46" height="46" /></td>
      <td><strong>Plumber Laser Blaster</strong></td>
      <td><code>8.0s</code> &rarr; <code>14.0s</code><br />(<code>+1.2s</code> / Lv)</td>
      <td>Dual shoulder-mounted plasma cannons auto-zapping incoming barriers, gates, saws, pylons &amp; drones ahead with recoil physics and bonus Surge charge.</td>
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
| **Chrono-Watch** | **Quartz Escapement**<br />`8.2s` slow-motion field | **Temporal Dampener**<br />`9.4s` slow-motion field | **Reflex Horizon**<br />`10.6s` + wider near-miss dodge window | **Phase Chronometer**<br />`11.8s` + sharper lane snap control | **Maltruant Lock**<br />`13.0s` + `+30%` orb score during slow-mo |
| **Galvan Hoverboard** | **Mag-Lev Deck**<br />`11.6s` pit glide &amp; 1 save | **Ion Thrusters**<br />`13.2s` pit glide &amp; 1 save | **Sonic Wake**<br />`14.8s` + clears hazards on crash save | **Turbo Rails**<br />`16.4s` + `+15%` faster board sprint | **Galvan Skimmer**<br />`18.0s` + `1.22x` speed &amp; `+120` save bonus |
| **Plumber Blaster** | **Pulse Emitter**<br />`9.2s` auto-zapping cannons | **Twin Capacitors**<br />`10.4s` auto-zapping cannons | **Rapid Cycling**<br />`11.6s` + `30%` faster rate &amp; range | **Overcharge Coils**<br />`12.8s` + `+150` pts per zapped trap | **Magister Battery**<br />`14.0s` + `+4` Surge charge per trap zap |

</details>

---

## Complete 27-GIF Animated Asset Gallery

All **27 bespoke animated GIF assets** in `src/assets/gif/` are rendered via `AnimatedIcon.tsx` across the Lobby, Armory Shop, Daily Missions, Station Badges (`AchievementsModal`), 7-Day Welcome Pack, Hall of Fame, Settings, and Active Gameplay HUD:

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
      <td align="center"><img src="./src/assets/gif/time_slow.gif" alt="time_slow.gif" width="44" height="44" /><br /><sub><code>time_slow.gif</code><br />Chrono-Watch</sub></td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/hoverboard.gif" alt="hoverboard.gif" width="44" height="44" /><br /><sub><code>hoverboard.gif</code><br />Hoverboard</sub></td>
      <td align="center"><img src="./src/assets/gif/laser_blaster.gif" alt="laser_blaster.gif" width="44" height="44" /><br /><sub><code>laser_blaster.gif</code><br />Laser Blaster</sub></td>
      <td align="center"><img src="./src/assets/gif/headstart.gif" alt="headstart.gif" width="44" height="44" /><br /><sub><code>headstart.gif</code><br />Booster</sub></td>
      <td align="center"><img src="./src/assets/gif/surge.gif" alt="surge.gif" width="44" height="44" /><br /><sub><code>surge.gif</code><br />Overdrive</sub></td>
      <td align="center"><img src="./src/assets/gif/speed.gif" alt="speed.gif" width="44" height="44" /><br /><sub><code>speed.gif</code><br />Turbo Pad</sub></td>
      <td align="center"><img src="./src/assets/gif/smash.gif" alt="smash.gif" width="44" height="44" /><br /><sub><code>smash.gif</code><br />Smash Stat</sub></td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/orb.gif" alt="orb.gif" width="44" height="44" /><br /><sub><code>orb.gif</code><br />Currency</sub></td>
      <td align="center"><img src="./src/assets/gif/shop.gif" alt="shop.gif" width="44" height="44" /><br /><sub><code>shop.gif</code><br />Station Shop</sub></td>
      <td align="center"><img src="./src/assets/gif/mission.gif" alt="mission.gif" width="44" height="44" /><br /><sub><code>mission.gif</code><br />Daily Quests</sub></td>
      <td align="center"><img src="./src/assets/gif/badge.gif" alt="badge.gif" width="44" height="44" /><br /><sub><code>badge.gif</code><br />Station Badges</sub></td>
      <td align="center"><img src="./src/assets/gif/trophy.gif" alt="trophy.gif" width="44" height="44" /><br /><sub><code>trophy.gif</code><br />Hall of Fame</sub></td>
      <td align="center"><img src="./src/assets/gif/gift.gif" alt="gift.gif" width="44" height="44" /><br /><sub><code>gift.gif</code><br />Welcome Drops</sub></td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/settings.gif" alt="settings.gif" width="44" height="44" /><br /><sub><code>settings.gif</code><br />Settings</sub></td>
      <td align="center"><img src="./src/assets/gif/sparkle.gif" alt="sparkle.gif" width="44" height="44" /><br /><sub><code>sparkle.gif</code><br />Claim / Best</sub></td>
      <td align="center"><img src="./src/assets/gif/lock.gif" alt="lock.gif" width="44" height="44" /><br /><sub><code>lock.gif</code><br />Locked Gear</sub></td>
      <td align="center" colspan="3"><sub><strong>All 27 GIFs</strong> pre-loaded &amp; cached offline by VitePWA Workbox (`CacheFirst`)</sub></td>
    </tr>
  </tbody>
</table>

---

## Station Cosmetics Armory (12 Skins, Trails & Train Liveries)

Customize your runner's Omnitrix suit dial, 3D sprint particle wake, and the Bellwood Express fleet inside the **Styles** tab of the Station Armory (`COSMETIC_CATALOG` in `src/game/progression.ts`):

<p align="center">
  <img src="./src/assets/svg/cosmetics-palette.svg" alt="Cosmetics Palette SVG" width="42" height="42" />&nbsp;
  <img src="./src/assets/gif/shop.gif" alt="Armory Shop GIF" width="42" height="42" />&nbsp;
  <img src="./src/assets/gif/omnitrix.gif" alt="Suit Skins GIF" width="42" height="42" />&nbsp;
  <img src="./src/assets/gif/sparkle.gif" alt="Particle Trails GIF" width="42" height="42" />&nbsp;
  <img src="./src/assets/gif/orb.gif" alt="Orb Glow GIF" width="42" height="42" />&nbsp;
  <img src="./src/assets/svg/subway-train-side.svg" alt="Bellwood Transit SVG" width="110" />&nbsp;
  <img src="./src/assets/svg/plumber-train-side.svg" alt="Plumber Express SVG" width="110" />&nbsp;
  <img src="./src/assets/svg/galvan-train-side.svg" alt="Galvan Prime SVG" width="110" />&nbsp;
  <img src="./src/assets/svg/rust-tanker-side.svg" alt="Golden / Reactor Livery SVG" width="110" />
</p>

<table>
  <thead>
    <tr>
      <th align="center">GIF / SVG</th>
      <th align="left">Category</th>
      <th align="left">Cosmetic Item</th>
      <th align="center">Cost / Swatch</th>
      <th align="left">Visual Effect in 3D Engine</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="center"><img src="./src/assets/gif/omnitrix.gif" alt="Classic Omni Green GIF" width="32" height="32" /></td>
      <td><strong>Omnitrix Suit Skins</strong></td>
      <td><strong>Classic Omni Green</strong> (<code>skin_classic</code>)</td>
      <td align="center"><strong>Free</strong><br /><code>#4ade80</code></td>
      <td>Standard Bellwood green Omnitrix dial &amp; suit trim</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/xlr8.gif" alt="Galvan Titanium GIF" width="32" height="32" /></td>
      <td><strong>Omnitrix Suit Skins</strong></td>
      <td><strong>Galvan Titanium</strong> (<code>skin_galvan_silver</code>)</td>
      <td align="center"><strong><code>180</code> Orbs</strong><br /><code>#38bdf8</code></td>
      <td>Polished Azmuth prototype cyan-silver dial finish</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/heatblast.gif" alt="Albedo Crimson GIF" width="32" height="32" /></td>
      <td><strong>Omnitrix Suit Skins</strong></td>
      <td><strong>Albedo Crimson</strong> (<code>skin_albedo_crimson</code>)</td>
      <td align="center"><strong><code>320</code> Orbs</strong><br /><code>#f43f5e</code></td>
      <td>Ultimatrix red overdrive core &amp; scarlet visor trim</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/badge.gif" alt="Magister Gold GIF" width="32" height="32" /></td>
      <td><strong>Omnitrix Suit Skins</strong></td>
      <td><strong>Magister Gold</strong> (<code>skin_plumber_gold</code>)</td>
      <td align="center"><strong><code>450</code> Orbs</strong><br /><code>#facc15</code></td>
      <td>Elite Plumber Commander gold trim &amp; amber watch glow</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/orb.gif" alt="Omni Neon Trail GIF" width="32" height="32" /></td>
      <td><strong>Sprint Particle Trails</strong></td>
      <td><strong>Omni Neon Trail</strong> (<code>trail_omni_green</code>)</td>
      <td align="center"><strong>Free</strong><br /><code>#65ff2e</code></td>
      <td>Signature green Omnitrix sprint sparks</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/speed.gif" alt="Kineceleran Arc GIF" width="32" height="32" /></td>
      <td><strong>Sprint Particle Trails</strong></td>
      <td><strong>Kineceleran Arc</strong> (<code>trail_plasma_blue</code>)</td>
      <td align="center"><strong><code>140</code> Orbs</strong><br /><code>#22d3ee</code></td>
      <td>High-voltage electric cyan speed bursts</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/heatblast.gif" alt="Pyronite Ember GIF" width="32" height="32" /></td>
      <td><strong>Sprint Particle Trails</strong></td>
      <td><strong>Pyronite Ember</strong> (<code>trail_hellfire_orange</code>)</td>
      <td align="center"><strong><code>220</code> Orbs</strong><br /><code>#f97316</code></td>
      <td>Blazing magma ember wake behind your boots</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/sparkle.gif" alt="Null Void Prism GIF" width="32" height="32" /></td>
      <td><strong>Sprint Particle Trails</strong></td>
      <td><strong>Null Void Prism</strong> (<code>trail_void_violet</code>)</td>
      <td align="center"><strong><code>300</code> Orbs</strong><br /><code>#c084fc</code></td>
      <td>Ectonurite violet dimensional particle trail</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/svg/subway-train-side.svg" alt="Bellwood Transit SVG" width="96" /></td>
      <td><strong>Express Train Liveries</strong></td>
      <td><strong>Bellwood Transit</strong> (<code>train_standard</code>)</td>
      <td align="center"><strong>Free</strong><br /><code>#64748b</code></td>
      <td>Original Bellwood Central metallic subway livery</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/svg/plumber-train-side.svg" alt="Plumber Express Red SVG" width="96" /></td>
      <td><strong>Express Train Liveries</strong></td>
      <td><strong>Plumber Express Red</strong> (<code>train_plumber_red</code>)</td>
      <td align="center"><strong><code>200</code> Orbs</strong><br /><code>#dc2626</code></td>
      <td>Armored crimson transit fleet paint scheme</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/svg/galvan-train-side.svg" alt="Galvan Prime Cobalt SVG" width="96" /></td>
      <td><strong>Express Train Liveries</strong></td>
      <td><strong>Galvan Prime Cobalt</strong> (<code>train_galvan_cobalt</code>)</td>
      <td align="center"><strong><code>280</code> Orbs</strong><br /><code>#2563eb</code></td>
      <td>Sleek sapphire cyber-bullet rail livery</td>
    </tr>
    <tr>
      <td align="center">
        <img src="./src/assets/svg/rust-tanker-side.svg" alt="Golden Line 10 SVG" width="84" />
        <img src="./src/assets/gif/trophy.gif" alt="Golden Championship GIF" width="24" height="24" />
      </td>
      <td><strong>Express Train Liveries</strong></td>
      <td><strong>Golden Line 10</strong> (<code>train_gold_express</code>)</td>
      <td align="center"><strong><code>400</code> Orbs</strong><br /><code>#eab308</code></td>
      <td>Championship gold-plated express commuter cars</td>
    </tr>
  </tbody>
</table>

---

## 3D Express Fleet, 4 Rotating Bosses, SVGs & Texture Pipeline

### Brand Logo & Standalone Vector SVGs (`public/` & `src/assets/svg/`)

- **Redesigned Octagonal Kinetic Omnitrix Logo**: Features a chamfered gunmetal-titanium octagonal housing (`public/icon.svg`), precision calibration hex bolts, cyber-circuit hourglass wings with a center lock diamond, and a matching athletic speed-plate title lockup (`Ben10TitleLockup` & `OmnitrixEmblemSvg` in `src/components/SvgIcons.tsx`, plus animated rotation/pulse in `AnimatedIcon.tsx`).
- **All standalone SVGs are zero-404 local assets** (`22` SVG files in `src/assets/svg/` + `public/icon.svg`). Core 3D texture `.svg` files are rasterized asynchronously via `urlToCanvasTexture()` (`THREE.SRGBColorSpace`, up to `8x` anisotropy) straight onto Three.js meshes, while hero, zone, boss, and schematic SVGs enrich documentation and modals:

| Preview | File Path | Resolution / Role |
| :---: | :--- | :--- |
| <img src="./public/icon.svg" alt="Omnitrix Vector Icon" width="76" height="76" /> | `public/icon.svg` | Redesigned octagonal Omnitrix browser favicon, PWA vector icon &amp; brand crest |
| <img src="./src/assets/svg/subway-station-sign.svg" alt="Bellwood Central Station Signboard" width="280" /> | `src/assets/svg/subway-station-sign.svg` | Hanging overhead platform signboard inside the Bellwood Central waiting station |
| <img src="./src/assets/svg/subway-train-front.svg" alt="Line 10 Express Front Cab" width="128" /> | `src/assets/svg/subway-train-front.svg` | Front &amp; rear illuminated cab textures on `metro_classic` commuter cars |
| <img src="./src/assets/svg/subway-train-side.svg" alt="Bellwood Subway 10 Side Livery" width="260" /> | `src/assets/svg/subway-train-side.svg` | Brushed steel body, tinted passenger windows, sliding doors &amp; Line 10 livery |

### 4 Distinct 3D Express Train Classes (`TRAIN_VARIANTS`)

Pooled `10.56m` trains (`halfZ = 5.28`, `carSpacing = 10.65m`) spawn dynamically with flat `y = 3.04m` walkable rooftops for multi-car sprints and side-by-side roof transfers:

<table>
  <thead>
    <tr>
      <th align="center">SVG / GIF Preview</th>
      <th align="left">Variant ID &amp; Express Class</th>
      <th align="left">Visual &amp; Structural Rig (<code>worldBuilder.ts</code>)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="center">
        <img src="./src/assets/svg/subway-train-side.svg" alt="Metro Classic Side SVG" width="124" />&nbsp;
        <img src="./src/assets/svg/subway-train-front.svg" alt="Metro Classic Front SVG" width="42" />
      </td>
      <td><code>metro_classic</code><br /><strong>Metro Classic 10</strong></td>
      <td>Brushed steel Bellwood commuter car, <code>subway-train-front.svg</code> / <code>subway-train-side.svg</code> livery, roof AC pods &amp; bogies.</td>
    </tr>
    <tr>
      <td align="center">
        <img src="./src/assets/svg/galvan-train-side.svg" alt="Galvan Prime Maglev Bullet SVG" width="124" />&nbsp;
        <img src="./src/assets/gif/speed.gif" alt="Maglev Speed GIF" width="32" height="32" />
      </td>
      <td><code>galvan_bullet</code><br /><strong>Galvan Prime Maglev Bullet</strong></td>
      <td>Aerodynamic tapered dual noses, glowing cyan maglev induction pods &amp; twin plasma stabilizer fins (<code>GALVAN_TRAIN_*_SVG</code>).</td>
    </tr>
    <tr>
      <td align="center">
        <img src="./src/assets/svg/plumber-train-side.svg" alt="Plumber Armored Cargo Freight SVG" width="124" />&nbsp;
        <img src="./src/assets/gif/shield.gif" alt="Plumber Armor GIF" width="32" height="32" />
      </td>
      <td><code>plumber_cargo</code><br /><strong>Plumber Armored Cargo Freight</strong></td>
      <td>Heavy exoskeletal hull ribs, side-mounted pressurized plasma canisters &amp; armored corner sensor pods (<code>PLUMBER_TRAIN_*_SVG</code>).</td>
    </tr>
    <tr>
      <td align="center">
        <img src="./src/assets/svg/rust-tanker-side.svg" alt="Sector 10 Reactor Tanker SVG" width="124" />&nbsp;
        <img src="./src/assets/gif/surge.gif" alt="Reactor Surge GIF" width="32" height="32" />
      </td>
      <td><code>rust_tanker</code><br /><strong>Sector 10 Reactor Tanker</strong></td>
      <td>Industrial flatbed carrier, central cylindrical reactor drum, glowing coolant pipes, handrails &amp; amber beacons (<code>RUST_TANKER_*_SVG</code>).</td>
    </tr>
  </tbody>
</table>

### 4 Rotating Boss Encounters (`1,500m` Intervals)

Every `1,500m` (outside active Orb Rush), a boss deploys overhead (`createSentryBossRig` in `worldBuilder.ts`) and fires **`3` telegraphed laser salvos** (`0.8s` warning &rarr; `0.6s` beam &rarr; `0.45s` cooldown), always guaranteeing **at least `1` safe lane**. Surviving pays **`+500` base pts &amp; `+25` Orb Coins**:

<p align="center">
  <img src="./src/assets/svg/boss-sentry.svg" alt="Sentry Drone SVG" width="52" height="52" title="1. Sentry Drone" />&nbsp;&nbsp;
  <img src="./src/assets/svg/boss-vilgax.svg" alt="Vilgax Dreadnought SVG" width="52" height="52" title="2. Vilgax Dreadnought" />&nbsp;&nbsp;
  <img src="./src/assets/svg/boss-kevin11.svg" alt="Kevin 11 Amalgam SVG" width="52" height="52" title="3. Kevin 11 Amalgam" />&nbsp;&nbsp;
  <img src="./src/assets/svg/boss-hex.svg" alt="Hex Arcane SVG" width="52" height="52" title="4. Hex Arcane" />&nbsp;&nbsp;
  <img src="./src/assets/gif/surge.gif" alt="Boss Alert Surge GIF" width="44" height="44" title="Boss Telegraph" />&nbsp;
  <img src="./src/assets/gif/smash.gif" alt="Boss Smash GIF" width="44" height="44" title="Heavy Barrage" />&nbsp;
  <img src="./src/assets/gif/trophy.gif" alt="Boss Bounty GIF" width="44" height="44" title="+500 pts +25 Orbs" />
</p>

<table>
  <thead>
    <tr>
      <th align="center">SVG + GIF</th>
      <th align="center">Order</th>
      <th align="left">Boss Name (<code>BossKind</code>)</th>
      <th align="center">Accent</th>
      <th align="left">Telegraph &amp; Weapon Pattern</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="center">
        <img src="./src/assets/svg/boss-sentry.svg" alt="Sentry Drone SVG" width="44" height="44" />
        <img src="./src/assets/gif/surge.gif" alt="Sentry Laser GIF" width="24" height="24" />
      </td>
      <td align="center"><strong>1</strong></td>
      <td><strong>SENTRY DRONE</strong> (<code>sentry</code>)</td>
      <td align="center"><code>#ef4444</code></td>
      <td>Aerial orbital security rig sweeping locked rail targeting beams</td>
    </tr>
    <tr>
      <td align="center">
        <img src="./src/assets/svg/boss-vilgax.svg" alt="Vilgax Dreadnought SVG" width="44" height="44" />
        <img src="./src/assets/gif/smash.gif" alt="Vilgax Barrage GIF" width="24" height="24" />
      </td>
      <td align="center"><strong>2</strong></td>
      <td><strong>VILGAX DREADNOUGHT</strong> (<code>vilgax</code>)</td>
      <td align="center"><code>#f97316</code></td>
      <td>Warlord heavy gunship barrage across multi-lane rail corridors</td>
    </tr>
    <tr>
      <td align="center">
        <img src="./src/assets/svg/boss-kevin11.svg" alt="Kevin 11 Amalgam SVG" width="44" height="44" />
        <img src="./src/assets/gif/sparkle.gif" alt="Amalgam Surge GIF" width="24" height="24" />
      </td>
      <td align="center"><strong>3</strong></td>
      <td><strong>KEVIN 11 AMALGAM</strong> (<code>kevin11</code>)</td>
      <td align="center"><code>#a855f7</code></td>
      <td>Amalgamated mutant energy surges locking dual tracks</td>
    </tr>
    <tr>
      <td align="center">
        <img src="./src/assets/svg/boss-hex.svg" alt="Hex Arcane SVG" width="44" height="44" />
        <img src="./src/assets/gif/trophy.gif" alt="Hex Bounty GIF" width="24" height="24" />
      </td>
      <td align="center"><strong>4</strong></td>
      <td><strong>HEX ARCANE</strong> (<code>hex</code>)</td>
      <td align="center"><code>#e879f9</code></td>
      <td>Mystic mana sigil arrays raining crimson-violet arcane beams</td>
    </tr>
  </tbody>
</table>

### 12 Inline Vector SVGs & React SVG Components

- **12 Inline 3D Mesh SVG Textures (`src/game/svgAssets.ts`)**: `OMNITRIX_SVG`, `BEN_FACE_SVG`, `JACKET_10_SVG`, `HAZARD_BARRIER_SVG`, `HOVER_TRAIN_SVG`, `DRONE_CREST_SVG`, `GALVAN_TRAIN_SIDE_SVG`, `GALVAN_TRAIN_FRONT_SVG`, `PLUMBER_TRAIN_SIDE_SVG`, `PLUMBER_TRAIN_FRONT_SVG`, `RUST_TANKER_SIDE_SVG`, and `RUST_TANKER_FRONT_SVG` — rasterized cleanly with `svgToCanvasTexture()`.
- **Custom React UI SVGs (`src/components/SvgIcons.tsx`)**: Extruded metallic `Ben10TitleLockup` SVG hero logo, `OmnitrixEmblemSvg` crest, `DailyChallengeSvg`, `CosmeticsPaletteSvg`, and `HeroAvatarIcon` (`HeroPortraitSvg` for Stinkfly, Ghostfreak, Upgrade &amp; Wildmutt, also exported as standalone SVGs in `src/assets/svg/hero-*.svg`).

---

## Deep Gameplay Systems, 3D Slide Choreography, Style Tricks & Daily Runs

- **Orb Rush (`1,000m`)**: Every `1,000m`, upcoming obstacles clear cleanly ahead of the player for a **`5.0s`** unobstructed 3-lane sky/ground **Orb Rush** stream (`4.5m` row spacing).
- **Non-Blocking Play HUD**: Pickup and event alerts render as slim, translucent single-line chips tucked high in the upper sky well above the track horizon on mobile and integrated into the top-center bar on tablet/desktop (`0px` track obstruction), keeping oncoming trains and the runner completely clear.
- **Upgraded Form-Specific 3D Slide Choreography & Ground-Skid VFX (`characterModels.ts`)**:
  - **3-Stage Slide Curve + `slideRig` Plasma Ground Streaks**: Every ground slide fires an instant low-crouch snap-in, dynamic lean carve, dual glowing ground-skid plasma streaks, shockwave crescent skid wake, and continuous spark embers without clipping into rails or train roofs (`slideCamDip` + subtle turbo FOV boost).
  - **Form-Tailored Slide Postures**: **Ben / Diamondhead / Heatblast / Four Arms / Upgrade** execute a tilted pro baseball power-slide; **XLR8** drops into a sideways speed-skate drift on wheel-feet; **Wildmutt** holds a quadrupedal predator pounce-skim; **Stinkfly** tucks wings into a low-altitude jet skim; **Ghostfreak** phases into an undulating shadow glide; and any **Galvan Hoverboard** rider locks flush onto the floating deck in a dramatic **Limbo-Carve** stance.
  - **Aerial Fast-Fall Dive**: Swiping down mid-air curls the hero into a tucked meteor air-dive slam (`fastFallActive`) that converts smoothly into a high-impact landing absorb or instant ground slide.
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
- **40 Choreographed 3D Death Animations (`10` Causes × `4` Variants Each) &amp; KO Halo (`characterModels.ts`)**:
  - Dedicated multi-stage impact physics, Dutch-roll crash camera arcs, and cause-tinted shockwaves for `hover_train`, `moving_train`, `low_barrier`, `laser_gate`, `drone`, `rail_gap`, `boss_laser`, `saw_blade`, `spike_pit`, and `shock_pylon` — each randomly rolling across **`4` distinct variants (`0–3`)** paired with `45–85ms` hitstop, Omnitrix red timeout strobing, and an orbiting **3D KO Dizzy Stars Halo**.
- **Second-Chance Revives**: Up to `3` revives per run (`50 -> 100 -> 200` Orb Coins) during a `5.0s` prompt, clearing `40m` ahead, slowing pace (`0.85x` for `2.0s`), and granting `2.5s` invulnerability.
- **Daily Seeded Challenge Mode**: Launch a daily challenge run (`DAILY · YYYY-MM-DD`) backed by deterministic `hashSeed` + `Mulberry32` PRNG so every player faces the identical wave layout, moving trains, and Mystery Box sequence for that calendar day, tracked in a separate **Daily Challenge** leaderboard tab.

---

## 5 Cycling Atmosphere Zones & 14 Fair Wave Patterns (`P0`–`P13`)

### 5 Cycling Environment Zones (`500m` Intervals)

Smooth `2.0s` sky, fog, hemisphere/key lighting, building facade, roof, and track accent interpolation (`ZONE_PALETTES` in `src/game/RunnerEngine.ts`) paired with pooled dynamic rain/storm weather effects (`WeatherPool`):

<p align="center">
  <img src="./src/assets/svg/zone-bellwood.svg" alt="Zone 1 Bellwood Central SVG" width="116" title="Zone 1: Bellwood Central" />&nbsp;
  <img src="./src/assets/svg/zone-neon.svg" alt="Zone 2 Neon Industrial SVG" width="116" title="Zone 2: Neon Industrial" />&nbsp;
  <img src="./src/assets/svg/zone-sunset.svg" alt="Zone 3 Sunset Overpass SVG" width="116" title="Zone 3: Sunset Overpass" />&nbsp;
  <img src="./src/assets/svg/zone-night.svg" alt="Zone 4 Night Tunnel SVG" width="116" title="Zone 4: Night Tunnel" />&nbsp;
  <img src="./src/assets/svg/zone-storm.svg" alt="Zone 5 Storm Sector SVG" width="116" title="Zone 5: Storm Sector" />
</p>

<table>
  <thead>
    <tr>
      <th align="center">Zone SVG &amp; GIF</th>
      <th align="left">Zone</th>
      <th align="center">Interval</th>
      <th align="center">Sky / Fog Hex</th>
      <th align="left">Accent Glow (Standard)</th>
      <th align="left">Colorblind Track Glow</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="center">
        <img src="./src/assets/svg/zone-bellwood.svg" alt="Bellwood Central SVG" width="84" />
        <img src="./src/assets/gif/omnitrix.gif" alt="Omnitrix Glow GIF" width="24" height="24" />
      </td>
      <td><strong>Zone 1 · Bellwood Central</strong></td>
      <td align="center"><code>0m</code> (Cycles)</td>
      <td align="center"><code>#0b1623</code></td>
      <td><code>#65ff2e</code> Neon Omnitrix</td>
      <td><code>#38bdf8</code> High-Contrast Sky</td>
    </tr>
    <tr>
      <td align="center">
        <img src="./src/assets/svg/zone-neon.svg" alt="Neon Industrial SVG" width="84" />
        <img src="./src/assets/gif/speed.gif" alt="Electric Cyan GIF" width="24" height="24" />
      </td>
      <td><strong>Zone 2 · Neon Industrial</strong></td>
      <td align="center"><code>+500m</code></td>
      <td align="center"><code>#160d29</code></td>
      <td><code>#38bdf8</code> Electric Cyan</td>
      <td><code>#38bdf8</code> High-Contrast Sky</td>
    </tr>
    <tr>
      <td align="center">
        <img src="./src/assets/svg/zone-sunset.svg" alt="Sunset Overpass SVG" width="84" />
        <img src="./src/assets/gif/heatblast.gif" alt="Solar Amber GIF" width="24" height="24" />
      </td>
      <td><strong>Zone 3 · Sunset Overpass</strong></td>
      <td align="center"><code>+1000m</code></td>
      <td align="center"><code>#2a141c</code></td>
      <td><code>#facc15</code> Solar Amber</td>
      <td><code>#38bdf8</code> High-Contrast Sky</td>
    </tr>
    <tr>
      <td align="center">
        <img src="./src/assets/svg/zone-night.svg" alt="Night Tunnel SVG" width="84" />
        <img src="./src/assets/gif/magnet.gif" alt="Emerald Tunnel GIF" width="24" height="24" />
      </td>
      <td><strong>Zone 4 · Night Tunnel</strong></td>
      <td align="center"><code>+1500m</code></td>
      <td align="center"><code>#040714</code></td>
      <td><code>#34d399</code> Emerald Tunnel</td>
      <td><code>#38bdf8</code> High-Contrast Sky</td>
    </tr>
    <tr>
      <td align="center">
        <img src="./src/assets/svg/zone-storm.svg" alt="Storm Sector SVG" width="84" />
        <img src="./src/assets/gif/surge.gif" alt="Storm Rain GIF" width="24" height="24" />
      </td>
      <td><strong>Zone 5 · Storm Sector</strong></td>
      <td align="center"><code>+2000m</code></td>
      <td align="center"><code>#0a1926</code></td>
      <td><code>#38bdf8</code> Storm Cyan + Rain</td>
      <td><code>#38bdf8</code> High-Contrast Sky</td>
    </tr>
  </tbody>
</table>

### 14 Deterministic Wave Patterns (`P0`–`P13` in `waveGenerator.ts`)

Every wave uses unbiased Fisher–Yates lane shuffling (`shuffleLanesInto`), anti-repeat memory (`lastPatternA` / `lastPatternB`), speed-scaled corridor gaps (`>= 25m`), and runtime anti-clipping clamping so express trains never overtake stationary cars ahead in the same lane:

<p align="center">
  <img src="./src/assets/svg/wave-patterns-diagram.svg" alt="3-Lane Procedural Fairness Schematic (P0-P13)" width="88%" />
</p>

<table>
  <thead>
    <tr>
      <th align="center">GIF / SVG</th>
      <th align="center">Pattern</th>
      <th align="center">Distance Tier</th>
      <th align="left">Layout &amp; Obstacle Design</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="center"><img src="./src/assets/gif/jump_shoes.gif" alt="P0 Jump Barrier GIF" width="28" height="28" /></td>
      <td align="center"><code>P0</code></td>
      <td align="center"><code>0–199m</code></td>
      <td>Single Low Barrier + jump orb + open-lane 4-orb trail</td>
    </tr>
    <tr>
      <td align="center">
        <img src="./src/assets/svg/subway-train-side.svg" alt="P1 Rooftop Sprint SVG" width="64" />
        <img src="./src/assets/gif/orb.gif" alt="Rooftop Orbs GIF" width="22" height="22" />
      </td>
      <td align="center"><code>P1</code></td>
      <td align="center">All (<code>2</code>-car at <code>140m+</code>)</td>
      <td>Climbable Ramp flush with Hover-Train nose + multi-car rooftop orbs (<code>+</code> side barrier at <code>200m+</code>)</td>
    </tr>
    <tr>
      <td align="center">
        <img src="./src/assets/gif/omnitrix.gif" alt="P2 Core &amp; Power-Up GIF" width="26" height="26" />
        <img src="./src/assets/gif/sparkle.gif" alt="Mystery Box GIF" width="24" height="24" />
      </td>
      <td align="center"><code>P2</code></td>
      <td align="center">All (<code>train</code> at <code>100m+</code>)</td>
      <td>Omnitrix Core / Power-Up / Mystery Box lane + Standing Train &amp; Laser Gate (<code>200m+</code>)</td>
    </tr>
    <tr>
      <td align="center">
        <img src="./src/assets/svg/subway-train-side.svg" alt="P3 Roof Transfer SVG" width="64" />
        <img src="./src/assets/gif/speed.gif" alt="Roof Transfer GIF" width="22" height="22" />
      </td>
      <td align="center"><code>P3</code></td>
      <td align="center"><code>200m+</code> (<code>3</code>-car at <code>500m+</code>)</td>
      <td><strong>Side-by-Side Roof Transfer</strong>: ramp onto Lane A roof, switch sideways onto Lane B multi-car train</td>
    </tr>
    <tr>
      <td align="center">
        <img src="./src/assets/svg/boss-sentry.svg" alt="P4 Hover Drone SVG" width="26" height="26" />
        <img src="./src/assets/gif/shield.gif" alt="Trio Dodge GIF" width="24" height="24" />
      </td>
      <td align="center"><code>P4</code></td>
      <td align="center"><code>200m+</code> (<code>drone</code> at <code>600m+</code>)</td>
      <td><strong>Trio</strong>: Laser Gate (slide) + Low Barrier (jump) + Hover Drone (slide/dodge at <code>600m+</code>)</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/svg/subway-train-front.svg" alt="P5 Train Canyon SVG" width="38" /></td>
      <td align="center"><code>P5</code></td>
      <td align="center"><code>200m+</code> (<code>ramp</code> at <code>300m+</code>)</td>
      <td>Two-lane Standing Train Canyon with <code>1</code> guaranteed clear lane &amp; rooftop climb (<code>300m+</code>)</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/xlr8.gif" alt="P6 Stair Zigzag GIF" width="28" height="28" /></td>
      <td align="center"><code>P6</code></td>
      <td align="center"><code>600m+</code></td>
      <td><strong>Stair Zigzag</strong>: <code>3</code> staggered barrier steps shifting the open lane diagonally</td>
    </tr>
    <tr>
      <td align="center">
        <img src="./src/assets/svg/galvan-train-side.svg" alt="P7 Express Train SVG" width="64" />
        <img src="./src/assets/gif/speed.gif" alt="Closing Speed GIF" width="22" height="22" />
      </td>
      <td align="center"><code>P7</code></td>
      <td align="center"><code>200m+</code> (<code>MOVING_TRAIN_MIN_DIST</code>)</td>
      <td><strong>Running Express Train</strong> (<code>+14.0 m/s</code> closing speed) + Standing Train / Ramp + clear lane</td>
    </tr>
    <tr>
      <td align="center">
        <img src="./src/assets/gif/headstart.gif" alt="P8 Hover Jump GIF" width="24" height="24" />
        <img src="./src/assets/gif/jump_shoes.gif" alt="Rail Gap Leap GIF" width="24" height="24" />
      </td>
      <td align="center"><code>P8</code></td>
      <td align="center"><code>200m+</code> (<code>2</code> gaps at <code>600m+</code>)</td>
      <td><strong>Missing Rail Gap</strong> track pit (<code>halfZ = 1.55m</code>) with hover-jump orb &amp; solid escape lane</td>
    </tr>
    <tr>
      <td align="center">
        <img src="./src/assets/svg/plumber-train-side.svg" alt="P9 Yard Express SVG" width="64" />
        <img src="./src/assets/gif/orb.gif" alt="Yard Orbs GIF" width="22" height="22" />
      </td>
      <td align="center"><code>P9</code></td>
      <td align="center">All (<code>3</code>-car at <code>450m+</code>)</td>
      <td><strong>Station Yard Express</strong>: Ramp &rarr; <code>2</code>–<code>3</code> car roof run alongside flanking trains &amp; open orb lane</td>
    </tr>
    <tr>
      <td align="center">
        <img src="./src/assets/svg/rust-tanker-side.svg" alt="P10 Dual Express SVG" width="64" />
        <img src="./src/assets/gif/surge.gif" alt="Dual Express Hazard GIF" width="22" height="22" />
      </td>
      <td align="center"><code>P10</code></td>
      <td align="center"><code>450m+</code> (<code>2x</code> weight <code>1200m+</code>)</td>
      <td><strong>Dual Running Express Trains</strong> staggered across 2 lanes with <code>1</code> guaranteed safe corridor</td>
    </tr>
    <tr>
      <td align="center">
        <img src="./src/assets/gif/laser_blaster.gif" alt="P11 Plasma Saw Gauntlet GIF" width="26" height="26" />
        <img src="./src/assets/gif/jump_shoes.gif" alt="Saw Leap GIF" width="22" height="22" />
      </td>
      <td align="center"><code>P11</code></td>
      <td align="center"><code>100m+</code> (dual at <code>260m+</code>)</td>
      <td><strong>Plasma Saw Blade Gauntlet</strong>: spinning ground saw discs (`y = 2.3m` arc orbs) paired with a barrier/second saw &amp; open orb lane</td>
    </tr>
    <tr>
      <td align="center">
        <img src="./src/assets/gif/hoverboard.gif" alt="P12 Cryo Spike Pit GIF" width="26" height="26" />
        <img src="./src/assets/gif/shield.gif" alt="Laser Gate Combo GIF" width="22" height="22" />
      </td>
      <td align="center"><code>P12</code></td>
      <td align="center"><code>200m+</code></td>
      <td><strong>Cryo Spike Pit + Laser Gate Combo</strong>: jumpable/hoverboard-glidable cryo spike trench + low laser gate + clear lane</td>
    </tr>
    <tr>
      <td align="center">
        <img src="./src/assets/gif/time_slow.gif" alt="P13 Tesla Shock Pylon GIF" width="26" height="26" />
        <img src="./src/assets/gif/surge.gif" alt="High Voltage Pylon GIF" width="22" height="22" />
      </td>
      <td align="center"><code>P13</code></td>
      <td align="center"><code>450m+</code> (dual at <code>550m+</code>)</td>
      <td><strong>Tesla Shock Pylon Corridor</strong>: tall high-voltage plasma arc pillars flanking a guaranteed safe orb corridor</td>
    </tr>
  </tbody>
</table>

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

<p align="center">
  <img src="./src/assets/svg/controls-hud-diagram.svg" alt="Keyboard, Mobile Swipe &amp; 3D Lobby Controls Diagram" width="88%" />
</p>

<p align="center">
  <img src="./src/assets/svg/subway-station-sign.svg" alt="Bellwood Central Station Sign SVG" width="220" align="absmiddle" />&nbsp;&nbsp;
  <img src="./src/assets/gif/speed.gif" alt="Lane Switch GIF" width="34" height="34" align="absmiddle" />&nbsp;
  <img src="./src/assets/gif/jump_shoes.gif" alt="Jump &amp; Double Jump GIF" width="34" height="34" align="absmiddle" />&nbsp;
  <img src="./src/assets/gif/smash.gif" alt="Slide Fast-Fall GIF" width="34" height="34" align="absmiddle" />&nbsp;
  <img src="./src/assets/gif/surge.gif" alt="Omnitrix Surge GIF" width="34" height="34" align="absmiddle" />&nbsp;
  <img src="./src/assets/gif/settings.gif" alt="Pause &amp; Settings GIF" width="34" height="34" align="absmiddle" />&nbsp;
  <img src="./src/assets/gif/ben.gif" alt="3D Hero Pose GIF" width="34" height="34" align="absmiddle" />&nbsp;
  <img src="./src/assets/gif/sparkle.gif" alt="Debug Overlay GIF" width="34" height="34" align="absmiddle" />
</p>

<table>
  <thead>
    <tr>
      <th align="center">GIF / SVG</th>
      <th align="left">Action</th>
      <th align="left">Touch / On-Screen</th>
      <th align="left">Keyboard / Mouse</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="center"><img src="./src/assets/gif/speed.gif" alt="Switch Lane GIF" width="28" height="28" /></td>
      <td><strong>Switch Left / Right</strong></td>
      <td>Swipe Left/Right, Split Arrows, or One-Hand Thumb Pad</td>
      <td><code>←</code> / <code>→</code> or <code>A</code> / <code>D</code></td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/jump_shoes.gif" alt="Jump &amp; Glide GIF" width="28" height="28" /></td>
      <td><strong>Jump / Double-Jump / Glide</strong></td>
      <td>Swipe Up or <code>↑</code> Touch Arrow (tap again in mid-air with Jump Shoes / Stinkfly)</td>
      <td><code>↑</code>, <code>W</code>, or <code>Space</code></td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/smash.gif" alt="Slide Fast-Fall GIF" width="28" height="28" /></td>
      <td><strong>Slide / Fast-Fall</strong></td>
      <td>Swipe Down or <code>↓</code> Touch Arrow</td>
      <td><code>↓</code> or <code>S</code></td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/surge.gif" alt="Omnitrix Surge GIF" width="28" height="28" /></td>
      <td><strong>Omnitrix Surge (<code>100%</code> Charge)</strong></td>
      <td>Tap HUD <code>SURGE [E]</code> Button</td>
      <td><code>E</code> or <code>Shift</code></td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/settings.gif" alt="Pause Resume GIF" width="28" height="28" /></td>
      <td><strong>Pause / Resume</strong></td>
      <td>Top-Right Pause Button</td>
      <td><code>Esc</code> or <code>P</code></td>
    </tr>
    <tr>
      <td align="center">
        <img src="./src/assets/gif/ben.gif" alt="Hero Preview GIF" width="24" height="24" />
        <img src="./src/assets/svg/subway-station-sign.svg" alt="Station Lobby Sign SVG" width="48" />
      </td>
      <td><strong>Station Hero Preview</strong></td>
      <td>Drag Hero to Rotate · Tap Hero for Pose</td>
      <td>Click + Drag / Tap Hero</td>
    </tr>
    <tr>
      <td align="center"><img src="./src/assets/gif/sparkle.gif" alt="Perf Overlay GIF" width="28" height="28" /></td>
      <td><strong>Perf Overlay (Dev/QA)</strong></td>
      <td>Append <code>?debug=1</code> to URL</td>
      <td>Shows FPS, Frame Time, Quality, DPR, Draw Calls &amp; Triangles</td>
    </tr>
  </tbody>
</table>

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

### Automated Test Suites (`65` Tests Across `6` Vitest Suites)

- `src/game/__tests__/runnerEngine.test.ts` (**31 tests**) — Ghostfreak expiry &amp; Glitch Shift `0.75s` invulnerability grace, permanent Ghostfreak phase burst/cooldown, countdown guard on `finishAndRecordRun()`, `Time Slow` / `Hoverboard` / `Laser Blaster` power-up logic, and revive accounting.
- `src/game/__tests__/progression.test.ts` (**21 tests**) — Legacy schema v1–v7 migrations, XP level-up payouts, hero/cosmetic unlocks, Lv.1–5 upgrade paths (all 8 power-ups), Welcome Pack, daily streak reset logic, seeded mission scaling, and two-tab checkpoint `tabId`/`runId` deduplication.
- `src/game/__tests__/audio.test.ts` (**4 tests**) — Non-DOM music context safety, async `AudioContext.resume()` unlock sequencing &amp; primer cleanup, layered SFX synth accents, and instant HTMLAudio pool mute/pause enforcement.
- `src/game/__tests__/waveGenerator.test.ts` (**3 tests**) — Deterministic `hashSeed` / `Mulberry32` reproducibility and pattern generation constraints across `P0–P13` distance tiers.
- `src/game/__tests__/leaderboard.test.ts` (**3 tests**) — Local leaderboard ranking, standard vs. daily challenge filtering, and top-entry capping.
- `src/game/__tests__/deathAnimations.test.ts` (**3 tests**) — All `10` obstacle death causes × `4` choreographed variants (`40` sequences) plus form-specific 3D slide rigs &amp; Hoverboard limbo-carve postures.
- `scripts/sim-waves.mjs` — Executes **`2,000` full simulated runs × `7` distance checkpoints (`14,000` waves)** verifying zero impossible 3-lane train walls, zero `rail_gap` + overhead combos, zero Z overlaps, and zero colliding pickups across `P0–P13`.

### Manual QA Checklist

- [ ] **Station Lobby**: Lobby UI renders before/during Three.js boot, hero drag-rotate &amp; tap pose work, Daily Reward / Welcome Drops grant Orbs, Loadout drawer shows Hero 4-bar stats &amp; arms Boosters without deducting them if countdown is canceled.
- [ ] **Station Badges &amp; Missions**: All 12 Station Badges display animated GIFs, smooth progress bars, and pulsing ready-to-claim glows; Daily Missions update accurately after runs.
- [ ] **Controls &amp; Accessibility**: Swipe, Split Arrows, One-Hand Left/Right Thumb pads all respond cleanly (`>= 44px` hit targets); `Tab` / `Shift+Tab` and `Esc` trap &amp; close every modal; Colorblind mode switches red/green hazards &amp; orbs to Blue/Orange + `▲`/`●` badges.
- [ ] **Core Gameplay**: Notifications stay compact in the upper sky without blocking the runner; Moving Train triggers `EXPRESS [L|C|R]` alert + horn (`200m+`), Rail Gaps &amp; Cryo Spike Pits can be jumped/shielded/hoverboarded, Jump Shoes grant Super-Leap + Double Jump, Ground Slides deploy plasma skid trails, Bosses rotate at `1500m+` with `>= 1` safe lane, Near-Miss `"CLOSE! +50"` and Style Trick callouts appear, Side-graze triggers dizzy bounce, Revive prompt deducts `50 -> 100 -> 200`.
- [ ] **Death Animations**: All 10 crash causes (`hover_train`, `moving_train`, `low_barrier`, `laser_gate`, `drone`, `rail_gap`, `boss_laser`, `saw_blade`, `spike_pit`, `shock_pylon`) play 4 distinct variants each (`40` sequences) with KO dizzy stars above the hero.
- [ ] **Persistence &amp; PWA**: Top-5 Best Runs, Daily Leaderboard, 12 Badges, 9 Heroes, 12 Cosmetics, 8 Lv.1–5 Power-Up Trees, and Missions stay synced across reload and never double-count across tabs; offline mode shows `Offline Mode — Playing from cache`; `?debug=1` shows live FPS/DPR/draw calls.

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
npm test                                              # Run all 65 Vitest unit tests across 6 test suites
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
│   ├── icon.svg                     # Redesigned octagonal kinetic Omnitrix vector emblem
│   ├── og-image.jpg                 # Social OpenGraph preview card (1200x630)
│   ├── robots.txt                   # Search engine crawl directives
│   └── pwa-*.png / apple-touch-icon.png / favicon.ico
└── src/
    ├── App.tsx                      # Station lobby, non-blocking HUD, revive prompt, tutorial & controls
    ├── index.css                    # Tailwind CSS v4 entry & custom animations/sliders
    ├── main.tsx                     # React 19 root mount
    ├── components/
    │   ├── AnimatedIcon.tsx         # GIF + SVG badge/HUD renderer (27 animated icons)
    │   ├── DebugOverlay.tsx         # Optional ?debug=1 FPS, DPR & draw call profiler HUD
    │   ├── PwaStatus.tsx            # Install prompt, iOS guide, update toast & offline banner
    │   ├── StationOverlays.tsx      # Shop (4 tabs), Missions, Animated Badges, Top 5, Welcome Pack, Loadout & Settings
    │   ├── SvgIcons.tsx             # Redesigned React SVG title lockup, emblems & hero avatar icons
    │   └── useAccessibleModal.ts    # Focus trap, focus restore & Escape key handler
    ├── assets/
    │   ├── gif/                     # 27 animated hero, power-up, booster & station badge GIFs
    │   ├── images/                  # Key art & gameplay showcase renders
    │   ├── sfx/                     # 8 pooled MP3 sound effects
    │   └── svg/                     # 22 SVGs: station sign, trains, 4 bosses, 5 zones, 4 heroes & schematics
    └── game/
        ├── RunnerEngine.ts          # Main loop, 5 zones, swept collision, slide camera/sparks, 4 bosses, glitch shifts
        ├── waveGenerator.ts         # Fair wave builder (P0-P13), Mulberry32 PRNG, Express Trains, Traps & Rail Gaps
        ├── characterModels.ts       # All 9 articulated 3D heroes + 8 power-up rigs + slideRig + 10x4 KO death rigs
        ├── worldBuilder.ts          # Station lobby, 4 express train designs, 4 bosses, weather & particle pools
        ├── progression.ts           # Economy, 9 heroes, 8 Lv.1-5 perk trees, 12 cosmetics, 12 badges, missions, two-tab sync
        ├── leaderboard.ts           # LeaderboardProvider interface + LocalLeaderboardProvider (Standard/Daily)
        ├── storage.ts               # Safe localStorage wrapper with in-memory fallback & warning banner
        ├── settings.ts              # Audio, graphics quality, control mode, sensitivity, buffer & colorblind
        ├── materials.ts             # Procedural CanvasTextures, PBR materials & Okabe-Ito colorblind palette
        ├── svgAssets.ts             # 12 inline SVGs & SVG-to-CanvasTexture helpers
        ├── audio.ts                 # Pooled MP3 SFX, horn pitch, mute enforcement & WebAudio dynamic music loops
        └── __tests__/
            ├── audio.test.ts        # Audio unlock, primer cleanup, synth accents & mute enforcement tests
            ├── deathAnimations.test.ts # 10x4 death sequences & form-specific 3D slide choreography tests
            ├── leaderboard.test.ts  # Leaderboard ranking & daily mode filter tests
            ├── progression.test.ts  # Economy, upgrades, migrations & two-tab checkpoint tests
            ├── runnerEngine.test.ts # Engine invuln grace, Ghostfreak cooldown, power-ups & countdown guards
            └── waveGenerator.test.ts# Seeded PRNG & P0-P13 wave fairness constraint tests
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
