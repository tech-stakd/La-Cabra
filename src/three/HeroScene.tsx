import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  applyStudioEnvironment,
  createAfterDrawScheduler,
  createStudioRenderer,
  detectSoftwareWebGL,
  disposeObjectHierarchy,
  isWebGLAvailable,
} from './webglUtils';
import { createProceduralTextureSet } from './proceduralTextures';
import { buildCardamomBunModel, buildStonewareCupModel } from './cafeModels';
import { CAFE_IMAGES } from '../data/cafeData';

interface HeroSceneProps {
  scrollProgressRef: React.MutableRefObject<number>;
  gyroTiltRef: React.MutableRefObject<{ x: number; y: number }>;
}

const _targetCamPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();

export function HeroScene({ scrollProgressRef, gyroTiltRef }: HeroSceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglReady, setWebglReady] = useState(true);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    if (!isWebGLAvailable()) {
      setWebglReady(false);
      return;
    }

    const isSoftwareGl = detectSoftwareWebGL();
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = createStudioRenderer(isSoftwareGl);
    } catch {
      setWebglReady(false);
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#191714');
    scene.fog = new THREE.FogExp2('#191714', 0.055);

    const envTex = applyStudioEnvironment(renderer, scene);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 60);
    camera.position.set(1.6, 2.05, 4.9);

    // Warm morning key light + cool sky/ground fill
    const hemiLight = new THREE.HemisphereLight(0xcdd6df, 0x3b2c1e, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffe6c4, 2.15);
    keyLight.position.set(4.5, 6.2, 3.8);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 16;
      keyLight.shadow.camera.left = -3.2;
      keyLight.shadow.camera.right = 3.2;
      keyLight.shadow.camera.top = 3.2;
      keyLight.shadow.camera.bottom = -3.2;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd9c3a5, 0.85);
    rimLight.position.set(-4.0, 3.2, -3.5);
    scene.add(rimLight);

    // Custom GLSL atmospheric shader backdrop
    const backdropGeo = new THREE.PlaneGeometry(24, 14);
    const backdropUniforms = {
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
    };
    const backdropMat = new THREE.ShaderMaterial({
      uniforms: backdropUniforms,
      depthWrite: false,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        uniform float uTime;
        uniform vec2 uPointer;

        void main() {
          vec2 center = vec2(0.64 + uPointer.x * 0.05, 0.54 + uPointer.y * 0.04);
          float d = distance(vUv, center);
          float glow = smoothstep(0.62, 0.04, d);
          float wave = sin(vUv.x * 3.0 + uTime * 0.25) * cos(vUv.y * 2.2 - uTime * 0.2) * 0.02;
          vec3 darkBase = vec3(0.098, 0.090, 0.078);
          vec3 warmAmber = vec3(0.30, 0.19, 0.11);
          vec3 col = mix(darkBase, warmAmber, clamp(glow * 0.65 + wave, 0.0, 1.0));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const backdropMesh = new THREE.Mesh(backdropGeo, backdropMat);
    backdropMesh.position.set(0, 1.5, -5.8);
    scene.add(backdropMesh);

    const textures = createProceduralTextureSet(renderer.capabilities.getMaxAnisotropy());

    // Smoked Danish Oak Tasting Plinth (dark warm wood so light stoneware & pastry lead)
    const stageGroup = new THREE.Group();
    stageGroup.position.set(1.05, -0.32, 0);
    scene.add(stageGroup);

    const smokedOakMat = new THREE.MeshStandardMaterial({
      color: 0x453628,
      map: textures.oakColor,
      bumpMap: textures.oakBump,
      bumpScale: 0.016,
      roughness: 0.78,
      metalness: 0.04,
      envMapIntensity: 0.45,
    });
    const plinthTop = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.78, 0.14, 48), smokedOakMat);
    plinthTop.position.y = -0.07;
    plinthTop.receiveShadow = !isSoftwareGl;
    stageGroup.add(plinthTop);

    const stoneMat = new THREE.MeshStandardMaterial({
      color: 0x26211c,
      roughness: 0.88,
      metalness: 0.05,
    });
    const plinthPedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.32, 1.44, 0.95, 36), stoneMat);
    plinthPedestal.position.y = -0.61;
    stageGroup.add(plinthPedestal);

    // K.H. Wurtz Cup + Saucer + Rising Steam (left-front of plinth)
    const { group: cupGroup, steamUniforms } = buildStonewareCupModel(textures, isSoftwareGl);
    cupGroup.position.set(-0.56, 0, 0.24);
    cupGroup.scale.setScalar(0.84);
    stageGroup.add(cupGroup);

    // Signature Knotted Cardamom Bun on Plate (right-front beside cup, never occluded)
    const bunGroup = buildCardamomBunModel(textures, isSoftwareGl);
    bunGroup.position.set(0.68, 0, 0.14);
    bunGroup.scale.setScalar(0.70);
    bunGroup.rotation.y = -0.35;
    stageGroup.add(bunGroup);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Pointer & Touch interactive state
    const pointerTarget = { x: 0, y: 0 };
    const pointerSmooth = { x: 0, y: 0 };
    const lookCurrent = new THREE.Vector3(0.32, 0.18, 0);

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      pointerTarget.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerTarget.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let disposed = false;
    let inViewport = true;
    let rafId = 0;
    const timers = new Set<number>();
    const afterDraw = createAfterDrawScheduler(renderer, (id) => timers.add(id));
    const startTime = performance.now();
    let lastTime = startTime;

    const renderFrame = (now: number) => {
      const dt = Math.min(Math.max((now - lastTime) / 1000, 0.001), 0.1);
      const elapsed = (now - startTime) / 1000;
      lastTime = now;

      const motionFactor = prefersReducedMotion ? 0.05 : 1;

      pointerSmooth.x = THREE.MathUtils.damp(
        pointerSmooth.x,
        pointerTarget.x + gyroTiltRef.current.x,
        4.2,
        dt
      );
      pointerSmooth.y = THREE.MathUtils.damp(
        pointerSmooth.y,
        pointerTarget.y + gyroTiltRef.current.y,
        4.2,
        dt
      );

      const scrollP = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);

      // Update shaders
      steamUniforms.uTime.value = elapsed * motionFactor;
      backdropUniforms.uTime.value = elapsed * motionFactor;
      backdropUniforms.uPointer.value.set(pointerSmooth.x, pointerSmooth.y);

      const coffeeMesh = cupGroup.getObjectByName('coffee-liquid') as THREE.Mesh | undefined;
      const coffeeShader = coffeeMesh && (coffeeMesh.material as THREE.Material).userData?.shader;
      if (coffeeShader) {
        coffeeShader.uniforms.uTime.value = elapsed * motionFactor;
      }

      // Gentle turntable drift + pointer response (kept bounded so cup & bun never cross)
      stageGroup.rotation.y =
        Math.sin(elapsed * 0.25) * 0.18 * motionFactor + pointerSmooth.x * 0.16 + scrollP * 0.65;
      stageGroup.rotation.x = pointerSmooth.y * 0.04;

      // Responsive framing: place stage right on desktop, centered-high on narrow mobile
      const vw = container.clientWidth || window.innerWidth;
      const isNarrow = vw < 900;
      const targetFov = isNarrow ? 48 : 36;
      if (Math.abs(camera.fov - targetFov) > 0.1) {
        camera.fov = targetFov;
        camera.updateProjectionMatrix();
      }
      const stageTargetX = isNarrow ? 0.0 : 1.08;
      const stageTargetY = isNarrow ? 0.95 : -0.30;
      const stageTargetScale = isNarrow ? 0.58 : 1.0;
      stageGroup.position.x = THREE.MathUtils.damp(stageGroup.position.x, stageTargetX, 5, dt);
      stageGroup.position.y = THREE.MathUtils.damp(stageGroup.position.y, stageTargetY, 5, dt);
      const nextScale = THREE.MathUtils.damp(stageGroup.scale.x, stageTargetScale, 5, dt);
      stageGroup.scale.setScalar(nextScale);

      // Scroll-driven camera movement
      _targetCamPos.set(
        (isNarrow ? 0.0 : 0.72) + pointerSmooth.x * 0.36 - scrollP * 0.55,
        (isNarrow ? 2.05 : 1.85) + pointerSmooth.y * 0.18 + scrollP * 0.55,
        (isNarrow ? 7.2 : 5.15) - scrollP * 0.65
      );
      camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCamPos.x, 4.5, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCamPos.y, 4.5, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCamPos.z, 4.5, dt);

      _targetLook.set(isNarrow ? 0.0 : 0.26, isNarrow ? -0.55 - scrollP * 0.1 : 0.16 - scrollP * 0.14, 0);
      lookCurrent.x = THREE.MathUtils.damp(lookCurrent.x, _targetLook.x, 5, dt);
      lookCurrent.y = THREE.MathUtils.damp(lookCurrent.y, _targetLook.y, 5, dt);
      lookCurrent.z = THREE.MathUtils.damp(lookCurrent.z, _targetLook.z, 5, dt);
      camera.lookAt(lookCurrent);

      renderer.render(scene, camera);
    };

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.fov = w < 900 ? 48 : 36;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderFrame(performance.now());
    };
    window.addEventListener('resize', onResize);

    const onContextLost = (e: Event) => {
      e.preventDefault();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const scheduleNext = () => {
      if (disposed || prefersReducedMotion || !inViewport) return;
      if (isSoftwareGl) {
        afterDraw(animate);
      } else {
        rafId = requestAnimationFrame(animate);
      }
    };

    const animate = () => {
      if (disposed || !inViewport) return;
      renderFrame(performance.now());
      scheduleNext();
    };

    // Pause animation loop while hero is scrolled off-screen to preserve CPU
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? true;
        const wasHidden = !inViewport;
        inViewport = visible;
        if (visible && wasHidden && !disposed) {
          lastTime = performance.now();
          animate();
        }
      },
      { threshold: 0.02 }
    );
    observer.observe(container);

    // Sync camera immediately on frame 0 so first paint has exact composition
    const vw0 = container.clientWidth || window.innerWidth;
    const isNarrow0 = vw0 < 900;
    camera.fov = isNarrow0 ? 48 : 36;
    camera.updateProjectionMatrix();
    stageGroup.position.set(isNarrow0 ? 0.0 : 1.08, isNarrow0 ? 0.95 : -0.30, 0);
    stageGroup.scale.setScalar(isNarrow0 ? 0.58 : 1.0);
    camera.position.set(isNarrow0 ? 0.0 : 0.72, isNarrow0 ? 2.05 : 1.85, isNarrow0 ? 7.2 : 5.15);
    camera.lookAt(isNarrow0 ? 0.0 : 0.26, isNarrow0 ? -0.55 : 0.16, 0);
    renderFrame(performance.now());
    scheduleNext();

    return () => {
      disposed = true;
      observer.disconnect();
      cancelAnimationFrame(rafId);
      timers.forEach((id) => clearTimeout(id));
      timers.clear();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      disposeObjectHierarchy(scene);
      envTex.dispose();
      renderer.dispose();
    };
  }, [scrollProgressRef, gyroTiltRef]);

  return (
    <div className="relative w-full h-full">
      {webglReady ? (
        <div
          ref={mountRef}
          data-testid="hero-3d-canvas"
          className="w-full h-full"
          aria-label="Interactive 3D La Cabra stoneware cup and cardamom bun scene"
        />
      ) : (
        <div className="w-full h-full relative overflow-hidden bg-[#191714]">
          <img
            src={CAFE_IMAGES.cardamomBun}
            alt="La Cabra cardamom bun and stoneware coffee cup"
            className="w-full h-full object-cover opacity-55"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#191714] via-[#191714]/65 to-transparent" />
        </div>
      )}
    </div>
  );
}
