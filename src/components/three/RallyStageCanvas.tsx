import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createBajaBuggy } from './BajaBuggyModel';

interface RallyStageCanvasProps {
  boostMode: boolean;
  wireMode: boolean;
  scrollProgress: number;
  paused?: boolean;
  clipBottomPx?: number;
  zIndex?: number;
}

export function RallyStageCanvas({
  boostMode,
  wireMode,
  scrollProgress,
  paused = false,
  clipBottomPx = 0,
  zIndex = 0,
}: RallyStageCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({ boostMode, wireMode, scrollProgress, paused });
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    stateRef.current = { boostMode, wireMode, scrollProgress, paused };
  }, [boostMode, wireMode, scrollProgress, paused]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'default',
      });
      if (!renderer.getContext()) {
        setWebglFailed(true);
        return;
      }
    } catch {
      setWebglFailed(true);
      return;
    }

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height);
    renderer.setClearColor(0x191502, 1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x191502);
    scene.fog = new THREE.FogExp2(0x191502, 0.046);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.62;

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 90);

    const camPosCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(4.55, 1.85, 5.45),
      new THREE.Vector3(2.8, 1.35, 5.55),
      new THREE.Vector3(-4.5, 1.9, 4.9),
      new THREE.Vector3(-5.2, 2.05, 3.6),
      new THREE.Vector3(-5.85, 2.25, 1.15),
    ]);
    const camLookCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.78, 0.74, 0.0),
      new THREE.Vector3(-0.8, 0.68, 0.0),
      new THREE.Vector3(1.15, 0.74, 0.0),
      new THREE.Vector3(0.5, -0.25, 0.0),
      new THREE.Vector3(0.2, -2.15, 0.0),
    ]);

    scene.add(new THREE.AmbientLight(0xf7f2e8, 0.5));
    const sun = new THREE.DirectionalLight(0xf7f2e8, 2.2);
    sun.position.set(7, 10, 6);
    scene.add(sun);

    const rimSienna = new THREE.DirectionalLight(0xdd583a, 2.4);
    rimSienna.position.set(-6, 3.5, -5);
    scene.add(rimSienna);

    const buggy = createBajaBuggy();
    buggy.root.position.set(0.3, 0, 0);
    buggy.root.rotation.y = -0.35;
    scene.add(buggy.root);

    // Lightweight 36x24 terrain mesh (no expensive per-frame computeVertexNormals)
    const terrainGeom = new THREE.PlaneGeometry(46, 32, 36, 24);
    terrainGeom.rotateX(-Math.PI / 2);

    const terrainMat = new THREE.MeshBasicMaterial({
      color: 0x201b07,
    });
    const terrainMesh = new THREE.Mesh(terrainGeom, terrainMat);
    terrainMesh.position.y = -0.02;
    scene.add(terrainMesh);

    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xdd583a,
      wireframe: true,
      transparent: true,
      opacity: 0.16,
    });
    const terrainWire = new THREE.Mesh(terrainGeom, wireMat);
    terrainWire.position.y = 0.002;
    scene.add(terrainWire);

    // Lightweight Dust Plume (140 particles)
    const dustCount = 140;
    const dPos = new Float32Array(dustCount * 3);
    const dVel = new Float32Array(dustCount * 3);
    const dLife = new Float32Array(dustCount);

    const resetDust = (i: number, boost: boolean) => {
      const side = i % 2 === 0 ? 0.9 : -0.9;
      dPos[i * 3] = -1.2 + (Math.random() - 0.5) * 0.32;
      dPos[i * 3 + 1] = 0.08 + Math.random() * 0.14;
      dPos[i * 3 + 2] = side + (Math.random() - 0.5) * 0.25;

      const mult = boost ? 2.0 : 1.0;
      dVel[i * 3] = (-2.9 - Math.random() * 2.5) * mult;
      dVel[i * 3 + 1] = (0.35 + Math.random() * 0.85) * mult;
      dVel[i * 3 + 2] = (Math.random() - 0.5) * 0.7;
      dLife[i] = Math.random();
    };

    for (let i = 0; i < dustCount; i++) {
      resetDust(i, false);
      dLife[i] = Math.random();
    }

    const dustGeom = new THREE.BufferGeometry();
    dustGeom.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
    const dustMat = new THREE.PointsMaterial({
      color: 0xd6d1b3,
      size: 0.085,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    });
    const dustPoints = new THREE.Points(dustGeom, dustMat);
    buggy.root.add(dustPoints);

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onMove = (e: PointerEvent) => {
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let animId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let scrollOffset = 0;
    let smoothSpeed = 1.35;
    let smoothScroll = 0;
    let lastWire = false;
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3();

    const animate = (now: number) => {
      animId = requestAnimationFrame(animate);
      if (document.hidden) return;

      const s = stateRef.current;
      // Only pause WebGL once the opaque Cloud section completely covers the viewport
      if (s.paused) return;

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      const targetSpeed = s.boostMode ? 3.25 : 1.35;
      smoothSpeed += (targetSpeed - smoothSpeed) * 0.06;
      scrollOffset += dt * smoothSpeed * 5.2;

      if (s.wireMode !== lastWire) {
        lastWire = s.wireMode;
        buggy.setWireframe(lastWire);
      }

      const attr = terrainGeom.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < attr.count; i++) {
        const vx = attr.getX(i);
        const vz = attr.getZ(i);
        const corridor = Math.min(1, Math.max(0, (Math.abs(vz) - 1.6) / 4.2));
        const wx = vx + scrollOffset;
        const rumble = Math.sin(wx * 0.65 + vz * 0.5) * 0.065;
        const dune =
          (Math.sin(wx * 0.24 + vz * 0.38) * 0.85 +
            Math.cos(wx * 0.14 - vz * 0.5) * 0.65) *
          corridor;
        attr.setY(i, rumble + dune);
      }
      attr.needsUpdate = true;

      // The car is on a straight stage: wheels never steer. Pointer parallax only moves
      // the camera — steering the wheels with it read as them flapping left/right.
      buggy.update(elapsed, smoothSpeed, 0, dt);

      for (let i = 0; i < dustCount; i++) {
        dLife[i] -= dt * (s.boostMode ? 1.85 : 1.15);
        if (dLife[i] <= 0) {
          resetDust(i, s.boostMode);
        } else {
          dPos[i * 3] += dVel[i * 3] * dt;
          dPos[i * 3 + 1] += dVel[i * 3 + 1] * dt;
          dPos[i * 3 + 2] += dVel[i * 3 + 2] * dt;
          dVel[i * 3 + 1] -= 0.72 * dt;
        }
      }
      dustGeom.attributes.position.needsUpdate = true;
      dustMat.opacity = s.boostMode ? 0.8 : 0.46;
      wireMat.opacity = s.wireMode ? 0.38 : 0.16;

      pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 8);
      pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 8);
      const scrollLerp = 1 - Math.exp(-dt * 14);
      smoothScroll += (Math.min(1, Math.max(0, s.scrollProgress)) - smoothScroll) * scrollLerp;

      camPosCurve.getPoint(smoothScroll, camPos);
      camLookCurve.getPoint(smoothScroll, camLook);

      const shake = s.boostMode ? Math.sin(elapsed * 30) * 0.01 : 0;
      const isMobile = window.innerWidth < 768;
      const isTablet = window.innerWidth < 900;
      // Pull camera further back on narrower viewports so the full buggy stays in frame
      const narrowPull = camera.aspect < 1.55 ? (1.55 - camera.aspect) * 1.65 : 0;
      camera.position.set(
        camPos.x + pointer.x * 0.65 + narrowPull * 0.42,
        camPos.y - pointer.y * 0.25 + shake + narrowPull * (isMobile ? 0.34 : 0.2),
        camPos.z + pointer.x * 0.35 + narrowPull * (isMobile ? 1.05 : 0.8)
      );

      // On mobile hero (scroll near 0), raise lookAt Y so the buggy sits cleanly in the lower half below CTAs
      const mobileYOffset = isMobile ? (1 - Math.min(1, smoothScroll * 2.2)) * 0.94 : 0;
      camera.lookAt(
        isTablet ? 0.05 : camLook.x * (camera.aspect < 1.55 ? 0.72 : 1.0),
        camLook.y + mobileYOffset,
        camLook.z
      );

      renderer.render(scene, camera);
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      buggy.dispose();
      terrainGeom.dispose();
      terrainMat.dispose();
      wireMat.dispose();
      dustGeom.dispose();
      dustMat.dispose();
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100vh',
        pointerEvents: 'none',
        zIndex,
        backgroundColor: '#191502',
        clipPath: clipBottomPx > 0 ? `inset(0 0 ${Math.round(clipBottomPx)}px 0)` : undefined,
      }}
      aria-hidden="true"
    >
      {webglFailed && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            overflow: 'hidden',
          }}
        >
          <img
            src="/images/niva-maroc-sunset.jpg"
            alt="RAST UC3M rally car in the Moroccan desert"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'right center',
              filter: wireMode
                ? 'contrast(1.18) saturate(0.25) brightness(0.42)'
                : boostMode
                  ? 'contrast(1.12) saturate(1.15) brightness(0.48)'
                  : 'contrast(1.06) brightness(0.42)',
              transition: 'filter 0.3s ease',
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(105deg, rgba(25,21,2,0.92) 0%, rgba(25,21,2,0.68) 48%, rgba(25,21,2,0.42) 100%)',
            }}
          />
        </div>
      )}
    </div>
  );
}
