import * as THREE from 'three';

function createSeededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export interface ProceduralTextureSet {
  stonewareColor: THREE.CanvasTexture;
  stonewareBump: THREE.CanvasTexture;
  oakColor: THREE.CanvasTexture;
  oakBump: THREE.CanvasTexture;
  pastryColor: THREE.CanvasTexture;
  pastryBump: THREE.CanvasTexture;
  tileColor: THREE.CanvasTexture;
  tileBump: THREE.CanvasTexture;
  roasteryLabel: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
}

export function createProceduralTextureSet(maxAnisotropy: number): ProceduralTextureSet {
  const aniso = Math.max(1, Math.min(maxAnisotropy, 8));

  // 1. K.H. Wurtz speckled Danish stoneware glaze
  const stoneCanvas = document.createElement('canvas');
  stoneCanvas.width = 512;
  stoneCanvas.height = 512;
  const sctx = stoneCanvas.getContext('2d')!;
  const sGrad = sctx.createLinearGradient(0, 0, 0, 512);
  sGrad.addColorStop(0, '#D8D2C6');
  sGrad.addColorStop(0.65, '#C4BDB0');
  sGrad.addColorStop(1, '#9E9689');
  sctx.fillStyle = sGrad;
  sctx.fillRect(0, 0, 512, 512);

  const rand1 = createSeededRandom(101);
  // Subtle wheel-thrown horizontal bands
  for (let y = 0; y < 512; y += 4) {
    const alpha = 0.03 + rand1() * 0.04;
    sctx.fillStyle = `rgba(70, 62, 54, ${alpha})`;
    sctx.fillRect(0, y, 512, 2);
  }
  // Iron-oxide speckles characteristic of Wurtz ash glaze
  for (let i = 0; i < 2400; i++) {
    const x = rand1() * 512;
    const y = rand1() * 512;
    const r = 0.6 + rand1() * 1.9;
    sctx.fillStyle = rand1() > 0.35 ? 'rgba(68, 58, 48, 0.36)' : 'rgba(245, 240, 232, 0.35)';
    sctx.beginPath();
    sctx.arc(x, y, r, 0, Math.PI * 2);
    sctx.fill();
  }
  const stonewareColor = new THREE.CanvasTexture(stoneCanvas);
  stonewareColor.colorSpace = THREE.SRGBColorSpace;
  stonewareColor.wrapS = THREE.RepeatWrapping;
  stonewareColor.wrapT = THREE.RepeatWrapping;
  stonewareColor.anisotropy = aniso;

  const stoneBumpCanvas = document.createElement('canvas');
  stoneBumpCanvas.width = 256;
  stoneBumpCanvas.height = 256;
  const sbctx = stoneBumpCanvas.getContext('2d')!;
  sbctx.fillStyle = '#808080';
  sbctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 3) {
    sbctx.fillStyle = `rgb(${120 + Math.floor(rand1() * 20)}, ${120 + Math.floor(rand1() * 20)}, ${120 + Math.floor(rand1() * 20)})`;
    sbctx.fillRect(0, y, 256, 2);
  }
  const stonewareBump = new THREE.CanvasTexture(stoneBumpCanvas);
  stonewareBump.wrapS = THREE.RepeatWrapping;
  stonewareBump.wrapT = THREE.RepeatWrapping;

  // 2. Soap-treated Danish oak grain
  const oakCanvas = document.createElement('canvas');
  oakCanvas.width = 512;
  oakCanvas.height = 512;
  const octx = oakCanvas.getContext('2d')!;
  octx.fillStyle = '#C9B192';
  octx.fillRect(0, 0, 512, 512);
  const rand2 = createSeededRandom(202);
  for (let i = 0; i < 160; i++) {
    const y = rand2() * 512;
    const h = 1 + rand2() * 4;
    octx.fillStyle = rand2() > 0.5 ? 'rgba(138, 108, 76, 0.16)' : 'rgba(225, 206, 178, 0.15)';
    octx.fillRect(0, y, 512, h);
  }
  const oakColor = new THREE.CanvasTexture(oakCanvas);
  oakColor.colorSpace = THREE.SRGBColorSpace;
  oakColor.wrapS = THREE.RepeatWrapping;
  oakColor.wrapT = THREE.RepeatWrapping;
  oakColor.anisotropy = aniso;

  const oakBump = new THREE.CanvasTexture(oakCanvas);
  oakBump.wrapS = THREE.RepeatWrapping;
  oakBump.wrapT = THREE.RepeatWrapping;

  // 3. Caramelized laminated cardamom pastry crust
  const pastryCanvas = document.createElement('canvas');
  pastryCanvas.width = 512;
  pastryCanvas.height = 512;
  const pctx = pastryCanvas.getContext('2d')!;
  const pGrad = pctx.createLinearGradient(0, 0, 512, 512);
  pGrad.addColorStop(0, '#B9783B');
  pGrad.addColorStop(0.5, '#9B5B25');
  pGrad.addColorStop(1, '#7D4216');
  pctx.fillStyle = pGrad;
  pctx.fillRect(0, 0, 512, 512);
  const rand3 = createSeededRandom(303);
  for (let i = 0; i < 240; i++) {
    const x = rand3() * 512;
    const y = rand3() * 512;
    pctx.fillStyle = rand3() > 0.4 ? 'rgba(232, 186, 122, 0.24)' : 'rgba(72, 34, 12, 0.22)';
    pctx.fillRect(x, y, 18 + rand3() * 44, 3 + rand3() * 6);
  }
  const pastryColor = new THREE.CanvasTexture(pastryCanvas);
  pastryColor.colorSpace = THREE.SRGBColorSpace;
  pastryColor.wrapS = THREE.RepeatWrapping;
  pastryColor.wrapT = THREE.RepeatWrapping;
  pastryColor.anisotropy = aniso;

  const pastryBump = new THREE.CanvasTexture(pastryCanvas);
  pastryBump.wrapS = THREE.RepeatWrapping;
  pastryBump.wrapT = THREE.RepeatWrapping;

  // 4. Bespoke vertical glazed ceramic counter tiles (K.H. Wurtz style)
  const tileCanvas = document.createElement('canvas');
  tileCanvas.width = 512;
  tileCanvas.height = 512;
  const tctx = tileCanvas.getContext('2d')!;
  tctx.fillStyle = '#B8B3A8';
  tctx.fillRect(0, 0, 512, 512);
  const rand4 = createSeededRandom(404);
  const cols = 8;
  const rows = 4;
  const cw = 512 / cols;
  const rh = 512 / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const shade = 148 + Math.floor((rand4() - 0.5) * 26);
      tctx.fillStyle = `rgb(${shade}, ${shade - 3}, ${shade - 8})`;
      tctx.fillRect(c * cw + 2, r * rh + 2, cw - 4, rh - 4);
      // Subtle glaze rim
      tctx.strokeStyle = 'rgba(240, 236, 228, 0.25)';
      tctx.lineWidth = 1.5;
      tctx.strokeRect(c * cw + 3, r * rh + 3, cw - 6, rh - 6);
    }
  }
  const tileColor = new THREE.CanvasTexture(tileCanvas);
  tileColor.colorSpace = THREE.SRGBColorSpace;
  tileColor.wrapS = THREE.RepeatWrapping;
  tileColor.wrapT = THREE.RepeatWrapping;
  tileColor.repeat.set(3, 1);
  tileColor.anisotropy = aniso;

  const tileBumpCanvas = document.createElement('canvas');
  tileBumpCanvas.width = 512;
  tileBumpCanvas.height = 512;
  const tbctx = tileBumpCanvas.getContext('2d')!;
  tbctx.fillStyle = '#404040';
  tbctx.fillRect(0, 0, 512, 512);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      tbctx.fillStyle = '#D8D8D8';
      tbctx.fillRect(c * cw + 2, r * rh + 2, cw - 4, rh - 4);
    }
  }
  const tileBump = new THREE.CanvasTexture(tileBumpCanvas);
  tileBump.wrapS = THREE.RepeatWrapping;
  tileBump.wrapT = THREE.RepeatWrapping;
  tileBump.repeat.set(3, 1);

  // 5. Minimalist cotton-paper Roastery Box label
  const boxCanvas = document.createElement('canvas');
  boxCanvas.width = 512;
  boxCanvas.height = 512;
  const bctx = boxCanvas.getContext('2d')!;
  bctx.fillStyle = '#EFECE4';
  bctx.fillRect(0, 0, 512, 512);
  bctx.strokeStyle = 'rgba(26, 24, 22, 0.14)';
  bctx.lineWidth = 2;
  bctx.strokeRect(36, 36, 440, 440);
  bctx.fillStyle = '#1A1816';
  bctx.font = '500 28px Georgia, serif';
  bctx.textAlign = 'center';
  bctx.fillText('LA CABRA', 256, 150);
  bctx.fillStyle = '#5E584F';
  bctx.font = '400 15px sans-serif';
  bctx.fillText('AARHUS  ·  NEW YORK', 256, 186);
  bctx.fillStyle = '#8D5B34';
  bctx.fillRect(216, 224, 80, 2);
  bctx.fillStyle = '#1A1816';
  bctx.font = '500 20px Georgia, serif';
  bctx.fillText('Single Origin · Light Roast', 256, 276);
  bctx.fillStyle = '#5E584F';
  bctx.font = '400 14px monospace';
  bctx.fillText('250G  /  WHOLE BEAN', 256, 316);
  const roasteryLabel = new THREE.CanvasTexture(boxCanvas);
  roasteryLabel.colorSpace = THREE.SRGBColorSpace;
  roasteryLabel.anisotropy = aniso;

  // 6. Soft radial contact shadow disc
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 256;
  shadowCanvas.height = 256;
  const shctx = shadowCanvas.getContext('2d')!;
  const shGrad = shctx.createRadialGradient(128, 128, 12, 128, 128, 126);
  shGrad.addColorStop(0, 'rgba(20, 16, 12, 0.45)');
  shGrad.addColorStop(0.55, 'rgba(20, 16, 12, 0.18)');
  shGrad.addColorStop(1, 'rgba(20, 16, 12, 0)');
  shctx.fillStyle = shGrad;
  shctx.fillRect(0, 0, 256, 256);
  const contactShadow = new THREE.CanvasTexture(shadowCanvas);

  return {
    stonewareColor,
    stonewareBump,
    oakColor,
    oakBump,
    pastryColor,
    pastryBump,
    tileColor,
    tileBump,
    roasteryLabel,
    contactShadow,
  };
}
