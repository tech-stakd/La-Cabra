import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CAFE_IMAGES, SPATIAL_HOTSPOTS, type SpatialHotspot } from '../data/cafeData';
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

interface InteriorSpatialSceneProps {
  activeHotspot: SpatialHotspot;
  onSelectHotspot: (hotspot: SpatialHotspot) => void;
}

const _desiredPos = new THREE.Vector3();
const _desiredTarget = new THREE.Vector3();

export function InteriorSpatialScene({
  activeHotspot,
  onSelectHotspot,
}: InteriorSpatialSceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglSupported, setWebglSupported] = useState(true);
  const selectHotspotRef = useRef(onSelectHotspot);
  selectHotspotRef.current = onSelectHotspot;

  const cameraPresetRef = useRef<{
    pos: [number, number, number];
    target: [number, number, number];
    transitioning: boolean;
  }>({
    pos: activeHotspot.cameraPosition,
    target: activeHotspot.cameraTarget,
    transitioning: false,
  });

  const markerMatsRef = useRef<Map<string, THREE.MeshStandardMaterial>>(new Map());

  useEffect(() => {
    cameraPresetRef.current = {
      pos: activeHotspot.cameraPosition,
      target: activeHotspot.cameraTarget,
      transitioning: true,
    };
    markerMatsRef.current.forEach((mat, id) => {
      const isSelected = id === activeHotspot.id;
      mat.color.setHex(isSelected ? 0x8d5b34 : 0x1a1816);
      mat.emissive.setHex(isSelected ? 0x5c3416 : 0x000000);
    });
  }, [activeHotspot]);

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

    const width = container.clientWidth || 960;
    const height = container.clientHeight || 520;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#EAE4D9');
    scene.fog = new THREE.Fog('#EAE4D9', 9, 20);

    const envTex = applyStudioEnvironment(renderer, scene);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 50);
    camera.position.set(...activeHotspot.cameraPosition);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.0;
    controls.maxDistance = 7.2;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;
    controls.minPolarAngle = 0.25;
    controls.target.set(...activeHotspot.cameraTarget);
    controls.update();

    // Warm sunlit window + cool interior shadows
    const hemiLight = new THREE.HemisphereLight(0xfaf7f0, 0x746b5e, 0.85);
    scene.add(hemiLight);

    const windowSun = new THREE.DirectionalLight(0xffe9c7, 2.3);
    windowSun.position.set(5.5, 4.8, -3.2);
    if (!isSoftwareGl) {
      windowSun.castShadow = true;
      windowSun.shadow.mapSize.set(1024, 1024);
      windowSun.shadow.camera.left = -5;
      windowSun.shadow.camera.right = 5;
      windowSun.shadow.camera.top = 5;
      windowSun.shadow.camera.bottom = -5;
      windowSun.shadow.bias = -0.0005;
    }
    scene.add(windowSun);

    const textures = createProceduralTextureSet(renderer.capabilities.getMaxAnisotropy());

    // 1. Ground concrete floor & Nordic lime plaster backdrop wall
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0xd6d0c4,
      roughness: 0.86,
      metalness: 0.02,
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = !isSoftwareGl;
    scene.add(floor);

    const wallMat = new THREE.MeshStandardMaterial({
      color: 0xefeae0,
      roughness: 0.9,
      metalness: 0.0,
    });
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(10, 4.2, 0.16), wallMat);
    backWall.position.set(-1.5, 2.1, -2.2);
    backWall.receiveShadow = !isSoftwareGl;
    scene.add(backWall);

    // 2. Bespoke K.H. Wurtz vertical ceramic-tiled espresso bar counter
    const counterGroup = new THREE.Group();
    const tileMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.tileColor,
      bumpMap: textures.tileBump,
      bumpScale: 0.015,
      roughness: 0.34,
      metalness: 0.06,
    });
    const counterBody = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.0, 0.9), tileMat);
    counterBody.position.set(-0.3, 0.5, 0);
    counterBody.castShadow = !isSoftwareGl;
    counterBody.receiveShadow = !isSoftwareGl;
    counterGroup.add(counterBody);

    const counterTopMat = new THREE.MeshStandardMaterial({
      color: 0xc2bcb1,
      roughness: 0.45,
      metalness: 0.08,
    });
    const counterSlab = new THREE.Mesh(new THREE.BoxGeometry(4.48, 0.06, 0.98), counterTopMat);
    counterSlab.position.set(-0.3, 1.03, 0);
    counterSlab.castShadow = !isSoftwareGl;
    counterSlab.receiveShadow = !isSoftwareGl;
    counterGroup.add(counterSlab);
    scene.add(counterGroup);

    // 3. Brushed stainless steel Espresso Machine (composite multi-part assembly)
    const machineGroup = new THREE.Group();
    machineGroup.position.set(-1.25, 1.06, -0.08);
    const steelMat = new THREE.MeshStandardMaterial({
      color: 0xd4d2cd,
      roughness: 0.22,
      metalness: 0.92,
    });
    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: 0x262422,
      roughness: 0.48,
      metalness: 0.72,
    });
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.44, 0.54), steelMat);
    chassis.position.y = 0.22;
    chassis.castShadow = !isSoftwareGl;
    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.05, 0.22), darkMetalMat);
    tray.position.set(0, 0.025, 0.34);
    const grouphead1 = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.12, 18), steelMat);
    grouphead1.position.set(-0.22, 0.28, 0.3);
    const grouphead2 = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.12, 18), steelMat);
    grouphead2.position.set(0.22, 0.28, 0.3);
    const hopper = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.08, 0.32, 20), darkMetalMat);
    hopper.position.set(0.68, 0.42, 0.05);
    const grinderBody = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.28), darkMetalMat);
    grinderBody.position.set(0.68, 0.17, 0.05);
    machineGroup.add(chassis, tray, grouphead1, grouphead2, hopper, grinderBody);
    scene.add(machineGroup);

    // 4. Oak Pastry Plinth + Signature Cardamom Bun & Cup on Counter
    const oakMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.oakColor,
      bumpMap: textures.oakBump,
      bumpScale: 0.01,
      roughness: 0.74,
      metalness: 0.02,
    });
    const oakBoard = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.04, 0.56), oakMat);
    oakBoard.position.set(0.88, 1.08, 0.05);
    scene.add(oakBoard);

    const bun = buildCardamomBunModel(textures, isSoftwareGl);
    bun.position.set(0.88, 1.10, 0.05);
    bun.scale.setScalar(0.22);
    scene.add(bun);

    const { group: counterCup } = buildStonewareCupModel(textures, isSoftwareGl);
    counterCup.position.set(0.15, 1.06, 0.22);
    counterCup.scale.setScalar(0.18);
    scene.add(counterCup);

    // 5. Hans Wegner-inspired Oak Window Table & Chairs
    const seatingGroup = new THREE.Group();
    seatingGroup.position.set(2.15, 0, -0.95);

    const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.04, 32), oakMat);
    tableTop.position.y = 0.74;
    tableTop.castShadow = !isSoftwareGl;
    const tableLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.72, 16), darkMetalMat);
    tableLeg.position.y = 0.36;
    const tableBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.30, 0.03, 24), darkMetalMat);
    tableBase.position.y = 0.015;
    seatingGroup.add(tableTop, tableLeg, tableBase);

    const buildChair = (x: number, z: number, rotY: number) => {
      const chair = new THREE.Group();
      chair.position.set(x, 0, z);
      chair.rotation.y = rotY;
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.04, 0.42), oakMat);
      seat.position.y = 0.44;
      seat.castShadow = !isSoftwareGl;
      const backCurve = new THREE.TorusGeometry(0.22, 0.022, 10, 24, Math.PI);
      const backRail = new THREE.Mesh(backCurve, oakMat);
      backRail.rotation.x = Math.PI / 2;
      backRail.rotation.z = Math.PI;
      backRail.position.set(0, 0.76, -0.06);
      const legOffsets = [
        [-0.18, -0.17],
        [0.18, -0.17],
        [-0.18, 0.17],
        [0.18, 0.17],
      ];
      for (const [lx, lz] of legOffsets) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.014, 0.44, 10), oakMat);
        leg.position.set(lx, 0.22, lz);
        chair.add(leg);
      }
      const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.34, 10), oakMat);
      postL.position.set(-0.20, 0.60, -0.14);
      const postR = postL.clone();
      postR.position.x = 0.20;
      chair.add(seat, backRail, postL, postR);
      return chair;
    };

    seatingGroup.add(buildChair(-0.72, 0.18, 1.3));
    seatingGroup.add(buildChair(0.72, -0.12, -1.75));
    scene.add(seatingGroup);

    // 6. Sunlit window frame mullions on the outer perimeter (clear of interior camera views)
    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x1d1c1a,
      roughness: 0.45,
      metalness: 0.65,
    });
    for (let i = -2; i <= 2; i++) {
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.06, 4.2, 0.08), frameMat);
      mullion.position.set(4.25, 2.1, i * 1.45);
      scene.add(mullion);
    }

    // 7. Interactive 3D Hotspot Markers visible on Layer 0 & raycasted on Layer 1
    const raycastTargets: THREE.Mesh[] = [];
    const markerGeo = new THREE.SphereGeometry(0.055, 18, 18);
    const ringGeo = new THREE.RingGeometry(0.082, 0.112, 24);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x8d5b34,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.78,
    });

    markerMatsRef.current.clear();
    for (const hs of SPATIAL_HOTSPOTS) {
      const isSelected = hs.id === activeHotspot.id;
      const markerMat = new THREE.MeshStandardMaterial({
        color: isSelected ? 0x8d5b34 : 0x1a1816,
        emissive: isSelected ? 0x5c3416 : 0x000000,
        roughness: 0.28,
      });
      markerMatsRef.current.set(hs.id, markerMat);

      const marker = new THREE.Mesh(markerGeo, markerMat);
      marker.position.set(...hs.markerPosition);
      marker.layers.enable(0);
      marker.layers.enable(1);
      marker.userData.hotspot = hs;
      scene.add(marker);
      raycastTargets.push(marker);

      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.set(hs.markerPosition[0], hs.markerPosition[1] - 0.058, hs.markerPosition[2]);
      scene.add(ring);
    }

    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const mouse = new THREE.Vector2();

    const onCanvasClick = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const hits = raycaster.intersectObjects(raycastTargets, false);
      if (hits.length > 0) {
        const hs = hits[0].object.userData.hotspot as SpatialHotspot | undefined;
        if (hs) {
          selectHotspotRef.current(hs);
        }
      }
    };
    renderer.domElement.addEventListener('click', onCanvasClick);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let disposed = false;
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    const timers = new Set<number>();
    const afterDraw = createAfterDrawScheduler(renderer, (id) => timers.add(id));
    let lastTime = performance.now();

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
        lastTime = now;

        if (cameraPresetRef.current.transitioning) {
          _desiredPos.set(...cameraPresetRef.current.pos);
          _desiredTarget.set(...cameraPresetRef.current.target);
          camera.position.x = THREE.MathUtils.damp(camera.position.x, _desiredPos.x, 5.5, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _desiredPos.y, 5.5, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _desiredPos.z, 5.5, dt);

          controls.target.x = THREE.MathUtils.damp(controls.target.x, _desiredTarget.x, 5.5, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, _desiredTarget.y, 5.5, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, _desiredTarget.z, 5.5, dt);

          if (
            camera.position.distanceTo(_desiredPos) < 0.03 &&
            controls.target.distanceTo(_desiredTarget) < 0.03
          ) {
            cameraPresetRef.current.transitioning = false;
          } else {
            renderDirty = true;
          }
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

    const onControlStart = () => {
      cameraPresetRef.current.transitioning = false;
    };
    const onControlChange = () => requestRender();
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('change', onControlChange);

    const onResize = () => {
      const w = container.clientWidth || 960;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', onResize);

    // Poll briefly when activeHotspot changes so transition animates
    const checkPreset = () => {
      if (cameraPresetRef.current.transitioning) {
        requestRender();
      }
    };
    const presetCheckInterval = window.setInterval(checkPreset, 120);

    requestRender();

    return () => {
      disposed = true;
      window.clearInterval(presetCheckInterval);
      cancelAnimationFrame(frameId);
      timers.forEach((id) => clearTimeout(id));
      timers.clear();
      renderer.domElement.removeEventListener('click', onCanvasClick);
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', onControlChange);
      controls.dispose();
      window.removeEventListener('resize', onResize);
      disposeObjectHierarchy(scene);
      markerMatsRef.current.clear();
      envTex.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div className="relative w-full h-[420px] md:h-[520px] bg-[#EAE4D9] border border-[#1A1816]/12 overflow-hidden">
      {webglSupported ? (
        <div
          ref={mountRef}
          data-testid="interior-3d-canvas"
          className="w-full h-full cursor-grab active:cursor-grabbing"
          aria-label="Interactive 3D architectural study of La Cabra East Village bar"
        />
      ) : (
        <img
          src={CAFE_IMAGES.interiorBar}
          alt="La Cabra East Village interior bar"
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
      )}

      {/* Subtle top-left disclaimer + view cue */}
      <div className="absolute top-4 left-5 z-10 pointer-events-none bg-[#FAF8F4]/92 px-3.5 py-2 border border-[#1A1816]/10 max-w-xs">
        <p className="text-[11px] uppercase tracking-[0.14em] text-[#8D5B34] font-medium">
          Architectural Material Study
        </p>
        <p className="text-xs text-[#5E584F] mt-0.5">
          Interactive 3D spatial study inspired by the 152 2nd Ave bar · Drag to orbit
        </p>
      </div>
    </div>
  );
}
