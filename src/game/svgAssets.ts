import * as THREE from 'three';

/**
 * Crisp custom SVG assets converted into Three.js CanvasTextures (with SRGBColorSpace
 * and max anisotropy) so our 3D Ben 10 character, Omnitrix dial, and obstacles
 * feature genuine cartoon SVG artwork without external URL 404s.
 */

export const OMNITRIX_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
  <defs>
    <radialGradient id="omniGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#a3ff33"/>
      <stop offset="65%" stop-color="#39e600"/>
      <stop offset="100%" stop-color="#14532d"/>
    </radialGradient>
  </defs>
  <circle cx="128" cy="128" r="122" fill="#0f172a" stroke="#475569" stroke-width="10"/>
  <circle cx="128" cy="128" r="102" fill="#1e293b" stroke="#64748b" stroke-width="4"/>
  <circle cx="128" cy="128" r="88" fill="url(#omniGlow)"/>
  <polygon points="48,54 208,54 128,128" fill="#090d16"/>
  <polygon points="48,202 208,202 128,128" fill="#090d16"/>
  <polygon points="56,64 128,128 56,192" fill="#65ff2e" stroke="#090d16" stroke-width="6" stroke-linejoin="round"/>
  <polygon points="200,64 128,128 200,192" fill="#65ff2e" stroke="#090d16" stroke-width="6" stroke-linejoin="round"/>
  <circle cx="128" cy="24" r="10" fill="#84cc16"/>
  <circle cx="128" cy="232" r="10" fill="#84cc16"/>
  <circle cx="24" cy="128" r="10" fill="#84cc16"/>
  <circle cx="232" cy="128" r="10" fill="#84cc16"/>
</svg>`;

export const BEN_FACE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
  <rect width="256" height="256" fill="#f3c6a5"/>
  <!-- Hairline shadow -->
  <path d="M0,0 L256,0 L256,68 Q185,48 128,62 Q70,48 0,68 Z" fill="#5c361e"/>
  <!-- Eyebrows -->
  <path d="M46,94 Q78,80 108,96" fill="none" stroke="#3b2110" stroke-width="10" stroke-linecap="round"/>
  <path d="M148,96 Q178,80 210,94" fill="none" stroke="#3b2110" stroke-width="10" stroke-linecap="round"/>
  <!-- Eyes -->
  <ellipse cx="78" cy="124" rx="22" ry="26" fill="#ffffff" stroke="#1e293b" stroke-width="5"/>
  <ellipse cx="178" cy="124" rx="22" ry="26" fill="#ffffff" stroke="#1e293b" stroke-width="5"/>
  <!-- Green irises -->
  <circle cx="80" cy="126" r="13" fill="#22c55e"/>
  <circle cx="176" cy="126" r="13" fill="#22c55e"/>
  <circle cx="80" cy="126" r="7" fill="#0f172a"/>
  <circle cx="176" cy="126" r="7" fill="#0f172a"/>
  <circle cx="86" cy="118" r="4" fill="#ffffff"/>
  <circle cx="182" cy="118" r="4" fill="#ffffff"/>
  <!-- Nose -->
  <path d="M124,142 Q132,154 122,160" fill="none" stroke="#c88d68" stroke-width="6" stroke-linecap="round"/>
  <!-- Determined smirk -->
  <path d="M90,188 Q128,210 170,184" fill="none" stroke="#5b2d1b" stroke-width="8" stroke-linecap="round"/>
  <path d="M104,191 Q130,203 158,189" fill="#ffffff"/>
</svg>`;

export const JACKET_10_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
  <rect width="256" height="256" fill="#16a34a"/>
  <!-- Vertical black & white Ben 10 jacket stripe -->
  <rect x="96" y="0" width="64" height="256" fill="#f8fafc"/>
  <rect x="116" y="0" width="24" height="256" fill="#090d16"/>
  <!-- Number 10 chest emblem -->
  <circle cx="196" cy="76" r="36" fill="#090d16" stroke="#f8fafc" stroke-width="5"/>
  <text x="196" y="90" text-anchor="middle" font-family="Arial Black, sans-serif" font-weight="900" font-size="38" fill="#65ff2e">10</text>
  <!-- Pocket seam lines -->
  <rect x="18" y="160" width="58" height="10" rx="5" fill="#14532d"/>
  <rect x="180" y="160" width="58" height="10" rx="5" fill="#14532d"/>
</svg>`;

export const HAZARD_BARRIER_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 128">
  <defs>
    <pattern id="stripes" width="64" height="64" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="32" height="64" fill="#facc15"/>
      <rect x="32" width="32" height="64" fill="#111827"/>
    </pattern>
  </defs>
  <rect width="512" height="128" fill="#111827"/>
  <rect x="8" y="8" width="496" height="112" rx="10" fill="url(#stripes)"/>
  <rect x="144" y="24" width="224" height="80" rx="10" fill="#090d16" stroke="#ef4444" stroke-width="5"/>
  <polygon points="184,84 202,44 220,84" fill="#ef4444"/>
  <rect x="200" y="57" width="4" height="13" fill="#090d16"/>
  <circle cx="202" cy="76" r="2.5" fill="#090d16"/>
  <text x="292" y="74" text-anchor="middle" font-family="Arial Black, sans-serif" font-weight="900" font-size="30" fill="#f8fafc">DANGER</text>
</svg>`;

export const HOVER_TRAIN_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 256">
  <rect width="512" height="256" fill="#1e293b"/>
  <!-- Metallic paneling -->
  <rect x="0" y="182" width="512" height="74" fill="#0f172a"/>
  <rect x="0" y="152" width="512" height="26" fill="#22c55e"/>
  <rect x="0" y="144" width="512" height="8" fill="#84cc16"/>
  <!-- Tinted futuristic windows -->
  <rect x="24" y="34" width="110" height="86" rx="14" fill="#0284c7" stroke="#94a3b8" stroke-width="6"/>
  <rect x="156" y="34" width="110" height="86" rx="14" fill="#0284c7" stroke="#94a3b8" stroke-width="6"/>
  <rect x="288" y="34" width="110" height="86" rx="14" fill="#0284c7" stroke="#94a3b8" stroke-width="6"/>
  <rect x="420" y="34" width="72" height="86" rx="14" fill="#0ea5e9" stroke="#94a3b8" stroke-width="6"/>
  <!-- Window specular reflections -->
  <polygon points="36,42 74,42 46,112 32,112" fill="#bae6fd" opacity="0.4"/>
  <polygon points="168,42 206,42 178,112 164,112" fill="#bae6fd" opacity="0.4"/>
  <polygon points="300,42 338,42 310,112 296,112" fill="#bae6fd" opacity="0.4"/>
  <!-- Bellwood Metro badge -->
  <circle cx="62" cy="216" r="22" fill="#090d16" stroke="#65ff2e" stroke-width="4"/>
  <text x="62" y="224" text-anchor="middle" font-family="Arial Black, sans-serif" font-weight="900" font-size="22" fill="#65ff2e">10</text>
  <text x="278" y="224" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="24" letter-spacing="4" fill="#cbd5e1">BELLWOOD METRO</text>
</svg>`;

export const DRONE_CREST_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
  <rect width="256" height="256" rx="48" fill="#18181b"/>
  <circle cx="128" cy="128" r="96" fill="#27272a" stroke="#ef4444" stroke-width="10"/>
  <circle cx="128" cy="128" r="54" fill="#7f1d1d"/>
  <circle cx="128" cy="128" r="32" fill="#ef4444"/>
  <circle cx="116" cy="116" r="10" fill="#fecaca"/>
  <path d="M40,128 L70,128 M186,128 L216,128 M128,40 L128,70 M128,186 L128,216" stroke="#f87171" stroke-width="8" stroke-linecap="round"/>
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
