import * as THREE from 'three';

export interface ProceduralTextureSet {
  condensationBump: THREE.CanvasTexture;
  condensationRoughness: THREE.CanvasTexture;
  liquidDepth: THREE.CanvasTexture;
  causticPool: THREE.CanvasTexture;
  iceBump: THREE.CanvasTexture;
  strawberryAlbedo: THREE.CanvasTexture;
  strawberryBump: THREE.CanvasTexture;
  blueberryAlbedo: THREE.CanvasTexture;
  huskAlbedo: THREE.CanvasTexture;
  leafAlbedo: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  particleGlow: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function createCondensationMaps(maxAniso: number): {
  bump: THREE.CanvasTexture;
  roughness: THREE.CanvasTexture;
} {
  const [bCanvas, bCtx] = makeCanvas(512, 512);
  const [rCanvas, rCtx] = makeCanvas(512, 512);

  // Fine chilled mist base (matte glass where condensation fogs)
  bCtx.fillStyle = '#080808';
  bCtx.fillRect(0, 0, 512, 512);

  rCtx.fillStyle = '#707070';
  rCtx.fillRect(0, 0, 512, 512);

  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  // Sparkling glossy water droplets & beads
  for (let i = 0; i < 640; i++) {
    const x = rand() * 512;
    const y = 60 + rand() * 410;
    const r = 1.0 + rand() * 4.8;

    const bGrad = bCtx.createRadialGradient(x - r * 0.25, y - r * 0.25, r * 0.08, x, y, r);
    bGrad.addColorStop(0, 'rgba(255,255,255,0.96)');
    bGrad.addColorStop(0.65, 'rgba(200,200,200,0.52)');
    bGrad.addColorStop(1, 'rgba(0,0,0,0)');
    bCtx.fillStyle = bGrad;
    bCtx.beginPath();
    bCtx.ellipse(x, y, r * 0.82, r * 1.2, 0, 0, Math.PI * 2);
    bCtx.fill();

    // Smooth glossy black roughness directly on each droplet so studio light sparkles
    const rGrad = rCtx.createRadialGradient(x, y, r * 0.1, x, y, r * 1.05);
    rGrad.addColorStop(0, 'rgba(8,8,8,0.95)');
    rGrad.addColorStop(0.75, 'rgba(26,26,26,0.75)');
    rGrad.addColorStop(1, 'rgba(112,112,112,0)');
    rCtx.fillStyle = rGrad;
    rCtx.beginPath();
    rCtx.ellipse(x, y, r * 0.85, r * 1.22, 0, 0, Math.PI * 2);
    rCtx.fill();
  }

  // Gravity water rivulet streaks
  for (let i = 0; i < 20; i++) {
    const x = rand() * 512;
    const startY = 72 + rand() * 140;
    const len = 85 + rand() * 170;
    const ctrlX = x + (rand() - 0.5) * 18;
    const width = 1.6 + rand() * 2.2;

    const bGrad = bCtx.createLinearGradient(x, startY, x, startY + len);
    bGrad.addColorStop(0, 'rgba(0,0,0,0)');
    bGrad.addColorStop(0.72, 'rgba(175,175,175,0.45)');
    bGrad.addColorStop(1, 'rgba(255,255,255,0.95)');
    bCtx.strokeStyle = bGrad;
    bCtx.lineWidth = width;
    bCtx.lineCap = 'round';
    bCtx.beginPath();
    bCtx.moveTo(x, startY);
    bCtx.quadraticCurveTo(ctrlX, startY + len * 0.5, x, startY + len);
    bCtx.stroke();

    rCtx.strokeStyle = 'rgba(12,12,12,0.88)';
    rCtx.lineWidth = width * 1.6;
    rCtx.lineCap = 'round';
    rCtx.beginPath();
    rCtx.moveTo(x, startY);
    rCtx.quadraticCurveTo(ctrlX, startY + len * 0.5, x, startY + len);
    rCtx.stroke();
  }

  const bump = new THREE.CanvasTexture(bCanvas);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.ClampToEdgeWrapping;
  bump.anisotropy = maxAniso;

  const roughness = new THREE.CanvasTexture(rCanvas);
  roughness.wrapS = THREE.RepeatWrapping;
  roughness.wrapT = THREE.ClampToEdgeWrapping;
  roughness.anisotropy = maxAniso;

  return { bump, roughness };
}

function createLiquidDepthTexture(maxAniso: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  // Three.js flips canvas Y on upload: top of canvas (y=0) is upper meniscus, bottom (y=256) is sham base
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.14, '#f0f0f0');
  grad.addColorStop(0.48, '#ffffff');
  grad.addColorStop(0.82, '#c8c8c8');
  grad.addColorStop(1, '#7a7a7a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle vertical refracted light caustics sweeping across the translucent liquid
  for (let i = 0; i < 12; i++) {
    const x = (i / 12) * 256 + 10;
    const w = 14 + (i % 3) * 10;
    const sGrad = ctx.createLinearGradient(x - w, 0, x + w, 0);
    sGrad.addColorStop(0, 'rgba(255,255,255,0)');
    sGrad.addColorStop(0.5, 'rgba(255,255,255,0.22)');
    sGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sGrad;
    ctx.fillRect(x - w, 0, w * 2, 256);
  }

  // Delicate suspended micro-pulp specks for authentic cold-pressed texture
  let seed = 313;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  for (let i = 0; i < 360; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const r = 0.7 + rand() * 2.4;
    ctx.fillStyle = `rgba(255,255,255,${0.05 + rand() * 0.08})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = maxAniso;
  return tex;
}

function createCausticTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.clearRect(0, 0, 512, 512);

  // Soft radiant core bounce
  const base = ctx.createRadialGradient(256, 256, 24, 256, 256, 248);
  base.addColorStop(0, 'rgba(255,255,255,0.65)');
  base.addColorStop(0.35, 'rgba(255,255,255,0.34)');
  base.addColorStop(0.7, 'rgba(255,255,255,0.12)');
  base.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);

  // Delicate refracted glass caustic filaments
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 3.5;
  for (let i = 0; i < 18; i++) {
    const angle = (i / 18) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(
      256 + Math.cos(angle) * 56,
      256 + Math.sin(angle) * 56,
      98,
      28,
      angle + 0.35,
      0,
      Math.PI * 2,
    );
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createIceBumpTexture(maxAniso: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);

  let seed = 77;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  // Gentle organic melt ripples
  for (let i = 0; i < 45; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const r = 12 + rand() * 38;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, rand() > 0.5 ? 'rgba(215,215,215,0.35)' : 'rgba(50,50,50,0.35)');
    g.addColorStop(1, 'rgba(128,128,128,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Hairline frozen crystalline cracks
  ctx.strokeStyle = 'rgba(245,245,245,0.35)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 16; i++) {
    ctx.beginPath();
    const x0 = rand() * 256;
    const y0 = rand() * 256;
    ctx.moveTo(x0, y0);
    ctx.lineTo(x0 + (rand() - 0.5) * 60, y0 + (rand() - 0.5) * 60);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAniso;
  return tex;
}

function createStrawberryTextures(maxAniso: number): {
  albedo: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} {
  const [albedoCanvas, aCtx] = makeCanvas(512, 512);
  const [bumpCanvas, bCtx] = makeCanvas(512, 512);

  const grad = aCtx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#7a0616');
  grad.addColorStop(0.45, '#b80f26');
  grad.addColorStop(0.84, '#d12633');
  grad.addColorStop(1, '#e8795b');
  aCtx.fillStyle = grad;
  aCtx.fillRect(0, 0, 512, 512);

  bCtx.fillStyle = '#9c9c9c';
  bCtx.fillRect(0, 0, 512, 512);

  const rows = 13;
  const cols = 15;
  for (let r = 1; r < rows; r++) {
    const v = r / rows;
    const y = v * 512;
    const offset = r % 2 === 0 ? 0.5 : 0;
    for (let c = 0; c < cols; c++) {
      const x = ((c + offset) / cols) * 512;

      const bGrad = bCtx.createRadialGradient(x, y, 1, x, y, 11);
      bGrad.addColorStop(0, '#ffffff');
      bGrad.addColorStop(0.42, '#2a2a2a');
      bGrad.addColorStop(1, '#9c9c9c');
      bCtx.fillStyle = bGrad;
      bCtx.beginPath();
      bCtx.ellipse(x, y, 8.2, 11.2, 0, 0, Math.PI * 2);
      bCtx.fill();

      aCtx.fillStyle = 'rgba(72, 4, 14, 0.52)';
      aCtx.beginPath();
      aCtx.ellipse(x, y, 7.6, 10.2, 0, 0, Math.PI * 2);
      aCtx.fill();

      aCtx.fillStyle = '#f5cb62';
      aCtx.beginPath();
      aCtx.ellipse(x, y, 3.6, 6.2, 0, 0, Math.PI * 2);
      aCtx.fill();
    }
  }

  const albedo = new THREE.CanvasTexture(albedoCanvas);
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.wrapS = THREE.RepeatWrapping;
  albedo.wrapT = THREE.ClampToEdgeWrapping;
  albedo.anisotropy = maxAniso;

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.ClampToEdgeWrapping;
  bump.anisotropy = maxAniso;

  return { albedo, bump };
}

function createBlueberryAlbedo(maxAniso: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#1e2759');
  grad.addColorStop(0.5, '#33468f');
  grad.addColorStop(1, '#161b42');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  let seed = 107;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  // Natural powdery silvery farina bloom patches
  for (let i = 0; i < 90; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 32 + rand() * 78;
    const g = ctx.createRadialGradient(x, y, 4, x, y, r);
    g.addColorStop(0, 'rgba(186, 206, 255, 0.18)');
    g.addColorStop(1, 'rgba(186, 206, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Tiny sparkling micro dew droplets on the skin
  for (let i = 0; i < 70; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    ctx.fillStyle = 'rgba(235, 244, 255, 0.45)';
    ctx.beginPath();
    ctx.arc(x, y, 1.5 + rand() * 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = maxAniso;
  return tex;
}

function createHuskAlbedo(maxAniso: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#965c1f');
  grad.addColorStop(0.32, '#cfa055');
  grad.addColorStop(0.84, '#ebcf91');
  grad.addColorStop(1, '#bd853c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Delicate lattice papery veins matching real physalis calyx
  ctx.strokeStyle = 'rgba(112, 58, 16, 0.42)';
  ctx.lineWidth = 2.6;
  for (let x = 12; x < 512; x += 36) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x - 16, 170, x + 16, 330, x, 512);
    ctx.stroke();
  }
  ctx.lineWidth = 1.1;
  for (let y = 24; y < 512; y += 28) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(180, y + 10, 340, y - 10, 512, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createLeafAlbedo(maxAniso: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 512);
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#184c2a');
  grad.addColorStop(0.55, '#2b7843');
  grad.addColorStop(1, '#4ca662');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 512);

  ctx.strokeStyle = 'rgba(196, 240, 198, 0.52)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(128, 0);
  ctx.lineTo(128, 490);
  ctx.stroke();

  ctx.lineWidth = 2.4;
  for (let y = 60; y < 440; y += 52) {
    ctx.beginPath();
    ctx.moveTo(128, y);
    ctx.quadraticCurveTo(64, y - 20, 16, y - 48);
    ctx.moveTo(128, y);
    ctx.quadraticCurveTo(192, y - 20, 240, y - 48);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createContactShadow(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 120);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.68)');
  grad.addColorStop(0.42, 'rgba(0, 0, 0, 0.34)');
  grad.addColorStop(0.76, 'rgba(0, 0, 0, 0.08)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  return new THREE.CanvasTexture(canvas);
}

function createParticleGlow(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(64, 64);
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.32, 'rgba(255, 255, 255, 0.72)');
  grad.addColorStop(0.7, 'rgba(255, 255, 255, 0.16)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createProceduralTextures(
  renderer: THREE.WebGLRenderer,
): ProceduralTextureSet {
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const condensation = createCondensationMaps(maxAniso);
  const liquidDepth = createLiquidDepthTexture(maxAniso);
  const causticPool = createCausticTexture();
  const iceBump = createIceBumpTexture(maxAniso);
  const strawberry = createStrawberryTextures(maxAniso);
  const blueberryAlbedo = createBlueberryAlbedo(maxAniso);
  const huskAlbedo = createHuskAlbedo(maxAniso);
  const leafAlbedo = createLeafAlbedo(maxAniso);
  const contactShadow = createContactShadow();
  const particleGlow = createParticleGlow();

  return {
    condensationBump: condensation.bump,
    condensationRoughness: condensation.roughness,
    liquidDepth,
    causticPool,
    iceBump,
    strawberryAlbedo: strawberry.albedo,
    strawberryBump: strawberry.bump,
    blueberryAlbedo,
    huskAlbedo,
    leafAlbedo,
    contactShadow,
    particleGlow,
    dispose: () => {
      condensation.bump.dispose();
      condensation.roughness.dispose();
      liquidDepth.dispose();
      causticPool.dispose();
      iceBump.dispose();
      strawberry.albedo.dispose();
      strawberry.bump.dispose();
      blueberryAlbedo.dispose();
      huskAlbedo.dispose();
      leafAlbedo.dispose();
      contactShadow.dispose();
      particleGlow.dispose();
    },
  };
}
