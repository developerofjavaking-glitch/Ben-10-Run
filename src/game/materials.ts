import * as THREE from 'three';
import {
  BEN_FACE_SVG,
  DRONE_CREST_SVG,
  HAZARD_BARRIER_SVG,
  HOVER_TRAIN_SVG,
  JACKET_10_SVG,
  OMNITRIX_SVG,
  svgToCanvasTexture,
} from './svgAssets';

export interface GameMaterialLibrary {
  textures: THREE.Texture[];
  materials: THREE.Material[];
  trackSurface: THREE.MeshStandardMaterial;
  trackRail: THREE.MeshStandardMaterial;
  sidewalk: THREE.MeshStandardMaterial;
  buildingMat: THREE.MeshStandardMaterial;
  pylonBody: THREE.MeshStandardMaterial;
  omniGlow: THREE.MeshStandardMaterial;
  hazardStripe: THREE.MeshStandardMaterial;
  trainBody: THREE.MeshStandardMaterial;
  trainRoof: THREE.MeshStandardMaterial;
  trainFront: THREE.MeshStandardMaterial;
  droneEye: THREE.MeshStandardMaterial;
  laserBeam: THREE.MeshStandardMaterial;
  rampDeck: THREE.MeshStandardMaterial;
  benFace: THREE.MeshStandardMaterial;
  benJacket: THREE.MeshStandardMaterial;
  omnitrixDial: THREE.MeshStandardMaterial;
  contactShadow: THREE.MeshBasicMaterial;
  orbMat: THREE.MeshStandardMaterial;
  coreMat: THREE.MeshStandardMaterial;
  dispose: () => void;
}

function createTrackCanvasTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Asphalt base
  ctx.fillStyle = '#141a22';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle surface grain
  for (let i = 0; i < 3200; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 18 + Math.floor(Math.random() * 24);
    ctx.fillStyle = `rgb(${v},${v + 4},${v + 9})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Three lane beds with subtle rail ties
  const laneCenters = [104, 256, 408];
  laneCenters.forEach((cx) => {
    ctx.fillStyle = '#1b2430';
    ctx.fillRect(cx - 56, 0, 112, 512);

    // Metallic sleepers / tech treads
    ctx.fillStyle = '#253141';
    for (let y = 0; y < 512; y += 64) {
      ctx.fillRect(cx - 50, y + 8, 100, 14);
    }
  });

  // Glowing green Omnitrix-inspired lane dividers
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(176, 0, 6, 512);
  ctx.fillRect(330, 0, 6, 512);

  // Dashed bright inner edge guides
  ctx.fillStyle = '#86efac';
  for (let y = 0; y < 512; y += 64) {
    ctx.fillRect(177, y + 10, 4, 34);
    ctx.fillRect(331, y + 10, 4, 34);
  }

  // Outer track curbs
  ctx.fillStyle = '#334155';
  ctx.fillRect(0, 0, 26, 512);
  ctx.fillRect(486, 0, 26, 512);
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(26, 0, 5, 512);
  ctx.fillRect(481, 0, 5, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 2);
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

export function createMaterialLibrary(renderer: THREE.WebGLRenderer): GameMaterialLibrary {
  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const textures: THREE.Texture[] = [];
  const materials: THREE.Material[] = [];

  const trackTex = createTrackCanvasTexture(anisotropy);
  const windowTex = createWindowFacadeTexture(anisotropy);
  const shadowTex = createContactShadowTexture();
  const omniTex = svgToCanvasTexture(OMNITRIX_SVG, 256, 256, anisotropy, '#16a34a');
  const faceTex = svgToCanvasTexture(BEN_FACE_SVG, 256, 256, anisotropy, '#f3c6a5');
  const jacketTex = svgToCanvasTexture(JACKET_10_SVG, 256, 256, anisotropy, '#16a34a');
  const hazardTex = svgToCanvasTexture(HAZARD_BARRIER_SVG, 512, 128, anisotropy, '#facc15');
  const trainTex = svgToCanvasTexture(HOVER_TRAIN_SVG, 512, 256, anisotropy, '#1e293b');
  const droneTex = svgToCanvasTexture(DRONE_CREST_SVG, 256, 256, anisotropy, '#18181b');

  textures.push(
    trackTex,
    windowTex,
    shadowTex,
    omniTex,
    faceTex,
    jacketTex,
    hazardTex,
    trainTex,
    droneTex
  );

  const reg = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  const trackSurface = reg(
    new THREE.MeshStandardMaterial({
      map: trackTex,
      roughness: 0.78,
      metalness: 0.15,
    })
  );

  const trackRail = reg(
    new THREE.MeshStandardMaterial({
      color: 0x475569,
      roughness: 0.25,
      metalness: 0.85,
    })
  );

  const sidewalk = reg(
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.85,
      metalness: 0.08,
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
      roughness: 0.3,
      metalness: 0.8,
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

  const hazardStripe = reg(
    new THREE.MeshStandardMaterial({
      map: hazardTex,
      roughness: 0.42,
      metalness: 0.25,
    })
  );

  const trainBody = reg(
    new THREE.MeshStandardMaterial({
      map: trainTex,
      roughness: 0.32,
      metalness: 0.58,
    })
  );

  const trainRoof = reg(
    new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.55,
      metalness: 0.45,
    })
  );

  const trainFront = reg(
    new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.22,
      metalness: 0.75,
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
      emissiveIntensity: 0.5,
      roughness: 0.35,
      metalness: 0.65,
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
      color: 0x84cc16,
      emissive: 0x4ade80,
      emissiveIntensity: 1.1,
      roughness: 0.15,
      metalness: 0.75,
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

  return {
    textures,
    materials,
    trackSurface,
    trackRail,
    sidewalk,
    buildingMat,
    pylonBody,
    omniGlow,
    hazardStripe,
    trainBody,
    trainRoof,
    trainFront,
    droneEye,
    laserBeam,
    rampDeck,
    benFace,
    benJacket,
    omnitrixDial,
    contactShadow,
    orbMat,
    coreMat,
    dispose: () => {
      textures.forEach((t) => t.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
