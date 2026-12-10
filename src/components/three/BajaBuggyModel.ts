import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';

export interface BajaBuggyHandles {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  wheels: THREE.Group[];
  springs: THREE.Mesh[];
  update: (time: number, speed: number, steer: number, dt?: number) => void;
  setWireframe: (wire: boolean) => void;
  dispose: () => void;
}

// =========================================================
// MODULE-LEVEL DRACO GLTF PRELOAD CACHE
// Decodes /models/rast_baja_cad.glb once cleanly and shares geometries across canvases
// =========================================================
let cachedCadPromise: Promise<THREE.Group> | null = null;

function getCachedCadTemplate(): Promise<THREE.Group> {
  if (!cachedCadPromise) {
    cachedCadPromise = new Promise<THREE.Group>((resolve, reject) => {
      const dracoLoader = new DRACOLoader();
      dracoLoader.setDecoderPath('/draco/');
      const gltfLoader = new GLTFLoader();
      gltfLoader.setDRACOLoader(dracoLoader);
      gltfLoader.load(
        '/models/rast_baja_cad_v3.glb',
        (gltf) => {
          dracoLoader.dispose();
          resolve(gltf.scene);
        },
        undefined,
        (err) => {
          dracoLoader.dispose();
          cachedCadPromise = null;
          reject(err);
        }
      );
    });
  }
  return cachedCadPromise;
}

if (typeof window !== 'undefined') {
  void getCachedCadTemplate().catch(() => {});
}

function makeTube(a: THREE.Vector3, b: THREE.Vector3, radius: number, mat: THREE.Material): THREE.Mesh {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = Math.max(0.001, dir.length());
  const geom = new THREE.CylinderGeometry(radius, radius, len, 10, 1);
  const mesh = new THREE.Mesh(geom, mat);
  mesh.position.copy(a).add(b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return mesh;
}

function makeCoilSpring(height: number, radius: number, mat: THREE.Material): THREE.Mesh {
  const pts: THREE.Vector3[] = [];
  const turns = 10;
  const steps = turns * 10;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = t * turns * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * radius, (t - 0.5) * height, Math.sin(a) * radius));
  }
  return new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), steps, 0.0042, 6, false),
    mat
  );
}

function makeShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(128, 128, 18, 128, 128, 122);
  g.addColorStop(0, 'rgba(8,6,1,0.90)');
  g.addColorStop(0.55, 'rgba(8,6,1,0.44)');
  g.addColorStop(1, 'rgba(8,6,1,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

export function createBajaBuggy(): BajaBuggyHandles {
  const root = new THREE.Group();
  const scaleGroup = new THREE.Group();
  // Preserve 1:1 SolidWorks meters cleanly inside RallyStage & Showroom cameras
  scaleGroup.scale.setScalar(1.04);
  scaleGroup.visible = false;
  root.add(scaleGroup);

  const bodyGroup = new THREE.Group();
  scaleGroup.add(bodyGroup);

  const matDarkSteel = new THREE.MeshStandardMaterial({
    color: 0x1e1b10,
    metalness: 0.78,
    roughness: 0.34,
  });
  const matCarbon = new THREE.MeshStandardMaterial({
    color: 0x16140d,
    metalness: 0.16,
    roughness: 0.5,
  });
  const matSienna = new THREE.MeshStandardMaterial({
    color: 0xdd583a,
    metalness: 0.44,
    roughness: 0.28,
  });
  const matSpring = new THREE.MeshStandardMaterial({
    color: 0x4f4d3b,
    metalness: 0.45,
    roughness: 0.38,
  });
  const matAluminum = new THREE.MeshStandardMaterial({
    color: 0xc2c6c3,
    metalness: 0.82,
    roughness: 0.24,
  });

  // =========================================================
  // 1. ARTICULATED WHEEL & SUSPENSION CORNERS (Matching Real CAD Hardpoints)
  // FL: [+0.8774, 0.2936, +0.6865]   FR: [+0.8774, 0.2936, -0.6865]
  // RL: [-0.8750, 0.2936, +0.7071]   RR: [-0.8750, 0.2936, -0.7071]
  // =========================================================
  interface CornerKinematic {
    group: THREE.Group;
    spinGroup: THREE.Object3D | null;
    baseY: number;
    front: boolean;
    side: number;
    baseX: number;
    baseZ: number;
    topMount: THREE.Vector3;
    baseInnerShock: THREE.Vector3;
    damper: THREE.Mesh;
    spring: THREE.Mesh;
    tieOrAxle: THREE.Mesh;
  }

  const cornerDefs = [
    { tag: 'FL', front: true, side: 1, x: 0.8774, y: 0.2936, z: 0.6865 },
    { tag: 'FR', front: true, side: -1, x: 0.8774, y: 0.2936, z: -0.6865 },
    { tag: 'RL', front: false, side: 1, x: -0.875, y: 0.2936, z: 0.7071 },
    { tag: 'RR', front: false, side: -1, x: -0.875, y: 0.2936, z: -0.7071 },
  ];

  const springs: THREE.Mesh[] = [];
  const wheels: THREE.Group[] = [];
  const corners: CornerKinematic[] = [];
  const loadedMaterials = new Set<THREE.Material>();
  let cadCloneRoot: THREE.Object3D | null = null;
  let wireframeState = false;
  let isDisposed = false;

  const upAxis = new THREE.Vector3(0, 1, 0);
  const tmpDir = new THREE.Vector3();
  const placeLink = (mesh: THREE.Object3D, pA: THREE.Vector3, pB: THREE.Vector3) => {
    tmpDir.subVectors(pB, pA);
    const dist = Math.max(0.01, tmpDir.length());
    mesh.position.copy(pA).add(pB).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(upAxis, tmpDir.normalize());
    mesh.scale.set(1, dist, 1);
  };

  cornerDefs.forEach((cd) => {
    const cornerGroup = new THREE.Group();
    cornerGroup.position.set(cd.x, cd.y, cd.z);
    scaleGroup.add(cornerGroup);
    wheels.push(cornerGroup);

    // Slim realistic Fox-style coilover damper anchored neatly on RollCage shock tabs
    const topMount = cd.front
      ? new THREE.Vector3(0.877, 0.94, cd.side * 0.245)
      : new THREE.Vector3(-0.885, 0.95, cd.side * 0.215);
    const baseInnerShock = cd.front
      ? new THREE.Vector3(0.877, cd.y + 0.04, cd.side * 0.48)
      : new THREE.Vector3(-0.875, cd.y + 0.06, cd.side * 0.56);

    const damper = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 1, 10), matDarkSteel);
    scaleGroup.add(damper);

    const spring = makeCoilSpring(0.32, 0.0185, matSienna);
    springs.push(spring);
    scaleGroup.add(spring);

    // Front tie-rod (Rack -> Knuckle) OR Rear CV Half-shaft (Gearbox -> Hub)
    const tieOrAxle = new THREE.Mesh(
      new THREE.CylinderGeometry(cd.front ? 0.0085 : 0.015, cd.front ? 0.0085 : 0.015, 1, 10),
      cd.front ? matSpring : matDarkSteel
    );
    scaleGroup.add(tieOrAxle);

    corners.push({
      group: cornerGroup,
      spinGroup: null,
      baseY: cd.y,
      front: cd.front,
      side: cd.side,
      baseX: cd.x,
      baseZ: cd.z,
      topMount,
      baseInnerShock,
      damper,
      spring,
      tieOrAxle,
    });
  });

  // =========================================================
  // 2. SLIM STEERING WHEEL AT EXACT CAD STEERING SHAFT TIP
  // `steering_col` upper tip measured at [0.305, 1.012, 0.002]
  // =========================================================
  const steerMount = new THREE.Group();
  steerMount.position.set(0.305, 1.012, 0.002);
  steerMount.rotation.z = Math.atan2(0.566, -0.69) + Math.PI / 2;
  bodyGroup.add(steerMount);

  const steerWheelSpin = new THREE.Group();
  steerMount.add(steerWheelSpin);

  const steerQr = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.036, 12), matSienna);
  steerWheelSpin.add(steerQr);

  const rimRing = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.0115, 10, 28, Math.PI * 1.55), matCarbon);
  rimRing.rotation.x = Math.PI / 2;
  rimRing.rotation.z = -Math.PI * 0.275;
  rimRing.position.y = 0.022;
  steerWheelSpin.add(rimRing);

  steerWheelSpin.add(
    makeTube(new THREE.Vector3(-0.092, 0.022, -0.098), new THREE.Vector3(-0.092, 0.022, 0.098), 0.011, matCarbon)
  );

  [
    [new THREE.Vector3(0, 0.019, 0), new THREE.Vector3(0, 0.022, -0.125)],
    [new THREE.Vector3(0, 0.019, 0), new THREE.Vector3(0, 0.022, 0.125)],
    [new THREE.Vector3(0, 0.019, 0), new THREE.Vector3(-0.088, 0.022, 0)],
  ].forEach(([a, b]) => steerWheelSpin.add(makeTube(a, b, 0.0085, matAluminum)));

  // Soft ground contact shadow under vehicle
  const shadowTex = makeShadowTexture();
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(2.8, 2.2),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
    })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.012;
  scaleGroup.add(shadowPlane);

  // =========================================================
  // 3. ATTACH REAL SOLIDWORKS MASTER_CAD + ASSEMNEWARM + SUSPENSION GLB
  // =========================================================
  getCachedCadTemplate()
    .then((template) => {
      if (isDisposed) return;

      const cloned = template.clone(true);
      cadCloneRoot = cloned;

      const matMap = new Map<THREE.Material, THREE.Material>();
      cloned.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          const cloneMat = (m: THREE.Material) => {
            let cm = matMap.get(m);
            if (!cm) {
              cm = m.clone();
              if ('wireframe' in cm) {
                (cm as THREE.MeshStandardMaterial).wireframe = wireframeState;
              }
              loadedMaterials.add(cm);
              matMap.set(m, cm);
            }
            return cm;
          };
          if (Array.isArray(obj.material)) {
            obj.material = obj.material.map(cloneMat);
          } else if (obj.material) {
            obj.material = cloneMat(obj.material);
          }
        }
      });

      // Rubber has to be matte: specular hotspots sliding across the tread as it spins
      // are what makes a wheel look like a wobbling plate, even when the spin is true.
      cloned.traverse((obj) => {
        if (obj instanceof THREE.Mesh && /^Tire/.test(obj.name)) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            const sm = m as THREE.MeshStandardMaterial;
            if (sm && 'roughness' in sm) {
              sm.roughness = 0.96;
              sm.metalness = 0;
              sm.envMapIntensity = 0.3;
            }
          });
        }
      });

      const cadChassis = cloned.getObjectByName('ChassisGroup');
      if (cadChassis) {
        bodyGroup.add(cadChassis);
      }

      cornerDefs.forEach((cd, idx) => {
        const cadCorner = cloned.getObjectByName(`Corner_${cd.tag}`);
        if (cadCorner) {
          const kids = [...cadCorner.children];
          kids.forEach((child) => corners[idx].group.add(child));
          corners[idx].spinGroup = corners[idx].group.getObjectByName(`WheelSpin_${cd.tag}`) ?? null;
        }
      });

      scaleGroup.visible = true;
    })
    .catch((err) => {
      console.warn('Failed to load CAD model:', err);
      scaleGroup.visible = true;
    });

  // =========================================================
  // 4. KINEMATIC SUSPENSION, STEERING & WHEEL SPIN LOOP
  // =========================================================
  const ptTopChassis = new THREE.Vector3();
  const ptLowerShock = new THREE.Vector3();
  const ptInnerAxle = new THREE.Vector3();
  const ptOuterAxle = new THREE.Vector3();

  // Wheel spin is deliberately cinematic, not physical. Matching the scrolling ground
  // means ~4 rev/s on this CAD wheel, and without motion blur that reads as flicker /
  // "wobbling plate" on any display. ~1 rev/s stays legible and never strobes.
  const WHEEL_OMEGA = 6.2; // rad/s
  // Hard ceiling on the angle travelled per frame (adaptive to the real frame time), so
  // a 60 Hz panel and a 360 Hz panel both see a smooth, continuous rotation.
  const MAX_STEP_PER_FRAME = (3.5 * Math.PI) / 180;
  // Suspension travel is deliberately tiny: the wheels stay planted on the ground
  const WHEEL_TRAVEL = 0.0012;
  let wheelSpinAngle = 0;

  const update = (time: number, speed: number, steer: number, dt = 1 / 60) => {
    const safeDt = Math.min(Math.max(dt, 0), 0.05);

    const bodyY = Math.sin(time * (3.6 + speed)) * (0.012 + speed * 0.007);
    bodyGroup.position.y = bodyY;
    bodyGroup.rotation.z = Math.sin(time * 2.8) * 0.012 * (0.5 + speed * 0.4);
    bodyGroup.rotation.x = Math.cos(time * 2.2) * 0.014 * (0.4 + speed * 0.35);

    // Frame-rate independent, with a nudge for boost mode
    const wheelOmega = Math.min(
      WHEEL_OMEGA * (0.9 + speed * 0.075),
      MAX_STEP_PER_FRAME / safeDt
    );
    wheelSpinAngle -= wheelOmega * safeDt;

    // Both wheels of an axle ride the same bump: front and rear pairs only differ in phase
    const frontLift = Math.sin(time * 3.1) * WHEEL_TRAVEL;
    const rearLift = Math.sin(time * 3.1 - 0.9) * WHEEL_TRAVEL;

    corners.forEach((c) => {
      const bump = c.front ? frontLift : rearLift;
      c.group.position.y = c.baseY + bump;
      c.group.rotation.y = c.front ? steer : 0;

      if (c.spinGroup) {
        c.spinGroup.rotation.z = wheelSpinAngle;
      }

      ptTopChassis.copy(c.topMount);
      ptTopChassis.y += bodyY;
      ptLowerShock.set(c.baseInnerShock.x, c.baseInnerShock.y + bump, c.baseInnerShock.z);

      placeLink(c.damper, ptTopChassis, ptLowerShock);
      tmpDir.subVectors(ptTopChassis, ptLowerShock);
      const shockLen = tmpDir.length();
      c.spring.position.copy(ptTopChassis).add(ptLowerShock).multiplyScalar(0.5);
      c.spring.scale.set(1, (shockLen * 0.68) / 0.32, 1);
      c.spring.quaternion.setFromUnitVectors(upAxis, tmpDir.normalize());

      if (c.front) {
        ptInnerAxle.set(0.99, 0.455 + bodyY, c.side * 0.155 + steer * 0.06);
        ptOuterAxle.set(
          c.baseX - 0.065 * Math.cos(steer),
          c.group.position.y + 0.03,
          c.side * 0.56 + 0.065 * Math.sin(steer)
        );
        placeLink(c.tieOrAxle, ptInnerAxle, ptOuterAxle);
      } else {
        ptInnerAxle.set(-0.88, 0.44 + bodyY, c.side * 0.14);
        ptOuterAxle.set(c.baseX, c.group.position.y, c.side * 0.62);
        placeLink(c.tieOrAxle, ptInnerAxle, ptOuterAxle);
      }
    });

    steerWheelSpin.rotation.y = -steer * 1.85;
  };

  update(0, 0, 0);

  const setWireframe = (wire: boolean) => {
    wireframeState = wire;
    [matDarkSteel, matCarbon, matSienna, matSpring, matAluminum].forEach((m) => {
      m.wireframe = wire;
    });
    loadedMaterials.forEach((m) => {
      if ('wireframe' in m) {
        (m as THREE.MeshStandardMaterial).wireframe = wire;
      }
    });
  };

  const dispose = () => {
    isDisposed = true;
    const mats = new Set<THREE.Material>();
    const localGeoms = new Set<THREE.BufferGeometry>();
    shadowTex.dispose();

    const cachedGeoms = new Set<THREE.BufferGeometry>();
    cadCloneRoot?.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        cachedGeoms.add(obj.geometry);
      }
    });

    root.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        if (!cachedGeoms.has(obj.geometry)) {
          localGeoms.add(obj.geometry);
        }
        if (Array.isArray(obj.material)) obj.material.forEach((m) => mats.add(m));
        else mats.add(obj.material);
      }
    });
    localGeoms.forEach((g) => g.dispose());
    mats.forEach((m) => m.dispose());
    loadedMaterials.clear();
  };

  return {
    root,
    bodyGroup,
    wheels,
    springs,
    update,
    setWireframe,
    dispose,
  };
}
