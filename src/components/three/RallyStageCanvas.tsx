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

function makeDustSprite(): THREE.CanvasTexture {
  const size = 64;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(247, 236, 212, 0.95)');
  g.addColorStop(0.35, 'rgba(221, 140, 96, 0.55)');
  g.addColorStop(0.7, 'rgba(130, 86, 48, 0.16)');
  g.addColorStop(1, 'rgba(20, 17, 2, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(c);
}

function makeSkyGradientTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 4;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0.0, '#090702');
  g.addColorStop(0.46, '#120e03');
  g.addColorStop(0.55, '#26140a');
  g.addColorStop(0.59, '#441d0f');
  g.addColorStop(0.63, '#1a1005');
  g.addColorStop(1.0, '#090702');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 4, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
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
    renderer.setClearColor(0x141102, 1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.24;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x141102);
    scene.fog = new THREE.FogExp2(0x1a1206, 0.042);

    // Dusk desert sky dome
    const skyTex = makeSkyGradientTexture();
    const skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(58, 24, 18),
      new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false, depthWrite: false })
    );
    scene.add(skyDome);

    // Subtle warm dusk horizon glow tucked low behind the dunes
    const glowCanvas = document.createElement('canvas');
    glowCanvas.width = 256;
    glowCanvas.height = 256;
    const gCtx = glowCanvas.getContext('2d')!;
    const sGrad = gCtx.createRadialGradient(128, 128, 4, 128, 128, 126);
    sGrad.addColorStop(0, 'rgba(221, 88, 58, 0.36)');
    sGrad.addColorStop(0.32, 'rgba(180, 62, 30, 0.16)');
    sGrad.addColorStop(0.7, 'rgba(84, 30, 12, 0.04)');
    sGrad.addColorStop(1, 'rgba(14, 11, 2, 0)');
    gCtx.fillStyle = sGrad;
    gCtx.fillRect(0, 0, 256, 256);
    const sunGlowTex = new THREE.CanvasTexture(glowCanvas);
    const sunSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: sunGlowTex, transparent: true, fog: false, depthWrite: false })
    );
    sunSprite.position.set(-22, 0.6, -28);
    sunSprite.scale.set(42, 16, 1);
    scene.add(sunSprite);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.78;

    const camera = new THREE.PerspectiveCamera(41, width / height, 0.1, 95);

    const camPosCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(4.5, 1.72, 5.25),
      new THREE.Vector3(2.85, 1.38, 5.55),
      new THREE.Vector3(-4.2, 1.82, 5.2),
      new THREE.Vector3(-4.95, 1.92, 3.85),
      new THREE.Vector3(-5.65, 2.2, 1.45),
    ]);
    const camLookCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.75, 0.76, 0.0),
      new THREE.Vector3(-0.98, 0.72, 0.0),
      new THREE.Vector3(1.15, 0.74, 0.0),
      new THREE.Vector3(0.4, -0.05, 0.0),
      new THREE.Vector3(0.15, -1.65, 0.0),
    ]);

    // Rich 3-point + hemisphere desert studio lighting
    scene.add(new THREE.HemisphereLight(0xc2d2d4, 0x3b2614, 0.85));

    const sun = new THREE.DirectionalLight(0xfff1dc, 2.55);
    sun.position.set(7, 10, 6);
    scene.add(sun);

    const rimSienna = new THREE.DirectionalLight(0xef6a48, 2.9);
    rimSienna.position.set(-7, 3.8, -5.5);
    scene.add(rimSienna);

    const coolFill = new THREE.DirectionalLight(0x92a6a7, 1.15);
    coolFill.position.set(-4, 2.4, 7);
    scene.add(coolFill);

    const buggy = createBajaBuggy();
    buggy.root.position.set(0.32, 0, 0);
    buggy.root.rotation.y = -0.32;
    scene.add(buggy.root);

    // Sculpted vertex-colored desert terrain (no expensive per-frame computeVertexNormals)
    const segX = 48;
    const segZ = 32;
    const terrainGeom = new THREE.PlaneGeometry(54, 38, segX, segZ);
    terrainGeom.rotateX(-Math.PI / 2);
    const vCount = terrainGeom.attributes.position.count;
    const vColors = new Float32Array(vCount * 3);
    terrainGeom.setAttribute('color', new THREE.BufferAttribute(vColors, 3));

    const terrainMat = new THREE.MeshBasicMaterial({
      vertexColors: true,
    });
    const terrainMesh = new THREE.Mesh(terrainGeom, terrainMat);
    terrainMesh.position.y = -0.025;
    scene.add(terrainMesh);

    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xdd583a,
      wireframe: true,
      transparent: true,
      opacity: 0.14,
    });
    const terrainWire = new THREE.Mesh(terrainGeom, wireMat);
    terrainWire.position.y = 0.002;
    scene.add(terrainWire);

    // Track edge guide markers rushing past to sell speed & scale
    const markerCount = 18;
    const markerGeom = new THREE.BoxGeometry(0.9, 0.02, 0.06);
    const markerMat = new THREE.MeshBasicMaterial({
      color: 0xcbd665,
      transparent: true,
      opacity: 0.42,
    });
    const markerGroup = new THREE.Group();
    const markers: { mesh: THREE.Mesh; baseX: number; side: number }[] = [];
    for (let i = 0; i < markerCount; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const baseX = -18 + (Math.floor(i / 2) / (markerCount / 2)) * 38;
      const m = new THREE.Mesh(markerGeom, markerMat);
      m.position.set(baseX, 0.02, side * 1.65);
      markerGroup.add(m);
      markers.push({ mesh: m, baseX, side });
    }
    scene.add(markerGroup);

    // Track centerline faint dashes
    const dashGeom = new THREE.PlaneGeometry(0.75, 0.035);
    dashGeom.rotateX(-Math.PI / 2);
    const dashMat = new THREE.MeshBasicMaterial({
      color: 0xdd583a,
      transparent: true,
      opacity: 0.34,
    });
    const dashes: { mesh: THREE.Mesh; offset: number }[] = [];
    for (let i = 0; i < 14; i++) {
      const dm = new THREE.Mesh(dashGeom, dashMat);
      const offset = -18 + i * 2.8;
      dm.position.set(offset, 0.014, 0);
      scene.add(dm);
      dashes.push({ mesh: dm, offset });
    }

    // Soft radial desert roost dust particles
    const dustSprite = makeDustSprite();
    const dustCount = 180;
    const dPos = new Float32Array(dustCount * 3);
    const dVel = new Float32Array(dustCount * 3);
    const dLife = new Float32Array(dustCount);

    const resetDust = (i: number, boost: boolean) => {
      const side = i % 2 === 0 ? 0.72 : -0.72;
      dPos[i * 3] = -0.92 + (Math.random() - 0.5) * 0.28;
      dPos[i * 3 + 1] = 0.06 + Math.random() * 0.14;
      dPos[i * 3 + 2] = side + (Math.random() - 0.5) * 0.22;

      const mult = boost ? 1.85 : 1.0;
      dVel[i * 3] = (-2.6 - Math.random() * 2.3) * mult;
      dVel[i * 3 + 1] = (0.32 + Math.random() * 0.85) * mult;
      dVel[i * 3 + 2] = (Math.random() - 0.5) * 0.65;
      dLife[i] = 0.4 + Math.random() * 0.6;
    };

    for (let i = 0; i < dustCount; i++) {
      resetDust(i, false);
      dLife[i] = Math.random();
    }

    const dustGeom = new THREE.BufferGeometry();
    dustGeom.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
    const dustMat = new THREE.PointsMaterial({
      map: dustSprite,
      color: 0xe6cdb0,
      size: 0.46,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
      blending: THREE.NormalBlending,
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
    let smoothFov = 41;
    let lastWire = false;
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3();

    const animate = (now: number) => {
      animId = requestAnimationFrame(animate);
      if (document.hidden) return;

      const s = stateRef.current;
      if (s.paused) return;

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      const targetSpeed = s.boostMode ? 3.25 : 1.35;
      smoothSpeed += (targetSpeed - smoothSpeed) * 0.06;
      scrollOffset += dt * smoothSpeed * 5.6;

      // Subtle dynamic FOV push in full throttle
      const targetFov = s.boostMode ? 47 : 41;
      smoothFov += (targetFov - smoothFov) * Math.min(1, dt * 4);
      if (Math.abs(camera.fov - smoothFov) > 0.04) {
        camera.fov = smoothFov;
        camera.updateProjectionMatrix();
      }

      if (s.wireMode !== lastWire) {
        lastWire = s.wireMode;
        buggy.setWireframe(lastWire);
      }

      // Sculpted dunes with height-based dusk shading
      const posAttr = terrainGeom.attributes.position as THREE.BufferAttribute;
      const colAttr = terrainGeom.attributes.color as THREE.BufferAttribute;
      for (let i = 0; i < posAttr.count; i++) {
        const vx = posAttr.getX(i);
        const vz = posAttr.getZ(i);
        const corridor = Math.min(1, Math.max(0, (Math.abs(vz) - 1.75) / 4.2));
        const wx = vx + scrollOffset;
        const rumble = Math.sin(wx * 0.65 + vz * 0.45) * 0.05;
        const dune =
          (Math.sin(wx * 0.22 + vz * 0.34) * 1.05 +
            Math.cos(wx * 0.13 - vz * 0.48) * 0.72) *
          corridor;
        const h = rumble + dune;
        posAttr.setY(i, h);

        // Moody dark exhaust valleys rising to subtle warm burnt-umber ridge highlights
        const crest = Math.min(1, Math.max(0, (h + 0.35) / 1.9));
        const trackShade = 1 - corridor * 0.12;
        colAttr.setXYZ(
          i,
          (0.016 + crest * 0.068) * trackShade,
          (0.013 + crest * 0.036) * trackShade,
          (0.005 + crest * 0.014) * trackShade
        );
      }
      posAttr.needsUpdate = true;
      colAttr.needsUpdate = true;

      // Track edge beacons rushing past
      markers.forEach((m) => {
        const span = 38;
        let x = ((m.baseX - scrollOffset * 0.95) % span + span) % span - 18;
        m.mesh.position.x = x;
      });
      dashes.forEach((d) => {
        const span = 39.2;
        let x = ((d.offset - scrollOffset * 0.95) % span + span) % span - 18;
        d.mesh.position.x = x;
      });

      buggy.update(elapsed, smoothSpeed, 0, dt);

      for (let i = 0; i < dustCount; i++) {
        dLife[i] -= dt * (s.boostMode ? 1.75 : 1.05);
        if (dLife[i] <= 0) {
          resetDust(i, s.boostMode);
        } else {
          dPos[i * 3] += dVel[i * 3] * dt;
          dPos[i * 3 + 1] += dVel[i * 3 + 1] * dt;
          dPos[i * 3 + 2] += dVel[i * 3 + 2] * dt;
          dVel[i * 3 + 1] -= 0.62 * dt;
        }
      }
      dustGeom.attributes.position.needsUpdate = true;
      dustMat.opacity = s.boostMode ? 0.68 : 0.38;
      dustMat.size = s.boostMode ? 0.62 : 0.44;
      wireMat.opacity = s.wireMode ? 0.38 : 0.16;
      markerMat.opacity = s.boostMode ? 0.72 : 0.36;
      dashMat.opacity = s.boostMode ? 0.56 : 0.28;

      pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 8);
      pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 8);
      const scrollLerp = 1 - Math.exp(-dt * 14);
      smoothScroll += (Math.min(1, Math.max(0, s.scrollProgress)) - smoothScroll) * scrollLerp;

      camPosCurve.getPoint(smoothScroll, camPos);
      camLookCurve.getPoint(smoothScroll, camLook);

      const shake = s.boostMode ? Math.sin(elapsed * 32) * 0.011 : 0;
      const isMobile = window.innerWidth < 768;
      const isTablet = window.innerWidth < 960;
      const narrowPull = camera.aspect < 1.55 ? (1.55 - camera.aspect) * (isMobile ? 2.45 : 1.7) : 0;
      camera.position.set(
        camPos.x + pointer.x * 0.55 + narrowPull * 0.42,
        camPos.y - pointer.y * 0.22 + shake + narrowPull * (isMobile ? 0.38 : 0.22),
        camPos.z + pointer.x * 0.3 + narrowPull * (isMobile ? 1.35 : 0.8)
      );

      // Mobile hero: frame the entire buggy cleanly centered below the hero CTAs
      const mobileYOffset = isMobile ? (1 - Math.min(1, smoothScroll * 2.2)) * 1.28 : 0;
      camera.lookAt(
        isMobile ? 0.28 : isTablet ? 0.08 : camLook.x * (camera.aspect < 1.55 ? 0.72 : 1.0),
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
      skyDome.geometry.dispose();
      (skyDome.material as THREE.Material).dispose();
      skyTex.dispose();
      sunGlowTex.dispose();
      sunSprite.material.dispose();
      terrainGeom.dispose();
      terrainMat.dispose();
      wireMat.dispose();
      markerGeom.dispose();
      markerMat.dispose();
      dashGeom.dispose();
      dashMat.dispose();
      dustSprite.dispose();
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
        backgroundColor: '#141102',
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
                'linear-gradient(105deg, rgba(20,17,2,0.92) 0%, rgba(20,17,2,0.68) 48%, rgba(20,17,2,0.42) 100%)',
            }}
          />
        </div>
      )}
    </div>
  );
}
