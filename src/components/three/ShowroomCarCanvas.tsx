import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createBajaBuggy } from './BajaBuggyModel';

interface ShowroomCarCanvasProps {
  fallbackImage?: string;
}

function makeTurntableTexture(): THREE.CanvasTexture {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  ctx.clearRect(0, 0, size, size);

  // Subtle dark radial disc base
  const g = ctx.createRadialGradient(cx, cy, 40, cx, cy, size * 0.49);
  g.addColorStop(0, 'rgba(60, 56, 40, 0.48)');
  g.addColorStop(0.68, 'rgba(28, 24, 10, 0.42)');
  g.addColorStop(1, 'rgba(12, 10, 2, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.49, 0, Math.PI * 2);
  ctx.fill();

  // Concentric technical rings
  ctx.strokeStyle = 'rgba(247, 242, 232, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.31, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(221, 88, 58, 0.55)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.42, 0, Math.PI * 2);
  ctx.stroke();

  // Calibrated degree ticks
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const isMajor = i % 6 === 0;
    const r0 = size * (isMajor ? 0.43 : 0.44);
    const r1 = size * (isMajor ? 0.47 : 0.458);
    ctx.strokeStyle = isMajor ? 'rgba(203, 214, 101, 0.72)' : 'rgba(247, 242, 232, 0.22)';
    ctx.lineWidth = isMajor ? 2 : 1;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.stroke();
  }

  // Axis crosshairs
  ctx.strokeStyle = 'rgba(247, 242, 232, 0.1)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - size * 0.39, cy);
  ctx.lineTo(cx + size * 0.39, cy);
  ctx.moveTo(cx, cy - size * 0.39);
  ctx.lineTo(cx, cy + size * 0.39);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  return tex;
}

export function ShowroomCarCanvas({
  fallbackImage = '/images/niva-paddock.jpg',
}: ShowroomCarCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'default' });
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

    const width = container.clientWidth || 560;
    const height = container.clientHeight || 390;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.24;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.85;

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
    camera.position.set(3.55, 1.62, 3.75);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enableZoom = false;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.9;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.target.set(0.02, 0.72, 0);

    // Rich 3-point + hemisphere studio rig
    scene.add(new THREE.HemisphereLight(0xd4e2e3, 0x3b2814, 0.9));
    const key = new THREE.DirectionalLight(0xfff1dc, 2.4);
    key.position.set(5, 8, 5);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xef6a48, 2.6);
    rim.position.set(-5, 3, -5);
    scene.add(rim);
    const fill = new THREE.DirectionalLight(0x92a6a7, 1.1);
    fill.position.set(-3, 2, 6);
    scene.add(fill);

    // Calibrated showroom turntable
    const discTex = makeTurntableTexture();
    const disc = new THREE.Mesh(
      new THREE.PlaneGeometry(4.3, 4.3),
      new THREE.MeshBasicMaterial({ map: discTex, transparent: true, depthWrite: false })
    );
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = 0.005;
    scene.add(disc);

    const buggy = createBajaBuggy();
    scene.add(buggy.root);

    let isVisible = true;
    const visObs = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    visObs.observe(container);

    const resizeObs = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObs.observe(container);

    let animId = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (document.hidden || !isVisible) return;
      controls.update();
      renderer.render(scene, camera);
    };
    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      visObs.disconnect();
      resizeObs.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      controls.dispose();
      buggy.dispose();
      discTex.dispose();
      disc.geometry.dispose();
      (disc.material as THREE.Material).dispose();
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
      className="showroom-canvas-shell"
      style={{
        width: '100%',
        height: '100%',
        cursor: webglFailed ? 'default' : 'grab',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {webglFailed && (
        <img
          src={fallbackImage}
          alt="RAST UC3M Baja SAE prototype"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            display: 'block',
            filter: 'contrast(1.06) brightness(0.88)',
          }}
        />
      )}
    </div>
  );
}
