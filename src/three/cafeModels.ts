import * as THREE from 'three';
import type { ProceduralTextureSet } from './proceduralTextures';
import type { ArtifactId } from '../data/cafeData';

export interface AnimatedSteamRef {
  uniforms: {
    uTime: { value: number };
    uOpacity: { value: number };
  };
}

export function createSteamShaderMaterial(): {
  material: THREE.ShaderMaterial;
  uniforms: AnimatedSteamRef['uniforms'];
} {
  const uniforms = {
    uTime: { value: 0 },
    uOpacity: { value: 0.28 },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: `
      varying vec2 vUv;
      uniform float uTime;

      void main() {
        vUv = uv;
        vec3 pos = position;
        float sway = sin(uv.y * 4.5 - uTime * 1.4) * 0.08 * uv.y;
        float drift = cos(uv.y * 3.0 - uTime * 1.1) * 0.05 * uv.y;
        pos.x += sway;
        pos.z += drift;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uTime;
      uniform float uOpacity;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      void main() {
        float n1 = noise(vec2(vUv.x * 3.5, vUv.y * 4.0 - uTime * 0.55));
        float n2 = noise(vec2(vUv.x * 7.0 + 1.3, vUv.y * 6.5 - uTime * 0.85));
        float wisp = n1 * 0.65 + n2 * 0.35;
        float edgeX = smoothstep(0.0, 0.35, vUv.x) * (1.0 - smoothstep(0.65, 1.0, vUv.x));
        float fadeY = smoothstep(0.0, 0.2, vUv.y) * (1.0 - smoothstep(0.45, 1.0, vUv.y));
        float alpha = wisp * edgeX * fadeY * uOpacity;
        gl_FragColor = vec4(0.97, 0.95, 0.91, alpha);
      }
    `,
  });

  return { material, uniforms };
}

export function createContactShadowDisc(tex: THREE.Texture, radius = 1.1): THREE.Mesh {
  const geo = new THREE.CircleGeometry(radius, 32);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = 0.015;
  mesh.receiveShadow = false;
  return mesh;
}

/**
 * Composite 6-part K.H. Wurtz handleless stoneware cup + saucer + animated coffee surface + spoon + steam
 */
export function buildStonewareCupModel(
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean
): { group: THREE.Group; steamUniforms: AnimatedSteamRef['uniforms'] } {
  const group = new THREE.Group();

  const stonewareMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.stonewareColor,
    bumpMap: textures.stonewareBump,
    bumpScale: 0.012,
    roughness: 0.62,
    metalness: 0.04,
  });

  const rimGlazeMat = new THREE.MeshStandardMaterial({
    color: 0xd9d2c5,
    roughness: 0.24,
    metalness: 0.06,
  });

  // 1. Handmade stoneware saucer (LatheGeometry)
  const saucerPts = [
    new THREE.Vector2(0.001, 0.0),
    new THREE.Vector2(0.55, 0.0),
    new THREE.Vector2(0.95, 0.04),
    new THREE.Vector2(1.02, 0.14),
    new THREE.Vector2(0.99, 0.16),
    new THREE.Vector2(0.48, 0.07),
    new THREE.Vector2(0.001, 0.05),
  ];
  const saucerGeo = new THREE.LatheGeometry(saucerPts, 40);
  const saucer = new THREE.Mesh(saucerGeo, stonewareMat);
  saucer.castShadow = !isSoftwareGl;
  saucer.receiveShadow = !isSoftwareGl;
  group.add(saucer);

  // 2. Handleless Aarhus cup body (LatheGeometry with inner wall thickness)
  const cupPts = [
    new THREE.Vector2(0.001, 0.06),
    new THREE.Vector2(0.32, 0.06),
    new THREE.Vector2(0.36, 0.11),
    new THREE.Vector2(0.52, 0.56),
    new THREE.Vector2(0.56, 0.94),
    new THREE.Vector2(0.51, 0.95),
    new THREE.Vector2(0.46, 0.56),
    new THREE.Vector2(0.30, 0.15),
    new THREE.Vector2(0.001, 0.13),
  ];
  const cupGeo = new THREE.LatheGeometry(cupPts, 40);
  const cup = new THREE.Mesh(cupGeo, stonewareMat);
  cup.castShadow = !isSoftwareGl;
  cup.receiveShadow = !isSoftwareGl;
  group.add(cup);

  // 3. Glossy inner glaze lip ring
  const lipGeo = new THREE.TorusGeometry(0.535, 0.025, 12, 40);
  lipGeo.rotateX(Math.PI / 2);
  const lip = new THREE.Mesh(lipGeo, rimGlazeMat);
  lip.position.y = 0.94;
  group.add(lip);

  // 4. Coffee liquid meniscus with custom onBeforeCompile subtle micro-ripple
  const coffeeGeo = new THREE.CircleGeometry(0.485, 36);
  coffeeGeo.rotateX(-Math.PI / 2);
  const coffeeMat = new THREE.MeshPhysicalMaterial({
    color: 0x1c0d06,
    roughness: 0.18,
    metalness: 0.02,
    clearcoat: 0.55,
    clearcoatRoughness: 0.14,
    envMapIntensity: 0.28,
  });
  coffeeMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = { value: 0 };
    coffeeMat.userData.shader = shader;
    shader.vertexShader = 'uniform float uTime;\n' + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
       float dist = length(position.xz);
       transformed.y += sin(dist * 18.0 - uTime * 2.1) * 0.004;`
    );
  };
  const coffeeSurface = new THREE.Mesh(coffeeGeo, coffeeMat);
  coffeeSurface.position.y = 0.81;
  coffeeSurface.name = 'coffee-liquid';
  group.add(coffeeSurface);

  // 5. Brushed steel dosing spoon resting on saucer rim
  const spoonGroup = new THREE.Group();
  const metalMat = new THREE.MeshStandardMaterial({
    color: 0xd0ccc5,
    roughness: 0.25,
    metalness: 0.92,
  });
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.52, 0.17, 0.35),
    new THREE.Vector3(0.75, 0.18, 0.42),
    new THREE.Vector3(1.06, 0.22, 0.50),
  ]);
  const spoonHandle = new THREE.Mesh(
    new THREE.TubeGeometry(handleCurve, 14, 0.018, 8, false),
    metalMat
  );
  const spoonBowl = new THREE.Mesh(new THREE.SphereGeometry(0.065, 16, 12), metalMat);
  spoonBowl.scale.set(1.2, 0.32, 0.85);
  spoonBowl.position.set(0.48, 0.165, 0.33);
  spoonGroup.add(spoonHandle, spoonBowl);
  group.add(spoonGroup);

  // 6. Rising warm steam shader ribbons
  const { material: steamMat, uniforms: steamUniforms } = createSteamShaderMaterial();
  const steamGeo = new THREE.PlaneGeometry(0.65, 0.95, 8, 12);
  const steam1 = new THREE.Mesh(steamGeo, steamMat);
  steam1.position.set(0, 1.32, 0);
  const steam2 = new THREE.Mesh(steamGeo, steamMat);
  steam2.position.set(0.04, 1.35, 0);
  steam2.rotation.y = Math.PI / 2.2;
  group.add(steam1, steam2);

  group.add(createContactShadowDisc(textures.contactShadow, 1.2));

  return { group, steamUniforms };
}

/**
 * Composite 5-part Nordic knotted Cardamom Bun on glazed stoneware plate
 */
export function buildCardamomBunModel(
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean
): THREE.Group {
  const group = new THREE.Group();

  const plateMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.stonewareColor,
    bumpMap: textures.stonewareBump,
    bumpScale: 0.01,
    roughness: 0.42,
    metalness: 0.04,
  });

  // 1. Artisan stoneware pastry plate
  const platePts = [
    new THREE.Vector2(0.001, 0.0),
    new THREE.Vector2(0.78, 0.0),
    new THREE.Vector2(1.15, 0.07),
    new THREE.Vector2(1.18, 0.13),
    new THREE.Vector2(1.12, 0.14),
    new THREE.Vector2(0.74, 0.06),
    new THREE.Vector2(0.001, 0.05),
  ];
  const plate = new THREE.Mesh(new THREE.LatheGeometry(platePts, 40), plateMat);
  plate.castShadow = !isSoftwareGl;
  plate.receiveShadow = !isSoftwareGl;
  group.add(plate);

  // 2. Knotted brioche strands (TubeGeometry loops)
  const doughMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.pastryColor,
    bumpMap: textures.pastryBump,
    bumpScale: 0.024,
    roughness: 0.72,
    metalness: 0.02,
  });

  const bunGroup = new THREE.Group();
  bunGroup.position.y = 0.22;

  const baseCore = new THREE.Mesh(new THREE.SphereGeometry(0.52, 24, 18), doughMat);
  baseCore.scale.set(1.12, 0.44, 1.08);
  baseCore.castShadow = !isSoftwareGl;
  bunGroup.add(baseCore);

  const strandAngles = [0, 1.25, 2.5, 3.85, 5.1];
  for (let i = 0; i < strandAngles.length; i++) {
    const a = strandAngles[i];
    const pts: THREE.Vector3[] = [];
    for (let s = 0; s <= 12; s++) {
      const t = s / 12;
      const theta = a + t * Math.PI * 1.45;
      const rad = 0.18 + Math.sin(t * Math.PI) * 0.42;
      const y = 0.05 + Math.sin(t * Math.PI) * 0.24 + (i % 2) * 0.03;
      pts.push(new THREE.Vector3(Math.cos(theta) * rad, y, Math.sin(theta) * rad));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 22, 0.115, 10, false), doughMat);
    tube.castShadow = !isSoftwareGl;
    tube.receiveShadow = !isSoftwareGl;
    bunGroup.add(tube);
  }

  // 3. Instanced pearl sugar crystals (InstancedMesh)
  const sugarCount = 48;
  const sugarGeo = new THREE.DodecahedronGeometry(0.028, 0);
  const sugarMat = new THREE.MeshStandardMaterial({
    color: 0xfbf8f1,
    roughness: 0.22,
    metalness: 0.04,
  });
  const sugarInst = new THREE.InstancedMesh(sugarGeo, sugarMat, sugarCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < sugarCount; i++) {
    const ang = (i / sugarCount) * Math.PI * 6.5;
    const rad = 0.08 + ((i * 19) % 42) / 100;
    dummy.position.set(
      Math.cos(ang) * rad,
      0.26 + Math.cos(rad * 4) * 0.09,
      Math.sin(ang) * rad
    );
    dummy.rotation.set(i * 0.5, i * 0.9, i * 0.3);
    const sc = 0.75 + (i % 4) * 0.22;
    dummy.scale.set(sc, sc * 0.85, sc);
    dummy.updateMatrix();
    sugarInst.setMatrixAt(i, dummy.matrix);
  }
  sugarInst.computeBoundingSphere();
  bunGroup.add(sugarInst);

  // 4. Instanced crushed green cardamom seeds
  const seedCount = 28;
  const seedGeo = new THREE.SphereGeometry(0.018, 6, 6);
  const seedMat = new THREE.MeshStandardMaterial({
    color: 0x3b4928,
    roughness: 0.82,
    metalness: 0.0,
  });
  const seedInst = new THREE.InstancedMesh(seedGeo, seedMat, seedCount);
  for (let i = 0; i < seedCount; i++) {
    const ang = (i / seedCount) * Math.PI * 5.2 + 0.4;
    const rad = 0.06 + ((i * 23) % 44) / 100;
    dummy.position.set(
      Math.cos(ang) * rad,
      0.27 + Math.cos(rad * 3.8) * 0.08,
      Math.sin(ang) * rad
    );
    dummy.scale.set(1.3, 0.7, 0.8);
    dummy.rotation.set(0, ang, 0.3);
    dummy.updateMatrix();
    seedInst.setMatrixAt(i, dummy.matrix);
  }
  seedInst.computeBoundingSphere();
  bunGroup.add(seedInst);

  group.add(bunGroup);
  group.add(createContactShadowDisc(textures.contactShadow, 1.35));
  return group;
}

/**
 * Composite 6-part V60 Glass Pour-Over Server, Oak Collar, Ceramic Dripper, and Coffee Liquid
 */
export function buildPourOverModel(
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean
): THREE.Group {
  const group = new THREE.Group();

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4f7f8,
    roughness: 0.06,
    metalness: 0.0,
    transmission: isSoftwareGl ? 0 : 0.88,
    transparent: true,
    opacity: isSoftwareGl ? 0.38 : 1.0,
    ior: 1.52,
    thickness: 0.35,
    depthWrite: false,
  });

  // 1. Borosilicate glass server carafe
  const carafePts = [
    new THREE.Vector2(0.001, 0.0),
    new THREE.Vector2(0.54, 0.0),
    new THREE.Vector2(0.62, 0.24),
    new THREE.Vector2(0.46, 0.68),
    new THREE.Vector2(0.36, 0.94),
    new THREE.Vector2(0.42, 1.05),
  ];
  const carafe = new THREE.Mesh(new THREE.LatheGeometry(carafePts, 36), glassMat);
  carafe.renderOrder = 2;
  group.add(carafe);

  // 2. Brewed filter coffee inside carafe
  const liquidPts = [
    new THREE.Vector2(0.001, 0.03),
    new THREE.Vector2(0.50, 0.03),
    new THREE.Vector2(0.57, 0.24),
    new THREE.Vector2(0.47, 0.48),
    new THREE.Vector2(0.001, 0.48),
  ];
  const coffeeMat = new THREE.MeshPhysicalMaterial({
    color: 0x3b1c0e,
    roughness: 0.1,
    clearcoat: 0.85,
  });
  const liquid = new THREE.Mesh(new THREE.LatheGeometry(liquidPts, 32), coffeeMat);
  liquid.renderOrder = 1;
  group.add(liquid);

  // 3. Soap-treated oak neck collar
  const oakMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.oakColor,
    bumpMap: textures.oakBump,
    bumpScale: 0.01,
    roughness: 0.78,
    metalness: 0.02,
  });
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.41, 0.22, 28, 1, true), oakMat);
  collar.position.y = 0.84;
  collar.castShadow = !isSoftwareGl;
  group.add(collar);

  // 4. Ceramic V60 Dripper cone
  const dripperMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.stonewareColor,
    bumpMap: textures.stonewareBump,
    bumpScale: 0.012,
    roughness: 0.32,
    metalness: 0.05,
  });
  const dripperPts = [
    new THREE.Vector2(0.14, 1.02),
    new THREE.Vector2(0.56, 1.62),
    new THREE.Vector2(0.53, 1.64),
    new THREE.Vector2(0.12, 1.02),
  ];
  const dripper = new THREE.Mesh(new THREE.LatheGeometry(dripperPts, 32), dripperMat);
  dripper.castShadow = !isSoftwareGl;
  group.add(dripper);

  // 5. Paper filter cone & fresh coffee bed
  const filterMat = new THREE.MeshStandardMaterial({
    color: 0xf5efe4,
    roughness: 0.92,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });
  const filter = new THREE.Mesh(new THREE.ConeGeometry(0.49, 0.56, 28, 1, true), filterMat);
  filter.rotation.x = Math.PI;
  filter.position.y = 1.40;
  group.add(filter);

  const bed = new THREE.Mesh(
    new THREE.CircleGeometry(0.31, 24),
    new THREE.MeshStandardMaterial({ color: 0x3b2416, roughness: 0.9 })
  );
  bed.rotation.x = -Math.PI / 2;
  bed.position.y = 1.44;
  group.add(bed);

  group.add(createContactShadowDisc(textures.contactShadow, 0.95));
  return group;
}

/**
 * Composite 4-part La Cabra Roastery Coffee Box + Twine Tie + Stoneware Dosing Tray with Instanced Beans
 */
export function buildRoasteryBoxModel(
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean
): THREE.Group {
  const group = new THREE.Group();

  const paperMat = new THREE.MeshStandardMaterial({
    color: 0xefeae0,
    roughness: 0.88,
    metalness: 0.0,
  });
  const labelMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.roasteryLabel,
    roughness: 0.78,
    metalness: 0.0,
  });

  // 1. Minimalist rectangular coffee box
  const boxGeo = new THREE.BoxGeometry(0.76, 1.28, 0.48);
  const boxMaterials = [paperMat, paperMat, paperMat, paperMat, labelMat, paperMat];
  const box = new THREE.Mesh(boxGeo, boxMaterials);
  box.position.set(-0.28, 0.64, 0);
  box.rotation.y = 0.16;
  box.castShadow = !isSoftwareGl;
  box.receiveShadow = !isSoftwareGl;
  group.add(box);

  // 2. Linen twine band wrapped around box
  const twineMat = new THREE.MeshStandardMaterial({
    color: 0xa68f71,
    roughness: 0.92,
    metalness: 0.0,
  });
  const twineBand = new THREE.Mesh(new THREE.BoxGeometry(0.025, 1.30, 0.50), twineMat);
  twineBand.position.set(-0.28, 0.64, 0);
  twineBand.rotation.y = 0.16;
  group.add(twineBand);

  // 3. Stoneware dosing tray beside box
  const trayPts = [
    new THREE.Vector2(0.001, 0.0),
    new THREE.Vector2(0.42, 0.0),
    new THREE.Vector2(0.56, 0.12),
    new THREE.Vector2(0.53, 0.15),
    new THREE.Vector2(0.38, 0.05),
    new THREE.Vector2(0.001, 0.05),
  ];
  const trayMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.stonewareColor,
    bumpMap: textures.stonewareBump,
    bumpScale: 0.01,
    roughness: 0.55,
    metalness: 0.04,
  });
  const tray = new THREE.Mesh(new THREE.LatheGeometry(trayPts, 32), trayMat);
  tray.position.set(0.58, 0.0, 0.24);
  tray.castShadow = !isSoftwareGl;
  tray.receiveShadow = !isSoftwareGl;
  group.add(tray);

  // 4. Instanced light-roasted coffee beans inside dosing tray
  const beanCount = 34;
  const beanGeo = new THREE.SphereGeometry(0.042, 10, 8);
  const beanMat = new THREE.MeshStandardMaterial({
    color: 0x6f482b,
    roughness: 0.65,
    metalness: 0.04,
  });
  const beanInst = new THREE.InstancedMesh(beanGeo, beanMat, beanCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < beanCount; i++) {
    const ang = (i / beanCount) * Math.PI * 6;
    const rad = 0.04 + ((i * 17) % 34) / 100;
    dummy.position.set(
      0.58 + Math.cos(ang) * rad,
      0.08 + (i % 3) * 0.022,
      0.24 + Math.sin(ang) * rad
    );
    dummy.scale.set(1.25, 0.7, 0.9);
    dummy.rotation.set(i * 0.4, ang, i * 0.2);
    dummy.updateMatrix();
    beanInst.setMatrixAt(i, dummy.matrix);
  }
  beanInst.computeBoundingSphere();
  group.add(beanInst);

  group.add(createContactShadowDisc(textures.contactShadow, 1.35));
  return group;
}

export function buildArtifactModel(
  id: ArtifactId,
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean
): { group: THREE.Group; steamUniforms?: AnimatedSteamRef['uniforms'] } {
  switch (id) {
    case 'stoneware-cup':
      return buildStonewareCupModel(textures, isSoftwareGl);
    case 'cardamom-bun':
      return { group: buildCardamomBunModel(textures, isSoftwareGl) };
    case 'pourover-carafe':
      return { group: buildPourOverModel(textures, isSoftwareGl) };
    case 'roastery-box':
      return { group: buildRoasteryBoxModel(textures, isSoftwareGl) };
  }
}
