import * as THREE from 'three';

/**
 * Crisp custom SVG assets converted into Three.js CanvasTextures (with SRGBColorSpace
 * and max anisotropy) so our 3D Ben 10 character, Omnitrix dial, and obstacles
 * feature genuine cartoon SVG artwork without external URL 404s.
 */

export const OMNITRIX_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
  <defs>
    <radialGradient id="omniGlow" cx="50%" cy="46%" r="54%">
      <stop offset="0%" stop-color="#e5ff80"/>
      <stop offset="55%" stop-color="#39e600"/>
      <stop offset="100%" stop-color="#14532d"/>
    </radialGradient>
    <linearGradient id="omniMetal" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#94a3b8"/>
      <stop offset="50%" stop-color="#334155"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
  </defs>
  <circle cx="128" cy="128" r="122" fill="#060b12" stroke="url(#omniMetal)" stroke-width="12"/>
  <circle cx="128" cy="128" r="102" fill="#0f172a" stroke="#475569" stroke-width="4"/>
  <circle cx="128" cy="128" r="90" fill="url(#omniGlow)"/>
  <polygon points="50,52 206,52 128,128" fill="#070c14"/>
  <polygon points="50,204 206,204 128,128" fill="#070c14"/>
  <polygon points="54,62 124,128 54,194 38,166 38,90" fill="#a3ff33" stroke="#070c14" stroke-width="6" stroke-linejoin="round"/>
  <polygon points="202,62 132,128 202,194 218,166 218,90" fill="#a3ff33" stroke="#070c14" stroke-width="6" stroke-linejoin="round"/>
  <circle cx="128" cy="22" r="10" fill="#84ff4d" stroke="#070c14" stroke-width="3"/>
  <circle cx="128" cy="234" r="10" fill="#84ff4d" stroke="#070c14" stroke-width="3"/>
  <circle cx="22" cy="128" r="10" fill="#84ff4d" stroke="#070c14" stroke-width="3"/>
  <circle cx="234" cy="128" r="10" fill="#84ff4d" stroke="#070c14" stroke-width="3"/>
  <path d="M62,74 A78,78 0 0 1 188,64" fill="none" stroke="#ffffff" stroke-opacity="0.4" stroke-width="7" stroke-linecap="round"/>
</svg>`;

export const BEN_FACE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
  <defs>
    <linearGradient id="skinTone" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#f7d0b2"/>
      <stop offset="100%" stop-color="#e5ae87"/>
    </linearGradient>
  </defs>
  <rect width="256" height="256" fill="url(#skinTone)"/>
  <!-- Warm cheek accents -->
  <ellipse cx="52" cy="158" rx="18" ry="10" fill="#e58c6a" opacity="0.28"/>
  <ellipse cx="204" cy="158" rx="18" ry="10" fill="#e58c6a" opacity="0.28"/>
  <!-- Hairline spikes & shadow -->
  <path d="M0,0 L256,0 L256,74 L216,54 L182,70 L132,48 L92,70 L48,54 L0,74 Z" fill="#5c361e"/>
  <path d="M0,66 L48,48 L92,64 L132,42 L182,64 L216,48 L256,66" fill="none" stroke="#361e10" stroke-width="6" stroke-linejoin="round"/>
  <!-- Confident eyebrows -->
  <path d="M44,92 Q78,76 110,95" fill="none" stroke="#3b2110" stroke-width="11" stroke-linecap="round"/>
  <path d="M146,95 Q178,76 212,92" fill="none" stroke="#3b2110" stroke-width="11" stroke-linecap="round"/>
  <!-- Eyes -->
  <ellipse cx="78" cy="126" rx="23" ry="27" fill="#ffffff" stroke="#1e293b" stroke-width="5.5"/>
  <ellipse cx="178" cy="126" rx="23" ry="27" fill="#ffffff" stroke="#1e293b" stroke-width="5.5"/>
  <!-- Vivid emerald irises & twin catchlights -->
  <circle cx="80" cy="128" r="14" fill="#16a34a"/>
  <circle cx="176" cy="128" r="14" fill="#16a34a"/>
  <circle cx="80" cy="128" r="7.5" fill="#090d16"/>
  <circle cx="176" cy="128" r="7.5" fill="#090d16"/>
  <circle cx="87" cy="118" r="4.8" fill="#ffffff"/>
  <circle cx="183" cy="118" r="4.8" fill="#ffffff"/>
  <circle cx="74" cy="136" r="2.2" fill="#bbf7d0"/>
  <circle cx="170" cy="136" r="2.2" fill="#bbf7d0"/>
  <!-- Nose -->
  <path d="M124,142 Q134,155 122,162" fill="none" stroke="#bd805a" stroke-width="6" stroke-linecap="round"/>
  <!-- Determined heroic grin -->
  <path d="M88,186 Q128,214 172,182" fill="none" stroke="#5b2d1b" stroke-width="8" stroke-linecap="round"/>
  <path d="M100,190 Q130,206 160,187 Z" fill="#ffffff"/>
</svg>`;

export const JACKET_10_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
  <defs>
    <linearGradient id="jacketGreen" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#22c55e"/>
      <stop offset="100%" stop-color="#15803d"/>
    </linearGradient>
  </defs>
  <rect width="256" height="256" fill="url(#jacketGreen)"/>
  <!-- Subtle panel seam shading -->
  <rect x="0" y="0" width="256" height="22" fill="#14532d"/>
  <rect x="0" y="232" width="256" height="24" fill="#090d16"/>
  <!-- Vertical black & white Ben 10 jacket stripe -->
  <rect x="94" y="0" width="68" height="256" fill="#f8fafc"/>
  <rect x="115" y="0" width="26" height="256" fill="#070c14"/>
  <line x1="94" y1="0" x2="94" y2="256" stroke="#14532d" stroke-width="3"/>
  <line x1="162" y1="0" x2="162" y2="256" stroke="#14532d" stroke-width="3"/>
  <!-- Number 10 chest emblem -->
  <circle cx="198" cy="78" r="38" fill="#070c14" stroke="#f8fafc" stroke-width="5"/>
  <circle cx="198" cy="78" r="31" fill="none" stroke="#65ff2e" stroke-width="2.5"/>
  <text x="198" y="92" text-anchor="middle" font-family="Arial Black, sans-serif" font-weight="900" font-size="38" fill="#65ff2e">10</text>
  <!-- Pocket flaps & stitch seams -->
  <rect x="16" y="160" width="60" height="14" rx="6" fill="#14532d" stroke="#86efac" stroke-opacity="0.35" stroke-width="2"/>
  <rect x="180" y="160" width="60" height="14" rx="6" fill="#14532d" stroke="#86efac" stroke-opacity="0.35" stroke-width="2"/>
</svg>`;

export const HAZARD_BARRIER_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 128">
  <defs>
    <pattern id="stripes" width="56" height="56" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="28" height="56" fill="#facc15"/>
      <rect x="28" width="28" height="56" fill="#090d16"/>
    </pattern>
  </defs>
  <rect width="512" height="128" fill="#0f172a"/>
  <rect x="6" y="6" width="500" height="116" rx="10" fill="url(#stripes)" stroke="#475569" stroke-width="4"/>
  <rect x="128" y="20" width="256" height="88" rx="12" fill="#070c14" stroke="#ef4444" stroke-width="5"/>
  <!-- Warning icon -->
  <polygon points="168,88 188,40 208,88" fill="#ef4444"/>
  <rect x="186" y="54" width="4" height="16" rx="2" fill="#070c14"/>
  <circle cx="188" cy="78" r="2.8" fill="#070c14"/>
  <text x="292" y="75" text-anchor="middle" font-family="Arial Black, sans-serif" font-weight="900" font-size="32" letter-spacing="2" fill="#f8fafc">DANGER</text>
  <circle cx="24" cy="24" r="5" fill="#94a3b8"/>
  <circle cx="488" cy="24" r="5" fill="#94a3b8"/>
  <circle cx="24" cy="104" r="5" fill="#94a3b8"/>
  <circle cx="488" cy="104" r="5" fill="#94a3b8"/>
</svg>`;

export const HOVER_TRAIN_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 256">
  <defs>
    <linearGradient id="htHull" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#334155"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
  </defs>
  <rect width="512" height="256" fill="url(#htHull)"/>
  <rect x="0" y="182" width="512" height="74" fill="#090d16"/>
  <rect x="0" y="150" width="512" height="28" fill="#22c55e"/>
  <rect x="0" y="142" width="512" height="8" fill="#a3ff33"/>
  <rect x="24" y="34" width="110" height="86" rx="14" fill="#0284c7" stroke="#94a3b8" stroke-width="6"/>
  <rect x="156" y="34" width="110" height="86" rx="14" fill="#0284c7" stroke="#94a3b8" stroke-width="6"/>
  <rect x="288" y="34" width="110" height="86" rx="14" fill="#0284c7" stroke="#94a3b8" stroke-width="6"/>
  <rect x="420" y="34" width="72" height="86" rx="14" fill="#0ea5e9" stroke="#94a3b8" stroke-width="6"/>
  <polygon points="36,42 74,42 46,112 32,112" fill="#e0f2fe" opacity="0.4"/>
  <polygon points="168,42 206,42 178,112 164,112" fill="#e0f2fe" opacity="0.4"/>
  <polygon points="300,42 338,42 310,112 296,112" fill="#e0f2fe" opacity="0.4"/>
  <circle cx="62" cy="216" r="22" fill="#070c14" stroke="#65ff2e" stroke-width="4"/>
  <text x="62" y="224" text-anchor="middle" font-family="Arial Black, sans-serif" font-weight="900" font-size="22" fill="#65ff2e">10</text>
  <text x="278" y="224" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="24" letter-spacing="4" fill="#e2e8f0">BELLWOOD METRO</text>
</svg>`;

export const DRONE_CREST_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
  <defs>
    <radialGradient id="droneOptic" cx="50%" cy="46%" r="54%">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="35%" stop-color="#ef4444"/>
      <stop offset="100%" stop-color="#450a0a"/>
    </radialGradient>
  </defs>
  <rect width="256" height="256" rx="48" fill="#0f1117" stroke="#3f3f46" stroke-width="8"/>
  <circle cx="128" cy="128" r="98" fill="#18181b" stroke="#ef4444" stroke-width="9"/>
  <circle cx="128" cy="128" r="76" fill="none" stroke="#52525b" stroke-width="4" stroke-dasharray="16 10"/>
  <circle cx="128" cy="128" r="56" fill="url(#droneOptic)"/>
  <circle cx="128" cy="128" r="20" fill="#090d16" stroke="#fca5a5" stroke-width="3"/>
  <circle cx="114" cy="112" r="11" fill="#ffffff" opacity="0.85"/>
  <path d="M36,128 L70,128 M186,128 L220,128 M128,36 L128,70 M128,186 L128,220" stroke="#f87171" stroke-width="8" stroke-linecap="round"/>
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
