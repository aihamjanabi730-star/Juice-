import * as THREE from 'three';
import { FlavorId, IngredientPartKey } from '../data/flavors';
import { ProceduralTextureSet } from './textures';

function tagPart(obj: THREE.Object3D, partKey: IngredientPartKey) {
  obj.userData.partKey = partKey;
  obj.traverse((child) => {
    child.userData.partKey = partKey;
  });
}

/**
 * Generates a realistic thick-walled crystal tumbler glass using LatheGeometry
 * plus brushed metallic base coaster, subtle rim sheen, and condensation layer.
 */
export function buildGlassVessel(
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean,
): {
  group: THREE.Group;
  outerGlassMat: THREE.MeshPhysicalMaterial;
  condensationMat: THREE.MeshPhysicalMaterial;
  coasterAccentMat: THREE.MeshStandardMaterial;
  causticMat: THREE.MeshBasicMaterial;
} {
  const group = new THREE.Group();
  group.name = 'glassVessel';

  // Outer crystal profile (weighted sham base, softly tapered walls, rounded lip)
  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -1.35),
    new THREE.Vector2(0.76, -1.35),
    new THREE.Vector2(0.84, -1.3),
    new THREE.Vector2(0.87, -1.2),
    new THREE.Vector2(0.92, -0.45),
    new THREE.Vector2(0.99, 0.45),
    new THREE.Vector2(1.03, 1.05),
    new THREE.Vector2(1.015, 1.12),
    new THREE.Vector2(0.975, 1.125),
    new THREE.Vector2(0.96, 1.06),
    new THREE.Vector2(0.92, 0.45),
    new THREE.Vector2(0.83, -0.82),
    new THREE.Vector2(0.76, -0.96),
    new THREE.Vector2(0.0, -0.99),
  ];

  const vesselGeo = new THREE.LatheGeometry(profile, 56);
  vesselGeo.computeVertexNormals();

  const outerGlassMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#ffffff'),
    metalness: 0.06,
    roughness: 0.05,
    transmission: isSoftwareGl ? 0 : 0.88,
    thickness: 0.42,
    ior: 1.54,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    reflectivity: 0.95,
    transparent: true,
    opacity: isSoftwareGl ? 0.2 : 0.92,
    depthWrite: false,
    envMapIntensity: 0.88,
  });

  const vesselMesh = new THREE.Mesh(vesselGeo, outerGlassMat);
  vesselMesh.renderOrder = 6;
  group.add(vesselMesh);

  // Realistic beaded condensation shell with glossy droplets vs chilled mist roughness
  const condGeo = new THREE.CylinderGeometry(1.008, 0.898, 1.84, 56, 1, true);
  const condensationMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.72,
    roughnessMap: textures.condensationRoughness,
    metalness: 0.05,
    bumpMap: textures.condensationBump,
    bumpScale: 0.036,
    clearcoat: 0.9,
    clearcoatRoughness: 0.12,
    transparent: true,
    opacity: isSoftwareGl ? 0.16 : 0.24,
    depthWrite: false,
    side: THREE.FrontSide,
  });
  const condMesh = new THREE.Mesh(condGeo, condensationMat);
  condMesh.position.y = -0.14;
  condMesh.renderOrder = 7;
  group.add(condMesh);

  // Delicate optical base thickness disc (creates unmistakable crystal sham)
  const shamGeo = new THREE.CylinderGeometry(0.82, 0.76, 0.34, 48);
  const shamMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6eaf4,
    roughness: 0.09,
    metalness: 0.12,
    clearcoat: 1.0,
    transparent: true,
    opacity: isSoftwareGl ? 0.24 : 0.38,
    depthWrite: false,
  });
  const shamMesh = new THREE.Mesh(shamGeo, shamMat);
  shamMesh.position.y = -1.17;
  shamMesh.renderOrder = 4;
  group.add(shamMesh);

  // Brushed metallic bevel rim highlight ring at very top
  const rimGeo = new THREE.TorusGeometry(0.995, 0.017, 14, 64);
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.14,
    metalness: 0.72,
    transparent: true,
    opacity: 0.62,
  });
  const rimMesh = new THREE.Mesh(rimGeo, rimMat);
  rimMesh.rotation.x = Math.PI / 2;
  rimMesh.position.y = 1.12;
  rimMesh.renderOrder = 8;
  group.add(rimMesh);

  // Sculpted coaster ring sitting beneath the tumbler
  const coasterRingGeo = new THREE.TorusGeometry(0.86, 0.028, 16, 64);
  const coasterAccentMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ff5c7c'),
    roughness: 0.26,
    metalness: 0.72,
  });
  const coasterRing = new THREE.Mesh(coasterRingGeo, coasterAccentMat);
  coasterRing.rotation.x = Math.PI / 2;
  coasterRing.position.y = -1.39;
  group.add(coasterRing);

  const coasterDiscGeo = new THREE.CylinderGeometry(0.84, 0.88, 0.05, 48);
  const coasterDiscMat = new THREE.MeshStandardMaterial({
    color: 0x100e14,
    roughness: 0.44,
    metalness: 0.36,
  });
  const coasterDisc = new THREE.Mesh(coasterDiscGeo, coasterDiscMat);
  coasterDisc.position.y = -1.42;
  coasterDisc.receiveShadow = true;
  group.add(coasterDisc);

  // Soft radial contact shadow plane directly below coaster
  const shadowGeo = new THREE.CircleGeometry(1.9, 48);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: textures.contactShadow,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  const shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = -1.46;
  shadowDisc.renderOrder = 0;
  group.add(shadowDisc);

  // Refracted colored light caustic pool shimmering beneath the glass
  const causticGeo = new THREE.CircleGeometry(2.15, 48);
  const causticMat = new THREE.MeshBasicMaterial({
    map: textures.causticPool,
    color: new THREE.Color('#ff5c7c'),
    transparent: true,
    opacity: 0.46,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const causticDisc = new THREE.Mesh(causticGeo, causticMat);
  causticDisc.rotation.x = -Math.PI / 2;
  causticDisc.position.set(0.18, -1.445, 0.14);
  causticDisc.renderOrder = 1;
  group.add(causticDisc);

  tagPart(group, 'glass');
  return { group, outerGlassMat, condensationMat, coasterAccentMat, causticMat };
}

/**
 * Layered translucent juice volume:
 *   BackSide nectar shell -> rising micro-bubbles & submerged ice ->
 *   additive subsurface glow core -> FrontSide glossy nectar shell ->
 *   rippling translucent meniscus surface & wet rim collar.
 */
export function buildLiquidCore(textures: ProceduralTextureSet): {
  group: THREE.Group;
  sloshPivot: THREE.Group;
  bodyMat: THREE.MeshPhysicalMaterial;
  frontMat: THREE.MeshPhysicalMaterial;
  glowMat: THREE.MeshBasicMaterial;
  meniscusMat: THREE.MeshPhysicalMaterial;
  surfaceMat: THREE.MeshPhysicalMaterial;
  surfaceGeo: THREE.CircleGeometry;
  baseSurfaceZ: Float32Array;
  bubbleMesh: THREE.InstancedMesh;
  bubbleSeeds: Array<{ angle: number; radius: number; y: number; speed: number; scale: number }>;
} {
  const group = new THREE.Group();
  group.name = 'liquidCore';

  const sloshPivot = new THREE.Group();
  sloshPivot.name = 'sloshPivot';
  sloshPivot.position.y = 0.08;
  group.add(sloshPivot);

  const liquidProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -1.02),
    new THREE.Vector2(0.73, -1.02),
    new THREE.Vector2(0.81, -0.86),
    new THREE.Vector2(0.89, 0.30),
    new THREE.Vector2(0.92, 0.64),
  ];
  const bodyGeo = new THREE.LatheGeometry(liquidProfile, 56);
  bodyGeo.computeVertexNormals();

  // Back wall of liquid (renders BEHIND rising bubbles & submerged ice cubes)
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#a80f2c'),
    map: textures.liquidDepth,
    emissive: new THREE.Color('#3c0714'),
    emissiveIntensity: 0.36,
    roughness: 0.08,
    metalness: 0.0,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
    side: THREE.BackSide,
    envMapIntensity: 0.65,
  });
  const backMesh = new THREE.Mesh(bodyGeo, bodyMat);
  backMesh.renderOrder = 2;
  sloshPivot.add(backMesh);

  // Rich backlit subsurface scattering glow inside the center of the juice
  const glowGeo = new THREE.CylinderGeometry(0.68, 0.56, 1.38, 32, 1, true);
  const glowMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#db2b4b'),
    map: textures.liquidDepth,
    transparent: true,
    opacity: 0.24,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const glowMesh = new THREE.Mesh(glowGeo, glowMat);
  glowMesh.position.y = -0.22;
  glowMesh.renderOrder = 2;
  sloshPivot.add(glowMesh);

  // Delicate internal rising micro-bubbles visible straight through the translucent juice
  const bubbleCount = 68;
  const bubbleGeo = new THREE.SphereGeometry(0.02, 8, 8);
  const bubbleMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    emissive: 0xffffff,
    emissiveIntensity: 0.18,
    roughness: 0.02,
    metalness: 0.14,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.58,
    depthWrite: false,
  });
  const bubbleMesh = new THREE.InstancedMesh(bubbleGeo, bubbleMat, bubbleCount);
  bubbleMesh.frustumCulled = false;
  bubbleMesh.renderOrder = 3;

  const bubbleSeeds: Array<{
    angle: number;
    radius: number;
    y: number;
    speed: number;
    scale: number;
  }> = [];
  for (let i = 0; i < bubbleCount; i++) {
    bubbleSeeds.push({
      angle: Math.random() * Math.PI * 2,
      radius: 0.12 + Math.random() * 0.68,
      y: -0.94 + Math.random() * 1.5,
      speed: 0.2 + Math.random() * 0.3,
      scale: 0.38 + Math.random() * 1.05,
    });
  }
  sloshPivot.add(bubbleMesh);

  // Front glossy translucent shell (rich juice saturation while staying see-through)
  const frontMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#a80f2c'),
    map: textures.liquidDepth,
    emissive: new THREE.Color('#300610'),
    emissiveIntensity: 0.24,
    roughness: 0.04,
    metalness: 0.02,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    reflectivity: 0.95,
    transparent: true,
    opacity: 0.56,
    depthWrite: false,
    side: THREE.FrontSide,
    envMapIntensity: 0.95,
  });
  const frontMesh = new THREE.Mesh(bodyGeo, frontMat);
  frontMesh.renderOrder = 4;
  sloshPivot.add(frontMesh);

  // Translucent rippling top surface so ice peeks clearly above and below the waterline
  const surfaceGeo = new THREE.CircleGeometry(0.915, 48, 0, Math.PI * 2);
  const posAttr = surfaceGeo.attributes.position as THREE.BufferAttribute;
  const baseSurfaceZ = new Float32Array(posAttr.count);
  for (let i = 0; i < posAttr.count; i++) {
    baseSurfaceZ[i] = posAttr.getZ(i);
  }

  const surfaceMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#db2b4b'),
    emissive: new THREE.Color('#4a0a1a'),
    emissiveIntensity: 0.26,
    roughness: 0.03,
    metalness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    transparent: true,
    opacity: 0.64,
    depthWrite: false,
    side: THREE.DoubleSide,
    envMapIntensity: 1.05,
  });
  const surfaceMesh = new THREE.Mesh(surfaceGeo, surfaceMat);
  surfaceMesh.rotation.x = -Math.PI / 2;
  surfaceMesh.position.y = 0.64;
  surfaceMesh.renderOrder = 5;
  sloshPivot.add(surfaceMesh);

  // Glistening concave wet meniscus collar clinging around the glass interior waterline
  const meniscusGeo = new THREE.TorusGeometry(0.912, 0.024, 12, 64);
  const meniscusMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#ff8aa2'),
    emissive: new THREE.Color('#ff5c7c'),
    emissiveIntensity: 0.28,
    roughness: 0.02,
    metalness: 0.1,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.68,
    depthWrite: false,
  });
  const meniscusMesh = new THREE.Mesh(meniscusGeo, meniscusMat);
  meniscusMesh.rotation.x = Math.PI / 2;
  meniscusMesh.position.y = 0.645;
  meniscusMesh.renderOrder = 5;
  sloshPivot.add(meniscusMesh);

  tagPart(group, 'juice');
  return {
    group,
    sloshPivot,
    bodyMat,
    frontMat,
    glowMat,
    meniscusMat,
    surfaceMat,
    surfaceGeo,
    baseSurfaceZ,
    bubbleMesh,
    bubbleSeeds,
  };
}

/**
 * Three softly beveled crystal ice cubes with internal frozen micro-fracture bump maps.
 */
export function buildIceCubes(
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean,
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'iceCubes';

  const shape = new THREE.Shape();
  const s = 0.2;
  const r = 0.055;
  shape.moveTo(-s + r, -s);
  shape.lineTo(s - r, -s);
  shape.quadraticCurveTo(s, -s, s, -s + r);
  shape.lineTo(s, s - r);
  shape.quadraticCurveTo(s, s, s - r, s);
  shape.lineTo(-s + r, s);
  shape.quadraticCurveTo(-s, s, -s, s - r);
  shape.lineTo(-s, -s + r);
  shape.quadraticCurveTo(-s, -s, -s + r, -s);

  const iceGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.3,
    bevelEnabled: true,
    bevelThickness: 0.048,
    bevelSize: 0.042,
    bevelSegments: 4,
  });
  iceGeo.center();

  const iceMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#eef7ff'),
    roughness: 0.04,
    metalness: 0.05,
    bumpMap: textures.iceBump,
    bumpScale: 0.018,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    transparent: true,
    opacity: isSoftwareGl ? 0.54 : 0.68,
    depthWrite: false,
    envMapIntensity: 1.45,
  });

  const placements: Array<{ pos: [number, number, number]; rot: [number, number, number]; scale: number }> = [
    { pos: [-0.28, 0.56, 0.18], rot: [0.22, 0.48, -0.18], scale: 1.08 },
    { pos: [0.28, 0.36, -0.14], rot: [-0.28, -0.62, 0.3], scale: 0.96 },
    { pos: [0.0, 0.08, 0.28], rot: [0.42, 0.12, 0.25], scale: 0.88 },
  ];

  placements.forEach((p, idx) => {
    const cube = new THREE.Mesh(iceGeo, iceMat);
    cube.position.set(...p.pos);
    cube.rotation.set(...p.rot);
    cube.scale.setScalar(p.scale);
    cube.userData.baseY = p.pos[1];
    cube.userData.phase = idx * 1.9;
    cube.renderOrder = 3;
    group.add(cube);
  });

  tagPart(group, 'ice');
  return group;
}

/**
 * Curved botanical mint sprig with veined leaves for garnish.
 */
export function buildMintSprig(
  textures: ProceduralTextureSet,
  tintHex = '#3c9c56',
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'mintGarnish';

  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.25, 0),
    new THREE.Vector3(0.06, 0.15, 0.04),
    new THREE.Vector3(0.14, 0.46, -0.02),
    new THREE.Vector3(0.24, 0.72, -0.06),
  ]);
  const stemGeo = new THREE.TubeGeometry(stemCurve, 12, 0.024, 6, false);
  const stemMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#276b39'),
    roughness: 0.72,
    metalness: 0.0,
  });
  group.add(new THREE.Mesh(stemGeo, stemMat));

  // Tapered curved leaf geometry
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.quadraticCurveTo(0.16, 0.14, 0.09, 0.38);
  leafShape.quadraticCurveTo(0.02, 0.5, 0, 0.54);
  leafShape.quadraticCurveTo(-0.02, 0.5, -0.09, 0.38);
  leafShape.quadraticCurveTo(-0.16, 0.14, 0, 0);

  const leafGeo = new THREE.ExtrudeGeometry(leafShape, {
    depth: 0.012,
    bevelEnabled: false,
    curveSegments: 8,
  });
  // Gentle organic arch along leaf length
  const lp = leafGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < lp.count; i++) {
    const y = lp.getY(i);
    lp.setZ(i, lp.getZ(i) - y * y * 0.42);
  }
  leafGeo.computeVertexNormals();

  const leafMat = new THREE.MeshStandardMaterial({
    map: textures.leafAlbedo,
    color: new THREE.Color(tintHex),
    roughness: 0.62,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const configs: Array<{ pos: [number, number, number]; rot: [number, number, number]; s: number }> = [
    { pos: [0.05, 0.12, 0.02], rot: [-0.8, 0.2, 0.9], s: 0.85 },
    { pos: [0.06, 0.14, 0.02], rot: [-0.7, -0.2, -0.85], s: 0.88 },
    { pos: [0.12, 0.38, -0.01], rot: [-0.65, 0.85, 0.55], s: 0.78 },
    { pos: [0.13, 0.4, -0.01], rot: [-0.6, -0.75, -0.6], s: 0.74 },
    { pos: [0.22, 0.66, -0.05], rot: [-0.4, 0.1, 0.25], s: 0.56 },
    { pos: [0.22, 0.66, -0.05], rot: [-0.55, 1.4, -0.35], s: 0.52 },
  ];

  configs.forEach((cfg) => {
    const leaf = new THREE.Mesh(leafGeo, leafMat);
    leaf.position.set(...cfg.pos);
    leaf.rotation.set(...cfg.rot);
    leaf.scale.setScalar(cfg.s);
    group.add(leaf);
  });

  tagPart(group, 'garnish');
  return group;
}

/**
 * Composite Strawberry: LatheGeometry tapered berry body + achene seed skin +
 * 8-petal serrated calyx crown + curved green stem.
 */
function buildStrawberry(textures: ProceduralTextureSet): THREE.Group {
  const g = new THREE.Group();

  const pts = [
    new THREE.Vector2(0.0, -0.36),
    new THREE.Vector2(0.11, -0.3),
    new THREE.Vector2(0.22, -0.14),
    new THREE.Vector2(0.29, 0.04),
    new THREE.Vector2(0.28, 0.18),
    new THREE.Vector2(0.19, 0.28),
    new THREE.Vector2(0.05, 0.32),
    new THREE.Vector2(0.0, 0.32),
  ];
  const bodyGeo = new THREE.LatheGeometry(pts, 24);
  bodyGeo.computeVertexNormals();
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: textures.strawberryAlbedo,
    bumpMap: textures.strawberryBump,
    bumpScale: 0.02,
    roughness: 0.36,
    metalness: 0.0,
    clearcoat: 0.45,
    clearcoatRoughness: 0.25,
  });
  g.add(new THREE.Mesh(bodyGeo, bodyMat));

  // Calyx crown petals
  const calyxMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#2c7d41'),
    roughness: 0.72,
    side: THREE.DoubleSide,
  });
  const petalShape = new THREE.Shape();
  petalShape.moveTo(0, 0);
  petalShape.quadraticCurveTo(0.06, 0.09, 0, 0.23);
  petalShape.quadraticCurveTo(-0.06, 0.09, 0, 0);
  const petalGeo = new THREE.ShapeGeometry(petalShape);
  for (let i = 0; i < 8; i++) {
    const petal = new THREE.Mesh(petalGeo, calyxMat);
    const angle = (i / 8) * Math.PI * 2;
    petal.position.y = 0.31;
    petal.rotation.y = angle;
    petal.rotation.x = Math.PI * 0.44 + (i % 2) * 0.12;
    g.add(petal);
  }

  // Stem
  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.3, 0),
    new THREE.Vector3(0.02, 0.42, 0.01),
    new THREE.Vector3(0.06, 0.5, 0.03),
  ]);
  const stem = new THREE.Mesh(
    new THREE.TubeGeometry(stemCurve, 8, 0.022, 6, false),
    calyxMat,
  );
  g.add(stem);

  return g;
}

/**
 * Composite Blueberry: oblate berry with natural silvery bloom texture +
 * indented 5-point crown calyx star.
 */
function buildBlueberry(textures: ProceduralTextureSet): THREE.Group {
  const g = new THREE.Group();

  const bodyGeo = new THREE.SphereGeometry(0.24, 24, 18);
  bodyGeo.scale(1.06, 0.86, 1.06);
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: textures.blueberryAlbedo,
    roughness: 0.54,
    metalness: 0.04,
    clearcoat: 0.18,
    clearcoatRoughness: 0.45,
  });
  g.add(new THREE.Mesh(bodyGeo, bodyMat));

  // Crown ring & 5 delicate sepals
  const crownMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#191f45'),
    roughness: 0.78,
  });
  const crownRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.062, 0.018, 8, 16),
    crownMat,
  );
  crownRing.rotation.x = Math.PI / 2;
  crownRing.position.y = 0.195;
  g.add(crownRing);

  const toothGeo = new THREE.ConeGeometry(0.024, 0.065, 5);
  for (let i = 0; i < 5; i++) {
    const tooth = new THREE.Mesh(toothGeo, crownMat);
    const a = (i / 5) * Math.PI * 2;
    tooth.position.set(Math.cos(a) * 0.065, 0.215, Math.sin(a) * 0.065);
    tooth.rotation.z = -Math.cos(a) * 0.35;
    tooth.rotation.x = Math.sin(a) * 0.35;
    g.add(tooth);
  }

  return g;
}

/**
 * Composite Blackberry: Fibonacci aggregate drupelet cluster + matte green calyx.
 */
function buildBlackberry(): THREE.Group {
  const g = new THREE.Group();

  const drupGeo = new THREE.SphereGeometry(0.088, 12, 10);
  const drupMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#270b33'),
    roughness: 0.16,
    metalness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });

  const count = 26;
  const inst = new THREE.InstancedMesh(drupGeo, drupMat, count);
  const dummy = new THREE.Object3D();
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const y = (t - 0.5) * 0.5;
    const rad = Math.sin(t * Math.PI) * 0.175 + 0.035;
    const theta = i * golden;
    dummy.position.set(Math.cos(theta) * rad, y, Math.sin(theta) * rad);
    dummy.scale.setScalar(0.86 + Math.sin(t * Math.PI) * 0.28);
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
  }
  inst.instanceMatrix.needsUpdate = true;
  inst.computeBoundingSphere();
  g.add(inst);

  // Small calyx cap & stem
  const stemMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#35663b'),
    roughness: 0.72,
  });
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.06, 6), stemMat);
  cap.position.y = 0.28;
  cap.rotation.x = Math.PI;
  g.add(cap);

  return g;
}

/**
 * Composite Doucheberry: exotic jewel-like frosted dewberry cluster with
 * aquamarine-silver bloom drupelets and delicate alpine calyx crown.
 */
function buildDoucheberry(): THREE.Group {
  const g = new THREE.Group();

  const drupGeo = new THREE.SphereGeometry(0.086, 12, 10);
  const drupMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#1ea3a8'),
    emissive: new THREE.Color('#0c444c'),
    emissiveIntensity: 0.28,
    roughness: 0.24,
    metalness: 0.12,
    clearcoat: 0.95,
    clearcoatRoughness: 0.12,
    iridescence: 0.65,
    iridescenceIOR: 1.35,
  });

  const count = 20;
  const inst = new THREE.InstancedMesh(drupGeo, drupMat, count);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const y = (t - 0.5) * 0.4;
    const rad = Math.sin(t * Math.PI) * 0.165 + 0.04;
    const theta = i * golden;
    dummy.position.set(Math.cos(theta) * rad, y, Math.sin(theta) * rad);
    dummy.scale.setScalar(0.85 + Math.sin(t * Math.PI) * 0.24);
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
    // Subtle teal-to-frost tint variation per drupelet
    color.setHSL(0.49 + (i % 5) * 0.02, 0.72, 0.42 + (i % 3) * 0.08);
    inst.setColorAt(i, color);
  }
  inst.instanceMatrix.needsUpdate = true;
  if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
  inst.computeBoundingSphere();
  g.add(inst);

  // Silver-mint frost calyx star
  const frostMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#7ec2b8'),
    roughness: 0.65,
    metalness: 0.15,
    side: THREE.DoubleSide,
  });
  const petalShape = new THREE.Shape();
  petalShape.moveTo(0, 0);
  petalShape.quadraticCurveTo(0.05, 0.09, 0, 0.21);
  petalShape.quadraticCurveTo(-0.05, 0.09, 0, 0);
  const petalGeo = new THREE.ShapeGeometry(petalShape);
  for (let i = 0; i < 6; i++) {
    const p = new THREE.Mesh(petalGeo, frostMat);
    p.position.y = 0.24;
    p.rotation.y = (i / 6) * Math.PI * 2;
    p.rotation.x = Math.PI * 0.36;
    g.add(p);
  }

  return g;
}

/**
 * Composite Goldenberry (Physalis peruviana): glossy amber berry nestled inside
 * 5 curving veined papery lantern calyx petals fanning gently open.
 */
function buildGoldenberry(textures: ProceduralTextureSet): THREE.Group {
  const g = new THREE.Group();

  // Glossy amber inner berry
  const berryGeo = new THREE.SphereGeometry(0.19, 24, 18);
  const berryMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#d97706'),
    emissive: new THREE.Color('#4a2002'),
    emissiveIntensity: 0.08,
    roughness: 0.2,
    metalness: 0.02,
    clearcoat: 0.85,
    clearcoatRoughness: 0.14,
  });
  g.add(new THREE.Mesh(berryGeo, berryMat));

  // 5 translucent veined papery lantern petals peeling open
  const petalShape = new THREE.Shape();
  petalShape.moveTo(0, 0);
  petalShape.bezierCurveTo(0.16, 0.12, 0.18, 0.34, 0, 0.56);
  petalShape.bezierCurveTo(-0.18, 0.34, -0.16, 0.12, 0, 0);

  const petalGeo = new THREE.ShapeGeometry(petalShape, 12);
  const pos = petalGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    // Curl each petal gently outward like an open golden blossom
    const curl = -Math.sin(y * 3.8) * 0.16 - y * 0.14;
    pos.setZ(i, curl);
  }
  petalGeo.computeVertexNormals();

  const huskMat = new THREE.MeshStandardMaterial({
    map: textures.huskAlbedo,
    color: 0xffffff,
    roughness: 0.82,
    metalness: 0.0,
    transparent: true,
    opacity: 0.88,
    side: THREE.DoubleSide,
  });

  for (let i = 0; i < 5; i++) {
    const petal = new THREE.Mesh(petalGeo, huskMat);
    petal.position.y = -0.18;
    petal.rotation.y = (i / 5) * Math.PI * 2;
    petal.rotation.x = 0.28;
    g.add(petal);
  }

  // Twisted woody stem
  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.19, 0),
    new THREE.Vector3(0.03, -0.32, 0.02),
    new THREE.Vector3(-0.02, -0.44, 0.01),
  ]);
  const stemMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#6b4d23'),
    roughness: 0.85,
  });
  g.add(
    new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 8, 0.018, 6, false), stemMat),
  );

  return g;
}

export interface FruitOrbitMeta {
  mesh: THREE.Group;
  baseRadius: number;
  baseY: number;
  angle: number;
  bobSpeed: number;
  bobAmp: number;
  spinSpeed: [number, number, number];
}

/**
 * Builds an orbiting 3D fruit composition unique to each requested flavor.
 */
export function buildFruitComposition(
  flavorId: FlavorId,
  textures: ProceduralTextureSet,
): { group: THREE.Group; items: FruitOrbitMeta[] } {
  const group = new THREE.Group();
  group.name = `fruitComposition-${flavorId}`;
  const items: FruitOrbitMeta[] = [];

  const factory = () => {
    switch (flavorId) {
      case 'strawberry':
        return buildStrawberry(textures);
      case 'blueberry':
        return buildBlueberry(textures);
      case 'blackberry':
        return buildBlackberry();
      case 'doucheberry':
        return buildDoucheberry();
      case 'goldenberry':
        return buildGoldenberry(textures);
    }
  };

  // Curated orbital placements framing the glass cleanly with strong depth
  const slots: Array<{
    angle: number;
    radius: number;
    y: number;
    scale: number;
    rot: [number, number, number];
  }> = [
    { angle: -0.45, radius: 1.56, y: 0.56, scale: 0.96, rot: [0.35, 0.4, -0.3] },
    { angle: 0.72, radius: 1.66, y: 0.16, scale: 0.92, rot: [-0.25, 1.1, 0.45] },
    { angle: 1.98, radius: 1.62, y: -0.34, scale: 0.94, rot: [0.5, -0.4, 0.2] },
    { angle: 3.12, radius: 1.72, y: 0.48, scale: 0.86, rot: [-0.35, 0.8, -0.55] },
    { angle: 4.28, radius: 1.54, y: -0.48, scale: 0.92, rot: [0.22, -1.2, 0.32] },
    { angle: 5.36, radius: 1.78, y: 0.86, scale: 0.78, rot: [0.6, 0.2, 0.15] },
  ];

  // One hero garnish fruit perched elegantly beside the upper rim
  const rimHero = factory();
  rimHero.position.set(-1.12, 0.92, 0.82);
  rimHero.rotation.set(0.32, 0.65, -0.4);
  rimHero.scale.setScalar(1.0);
  group.add(rimHero);
  items.push({
    mesh: rimHero,
    baseRadius: 1.38,
    baseY: 0.92,
    angle: Math.atan2(0.82, -1.12),
    bobSpeed: 1.05,
    bobAmp: 0.06,
    spinSpeed: [0.18, 0.32, 0.1],
  });

  slots.forEach((slot, idx) => {
    const f = factory();
    f.position.set(
      Math.cos(slot.angle) * slot.radius,
      slot.y,
      Math.sin(slot.angle) * slot.radius,
    );
    f.rotation.set(...slot.rot);
    f.scale.setScalar(slot.scale);
    group.add(f);
    items.push({
      mesh: f,
      baseRadius: slot.radius,
      baseY: slot.y,
      angle: slot.angle,
      bobSpeed: 0.85 + (idx % 4) * 0.22,
      bobAmp: 0.11 + (idx % 3) * 0.04,
      spinSpeed: [
        0.16 + (idx % 2) * 0.12,
        0.24 + (idx % 3) * 0.08,
        0.08 + (idx % 2) * 0.06,
      ],
    });
  });

  tagPart(group, 'fruit');
  return { group, items };
}
