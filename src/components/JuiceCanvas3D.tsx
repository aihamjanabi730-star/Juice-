import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { FLAVORS, FlavorId, FlavorSpec, IngredientPartKey } from '../data/flavors';
import {
  computeInspectionOffsets,
  computeParallaxOffsets,
  computeRippleHeight,
  computeScrollExplodeAmount,
  dampValue,
  stepSloshSpring,
} from '../utils/flavorMath';
import { soundEngine } from '../utils/soundEngine';
import {
  buildFruitComposition,
  buildGlassVessel,
  buildIceCubes,
  buildLiquidCore,
  buildMintSprig,
  FruitOrbitMeta,
} from '../three/geometryBuilders';
import { createProceduralTextures } from '../three/textures';

interface JuiceCanvas3DProps {
  activeFlavor: FlavorSpec;
  isInspecting: boolean;
  autoRotate: boolean;
  activeIngredient: IngredientPartKey;
  resetCounter: number;
  scrollProgressRef: React.MutableRefObject<number>;
  onSelectIngredient: (key: IngredientPartKey) => void;
}

// Module-scope reusable scratch objects (zero GC in render loop)
const _dummy = new THREE.Object3D();
const _targetLiquid = new THREE.Color();
const _targetLiquidTop = new THREE.Color();
const _targetGlassTint = new THREE.Color();
const _targetParticle = new THREE.Color();
const _targetRim = new THREE.Color();
const _targetAccent = new THREE.Color();
const _targetEmissive = new THREE.Color();
const _defaultCamPos = new THREE.Vector3(0, 0.52, 7.8);
const _defaultTarget = new THREE.Vector3(0, -0.18, 0);
const _projVec = new THREE.Vector3();

const CALLOUT_ANCHORS: Array<{
  key: IngredientPartKey;
  side: 'left' | 'right';
}> = [
  { key: 'garnish', side: 'right' },
  { key: 'ice', side: 'right' },
  { key: 'juice', side: 'right' },
  { key: 'fruit', side: 'left' },
  { key: 'glass', side: 'right' },
];

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function JuiceCanvas3D({
  activeFlavor,
  isInspecting,
  autoRotate,
  activeIngredient,
  resetCounter,
  scrollProgressRef,
  onSelectIngredient,
}: JuiceCanvas3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const calloutElsRef = useRef<Record<IngredientPartKey, HTMLButtonElement | null>>({
    garnish: null,
    ice: null,
    juice: null,
    fruit: null,
    glass: null,
  });

  // Sync latest React props into refs so the WebGL scene mounts once and never tears down
  const flavorRef = useRef<FlavorSpec>(activeFlavor);
  const inspectingRef = useRef<boolean>(isInspecting);
  const autoRotateRef = useRef<boolean>(autoRotate);
  const ingredientRef = useRef<IngredientPartKey>(activeIngredient);
  const resetCounterRef = useRef<number>(resetCounter);
  const onSelectIngredientRef = useRef(onSelectIngredient);

  useEffect(() => {
    flavorRef.current = activeFlavor;
  }, [activeFlavor]);

  useEffect(() => {
    inspectingRef.current = isInspecting;
  }, [isInspecting]);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    ingredientRef.current = activeIngredient;
  }, [activeIngredient]);

  useEffect(() => {
    onSelectIngredientRef.current = onSelectIngredient;
  }, [onSelectIngredient]);

  useEffect(() => {
    resetCounterRef.current = resetCounter;
  }, [resetCounter]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const mountEl = container;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    // Renderer configured cleanly with alpha so smooth CSS atmospheric gradients shine through
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    );
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'pan-y';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Procedural Studio Environment Map for authentic glass & metallic reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.44;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 60);
    camera.position.set(0, 0.52, width < 640 ? 11.4 : 7.8);

    // Balanced 3-point warm/cool studio lighting rig (calibrated for rich saturated juice)
    const hemiLight = new THREE.HemisphereLight('#dce6ff', '#1b111c', 0.48);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#fff0dc', 1.45);
    keyLight.position.set(4.5, 6.2, 5.2);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 20;
      const d = 4.2;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#b4d0ff', 0.36);
    fillLight.position.set(-5.0, 2.2, 2.8);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(
      flavorRef.current.palette.rimLightColor,
      1.15,
    );
    rimLight.position.set(-1.5, 3.4, -5.2);
    scene.add(rimLight);

    const innerGlow = new THREE.PointLight(
      flavorRef.current.palette.accent,
      0.85,
      8,
      2.0,
    );
    innerGlow.position.set(0, -0.3, 1.8);
    scene.add(innerGlow);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softboxLeft = new THREE.RectAreaLight('#ffffff', 2.2, 1.8, 4.4);
      softboxLeft.position.set(-3.8, 1.2, 2.6);
      softboxLeft.lookAt(0, 0, 0);
      scene.add(softboxLeft);

      const softboxRight = new THREE.RectAreaLight('#fff7eb', 1.6, 1.2, 3.8);
      softboxRight.position.set(3.6, 1.6, 2.0);
      softboxRight.lookAt(0, 0, 0);
      scene.add(softboxRight);
    }

    // OrbitControls for interactive 3D rotation & zoom
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, -0.18, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.enableZoom = false; // Keeps vertical page scrolling uninterrupted
    controls.minPolarAngle = Math.PI * 0.24;
    controls.maxPolarAngle = Math.PI * 0.68;
    controls.autoRotate = false;
    controls.autoRotateSpeed = 0.7;
    controls.update();

    let userInteracting = false;
    let cameraResetActive = false;
    controls.addEventListener('start', () => {
      userInteracting = true;
      cameraResetActive = false;
    });
    controls.addEventListener('end', () => {
      userInteracting = false;
    });

    // Procedural Textures & Hero Assembly
    const textures = createProceduralTextures(renderer);

    const rootStage = new THREE.Group();
    rootStage.name = 'heroStage';
    scene.add(rootStage);

    const drinkRig = new THREE.Group();
    drinkRig.name = 'drinkRig';
    drinkRig.scale.setScalar(0.84);
    rootStage.add(drinkRig);

    const glass = buildGlassVessel(textures, isSoftwareGl);
    drinkRig.add(glass.group);

    const liquid = buildLiquidCore(textures);
    drinkRig.add(liquid.group);

    const ice = buildIceCubes(textures, isSoftwareGl);
    drinkRig.add(ice);

    // Sparkling 3D juice droplet burst pool triggered on user tap/touch
    const splashCount = 26;
    const splashGeo = new THREE.SphereGeometry(0.036, 8, 8);
    const splashMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(flavorRef.current.palette.liquidTopColor),
      roughness: 0.04,
      metalness: 0.08,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.85,
    });
    const splashMesh = new THREE.InstancedMesh(splashGeo, splashMat, splashCount);
    splashMesh.frustumCulled = false;
    splashMesh.renderOrder = 8;
    drinkRig.add(splashMesh);

    const splashDrops = Array.from({ length: splashCount }, () => ({
      active: false,
      age: 0,
      life: 0.9,
      pos: new THREE.Vector3(0, -10, 0),
      vel: new THREE.Vector3(),
      scale: 0,
    }));

    const garnish = buildMintSprig(textures);
    garnish.position.set(0.46, 0.72, -0.18);
    garnish.rotation.set(0.18, -0.32, -0.38);
    drinkRig.add(garnish);

    // Subtle vertical center axis line visible while ingredients are exploded apart
    const axisGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, -1.9, 0),
      new THREE.Vector3(0, 2.25, 0),
    ]);
    const axisMat = new THREE.LineDashedMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0,
      dashSize: 0.08,
      gapSize: 0.08,
      depthWrite: false,
    });
    const explodeAxis = new THREE.Line(axisGeo, axisMat);
    explodeAxis.computeLineDistances();
    explodeAxis.renderOrder = 2;
    drinkRig.add(explodeAxis);

    // Pre-build fruit compositions for instant, stutter-free flavor switching
    const fruitScenes = new Map<
      FlavorId,
      { group: THREE.Group; items: FruitOrbitMeta[]; currentScale: number }
    >();
    FLAVORS.forEach((f) => {
      const built = buildFruitComposition(f.id, textures);
      const isInitial = f.id === flavorRef.current.id;
      built.group.visible = isInitial;
      built.group.scale.setScalar(isInitial ? 1 : 0.001);
      drinkRig.add(built.group);
      fruitScenes.set(f.id, {
        group: built.group,
        items: built.items,
        currentScale: isInitial ? 1 : 0.001,
      });
    });

    // Ambient floating background bokeh particles
    const particleCount = 130;
    const pPositions = new Float32Array(particleCount * 3);
    const pSpeeds = new Float32Array(particleCount);
    const pPhases = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      pPositions[i * 3 + 0] = (Math.random() - 0.5) * 14;
      pPositions[i * 3 + 1] = (Math.random() - 0.5) * 9;
      pPositions[i * 3 + 2] = -4.5 + Math.random() * 8;
      pSpeeds[i] = 0.08 + Math.random() * 0.16;
      pPhases[i] = Math.random() * Math.PI * 2;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: new THREE.Color(flavorRef.current.palette.particleColor),
      size: 0.18,
      map: textures.particleGlow,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Interactive touch physics state (slosh springs, ripple ring, fruit recoil, ice bounce)
    let pointerX = 0;
    let pointerY = 0;
    let prevPointerX = 0;
    let prevPointerY = 0;
    let smoothedPointerX = 0;
    let smoothedPointerY = 0;
    let hasPointerPrev = false;

    let sloshX = 0;
    let sloshVelX = 0;
    let sloshZ = 0;
    let sloshVelZ = 0;
    let rippleAge = 99;
    let rippleStrength = 0;
    let iceBounceVel = 0;
    let iceBounceOffset = 0;
    let fruitScatter = 0;
    let fruitScatterVel = 0;
    let touchBoostSpin = 0;
    let touchFlash = 0;

    const triggerSplashBurst = (originLocal: THREE.Vector3, power = 1) => {
      rippleAge = 0.001;
      rippleStrength = Math.min(0.11, 0.068 * power);
      iceBounceVel = Math.min(1.6, 1.05 * power);
      fruitScatterVel = Math.min(2.2, 1.45 * power);
      touchBoostSpin = Math.min(2.6, 1.8 * power);
      touchFlash = 1.0;

      // Impart crisp slosh kick matching touch offset
      sloshVelZ -= originLocal.x * 2.4 * power;
      sloshVelX += originLocal.z * 2.0 * power;

      // Emit glistening juice droplets arcing outward from the touch point
      for (let i = 0; i < splashDrops.length; i++) {
        const drop = splashDrops[i];
        const a = (i / splashDrops.length) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
        const speed = (0.9 + Math.random() * 1.45) * power;
        drop.active = true;
        drop.age = 0;
        drop.life = 0.58 + Math.random() * 0.42;
        drop.pos.set(
          originLocal.x * 0.35 + Math.cos(a) * 0.14,
          Math.max(0.55, Math.min(0.95, originLocal.y)),
          originLocal.z * 0.35 + Math.sin(a) * 0.14,
        );
        drop.vel.set(
          Math.cos(a) * speed * 0.65,
          1.45 + Math.random() * 1.35 * power,
          Math.sin(a) * speed * 0.65,
        );
        drop.scale = 0.6 + Math.random() * 0.85;
      }

      soundEngine.playSplashTap(flavorRef.current.audioChordHz[0]);
      try {
        navigator.vibrate?.(10);
      } catch {
        // Vibration unsupported
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
      if (hasPointerPrev) {
        const vx = nx - prevPointerX;
        const vy = ny - prevPointerY;
        const mag = Math.hypot(vx, vy);
        // Inject responsive liquid slosh impulse when sweeping finger or mouse across glass
        const mult = e.buttons > 0 ? 5.6 : 1.75;
        sloshVelZ -= vx * mult;
        sloshVelX += vy * mult * 0.8;
        if (e.buttons > 0 && mag > 0.02) {
          fruitScatterVel += mag * 1.6;
          iceBounceVel += mag * 0.9;
        }
      }
      prevPointerX = nx;
      prevPointerY = ny;
      hasPointerPrev = true;
      pointerX = nx;
      pointerY = ny;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    // Scroll physics state: real momentum impulses so juice sloshes, lags, ripples, and bounces on scroll
    let lastScrollY = window.scrollY;
    let scrollLagY = 0;
    let scrollLagVel = 0;
    let scrollSpinBoost = 0;
    let scrollSwirlDir = 1;
    let lastScrollRippleTs = 0;
    const onScrollPhysics = () => {
      const y = window.scrollY;
      const dy = y - lastScrollY;
      lastScrollY = y;
      if (Math.abs(dy) < 0.5) return;
      const norm = Math.max(-1, Math.min(1, dy / 95));
      const absNorm = Math.abs(norm);
      // Alternating swirl slosh torque + vertical momentum lag
      scrollSwirlDir = dy >= 0 ? 1 : -1;
      sloshVelX += norm * 3.8;
      sloshVelZ += Math.sin(elapsed * 4.2 + y * 0.015) * absNorm * 3.2;
      scrollLagVel += norm * 2.4;
      iceBounceVel += norm * 1.45;
      fruitScatterVel += absNorm * 0.95;
      scrollSpinBoost = Math.min(4.2, scrollSpinBoost + absNorm * 1.15);
      touchBoostSpin = Math.min(3.0, touchBoostSpin + absNorm * 0.85);
      touchFlash = Math.min(1.0, touchFlash + absNorm * 0.45);
      // Trigger concentric meniscus ripple waves on brisk scrolling
      const nowMs = performance.now();
      if (absNorm > 0.2 && nowMs - lastScrollRippleTs > 180) {
        lastScrollRippleTs = nowMs;
        rippleAge = 0.001;
        rippleStrength = Math.min(0.11, 0.045 + absNorm * 0.055);
      }
    };
    window.addEventListener('scroll', onScrollPhysics, { passive: true });

    // Interactive click raycasting for inspecting individual ingredients & triggering tactile splash
    const raycaster = new THREE.Raycaster();
    const clickNdc = new THREE.Vector2();
    const _localHit = new THREE.Vector3();
    let downX = 0;
    let downY = 0;
    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };
    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist > 8) return; // Ignore orbit drags
      const rect = renderer.domElement.getBoundingClientRect();
      clickNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      clickNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(clickNdc, camera);
      const hits = raycaster.intersectObject(drinkRig, true);
      const valid = hits.find((h) => h.object.visible && h.object.userData.partKey);
      if (valid) {
        _localHit.copy(valid.point);
        drinkRig.worldToLocal(_localHit);
        triggerSplashBurst(_localHit, valid.object.userData.partKey === 'fruit' ? 1.15 : 0.95);
        if (valid.object.userData.partKey) {
          onSelectIngredientRef.current(valid.object.userData.partKey as IngredientPartKey);
        }
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // Handle WebGL context loss gracefully
    const onContextLost = (e: Event) => {
      e.preventDefault();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    // Responsive ResizeObserver
    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      const isNarrow = w < 640;
      const targetZ = isNarrow ? 11.4 : 7.8;
      _defaultCamPos.set(0, 0.52, targetZ);
      if (!userInteracting) {
        camera.position.copy(_defaultCamPos);
      }
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);
    onResize();

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Track initial reset count
    let handledReset = resetCounterRef.current;
    let inspectAmount = inspectingRef.current ? 1 : 0;
    let idleSpinAngle = 0;
    let elapsed = 0;
    let lastTs = performance.now();
    let frameId = 0;
    let disposed = false;

    const baseGlassOpacity = isSoftwareGl ? 0.2 : 0.92;

    // Seed initial colors instantly so frame 1 is exact
    _targetLiquid.set(flavorRef.current.palette.liquidColor);
    _targetLiquidTop.set(flavorRef.current.palette.liquidTopColor);
    _targetGlassTint.set('#ffffff');
    _targetParticle.set(flavorRef.current.palette.particleColor);
    _targetRim.set(flavorRef.current.palette.rimLightColor);
    _targetAccent.set(flavorRef.current.palette.accent);
    liquid.bodyMat.color.copy(_targetLiquid);
    liquid.frontMat.color.copy(_targetLiquid);
    liquid.glowMat.color.copy(_targetLiquidTop);
    liquid.meniscusMat.color.copy(_targetLiquidTop);
    liquid.meniscusMat.emissive.copy(_targetLiquidTop);
    liquid.surfaceMat.color.copy(_targetLiquidTop);
    glass.outerGlassMat.color.copy(_targetGlassTint);
    glass.coasterAccentMat.color.copy(_targetAccent);
    particleMat.color.copy(_targetParticle);

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    function stepFrame() {
      if (disposed) return;
      const now = performance.now();
      // Allow slightly larger dt ceiling on software WebGL so transitions stay brisk
      const dt = Math.min(isSoftwareGl ? 0.22 : 0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      elapsed += dt;

      const currentFlavor = flavorRef.current;
      const palette = currentFlavor.palette;

      // Check camera reset trigger
      if (resetCounterRef.current !== handledReset) {
        handledReset = resetCounterRef.current;
        cameraResetActive = true;
      }

      if (cameraResetActive && !userInteracting) {
        camera.position.x = dampValue(camera.position.x, _defaultCamPos.x, 6.5, dt);
        camera.position.y = dampValue(camera.position.y, _defaultCamPos.y, 6.5, dt);
        camera.position.z = dampValue(camera.position.z, _defaultCamPos.z, 6.5, dt);
        controls.target.x = dampValue(controls.target.x, _defaultTarget.x, 6.5, dt);
        controls.target.y = dampValue(controls.target.y, _defaultTarget.y, 6.5, dt);
        controls.target.z = dampValue(controls.target.z, _defaultTarget.z, 6.5, dt);
        if (camera.position.distanceTo(_defaultCamPos) < 0.02) {
          cameraResetActive = false;
        }
      }

      // Smoothly and briskly transition liquid, coaster, rim light, and particle hues
      const colorFactor = 1 - Math.exp(-8.5 * dt);
      _targetLiquid.set(palette.liquidColor);
      _targetLiquidTop.set(palette.liquidTopColor);
      _targetParticle.set(palette.particleColor);
      _targetRim.set(palette.rimLightColor);
      _targetAccent.set(palette.accent);
      _targetEmissive.copy(_targetLiquid).multiplyScalar(0.18);

      liquid.bodyMat.color.lerp(_targetLiquid, colorFactor);
      liquid.bodyMat.emissive.lerp(_targetEmissive, colorFactor);
      liquid.frontMat.color.lerp(_targetLiquid, colorFactor);
      liquid.frontMat.emissive.lerp(_targetEmissive, colorFactor);
      liquid.glowMat.color.lerp(_targetLiquidTop, colorFactor);
      liquid.glowMat.opacity = 0.24 + touchFlash * 0.12 + Math.sin(elapsed * 2.0) * 0.03;
      liquid.meniscusMat.color.lerp(_targetLiquidTop, colorFactor);
      liquid.meniscusMat.emissive.lerp(_targetLiquidTop, colorFactor);
      liquid.surfaceMat.color.lerp(_targetLiquidTop, colorFactor);
      liquid.surfaceMat.emissive.copy(_targetLiquidTop).multiplyScalar(0.2);
      liquid.surfaceMat.emissiveIntensity =
        inspectingRef.current && ingredientRef.current === 'juice' ? 0.5 : 0.18;
      splashMat.color.lerp(_targetLiquidTop, colorFactor);
      glass.coasterAccentMat.color.lerp(_targetAccent, colorFactor);
      glass.causticMat.color.lerp(_targetAccent, colorFactor);
      rimLight.color.lerp(_targetRim, colorFactor);
      innerGlow.color.lerp(_targetAccent, colorFactor);
      particleMat.color.lerp(_targetParticle, colorFactor);

      // Step second-order damped liquid slosh, ice buoyancy bounce & fruit scatter recoil
      const nextSloshX = stepSloshSpring(sloshX, sloshVelX, 0, 26, 3.2, dt);
      sloshX = nextSloshX.angle;
      sloshVelX = nextSloshX.velocity;
      const nextSloshZ = stepSloshSpring(sloshZ, sloshVelZ, 0, 26, 3.2, dt);
      sloshZ = nextSloshZ.angle;
      sloshVelZ = nextSloshZ.velocity;

      const nextIce = stepSloshSpring(iceBounceOffset, iceBounceVel, 0, 32, 4.2, dt);
      iceBounceOffset = nextIce.angle;
      iceBounceVel = nextIce.velocity;

      const nextScatter = stepSloshSpring(fruitScatter, fruitScatterVel, 0, 22, 4.4, dt);
      fruitScatter = Math.max(0, nextScatter.angle);
      fruitScatterVel = nextScatter.velocity;

      const nextScrollLag = stepSloshSpring(scrollLagY, scrollLagVel, 0, 18, 3.6, dt);
      scrollLagY = nextScrollLag.angle;
      scrollLagVel = nextScrollLag.velocity;
      scrollSpinBoost = dampValue(scrollSpinBoost, 0, 3.2, dt);

      touchBoostSpin = dampValue(touchBoostSpin, 0, 3.4, dt);
      touchFlash = dampValue(touchFlash, 0, 4.5, dt);
      rippleAge += dt;

      // Apply physically spring-damped liquid slosh + gentle caustic glow shift
      liquid.sloshPivot.rotation.x = sloshX * 0.62;
      liquid.sloshPivot.rotation.z = sloshZ * 0.62;
      glass.causticMat.opacity = 0.42 + touchFlash * 0.28 + Math.sin(elapsed * 2.2) * 0.05;

      // Rim highlight glides subtly toward pointer for tactile 3D lighting
      rimLight.position.x = -1.5 + smoothedPointerX * 2.8;
      rimLight.position.y = 3.4 - smoothedPointerY * 1.4;

      // Compute scroll parallax + combined scroll/manual exploded inspection offsets
      const scrollP = scrollProgressRef.current;
      const parallax = computeParallaxOffsets(scrollP);
      const scrollExplode = computeScrollExplodeAmount(scrollP);
      const targetInspect = Math.max(inspectingRef.current ? 1 : 0, scrollExplode);
      inspectAmount = dampValue(
        inspectAmount,
        targetInspect,
        7.5,
        dt,
      );
      const exploded = computeInspectionOffsets(inspectAmount);
      axisMat.opacity = Math.max(0, (inspectAmount - 0.12) * 0.34);
      explodeAxis.visible = axisMat.opacity > 0.01;
      if (mountEl.dataset.exploded !== (inspectAmount > 0.45 ? 'true' : 'false')) {
        mountEl.dataset.exploded = inspectAmount > 0.45 ? 'true' : 'false';
      }

      // Gentle pointer parallax
      smoothedPointerX = dampValue(smoothedPointerX, pointerX, 4.5, dt);
      smoothedPointerY = dampValue(smoothedPointerY, pointerY, 4.5, dt);

      // Gently pull glass back slightly when exploded or scrolling deep into editorial cards
      const scrollDim = Math.min(1, scrollP * 2.4);
      const baseRigScale = window.innerWidth < 640 ? 0.88 : 0.84;
      const explodeScale = 1 - inspectAmount * 0.14;
      const targetScale = baseRigScale * explodeScale * (1 - scrollDim * 0.08);
      const currentScale = dampValue(drinkRig.scale.x, targetScale, 5.5, dt);
      drinkRig.scale.setScalar(currentScale);

      // Subtle floating hover + scroll rotation + slosh recoil on the hero rig
      const floatBob = Math.sin(elapsed * 1.15) * 0.055;
      if (autoRotateRef.current && !userInteracting) {
        idleSpinAngle += dt * 0.3;
      }

      drinkRig.position.y = dampValue(
        drinkRig.position.y,
        0.1 + parallax.glassY + floatBob - smoothedPointerY * 0.05,
        5.5,
        dt,
      );
      drinkRig.position.x = dampValue(
        drinkRig.position.x,
        smoothedPointerX * 0.08,
        5.5,
        dt,
      );
      drinkRig.rotation.y = idleSpinAngle + parallax.glassRotYOffset;
      drinkRig.rotation.x = dampValue(
        drinkRig.rotation.x,
        parallax.glassTiltX + smoothedPointerY * 0.035 + sloshX * 0.16,
        5.5,
        dt,
      );
      drinkRig.rotation.z = dampValue(
        drinkRig.rotation.z,
        sloshZ * 0.16,
        5.5,
        dt,
      );

      // Apply exploded ingredient offsets + elastic scroll lag so juice visibly bounces inside glass
      glass.group.position.y = exploded.glassY + scrollLagY * 0.35;
      glass.outerGlassMat.opacity = baseGlassOpacity * exploded.glassOpacityScale;
      liquid.group.position.y = exploded.liquidY - scrollLagY * 0.42;
      ice.position.y = exploded.iceY + iceBounceOffset * 0.68 - scrollLagY * 0.58;
      garnish.position.y = 0.72 + exploded.garnishY + iceBounceOffset * 0.28 - scrollLagY * 0.62;
      garnish.position.x = 0.46 + exploded.garnishX;
      garnish.rotation.z = -0.38 + sloshZ * 0.38;

      // Gentle bobbing + delayed tilt response on the 3 ice cubes
      for (let i = 0; i < ice.children.length; i++) {
        const cube = ice.children[i];
        cube.position.y =
          (cube.userData.baseY as number) +
          Math.sin(elapsed * 1.55 + (cube.userData.phase as number)) * 0.025 +
          Math.sin(elapsed * 6.5 + i) * Math.abs(sloshZ) * 0.04;
        cube.rotation.y += dt * ((i % 2 === 0 ? 0.08 : -0.07) + touchBoostSpin * 0.45);
        cube.rotation.x += dt * sloshX * 0.35;
      }

      // Dynamic liquid meniscus ripple waves + concentric touch splash ring
      const sPos = liquid.surfaceGeo.attributes.position as THREE.BufferAttribute;
      const baseZ = liquid.baseSurfaceZ;
      for (let i = 0; i < sPos.count; i++) {
        const x = sPos.getX(i);
        const y = sPos.getY(i);
        const dist = Math.hypot(x, y);
        const ambientWave =
          Math.sin(x * 3.8 + elapsed * 2.1) * 0.014 +
          Math.cos(y * 3.4 - elapsed * 1.7) * 0.014;
        const touchWave = computeRippleHeight(dist, rippleAge, rippleStrength);
        const sloshSlope = (x * sloshZ - y * sloshX) * 0.22;
        sPos.setZ(i, baseZ[i] + ambientWave + touchWave + sloshSlope);
      }
      sPos.needsUpdate = true;

      // Update sparkling splash droplet burst physics
      let anyDropVisible = false;
      for (let i = 0; i < splashDrops.length; i++) {
        const d = splashDrops[i];
        if (!d.active) {
          _dummy.position.set(0, -10, 0);
          _dummy.scale.setScalar(0.0001);
        } else {
          d.age += dt;
          if (d.age >= d.life) {
            d.active = false;
            _dummy.position.set(0, -10, 0);
            _dummy.scale.setScalar(0.0001);
          } else {
            anyDropVisible = true;
            d.vel.y -= 5.8 * dt;
            d.pos.addScaledVector(d.vel, dt);
            const fade = Math.max(0.01, 1 - d.age / d.life);
            _dummy.position.copy(d.pos);
            _dummy.scale.setScalar(d.scale * fade);
          }
        }
        _dummy.updateMatrix();
        splashMesh.setMatrixAt(i, _dummy.matrix);
      }
      splashMesh.visible = anyDropVisible;
      splashMesh.instanceMatrix.needsUpdate = true;

      // Rising micro-bubbles speed up and swirl slightly when scrolling
      for (let i = 0; i < liquid.bubbleSeeds.length; i++) {
        const b = liquid.bubbleSeeds[i];
        b.y += b.speed * (1 + touchFlash * 1.9 + Math.abs(scrollLagY) * 2.4) * dt;
        b.angle += (scrollSpinBoost * 0.22 * scrollSwirlDir) * dt;
        if (b.y > 0.58) b.y = -0.92;
        const wobble = Math.sin(elapsed * 2.4 + b.angle) * (0.032 + Math.abs(sloshZ) * 0.08);
        _dummy.position.set(
          Math.cos(b.angle) * (b.radius + wobble),
          b.y,
          Math.sin(b.angle) * (b.radius + wobble),
        );
        _dummy.scale.setScalar(b.scale);
        _dummy.updateMatrix();
        liquid.bubbleMesh.setMatrixAt(i, _dummy.matrix);
      }
      liquid.bubbleMesh.instanceMatrix.needsUpdate = true;

      // Crossfade & animate orbiting fruit scenes with reactive scatter & scroll inertia lag
      fruitScenes.forEach((entry, id) => {
        const isActive = id === currentFlavor.id;
        const targetFruitScale = isActive ? 1 : 0.001;
        entry.currentScale = dampValue(
          entry.currentScale,
          targetFruitScale,
          isActive ? 9.5 : 14.0,
          dt,
        );
        if (entry.currentScale < 0.04 && !isActive) {
          entry.group.visible = false;
        } else {
          entry.group.visible = true;
          entry.group.scale.setScalar(entry.currentScale);
          const radialMult =
            parallax.fruitSpread * exploded.fruitRadiusScale * (1 + fruitScatter * 0.44);
          for (let i = 0; i < entry.items.length; i++) {
            const item = entry.items[i];
            const theta =
              item.angle +
              elapsed * 0.14 * parallax.ambientDriftSpeed +
              scrollLagY * 0.55;
            const r = item.baseRadius * radialMult;
            const itemLag = scrollLagY * (0.65 + (i % 3) * 0.28);
            item.mesh.position.set(
              Math.cos(theta) * r,
              item.baseY * (1 + inspectAmount * 0.55) +
                Math.sin(elapsed * item.bobSpeed + i) * item.bobAmp -
                itemLag,
              Math.sin(theta) * r,
            );
            item.mesh.rotation.x += (item.spinSpeed[0] + touchBoostSpin * 0.65 + scrollSpinBoost * 0.35) * dt;
            item.mesh.rotation.y += (item.spinSpeed[1] + touchBoostSpin * 0.85 + scrollSpinBoost * 0.45) * dt;
          }
        }
      });

      // Drift ambient particles softly upward
      const pAttr = particleGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < particleCount; i++) {
        let py = pAttr.getY(i) + pSpeeds[i] * dt * parallax.ambientDriftSpeed;
        if (py > 4.6) py = -4.6;
        const px = pAttr.getX(i) + Math.sin(elapsed * 0.4 + pPhases[i]) * 0.002;
        pAttr.setXY(i, px, py);
      }
      pAttr.needsUpdate = true;

      controls.update();
      renderer.render(scene, camera);

      // Update 3D-projected exploded-view ingredient callout pins directly (zero React re-renders)
      const cw = mountEl.clientWidth || window.innerWidth;
      const ch = mountEl.clientHeight || window.innerHeight;
      const showPins = cw >= 1024 && inspectAmount > 0.28 && scrollP < 0.14;
      const pinAlpha = showPins
        ? Math.min(1, (inspectAmount - 0.28) * 2.4) *
          Math.min(1, (0.14 - scrollP) * 14)
        : 0;
      for (let i = 0; i < CALLOUT_ANCHORS.length; i++) {
        const anchor = CALLOUT_ANCHORS[i];
        const el = calloutElsRef.current[anchor.key];
        if (!el) continue;
        if (pinAlpha < 0.02) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }
        // Compute local anchor coordinates on each separated ingredient layer
        if (anchor.key === 'garnish') {
          _projVec.set(0.55 + exploded.garnishX, 0.86 + exploded.garnishY, 0);
        } else if (anchor.key === 'ice') {
          _projVec.set(0.68, 0.56 + exploded.iceY, 0);
        } else if (anchor.key === 'juice') {
          _projVec.set(0.78, -0.02 + exploded.liquidY, 0);
        } else if (anchor.key === 'fruit') {
          _projVec.set(-1.58 * (0.9 + inspectAmount * 0.2), -0.45, 0);
        } else {
          _projVec.set(0.78, -0.78 + exploded.glassY, 0);
        }
        drinkRig.localToWorld(_projVec);
        _projVec.project(camera);
        const sx = (_projVec.x * 0.5 + 0.5) * cw;
        const sy = (-_projVec.y * 0.5 + 0.5) * ch;
        const offsetX = anchor.side === 'right' ? 36 : -36;
        const tx = Math.max(24, Math.min(cw - 24, sx + offsetX));
        const ty = Math.max(96, Math.min(ch - 148, sy));
        el.style.opacity = pinAlpha.toFixed(3);
        el.style.pointerEvents = pinAlpha > 0.35 ? 'auto' : 'none';
        el.style.transform =
          anchor.side === 'right'
            ? `translate3d(${tx}px, ${ty}px, 0) translateY(-50%)`
            : `translate3d(${tx}px, ${ty}px, 0) translate(-100%, -50%)`;
      }

      if (isSoftwareGl) {
        afterDraw(stepFrame);
      } else {
        frameId = requestAnimationFrame(stepFrame);
      }
    }

    if (isSoftwareGl) {
      // Draw first frame promptly then pace cleanly via fenceSync
      renderer.render(scene, camera);
      afterDraw(stepFrame);
    } else {
      frameId = requestAnimationFrame(stepFrame);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScrollPhysics);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      controls.dispose();
      textures.dispose();
      envTarget.dispose();
      scene.traverse((obj) => {
        if (
          obj instanceof THREE.Mesh ||
          obj instanceof THREE.Points ||
          obj instanceof THREE.Line
        ) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative h-full w-full">
      <div
        ref={mountRef}
        data-testid="juice-canvas-3d"
        data-flavor={activeFlavor.id}
        data-inspecting={isInspecting ? 'true' : 'false'}
        data-exploded="false"
        data-active-ingredient={activeIngredient}
        className="h-full w-full cursor-grab active:cursor-grabbing"
        aria-label={`Interactive 3D ${activeFlavor.name} juice glass scene. Drag to rotate, scroll to explode ingredients, and tap to splash.`}
      />

      {/* Live 3D-projected leader-line ingredient callouts during exploded view */}
      <div
        className="pointer-events-none absolute inset-0 hidden lg:block"
        aria-hidden="true"
      >
        {CALLOUT_ANCHORS.map(({ key, side }) => {
          const detail =
            activeFlavor.ingredients.find((item) => item.key === key) ||
            activeFlavor.ingredients[0];
          const isSelected = activeIngredient === key;
          return (
            <button
              key={key}
              ref={(el) => {
                calloutElsRef.current[key] = el;
              }}
              type="button"
              onClick={() => onSelectIngredient(key)}
              style={{ opacity: 0, willChange: 'transform, opacity' }}
              className={`absolute left-0 top-0 flex items-center gap-2.5 text-left transition-colors duration-200 ${
                side === 'left' ? 'flex-row-reverse text-right' : 'flex-row text-left'
              }`}
            >
              <span
                className="h-px w-8 shrink-0 bg-white/55"
                style={
                  isSelected
                    ? { backgroundColor: activeFlavor.palette.accent }
                    : undefined
                }
              />
              <span
                className={`glass-panel rounded-xl px-3 py-1.5 ${
                  isSelected ? 'ring-1 ring-white/75' : ''
                }`}
              >
                <span className="block text-[10px] font-medium uppercase tracking-wider text-white/60">
                  {detail.role} · {detail.ratio}
                </span>
                <span className="font-display block text-sm leading-tight text-white whitespace-nowrap">
                  {detail.name}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
