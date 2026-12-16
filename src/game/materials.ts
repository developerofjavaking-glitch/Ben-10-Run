import * as THREE from 'three';
import bossHexSvgUrl from '../assets/svg/boss-hex.svg';
import bossKevin11SvgUrl from '../assets/svg/boss-kevin11.svg';
import bossSentrySvgUrl from '../assets/svg/boss-sentry.svg';
import bossVilgaxSvgUrl from '../assets/svg/boss-vilgax.svg';
import galvanTrainSideSvgUrl from '../assets/svg/galvan-train-side.svg';
import plumberTrainSideSvgUrl from '../assets/svg/plumber-train-side.svg';
import rustTankerSideSvgUrl from '../assets/svg/rust-tanker-side.svg';
import stationSignSvgUrl from '../assets/svg/subway-station-sign.svg';
import trainFrontSvgUrl from '../assets/svg/subway-train-front.svg';
import trainSideSvgUrl from '../assets/svg/subway-train-side.svg';
import {
  BEN_FACE_SVG,
  DRONE_CREST_SVG,
  GALVAN_TRAIN_FRONT_SVG,
  HAZARD_BARRIER_SVG,
  JACKET_10_SVG,
  OMNITRIX_SVG,
  PLUMBER_TRAIN_FRONT_SVG,
  RUST_TANKER_FRONT_SVG,
  svgToCanvasTexture,
  urlToCanvasTexture,
} from './svgAssets';

export interface GameMaterialLibrary {
  textures: THREE.Texture[];
  materials: THREE.Material[];
  trackSurface: THREE.MeshStandardMaterial;
  trackRail: THREE.MeshStandardMaterial;
  sidewalk: THREE.MeshStandardMaterial;
  platformEdge: THREE.MeshStandardMaterial;
  stationSign: THREE.MeshStandardMaterial;
  stationRoof: THREE.MeshStandardMaterial;
  buildingMat: THREE.MeshStandardMaterial;
  pylonBody: THREE.MeshStandardMaterial;
  omniGlow: THREE.MeshStandardMaterial;
  heroAccentGlow: THREE.MeshStandardMaterial;
  headlightGlow: THREE.MeshStandardMaterial;
  taillightGlow: THREE.MeshStandardMaterial;
  hazardStripe: THREE.MeshStandardMaterial;
  trainBody: THREE.MeshStandardMaterial;
  trainRoof: THREE.MeshStandardMaterial;
  trainFront: THREE.MeshStandardMaterial;
  trainCabHull: THREE.MeshStandardMaterial;
  galvanBody: THREE.MeshStandardMaterial;
  galvanFront: THREE.MeshStandardMaterial;
  galvanRoof: THREE.MeshStandardMaterial;
  galvanAccent: THREE.MeshStandardMaterial;
  plumberBody: THREE.MeshStandardMaterial;
  plumberFront: THREE.MeshStandardMaterial;
  plumberArmor: THREE.MeshStandardMaterial;
  tankerBody: THREE.MeshStandardMaterial;
  tankerFront: THREE.MeshStandardMaterial;
  tankerDrum: THREE.MeshStandardMaterial;
  tankerBeacon: THREE.MeshStandardMaterial;
  droneEye: THREE.MeshStandardMaterial;
  laserBeam: THREE.MeshStandardMaterial;
  rampDeck: THREE.MeshStandardMaterial;
  turboPad: THREE.MeshStandardMaterial;
  benFace: THREE.MeshStandardMaterial;
  benJacket: THREE.MeshStandardMaterial;
  omnitrixDial: THREE.MeshStandardMaterial;
  contactShadow: THREE.MeshBasicMaterial;
  orbMat: THREE.MeshStandardMaterial;
  orbFaceMat: THREE.MeshStandardMaterial;
  coreMat: THREE.MeshStandardMaterial;
  bossCrestMats: Record<'sentry' | 'vilgax' | 'kevin11' | 'hex', THREE.MeshBasicMaterial>;
  setColorblindMode: (enabled: boolean) => void;
  setHeroSkin: (colorHex: number) => void;
  setTrainTheme: (theme: 'train_standard' | 'train_plumber_red' | 'train_galvan_cobalt' | 'train_gold_express') => void;
  dispose: () => void;
}

function createTrackCanvasTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Gravel ballast bed
  ctx.fillStyle = '#121820';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 3600; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 16 + Math.floor(Math.random() * 26);
    ctx.fillStyle = `rgb(${v},${v + 3},${v + 7})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Three subway rail tracks (ties + steel rails)
  const laneCenters = [104, 256, 408];
  laneCenters.forEach((cx) => {
    ctx.fillStyle = '#19222d';
    ctx.fillRect(cx - 58, 0, 116, 512);

    // Concrete / wooden sleepers
    ctx.fillStyle = '#283444';
    for (let y = 0; y < 512; y += 32) {
      ctx.fillRect(cx - 52, y + 6, 104, 10);
    }

    // Dual steel rails per lane
    ctx.fillStyle = '#64748b';
    ctx.fillRect(cx - 38, 0, 6, 512);
    ctx.fillRect(cx + 32, 0, 6, 512);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(cx - 37, 0, 2, 512);
    ctx.fillRect(cx + 33, 0, 2, 512);
  });

  // Glowing green Omnitrix lane dividers
  ctx.fillStyle = '#16a34a';
  ctx.fillRect(177, 0, 5, 512);
  ctx.fillRect(330, 0, 5, 512);

  // Dashed lane guides
  ctx.fillStyle = '#86efac';
  for (let y = 0; y < 512; y += 64) {
    ctx.fillRect(178, y + 10, 3, 30);
    ctx.fillRect(331, y + 10, 3, 30);
  }

  // Platform concrete curb channels
  ctx.fillStyle = '#334155';
  ctx.fillRect(0, 0, 24, 512);
  ctx.fillRect(488, 0, 24, 512);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(22, 0, 4, 512);
  ctx.fillRect(486, 0, 4, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 2);
  tex.anisotropy = anisotropy;
  return tex;
}

function createPlatformTileTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#222e3d';
  ctx.fillRect(0, 0, 256, 512);

  // Concrete subway tiles
  ctx.strokeStyle = '#16202b';
  ctx.lineWidth = 3;
  for (let y = 0; y <= 512; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }
  for (let x = 0; x <= 256; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 4);
  tex.anisotropy = anisotropy;
  return tex;
}

function createWindowFacadeTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0d1520';
  ctx.fillRect(0, 0, 256, 512);

  const cols = 6;
  const rows = 14;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const lit = Math.random();
      if (lit > 0.62) {
        ctx.fillStyle = lit > 0.88 ? '#4ade80' : lit > 0.75 ? '#38bdf8' : '#fef08a';
      } else {
        ctx.fillStyle = '#172334';
      }
      ctx.fillRect(16 + c * 38, 16 + r * 34, 24, 20);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = anisotropy;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.3)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createOrbCoinFaceTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const cx = 128;
  const cy = 128;

  // Deep obsidian plate background
  ctx.fillStyle = '#071411';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle radial energy glow behind emblem
  const glow = ctx.createRadialGradient(cx, cy, 12, cx, cy, 118);
  glow.addColorStop(0, 'rgba(210, 255, 190, 0.35)');
  glow.addColorStop(0.65, 'rgba(130, 255, 100, 0.14)');
  glow.addColorStop(1, 'rgba(7, 20, 17, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, 120, 0, Math.PI * 2);
  ctx.fill();

  // Crisp glowing outer ring inside coin bezel
  ctx.strokeStyle = '#eaffdf';
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.arc(cx, cy, 102, 0, Math.PI * 2);
  ctx.stroke();

  // Iconic Omnitrix hourglass clipped cleanly inside ring
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, 102, 0, Math.PI * 2);
  ctx.clip();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(cx - 78, cy - 102);
  ctx.lineTo(cx + 78, cy - 102);
  ctx.lineTo(cx + 16, cy);
  ctx.lineTo(cx + 78, cy + 102);
  ctx.lineTo(cx - 78, cy + 102);
  ctx.lineTo(cx - 16, cy);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

export function createMaterialLibrary(renderer: THREE.WebGLRenderer): GameMaterialLibrary {
  const anisotropy = Math.max(1, Math.min(8, renderer.capabilities.getMaxAnisotropy() || 1));
  const textures: THREE.Texture[] = [];
  const materials: THREE.Material[] = [];

  const trackTex = createTrackCanvasTexture(anisotropy);
  const tileTex = createPlatformTileTexture(anisotropy);
  const windowTex = createWindowFacadeTexture(anisotropy);
  const shadowTex = createContactShadowTexture();
  const omniTex = svgToCanvasTexture(OMNITRIX_SVG, 256, 256, anisotropy, '#16a34a');
  const faceTex = svgToCanvasTexture(BEN_FACE_SVG, 256, 256, anisotropy, '#f3c6a5');
  const jacketTex = svgToCanvasTexture(JACKET_10_SVG, 256, 256, anisotropy, '#16a34a');
  const hazardTex = svgToCanvasTexture(HAZARD_BARRIER_SVG, 512, 128, anisotropy, '#facc15');

  // Standalone .svg file textures for the Subway Train variants, Station Signboard & Boss Crests
  const trainSideTex = urlToCanvasTexture(trainSideSvgUrl, 1024, 512, anisotropy, '#1e293b');
  const trainFrontTex = urlToCanvasTexture(trainFrontSvgUrl, 512, 512, anisotropy, '#0f172a');
  const stationSignTex = urlToCanvasTexture(stationSignSvgUrl, 1024, 256, anisotropy, '#090d16');
  const droneTex = svgToCanvasTexture(DRONE_CREST_SVG, 256, 256, anisotropy, '#18181b');
  const orbFaceTex = createOrbCoinFaceTexture(anisotropy);
  const galvanSideTex = urlToCanvasTexture(galvanTrainSideSvgUrl, 1024, 512, anisotropy, '#0f172a');
  const galvanFrontTex = svgToCanvasTexture(GALVAN_TRAIN_FRONT_SVG, 512, 512, anisotropy, '#0f172a');
  const plumberSideTex = urlToCanvasTexture(plumberTrainSideSvgUrl, 1024, 512, anisotropy, '#334155');
  const plumberFrontTex = svgToCanvasTexture(PLUMBER_TRAIN_FRONT_SVG, 512, 512, anisotropy, '#334155');
  const tankerSideTex = urlToCanvasTexture(rustTankerSideSvgUrl, 1024, 512, anisotropy, '#7c2d12');
  const tankerFrontTex = svgToCanvasTexture(RUST_TANKER_FRONT_SVG, 512, 512, anisotropy, '#7c2d12');
  const bossSentryTex = urlToCanvasTexture(bossSentrySvgUrl, 256, 256, anisotropy, '#0b1322');
  const bossVilgaxTex = urlToCanvasTexture(bossVilgaxSvgUrl, 256, 256, anisotropy, '#1f0808');
  const bossKevin11Tex = urlToCanvasTexture(bossKevin11SvgUrl, 256, 256, anisotropy, '#140c24');
  const bossHexTex = urlToCanvasTexture(bossHexSvgUrl, 256, 256, anisotropy, '#1a0a24');

  textures.push(
    trackTex,
    tileTex,
    windowTex,
    shadowTex,
    omniTex,
    faceTex,
    jacketTex,
    hazardTex,
    trainSideTex,
    trainFrontTex,
    stationSignTex,
    droneTex,
    orbFaceTex,
    galvanSideTex,
    galvanFrontTex,
    plumberSideTex,
    plumberFrontTex,
    tankerSideTex,
    tankerFrontTex,
    bossSentryTex,
    bossVilgaxTex,
    bossKevin11Tex,
    bossHexTex
  );

  const reg = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  const trackSurface = reg(
    new THREE.MeshStandardMaterial({
      map: trackTex,
      roughness: 0.78,
      metalness: 0.18,
    })
  );

  const trackRail = reg(
    new THREE.MeshStandardMaterial({
      color: 0x64748b,
      roughness: 0.24,
      metalness: 0.85,
    })
  );

  const sidewalk = reg(
    new THREE.MeshStandardMaterial({
      map: tileTex,
      roughness: 0.82,
      metalness: 0.1,
    })
  );

  const platformEdge = reg(
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.45,
      metalness: 0.15,
    })
  );

  const stationSign = reg(
    new THREE.MeshStandardMaterial({
      map: stationSignTex,
      emissive: 0x1e293b,
      emissiveMap: stationSignTex,
      emissiveIntensity: 0.45,
      roughness: 0.35,
      metalness: 0.4,
    })
  );

  const stationRoof = reg(
    new THREE.MeshStandardMaterial({
      color: 0x16212e,
      roughness: 0.48,
      metalness: 0.62,
    })
  );

  const buildingMat = reg(
    new THREE.MeshStandardMaterial({
      map: windowTex,
      roughness: 0.5,
      metalness: 0.35,
    })
  );

  const pylonBody = reg(
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.28,
      metalness: 0.82,
    })
  );

  const omniGlow = reg(
    new THREE.MeshStandardMaterial({
      color: 0x65ff2e,
      emissive: 0x39e600,
      emissiveIntensity: 1.35,
      roughness: 0.2,
      metalness: 0.1,
    })
  );

  const heroAccentGlow = reg(
    new THREE.MeshStandardMaterial({
      color: 0x65ff2e,
      emissive: 0x39e600,
      emissiveIntensity: 1.35,
      roughness: 0.2,
      metalness: 0.1,
    })
  );

  const headlightGlow = reg(
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xfde047,
      emissiveIntensity: 2.1,
      roughness: 0.12,
      metalness: 0.1,
    })
  );

  const taillightGlow = reg(
    new THREE.MeshStandardMaterial({
      color: 0xf87171,
      emissive: 0xef4444,
      emissiveIntensity: 1.6,
      roughness: 0.18,
      metalness: 0.1,
    })
  );

  const hazardStripe = reg(
    new THREE.MeshStandardMaterial({
      map: hazardTex,
      roughness: 0.42,
      metalness: 0.25,
    })
  );

  const trainBody = reg(
    new THREE.MeshStandardMaterial({
      map: trainSideTex,
      roughness: 0.28,
      metalness: 0.62,
    })
  );

  const trainRoof = reg(
    new THREE.MeshStandardMaterial({
      color: 0x475569,
      roughness: 0.48,
      metalness: 0.52,
    })
  );

  const trainFront = reg(
    new THREE.MeshStandardMaterial({
      map: trainFrontTex,
      roughness: 0.26,
      metalness: 0.64,
    })
  );

  const trainCabHull = reg(
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.24,
      metalness: 0.78,
    })
  );

  const galvanBody = reg(
    new THREE.MeshStandardMaterial({
      map: galvanSideTex,
      roughness: 0.22,
      metalness: 0.72,
    })
  );

  const galvanFront = reg(
    new THREE.MeshStandardMaterial({
      map: galvanFrontTex,
      roughness: 0.22,
      metalness: 0.72,
    })
  );

  const galvanRoof = reg(
    new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.28,
      metalness: 0.76,
    })
  );

  const galvanAccent = reg(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x06b6d4,
      emissiveIntensity: 1.45,
      roughness: 0.16,
      metalness: 0.25,
    })
  );

  const plumberBody = reg(
    new THREE.MeshStandardMaterial({
      map: plumberSideTex,
      roughness: 0.38,
      metalness: 0.56,
    })
  );

  const plumberFront = reg(
    new THREE.MeshStandardMaterial({
      map: plumberFrontTex,
      roughness: 0.36,
      metalness: 0.58,
    })
  );

  const plumberArmor = reg(
    new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.36,
      metalness: 0.74,
    })
  );

  const tankerBody = reg(
    new THREE.MeshStandardMaterial({
      map: tankerSideTex,
      roughness: 0.34,
      metalness: 0.54,
    })
  );

  const tankerFront = reg(
    new THREE.MeshStandardMaterial({
      map: tankerFrontTex,
      roughness: 0.34,
      metalness: 0.54,
    })
  );

  const tankerDrum = reg(
    new THREE.MeshStandardMaterial({
      color: 0xb91c1c,
      roughness: 0.36,
      metalness: 0.48,
    })
  );

  const tankerBeacon = reg(
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.55,
      roughness: 0.18,
      metalness: 0.2,
    })
  );

  const droneEye = reg(
    new THREE.MeshStandardMaterial({
      map: droneTex,
      roughness: 0.3,
      metalness: 0.5,
    })
  );

  const laserBeam = reg(
    new THREE.MeshStandardMaterial({
      color: 0xff3b3b,
      emissive: 0xef4444,
      emissiveIntensity: 1.6,
      roughness: 0.15,
      metalness: 0.1,
    })
  );

  const rampDeck = reg(
    new THREE.MeshStandardMaterial({
      color: 0x16a34a,
      emissive: 0x14532d,
      emissiveIntensity: 0.55,
      roughness: 0.32,
      metalness: 0.65,
    })
  );

  // Glowing chevron turbo pad texture
  const turboCanvas = document.createElement('canvas');
  turboCanvas.width = 256;
  turboCanvas.height = 512;
  const tCtx = turboCanvas.getContext('2d')!;
  tCtx.fillStyle = '#071410';
  tCtx.fillRect(0, 0, 256, 512);
  tCtx.strokeStyle = '#39e600';
  tCtx.lineWidth = 10;
  tCtx.strokeRect(10, 10, 236, 492);
  for (let cy = 90; cy < 480; cy += 120) {
    tCtx.fillStyle = '#84ff4d';
    tCtx.beginPath();
    tCtx.moveTo(42, cy + 56);
    tCtx.lineTo(128, cy);
    tCtx.lineTo(214, cy + 56);
    tCtx.lineTo(188, cy + 78);
    tCtx.lineTo(128, cy + 36);
    tCtx.lineTo(68, cy + 78);
    tCtx.closePath();
    tCtx.fill();
  }
  const turboTex = new THREE.CanvasTexture(turboCanvas);
  turboTex.colorSpace = THREE.SRGBColorSpace;
  turboTex.wrapS = THREE.ClampToEdgeWrapping;
  turboTex.wrapT = THREE.RepeatWrapping;
  turboTex.anisotropy = anisotropy;
  textures.push(turboTex);

  const turboPad = reg(
    new THREE.MeshStandardMaterial({
      map: turboTex,
      emissive: 0x39e600,
      emissiveMap: turboTex,
      emissiveIntensity: 1.15,
      roughness: 0.25,
      metalness: 0.55,
    })
  );

  const benFace = reg(
    new THREE.MeshStandardMaterial({
      map: faceTex,
      roughness: 0.62,
      metalness: 0.02,
    })
  );

  const benJacket = reg(
    new THREE.MeshStandardMaterial({
      map: jacketTex,
      roughness: 0.68,
      metalness: 0.05,
    })
  );

  const omnitrixDial = reg(
    new THREE.MeshStandardMaterial({
      map: omniTex,
      emissive: 0x22c55e,
      emissiveMap: omniTex,
      emissiveIntensity: 0.85,
      roughness: 0.22,
      metalness: 0.6,
    })
  );

  const contactShadow = reg(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    })
  );

  const orbMat = reg(
    new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0x92400e,
      emissiveIntensity: 0.38,
      roughness: 0.22,
      metalness: 0.88,
    })
  );

  const orbFaceMat = reg(
    new THREE.MeshStandardMaterial({
      map: orbFaceTex,
      color: 0x65ff2e,
      emissive: 0x39e600,
      emissiveMap: orbFaceTex,
      emissiveIntensity: 1.25,
      roughness: 0.22,
      metalness: 0.35,
    })
  );

  const coreMat = reg(
    new THREE.MeshStandardMaterial({
      map: omniTex,
      emissive: 0x65ff2e,
      emissiveIntensity: 0.9,
      roughness: 0.2,
      metalness: 0.7,
    })
  );

  const mkBossCrestMat = (tex: THREE.CanvasTexture) =>
    reg(
      new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        depthWrite: false,
      })
    );

  const bossCrestMats = {
    sentry: mkBossCrestMat(bossSentryTex),
    vilgax: mkBossCrestMat(bossVilgaxTex),
    kevin11: mkBossCrestMat(bossKevin11Tex),
    hex: mkBossCrestMat(bossHexTex),
  };

  return {
    textures,
    materials,
    trackSurface,
    trackRail,
    sidewalk,
    platformEdge,
    stationSign,
    stationRoof,
    buildingMat,
    pylonBody,
    omniGlow,
    heroAccentGlow,
    headlightGlow,
    taillightGlow,
    hazardStripe,
    trainBody,
    trainRoof,
    trainFront,
    trainCabHull,
    galvanBody,
    galvanFront,
    galvanRoof,
    galvanAccent,
    plumberBody,
    plumberFront,
    plumberArmor,
    tankerBody,
    tankerFront,
    tankerDrum,
    tankerBeacon,
    droneEye,
    laserBeam,
    rampDeck,
    turboPad,
    benFace,
    benJacket,
    omnitrixDial,
    contactShadow,
    orbMat,
    orbFaceMat,
    coreMat,
    bossCrestMats,
    setColorblindMode: (enabled: boolean) => {
      if (enabled) {
        laserBeam.color.setHex(0xff6b00);
        laserBeam.emissive.setHex(0xea580c);
        taillightGlow.color.setHex(0xfb923c);
        taillightGlow.emissive.setHex(0xea580c);
        orbFaceMat.color.setHex(0x38bdf8);
        orbFaceMat.emissive.setHex(0x0284c7);
        rampDeck.color.setHex(0x0284c7);
        rampDeck.emissive.setHex(0x0c4a6e);
        turboPad.emissive.setHex(0x38bdf8);
        coreMat.emissive.setHex(0x38bdf8);
      } else {
        laserBeam.color.setHex(0xff3b3b);
        laserBeam.emissive.setHex(0xef4444);
        taillightGlow.color.setHex(0xf87171);
        taillightGlow.emissive.setHex(0xef4444);
        orbFaceMat.color.setHex(0x65ff2e);
        orbFaceMat.emissive.setHex(0x39e600);
        rampDeck.color.setHex(0x16a34a);
        rampDeck.emissive.setHex(0x14532d);
        turboPad.emissive.setHex(0x39e600);
        coreMat.emissive.setHex(0x65ff2e);
      }
    },
    setHeroSkin: (colorHex: number) => {
      omnitrixDial.emissive.setHex(colorHex);
      heroAccentGlow.color.setHex(colorHex);
      heroAccentGlow.emissive.setHex(colorHex);
    },
    setTrainTheme: (theme) => {
      if (theme === 'train_plumber_red') {
        trainBody.color.setHex(0xfca5a5);
        trainFront.color.setHex(0xfca5a5);
        trainRoof.color.setHex(0x7f1d1d);
        galvanRoof.color.setHex(0xfca5a5);
        plumberArmor.color.setHex(0xf87171);
        tankerDrum.color.setHex(0xdc2626);
      } else if (theme === 'train_galvan_cobalt') {
        trainBody.color.setHex(0x93c5fd);
        trainFront.color.setHex(0x93c5fd);
        trainRoof.color.setHex(0x1e3a8a);
        galvanRoof.color.setHex(0x93c5fd);
        plumberArmor.color.setHex(0x60a5fa);
        tankerDrum.color.setHex(0x2563eb);
      } else if (theme === 'train_gold_express') {
        trainBody.color.setHex(0xfde047);
        trainFront.color.setHex(0xfde047);
        trainRoof.color.setHex(0x78350f);
        galvanRoof.color.setHex(0xfef08a);
        plumberArmor.color.setHex(0xfbbf24);
        tankerDrum.color.setHex(0xd97706);
      } else {
        trainBody.color.setHex(0xffffff);
        trainFront.color.setHex(0xffffff);
        trainRoof.color.setHex(0x475569);
        galvanRoof.color.setHex(0xcbd5e1);
        plumberArmor.color.setHex(0x94a3b8);
        tankerDrum.color.setHex(0xb91c1c);
      }
    },
    dispose: () => {
      textures.forEach((t) => t.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
