import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { ChevronDown, ChevronUp, RotateCcw, Sun } from 'lucide-react';
import { ARTIFACT_LABELS, type ArtifactId, CAFE_IMAGES } from '../data/cafeData';
import {
  applyStudioEnvironment,
  createAfterDrawScheduler,
  createStudioRenderer,
  detectSoftwareWebGL,
  disposeObjectHierarchy,
  isWebGLAvailable,
} from './webglUtils';
import { createProceduralTextureSet, type ProceduralTextureSet } from './proceduralTextures';
import { buildArtifactModel } from './cafeModels';

interface ProductViewer3DProps {
  activeArtifact: ArtifactId;
  onSelectArtifact: (id: ArtifactId) => void;
}

type LightingPreset = 'morning' | 'roast';

export function ProductViewer3D({ activeArtifact, onSelectArtifact }: ProductViewer3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [lightingMood, setLightingMood] = useState<LightingPreset>('morning');
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [webglSupported, setWebglSupported] = useState(true);

  const sceneControllerRef = useRef<{
    setArtifact: (id: ArtifactId) => void;
    setLighting: (mood: LightingPreset) => void;
    resetCamera: () => void;
  } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    if (!isWebGLAvailable()) {
      setWebglSupported(false);
      return;
    }

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = createStudioRenderer(isSoftwareGl);
    } catch {
      setWebglSupported(false);
      return;
    }

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 480;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#EDE8DE');
    scene.fog = new THREE.Fog('#EDE8DE', 7, 16);

    const envTex = applyStudioEnvironment(renderer, scene);

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    camera.position.set(2.1, 1.75, 2.95);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 1.9;
    controls.maxDistance = 5.0;
    controls.minPolarAngle = 0.3;
    controls.maxPolarAngle = Math.PI / 2 - 0.08;
    controls.target.set(0, 0.52, 0);
    controls.update();

    // Lighting rig
    const hemiLight = new THREE.HemisphereLight(0xf6f3ec, 0x8f8272, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.2);
    keyLight.position.set(3.5, 5.2, 3.2);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -2.5;
      keyLight.shadow.camera.right = 2.5;
      keyLight.shadow.camera.top = 2.5;
      keyLight.shadow.camera.bottom = -2.5;
      keyLight.shadow.bias = -0.0005;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd9c2a3, 0.85);
    rimLight.position.set(-3.2, 2.4, -2.6);
    scene.add(rimLight);

    const textures: ProceduralTextureSet = createProceduralTextureSet(
      renderer.capabilities.getMaxAnisotropy()
    );

    // Subtle limestone display plinth
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(1.55, 1.65, 0.14, 48),
      new THREE.MeshStandardMaterial({
        color: 0xd4ccbd,
        roughness: 0.85,
        metalness: 0.02,
      })
    );
    pedestal.position.y = -0.07;
    pedestal.receiveShadow = !isSoftwareGl;
    scene.add(pedestal);

    const artifactHolder = new THREE.Group();
    scene.add(artifactHolder);

    let currentSteamUniforms: { uTime: { value: number } } | undefined;
    let targetScale = 1;
    let currentScale = 0.85;
    let targetCameraReset = false;

    const loadArtifact = (id: ArtifactId) => {
      while (artifactHolder.children.length > 0) {
        const child = artifactHolder.children[0];
        artifactHolder.remove(child);
        disposeObjectHierarchy(child);
      }
      const { group, steamUniforms } = buildArtifactModel(id, textures, isSoftwareGl);
      currentSteamUniforms = steamUniforms;
      artifactHolder.add(group);
      currentScale = 0.86;
      targetScale = 1.0;
    };

    loadArtifact(activeArtifact);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let disposed = false;
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    const timers = new Set<number>();
    const afterDraw = createAfterDrawScheduler(renderer, (id) => timers.add(id));
    const startTime = performance.now();
    let lastTime = startTime;

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const now = performance.now();
        const dt = Math.min(Math.max((now - lastTime) / 1000, 0.001), 0.1);
        const elapsed = (now - startTime) / 1000;
        lastTime = now;

        if (Math.abs(currentScale - targetScale) > 0.002) {
          currentScale = THREE.MathUtils.damp(currentScale, targetScale, 9, dt);
          artifactHolder.scale.setScalar(currentScale);
          renderDirty = true;
        }

        if (targetCameraReset) {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, 2.1, 7, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, 1.75, 7, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, 2.95, 7, dt);
          if (camera.position.distanceTo(new THREE.Vector3(2.1, 1.75, 2.95)) < 0.03) {
            targetCameraReset = false;
          } else {
            renderDirty = true;
          }
        }

        if (currentSteamUniforms) {
          currentSteamUniforms.uTime.value = elapsed;
        }

        const stillDamping = controls.update();
        if (stillDamping) renderDirty = true;

        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (renderDirty && !disposed) requestRender();
        };
        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    }

    const onControlChange = () => requestRender();
    const onControlStart = () => {
      targetCameraReset = false;
    };
    controls.addEventListener('change', onControlChange);
    controls.addEventListener('start', onControlStart);

    const onResize = () => {
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', onResize);

    sceneControllerRef.current = {
      setArtifact: (id) => {
        loadArtifact(id);
        requestRender();
      },
      setLighting: (mood) => {
        if (mood === 'morning') {
          scene.background = new THREE.Color('#EDE8DE');
          scene.fog = new THREE.Fog('#EDE8DE', 7, 16);
          keyLight.color.set('#FFF1DC');
          keyLight.intensity = 2.2;
          hemiLight.intensity = 0.9;
        } else {
          scene.background = new THREE.Color('#231F1B');
          scene.fog = new THREE.Fog('#231F1B', 7, 16);
          keyLight.color.set('#FFC585');
          keyLight.intensity = 2.65;
          hemiLight.intensity = 0.45;
        }
        requestRender();
      },
      resetCamera: () => {
        targetCameraReset = true;
        controls.target.set(0, 0.52, 0);
        requestRender();
      },
    };

    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      timers.forEach((id) => clearTimeout(id));
      timers.clear();
      controls.removeEventListener('change', onControlChange);
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      window.removeEventListener('resize', onResize);
      disposeObjectHierarchy(scene);
      envTex.dispose();
      renderer.dispose();
      sceneControllerRef.current = null;
    };
  }, []);

  useEffect(() => {
    sceneControllerRef.current?.setArtifact(activeArtifact);
  }, [activeArtifact]);

  useEffect(() => {
    sceneControllerRef.current?.setLighting(lightingMood);
  }, [lightingMood]);

  const currentMeta = ARTIFACT_LABELS[activeArtifact];
  const isDarkBg = lightingMood === 'roast';

  return (
    <div
      className={`relative w-full h-[460px] md:h-[540px] border border-[#1A1816]/12 overflow-hidden transition-colors duration-300 ${
        isDarkBg ? 'bg-[#231F1B]' : 'bg-[#EDE8DE]'
      }`}
    >
      {/* Minimal top-left metadata (zero pills, unboxed text) */}
      <div
        className={`absolute top-5 left-6 z-10 pointer-events-none transition-colors ${
          isDarkBg ? 'text-[#F6F3EC]' : 'text-[#1A1816]'
        }`}
      >
        <p className="text-[11px] tracking-[0.16em] uppercase opacity-70">
          360° Interactive Object · Drag to Orbit
        </p>
        <h3 className="font-display text-2xl md:text-3xl font-medium mt-0.5">
          {currentMeta.title}
        </h3>
        <p className="text-xs opacity-75 mt-1">{currentMeta.materialNote}</p>
      </div>

      {/* 3D Canvas Container */}
      {webglSupported ? (
        <div
          ref={mountRef}
          data-testid="product-3d-canvas"
          className="w-full h-full cursor-grab active:cursor-grabbing"
          aria-label={`360-degree interactive 3D viewer showing ${currentMeta.title}`}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-[#EDE8DE]">
          <img
            src={CAFE_IMAGES.pourOver}
            alt={currentMeta.title}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
      )}

      {/* Collapsible Bottom Control Dock (solid/rgba without backdrop-filter over WebGL) */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center w-[min(94%,740px)]">
        <button
          type="button"
          onClick={() => setDockCollapsed((v) => !v)}
          className="px-3.5 py-1.5 text-[11px] font-medium tracking-wider uppercase bg-[#1A1816] text-[#F6F3EC] flex items-center gap-1.5 hover:bg-[#8D5B34] transition-colors cursor-pointer"
          aria-expanded={!dockCollapsed}
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Show Object Controls</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Hide Controls</span>
            </>
          )}
        </button>

        {!dockCollapsed && (
          <div className="w-full bg-[#FAF8F4]/95 border border-[#1A1816]/15 px-3 py-2.5 flex flex-wrap items-center justify-between gap-2 shadow-sm">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Select 3D artifact">
              {(Object.keys(ARTIFACT_LABELS) as ArtifactId[]).map((id) => {
                const active = id === activeArtifact;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onSelectArtifact(id)}
                    className={`px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#1A1816] text-[#F6F3EC]'
                        : 'bg-transparent text-[#5E584F] hover:text-[#1A1816] hover:bg-[#EDE8DE]'
                    }`}
                  >
                    {ARTIFACT_LABELS[id].title.split(' ').slice(0, 2).join(' ')}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() =>
                  setLightingMood((m) => (m === 'morning' ? 'roast' : 'morning'))
                }
                className="px-2.5 py-1.5 text-xs font-medium text-[#1A1816] bg-[#EDE8DE] hover:bg-[#DFD8CA] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                aria-label="Toggle studio lighting mood"
              >
                <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{lightingMood === 'morning' ? 'Morning Light' : 'Evening Roast'}</span>
              </button>
              <button
                type="button"
                onClick={() => sceneControllerRef.current?.resetCamera()}
                className="p-1.5 text-[#1A1816] bg-[#EDE8DE] hover:bg-[#DFD8CA] transition-colors cursor-pointer"
                aria-label="Reset 3D camera angle"
                title="Reset View"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
