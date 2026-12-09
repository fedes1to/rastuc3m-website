import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createBajaBuggy } from './BajaBuggyModel';

interface ShowroomCarCanvasProps {
  fallbackImage?: string;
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
    const height = container.clientHeight || 380;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.72;

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 40);
    camera.position.set(3.75, 1.72, 3.95);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enableZoom = false;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 1.0;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.target.set(0.05, 0.88, 0);

    scene.add(new THREE.AmbientLight(0xf7f2e8, 0.5));
    const key = new THREE.DirectionalLight(0xf7f2e8, 2.2);
    key.position.set(5, 8, 5);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xdd583a, 2.1);
    rim.position.set(-5, 3, -5);
    scene.add(rim);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.88, 1.93, 64),
      new THREE.MeshBasicMaterial({
        color: 0xdd583a,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.48,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    scene.add(ring);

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
      ring.geometry.dispose();
      (ring.material as THREE.Material).dispose();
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
            borderRadius: '10px',
            filter: 'contrast(1.06) brightness(0.88)',
          }}
        />
      )}
    </div>
  );
}
