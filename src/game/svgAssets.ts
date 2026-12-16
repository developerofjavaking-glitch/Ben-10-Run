import * as THREE from 'three';

/**
 * Crisp custom SVG assets converted into Three.js CanvasTextures (with SRGBColorSpace
 * and max anisotropy) so our 3D Ben 10 character, Omnitrix dial, and obstacles
 * feature genuine cartoon SVG artwork without external URL 404s.
 */

export const OMNITRIX_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
  <defs>
    <radialGradient id="omniGlow" cx="50%" cy="44%" r="56%">
      <stop offset="0%" stop-color="#f7ffe0"/>
      <stop offset="35%" stop-color="#a3ff33"/>
      <stop offset="72%" stop-color="#22c55e"/>
      <stop offset="100%" stop-color="#14532d"/>
    </radialGradient>
    <linearGradient id="omniMetal" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#cbd5e1"/>
      <stop offset="45%" stop-color="#475569"/>
      <stop offset="100%" stop-color="#090f18"/>
    </linearGradient>
    <linearGradient id="omniWing" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#eaff80"/>
      <stop offset="55%" stop-color="#84ff4d"/>
      <stop offset="100%" stop-color="#16a34a"/>
    </linearGradient>
  </defs>
  <circle cx="128" cy="128" r="122" fill="#050a10" stroke="url(#omniMetal)" stroke-width="12"/>
  <circle cx="128" cy="128" r="102" fill="#0b1320" stroke="#334155" stroke-width="4"/>
  <circle cx="128" cy="128" r="92" fill="none" stroke="#65ff2e" stroke-opacity="0.4" stroke-width="2" stroke-dasharray="10 8"/>
  <circle cx="128" cy="128" r="88" fill="url(#omniGlow)"/>
  <polygon points="50,52 206,52 128,128" fill="#060b12" stroke="#020617" stroke-width="3" stroke-linejoin="round"/>
  <polygon points="50,204 206,204 128,128" fill="#060b12" stroke="#020617" stroke-width="3" stroke-linejoin="round"/>
  <polygon points="52,60 124,128 52,196 36,166 36,90" fill="url(#omniWing)" stroke="#060b12" stroke-width="6" stroke-linejoin="round"/>
  <polygon points="204,60 132,128 204,196 220,166 220,90" fill="url(#omniWing)" stroke="#060b12" stroke-width="6" stroke-linejoin="round"/>
  <circle cx="128" cy="22" r="10" fill="#a3ff33" stroke="#060b12" stroke-width="3"/>
  <circle cx="128" cy="234" r="10" fill="#a3ff33" stroke="#060b12" stroke-width="3"/>
  <circle cx="22" cy="128" r="10" fill="#a3ff33" stroke="#060b12" stroke-width="3"/>
  <circle cx="234" cy="128" r="10" fill="#a3ff33" stroke="#060b12" stroke-width="3"/>
  <path d="M62,74 A78,78 0 0 1 188,64" fill="none" stroke="#ffffff" stroke-opacity="0.48" stroke-width="7.5" stroke-linecap="round"/>
</svg>`;

export const BEN_FACE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
  <defs>
    <linearGradient id="skinTone" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#f9d8be"/>
      <stop offset="65%" stop-color="#f0be97"/>
      <stop offset="100%" stop-color="#d99a70"/>
    </linearGradient>
    <linearGradient id="hairGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#78472a"/>
      <stop offset="100%" stop-color="#452412"/>
    </linearGradient>
  </defs>
  <rect width="256" height="256" fill="url(#skinTone)"/>
  <!-- Subtle brow/chin cel shadow -->
  <rect x="0" y="220" width="256" height="36" fill="#c78358" opacity="0.22"/>
  <ellipse cx="52" cy="158" rx="18" ry="10" fill="#e58c6a" opacity="0.26"/>
  <ellipse cx="204" cy="158" rx="18" ry="10" fill="#e58c6a" opacity="0.26"/>
  <!-- Hairline spikes & rim highlight -->
  <path d="M0,0 L256,0 L256,74 L216,54 L182,70 L132,48 L92,70 L48,54 L0,74 Z" fill="url(#hairGrad)"/>
  <path d="M0,66 L48,48 L92,64 L132,42 L182,64 L216,48 L256,66" fill="none" stroke="#2d170b" stroke-width="6" stroke-linejoin="round"/>
  <!-- Confident eyebrows -->
  <path d="M44,91 Q78,74 110,94" fill="none" stroke="#331c0d" stroke-width="11" stroke-linecap="round"/>
  <path d="M146,94 Q178,74 212,91" fill="none" stroke="#331c0d" stroke-width="11" stroke-linecap="round"/>
  <!-- Eyes -->
  <ellipse cx="78" cy="126" rx="23" ry="27" fill="#ffffff" stroke="#1e293b" stroke-width="5.5"/>
  <ellipse cx="178" cy="126" rx="23" ry="27" fill="#ffffff" stroke="#1e293b" stroke-width="5.5"/>
  <!-- Vivid emerald irises & twin catchlights -->
  <circle cx="80" cy="128" r="14.5" fill="#22c55e" stroke="#14532d" stroke-width="2"/>
  <circle cx="176" cy="128" r="14.5" fill="#22c55e" stroke="#14532d" stroke-width="2"/>
  <circle cx="80" cy="128" r="7.5" fill="#090d16"/>
  <circle cx="176" cy="128" r="7.5" fill="#090d16"/>
  <circle cx="87" cy="118" r="5" fill="#ffffff"/>
  <circle cx="183" cy="118" r="5" fill="#ffffff"/>
  <circle cx="74" cy="136" r="2.4" fill="#bbf7d0"/>
  <circle cx="170" cy="136" r="2.4" fill="#bbf7d0"/>
  <!-- Nose -->
  <path d="M124,142 Q134,155 122,162" fill="none" stroke="#b57750" stroke-width="6" stroke-linecap="round"/>
  <!-- Determined heroic grin -->
  <path d="M88,186 Q128,215 172,182" fill="none" stroke="#5b2d1b" stroke-width="8" stroke-linecap="round"/>
  <path d="M100,190 Q130,206 160,187 Z" fill="#ffffff"/>
</svg>`;

export const JACKET_10_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
  <defs>
    <linearGradient id="jacketGreen" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#4ade80"/>
      <stop offset="50%" stop-color="#16a34a"/>
      <stop offset="100%" stop-color="#14532d"/>
    </linearGradient>
    <linearGradient id="stripeWhite" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#e2e8f0"/>
      <stop offset="50%" stop-color="#ffffff"/>
      <stop offset="100%" stop-color="#e2e8f0"/>
    </linearGradient>
  </defs>
  <rect width="256" height="256" fill="url(#jacketGreen)"/>
  <!-- Collar & waist ribbing -->
  <rect x="0" y="0" width="256" height="24" fill="#0f3d20"/>
  <rect x="0" y="230" width="256" height="26" fill="#060a10"/>
  <line x1="0" y1="24" x2="256" y2="24" stroke="#86efac" stroke-opacity="0.35" stroke-width="2"/>
  <!-- Vertical black & white Ben 10 jacket stripe -->
  <rect x="94" y="0" width="68" height="256" fill="url(#stripeWhite)"/>
  <rect x="115" y="0" width="26" height="256" fill="#060b12"/>
  <line x1="94" y1="0" x2="94" y2="256" stroke="#14532d" stroke-width="3.5"/>
  <line x1="162" y1="0" x2="162" y2="256" stroke="#14532d" stroke-width="3.5"/>
  <!-- Number 10 chest emblem -->
  <circle cx="198" cy="78" r="39" fill="#060b12" stroke="#ffffff" stroke-width="5"/>
  <circle cx="198" cy="78" r="32" fill="none" stroke="#84ff4d" stroke-width="2.5"/>
  <text x="198" y="92" text-anchor="middle" font-family="Arial Black, sans-serif" font-weight="900" font-size="38" fill="#84ff4d">10</text>
  <!-- Pocket flaps & stitch seams -->
  <rect x="16" y="158" width="60" height="16" rx="6" fill="#14532d" stroke="#86efac" stroke-opacity="0.45" stroke-width="2"/>
  <rect x="180" y="158" width="60" height="16" rx="6" fill="#14532d" stroke="#86efac" stroke-opacity="0.45" stroke-width="2"/>
</svg>`;

export const HAZARD_BARRIER_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 128">
  <defs>
    <pattern id="stripes" width="56" height="56" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="28" height="56" fill="#facc15"/>
      <rect x="28" width="28" height="56" fill="#090d16"/>
    </pattern>
    <linearGradient id="hazPanel" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1e293b"/>
      <stop offset="100%" stop-color="#050910"/>
    </linearGradient>
  </defs>
  <rect width="512" height="128" fill="#090f18"/>
  <rect x="6" y="6" width="500" height="116" rx="10" fill="url(#stripes)" stroke="#64748b" stroke-width="4"/>
  <rect x="122" y="18" width="268" height="92" rx="12" fill="url(#hazPanel)" stroke="#ef4444" stroke-width="5"/>
  <rect x="130" y="26" width="252" height="76" rx="8" fill="none" stroke="#fca5a5" stroke-opacity="0.25" stroke-width="1.5"/>
  <!-- Warning triangle icon -->
  <polygon points="164,88 186,38 208,88" fill="#ef4444" stroke="#fca5a5" stroke-width="2" stroke-linejoin="round"/>
  <rect x="184" y="54" width="4" height="16" rx="2" fill="#070c14"/>
  <circle cx="186" cy="78" r="2.8" fill="#070c14"/>
  <text x="296" y="75" text-anchor="middle" font-family="Arial Black, sans-serif" font-weight="900" font-size="32" letter-spacing="2.5" fill="#f8fafc">DANGER</text>
  <circle cx="24" cy="24" r="5" fill="#cbd5e1"/>
  <circle cx="488" cy="24" r="5" fill="#cbd5e1"/>
  <circle cx="24" cy="104" r="5" fill="#cbd5e1"/>
  <circle cx="488" cy="104" r="5" fill="#cbd5e1"/>
</svg>`;

export const HOVER_TRAIN_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 256">
  <defs>
    <linearGradient id="htHull" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#475569"/>
      <stop offset="55%" stop-color="#1e293b"/>
      <stop offset="100%" stop-color="#090f18"/>
    </linearGradient>
    <linearGradient id="htWin" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#38bdf8"/>
      <stop offset="100%" stop-color="#0369a1"/>
    </linearGradient>
    <linearGradient id="htStripe" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#16a34a"/>
      <stop offset="50%" stop-color="#84ff4d"/>
      <stop offset="100%" stop-color="#16a34a"/>
    </linearGradient>
  </defs>
  <rect width="512" height="256" fill="url(#htHull)"/>
  <rect x="0" y="182" width="512" height="74" fill="#070c14"/>
  <rect x="0" y="150" width="512" height="28" fill="url(#htStripe)"/>
  <rect x="0" y="142" width="512" height="8" fill="#d9ff66"/>
  <rect x="24" y="34" width="110" height="86" rx="14" fill="url(#htWin)" stroke="#cbd5e1" stroke-width="5"/>
  <rect x="156" y="34" width="110" height="86" rx="14" fill="url(#htWin)" stroke="#cbd5e1" stroke-width="5"/>
  <rect x="288" y="34" width="110" height="86" rx="14" fill="url(#htWin)" stroke="#cbd5e1" stroke-width="5"/>
  <rect x="420" y="34" width="72" height="86" rx="14" fill="url(#htWin)" stroke="#cbd5e1" stroke-width="5"/>
  <polygon points="36,42 74,42 46,112 32,112" fill="#e0f2fe" opacity="0.45"/>
  <polygon points="168,42 206,42 178,112 164,112" fill="#e0f2fe" opacity="0.45"/>
  <polygon points="300,42 338,42 310,112 296,112" fill="#e0f2fe" opacity="0.45"/>
  <circle cx="62" cy="216" r="22" fill="#060b12" stroke="#84ff4d" stroke-width="4"/>
  <text x="62" y="224" text-anchor="middle" font-family="Arial Black, sans-serif" font-weight="900" font-size="22" fill="#84ff4d">10</text>
  <text x="278" y="224" text-anchor="middle" font-family="Arial, sans-serif" font-weight="800" font-size="24" letter-spacing="4" fill="#f1f5f9">BELLWOOD METRO</text>
</svg>`;

export const DRONE_CREST_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
  <defs>
    <linearGradient id="dcChassis" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#3f3f46"/>
      <stop offset="100%" stop-color="#090d16"/>
    </linearGradient>
    <radialGradient id="droneOptic" cx="50%" cy="44%" r="56%">
      <stop offset="0%" stop-color="#fef9c3"/>
      <stop offset="30%" stop-color="#f97316"/>
      <stop offset="68%" stop-color="#dc2626"/>
      <stop offset="100%" stop-color="#450a0a"/>
    </radialGradient>
  </defs>
  <rect width="256" height="256" rx="48" fill="url(#dcChassis)" stroke="#71717a" stroke-width="8"/>
  <circle cx="128" cy="128" r="98" fill="#18181b" stroke="#ef4444" stroke-width="9"/>
  <circle cx="128" cy="128" r="76" fill="none" stroke="#94a3b8" stroke-width="4" stroke-dasharray="16 10"/>
  <circle cx="128" cy="128" r="56" fill="url(#droneOptic)" stroke="#7f1d1d" stroke-width="3"/>
  <circle cx="128" cy="128" r="20" fill="#070a12" stroke="#fca5a5" stroke-width="3.5"/>
  <circle cx="128" cy="128" r="7" fill="#ef4444"/>
  <circle cx="114" cy="112" r="11" fill="#ffffff" opacity="0.88"/>
  <path d="M36,128 L70,128 M186,128 L220,128 M128,36 L128,70 M128,186 L128,220" stroke="#f87171" stroke-width="8" stroke-linecap="round"/>
</svg>`;

export const GALVAN_TRAIN_SIDE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 512">
  <defs>
    <linearGradient id="galvHull" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#e2e8f0"/>
      <stop offset="36%" stop-color="#94a3b8"/>
      <stop offset="40%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#020617"/>
    </linearGradient>
    <linearGradient id="galvGlass" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#67e8f9"/>
      <stop offset="55%" stop-color="#0284c7"/>
      <stop offset="100%" stop-color="#082f49"/>
    </linearGradient>
    <linearGradient id="galvBeam" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#06b6d4"/>
      <stop offset="50%" stop-color="#65ff2e"/>
      <stop offset="100%" stop-color="#06b6d4"/>
    </linearGradient>
  </defs>
  <rect width="1024" height="512" fill="url(#galvHull)"/>
  <!-- Streamlined roof fairing & nose sweep -->
  <rect x="0" y="0" width="1024" height="36" fill="#cbd5e1"/>
  <rect x="0" y="36" width="1024" height="10" fill="#38bdf8"/>
  <!-- Continuous panoramic bullet glass ribbon -->
  <polygon points="36,84 988,84 1004,196 20,196" fill="url(#galvGlass)" stroke="#67e8f9" stroke-width="5"/>
  <line x1="256" y1="84" x2="244" y2="196" stroke="#090d16" stroke-width="10"/>
  <line x1="512" y1="84" x2="512" y2="196" stroke="#090d16" stroke-width="10"/>
  <line x1="768" y1="84" x2="780" y2="196" stroke="#090d16" stroke-width="10"/>
  <polygon points="74,94 166,94 118,186 58,186" fill="#ecfeff" opacity="0.35"/>
  <polygon points="544,94 636,94 588,186 528,186" fill="#ecfeff" opacity="0.35"/>
  <!-- Glowing plasma belt -->
  <rect x="0" y="232" width="1024" height="28" fill="url(#galvBeam)"/>
  <rect x="0" y="260" width="1024" height="8" fill="#083344"/>
  <!-- Galvan hexagonal tech vents & maglev skirt -->
  <rect x="0" y="396" width="1024" height="116" fill="#07111e"/>
  <rect x="0" y="388" width="1024" height="8" fill="#22d3ee"/>
  <g stroke="#22d3ee" stroke-width="3" fill="#0c1c2e">
    <polygon points="90,295 140,295 156,330 140,365 90,365 74,330"/>
    <polygon points="884,295 934,295 950,330 934,365 884,365 868,330"/>
  </g>
  <circle cx="115" cy="330" r="14" fill="#65ff2e"/>
  <circle cx="909" cy="330" r="14" fill="#65ff2e"/>
  <!-- Maglev coil housings -->
  <rect x="130" y="424" width="180" height="52" rx="12" fill="#0f172a" stroke="#38bdf8" stroke-width="4"/>
  <rect x="714" y="424" width="180" height="52" rx="12" fill="#0f172a" stroke="#38bdf8" stroke-width="4"/>
  <rect x="152" y="442" width="136" height="14" rx="7" fill="#38bdf8"/>
  <rect x="736" y="442" width="136" height="14" rx="7" fill="#38bdf8"/>
  <text x="512" y="344" text-anchor="middle" font-family="Arial Black, sans-serif" font-weight="900" font-size="34" letter-spacing="5" fill="#e0f2fe">GALVAN MAGLEV X10</text>
</svg>`;

export const GALVAN_TRAIN_FRONT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="galvCab" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#f1f5f9"/>
      <stop offset="46%" stop-color="#64748b"/>
      <stop offset="52%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#020617"/>
    </linearGradient>
    <linearGradient id="galvVisor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#a5f3fc"/>
      <stop offset="50%" stop-color="#0284c7"/>
      <stop offset="100%" stop-color="#082f49"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" fill="url(#galvCab)"/>
  <!-- Sleek angular canopy -->
  <polygon points="36,84 476,84 446,274 66,274" fill="url(#galvVisor)" stroke="#67e8f9" stroke-width="8"/>
  <polygon points="88,98 182,98 124,262 76,262" fill="#ecfeff" opacity="0.34"/>
  <polygon points="310,98 378,98 326,262 284,262" fill="#ecfeff" opacity="0.24"/>
  <!-- Cyan brow LED bar -->
  <rect x="86" y="30" width="340" height="36" rx="18" fill="#060b12" stroke="#38bdf8" stroke-width="4"/>
  <text x="256" y="55" text-anchor="middle" font-family="monospace" font-weight="900" font-size="22" letter-spacing="4" fill="#67e8f9">GALVAN PRIME</text>
  <!-- Chevron plasma grille -->
  <polygon points="0,308 512,308 480,356 256,396 32,356" fill="#06b6d4"/>
  <polygon points="0,304 512,304 512,316 0,316" fill="#65ff2e"/>
  <!-- Blade headlights -->
  <polygon points="36,374 156,394 146,432 36,416" fill="#e0f2fe" stroke="#38bdf8" stroke-width="4"/>
  <polygon points="476,374 356,394 366,432 476,416" fill="#e0f2fe" stroke="#38bdf8" stroke-width="4"/>
  <!-- Center emblem -->
  <polygon points="256,320 296,356 256,392 216,356" fill="#07111e" stroke="#65ff2e" stroke-width="5"/>
  <circle cx="256" cy="356" r="14" fill="#65ff2e"/>
  <!-- Lower maglev bumper -->
  <rect x="0" y="454" width="512" height="58" fill="#07111e"/>
  <rect x="130" y="464" width="252" height="36" rx="10" fill="#0f172a" stroke="#38bdf8" stroke-width="3"/>
  <text x="256" y="489" text-anchor="middle" font-family="Arial Black, sans-serif" font-weight="900" font-size="22" letter-spacing="3" fill="#e0f2fe">MAGLEV X10</text>
</svg>`;

export const PLUMBER_TRAIN_SIDE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 512">
  <defs>
    <linearGradient id="plumbArmor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#f8fafc"/>
      <stop offset="34%" stop-color="#cbd5e1"/>
      <stop offset="38%" stop-color="#1e293b"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
    <pattern id="plumbWarn" width="44" height="44" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
      <rect width="22" height="44" fill="#f59e0b"/>
      <rect x="22" width="22" height="44" fill="#0f172a"/>
    </pattern>
  </defs>
  <rect width="1024" height="512" fill="url(#plumbArmor)"/>
  <!-- Top armor fascia -->
  <rect x="0" y="0" width="1024" height="42" fill="#334155"/>
  <rect x="0" y="42" width="1024" height="10" fill="#16a34a"/>
  <!-- Armored viewport slits -->
  <g fill="#0c1a2a" stroke="#475569" stroke-width="6">
    <rect x="52" y="84" width="144" height="62" rx="10"/>
    <rect x="232" y="84" width="144" height="62" rx="10"/>
    <rect x="648" y="84" width="144" height="62" rx="10"/>
    <rect x="828" y="84" width="144" height="62" rx="10"/>
  </g>
  <g fill="#38bdf8" opacity="0.82">
    <rect x="64" y="96" width="120" height="38" rx="6"/>
    <rect x="244" y="96" width="120" height="38" rx="6"/>
    <rect x="660" y="96" width="120" height="38" rx="6"/>
    <rect x="840" y="96" width="120" height="38" rx="6"/>
  </g>
  <!-- Center armored bulkhead & Plumber badge -->
  <rect x="408" y="64" width="208" height="392" rx="12" fill="#1e293b" stroke="#94a3b8" stroke-width="5"/>
  <circle cx="512" cy="196" r="64" fill="#090d16" stroke="#e2e8f0" stroke-width="6"/>
  <circle cx="512" cy="196" r="50" fill="#15803d"/>
  <circle cx="512" cy="196" r="24" fill="#e2e8f0"/>
  <rect x="462" y="191" width="100" height="10" fill="#090d16"/>
  <rect x="507" y="146" width="10" height="100" fill="#090d16"/>
  <text x="512" y="314" text-anchor="middle" font-family="Arial Black, sans-serif" font-weight="900" font-size="24" letter-spacing="2" fill="#f8fafc">PLUMBERS</text>
  <text x="512" y="346" text-anchor="middle" font-family="monospace" font-weight="900" font-size="20" fill="#84ff4d">CARGO 07</text>
  <!-- Emerald + amber armor belts -->
  <rect x="0" y="176" width="408" height="24" fill="#22c55e"/>
  <rect x="616" y="176" width="408" height="24" fill="#22c55e"/>
  <rect x="0" y="468" width="1024" height="44" fill="url(#plumbWarn)"/>
  <!-- Armor vents & rivets -->
  <g fill="#090d16" stroke="#64748b" stroke-width="3">
    <rect x="64" y="356" width="144" height="72" rx="8"/>
    <rect x="242" y="356" width="132" height="72" rx="8"/>
    <rect x="650" y="356" width="132" height="72" rx="8"/>
    <rect x="816" y="356" width="144" height="72" rx="8"/>
  </g>
</svg>`;

export const PLUMBER_TRAIN_FRONT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="plumbCab" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#f1f5f9"/>
      <stop offset="40%" stop-color="#94a3b8"/>
      <stop offset="44%" stop-color="#1e293b"/>
      <stop offset="100%" stop-color="#090d16"/>
    </linearGradient>
    <pattern id="plumbBumper" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="20" height="40" fill="#f59e0b"/>
      <rect x="20" width="20" height="40" fill="#090d16"/>
    </pattern>
  </defs>
  <rect width="512" height="512" fill="url(#plumbCab)"/>
  <!-- Armored visor bar -->
  <rect x="64" y="28" width="384" height="48" rx="10" fill="#090d16" stroke="#64748b" stroke-width="4"/>
  <text x="256" y="60" text-anchor="middle" font-family="monospace" font-weight="900" font-size="24" letter-spacing="3" fill="#4ade80">PLUMBER FREIGHT</text>
  <!-- Split armored blast shields -->
  <rect x="44" y="102" width="192" height="122" rx="14" fill="#0c1a2a" stroke="#475569" stroke-width="10"/>
  <rect x="276" y="102" width="192" height="122" rx="14" fill="#0c1a2a" stroke="#475569" stroke-width="10"/>
  <rect x="58" y="116" width="164" height="94" rx="8" fill="#0284c7"/>
  <rect x="290" y="116" width="164" height="94" rx="8" fill="#0284c7"/>
  <polygon points="68,122 128,122 92,202 64,202" fill="#bae6fd" opacity="0.38"/>
  <polygon points="300,122 360,122 324,202 296,202" fill="#bae6fd" opacity="0.38"/>
  <!-- Heavy nose ram plate -->
  <rect x="0" y="246" width="512" height="28" fill="#22c55e"/>
  <circle cx="256" cy="330" r="48" fill="#090d16" stroke="#e2e8f0" stroke-width="5"/>
  <circle cx="256" cy="330" r="36" fill="#15803d"/>
  <circle cx="256" cy="330" r="16" fill="#f8fafc"/>
  <!-- Quad floodlights -->
  <rect x="34" y="314" width="118" height="48" rx="10" fill="#090d16" stroke="#94a3b8" stroke-width="4"/>
  <circle cx="64" cy="338" r="14" fill="#fef08a"/>
  <circle cx="122" cy="338" r="14" fill="#fef08a"/>
  <rect x="360" y="314" width="118" height="48" rx="10" fill="#090d16" stroke="#94a3b8" stroke-width="4"/>
  <circle cx="390" cy="338" r="14" fill="#fef08a"/>
  <circle cx="448" cy="338" r="14" fill="#fef08a"/>
  <!-- Ramming cowcatcher -->
  <rect x="0" y="438" width="512" height="74" fill="url(#plumbBumper)"/>
  <rect x="148" y="446" width="216" height="56" rx="8" fill="#090d16" stroke="#94a3b8" stroke-width="4"/>
  <text x="256" y="483" text-anchor="middle" font-family="Arial Black, sans-serif" font-weight="900" font-size="24" letter-spacing="2" fill="#f8fafc">UNIT 07</text>
</svg>`;

export const RUST_TANKER_SIDE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 512">
  <defs>
    <linearGradient id="tankCream" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#fef3c7"/>
      <stop offset="48%" stop-color="#e7e5e4"/>
      <stop offset="52%" stop-color="#7c2d12"/>
      <stop offset="100%" stop-color="#431407"/>
    </linearGradient>
    <linearGradient id="tankCore" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#16a34a"/>
      <stop offset="50%" stop-color="#84ff4d"/>
      <stop offset="100%" stop-color="#16a34a"/>
    </linearGradient>
    <pattern id="tankChev" width="48" height="48" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="24" height="48" fill="#facc15"/>
      <rect x="24" width="24" height="48" fill="#1c1917"/>
    </pattern>
  </defs>
  <rect width="1024" height="512" fill="url(#tankCream)"/>
  <!-- Classic crimson stripe & industrial belly -->
  <rect x="0" y="216" width="1024" height="44" fill="#dc2626"/>
  <rect x="0" y="260" width="1024" height="12" fill="#facc15"/>
  <rect x="0" y="468" width="1024" height="44" fill="url(#tankChev)"/>
  <!-- Pressurized reactor containment rings & sight glasses -->
  <rect x="196" y="16" width="28" height="446" fill="#334155"/>
  <rect x="498" y="16" width="28" height="446" fill="#334155"/>
  <rect x="800" y="16" width="28" height="446" fill="#334155"/>
  <g stroke="#1e293b" stroke-width="6">
    <rect x="252" y="96" width="218" height="84" rx="22" fill="#071a12"/>
    <rect x="554" y="96" width="218" height="84" rx="22" fill="#071a12"/>
  </g>
  <rect x="268" y="114" width="186" height="48" rx="14" fill="url(#tankCore)"/>
  <rect x="570" y="114" width="186" height="48" rx="14" fill="url(#tankCore)"/>
  <!-- Cab windows on front & rear ends -->
  <rect x="34" y="76" width="128" height="114" rx="16" fill="#0ea5e9" stroke="#334155" stroke-width="6"/>
  <rect x="862" y="76" width="128" height="114" rx="16" fill="#0ea5e9" stroke="#334155" stroke-width="6"/>
  <text x="512" y="346" text-anchor="middle" font-family="Arial Black, sans-serif" font-weight="900" font-size="36" letter-spacing="4" fill="#fef3c7">SECTOR 10 · TANKER</text>
  <text x="512" y="392" text-anchor="middle" font-family="monospace" font-weight="900" font-size="22" letter-spacing="3" fill="#fde047">OMNITRIX REACTOR FREIGHT</text>
</svg>`;

export const RUST_TANKER_FRONT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="tankCab" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#fef3c7"/>
      <stop offset="44%" stop-color="#d6d3d1"/>
      <stop offset="48%" stop-color="#9a3412"/>
      <stop offset="100%" stop-color="#292524"/>
    </linearGradient>
    <pattern id="tankBump" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="20" height="40" fill="#facc15"/>
      <rect x="20" width="20" height="40" fill="#1c1917"/>
    </pattern>
  </defs>
  <rect width="512" height="512" fill="url(#tankCab)"/>
  <rect x="76" y="24" width="360" height="52" rx="10" fill="#1c1917" stroke="#f59e0b" stroke-width="4"/>
  <text x="256" y="59" text-anchor="middle" font-family="monospace" font-weight="900" font-size="24" letter-spacing="3" fill="#fde047">REACTOR HAULER</text>
  <!-- Dual retro locomotive windshields -->
  <rect x="52" y="100" width="184" height="128" rx="22" fill="#0284c7" stroke="#334155" stroke-width="8"/>
  <rect x="276" y="100" width="184" height="128" rx="22" fill="#0284c7" stroke="#334155" stroke-width="8"/>
  <polygon points="70,112 134,112 96,216 64,216" fill="#e0f2fe" opacity="0.36"/>
  <polygon points="294,112 358,112 320,216 288,216" fill="#e0f2fe" opacity="0.36"/>
  <!-- Red nose band & reactor emblem -->
  <rect x="0" y="250" width="512" height="36" fill="#dc2626"/>
  <rect x="0" y="286" width="512" height="10" fill="#facc15"/>
  <circle cx="256" cy="342" r="42" fill="#1c1917" stroke="#facc15" stroke-width="5"/>
  <circle cx="256" cy="342" r="28" fill="#84ff4d"/>
  <!-- Twin amber/warm headlamps -->
  <circle cx="88" cy="356" r="26" fill="#fef08a" stroke="#334155" stroke-width="6"/>
  <circle cx="424" cy="356" r="26" fill="#fef08a" stroke="#334155" stroke-width="6"/>
  <rect x="0" y="444" width="512" height="68" fill="url(#tankBump)"/>
  <rect x="148" y="452" width="216" height="52" rx="8" fill="#1c1917" stroke="#f59e0b" stroke-width="4"/>
  <text x="256" y="486" text-anchor="middle" font-family="Arial Black, sans-serif" font-weight="900" font-size="22" letter-spacing="2" fill="#fef3c7">HAZARD 10</text>
</svg>`;

/**
 * Renders an inline SVG string onto a CanvasTexture immediately with a crisp
 * fallback background, and updates the texture synchronously/as soon as the
 * browser decodes the SVG data URI.
 */
export function svgToCanvasTexture(
  svgString: string,
  width: number,
  height: number,
  anisotropy: number,
  fallbackColor = '#16a34a'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = fallbackColor;
    ctx.fillRect(0, 0, width, height);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = anisotropy;

  let active = true;
  texture.addEventListener('dispose', () => {
    active = false;
  });

  const img = new Image();
  const encoded = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgString)}`;
  img.onload = () => {
    if (active && ctx) {
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);
      texture.needsUpdate = true;
    }
  };
  img.onerror = () => {
    active = false;
  };
  img.src = encoded;

  return texture;
}

export function urlToCanvasTexture(
  assetUrl: string,
  width: number,
  height: number,
  anisotropy: number,
  fallbackColor = '#1e293b'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = fallbackColor;
    ctx.fillRect(0, 0, width, height);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = anisotropy;

  let active = true;
  texture.addEventListener('dispose', () => {
    active = false;
  });

  const img = new Image();
  img.onload = () => {
    if (active && ctx) {
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);
      texture.needsUpdate = true;
    }
  };
  img.onerror = () => {
    active = false;
  };
  img.src = assetUrl;

  return texture;
}
