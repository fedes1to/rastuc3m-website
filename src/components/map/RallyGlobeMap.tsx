import { useEffect, useRef } from 'react';
import {
  geoOrthographic,
  geoPath,
  geoGraticule10,
  geoInterpolate,
} from 'd3-geo';
import { feature, mesh, merge } from 'topojson-client';
import type { Topology, GeometryCollection, Polygon, MultiPolygon } from 'topojson-specification';
import countriesAtlas from 'world-atlas/countries-110m.json';

interface Waypoint {
  id: string;
  labelEs: string;
  labelEn: string;
  lonLat: [number, number];
  zoomFactor: number;
  color: string;
}

const WAYPOINTS: Waypoint[] = [
  {
    id: 'leganes-2020',
    labelEs: 'LEGANÉS · MADRID',
    labelEn: 'LEGANÉS · MADRID',
    lonLat: [-3.763, 40.328],
    zoomFactor: 1.55,
    color: '#CBD665',
  },
  {
    id: 'maroc-2022',
    labelEs: 'MAROC XVIII · SAHARA',
    labelEn: 'MAROC XVIII · SAHARA',
    lonLat: [-4.01, 31.1],
    zoomFactor: 1.75,
    color: '#CBD665',
  },
  {
    id: 'baja-2023',
    labelEs: 'BAJA SAE · EE. UU.',
    labelEn: 'BAJA SAE · USA',
    lonLat: [-86.78, 36.17],
    zoomFactor: 1.15,
    color: '#DD583A',
  },
  {
    id: 'uc3m-now',
    labelEs: 'TALLER UC3M · HOY',
    labelEn: 'UC3M WORKSHOP · NOW',
    lonLat: [-3.763, 40.328],
    zoomFactor: 1.45,
    color: '#CBD665',
  },
];

// Pre-merge all background countries (excluding Antarctica 010) into ONE MultiPolygon
// so Canvas2D executes 1 fill call instead of 177 separate country fills per frame.
const topology = countriesAtlas as unknown as Topology<{
  countries: GeometryCollection;
}>;
const HIGHLIGHT_IDS = new Set(['724', '504', '840']);

const bgGeometries = topology.objects.countries.geometries.filter(
  (g): g is Polygon | MultiPolygon =>
    (g.type === 'Polygon' || g.type === 'MultiPolygon') &&
    String(g.id) !== '010' &&
    !HIGHLIGHT_IDS.has(String(g.id))
);
const mergedBgLand = merge(topology, bgGeometries);

const targetGeometries = topology.objects.countries.geometries.filter((g) =>
  HIGHLIGHT_IDS.has(String(g.id))
);
const targetCountries = feature(topology, {
  type: 'GeometryCollection',
  geometries: targetGeometries,
});

const bordersGeo = mesh(topology, topology.objects.countries, (a, b) => a !== b);
const graticule = geoGraticule10();

function makeArcCoords(a: [number, number], b: [number, number], steps = 32): [number, number][] {
  const interp = geoInterpolate(a, b);
  const pts: [number, number][] = [];
  for (let i = 0; i <= steps; i++) pts.push(interp(i / steps));
  return pts;
}

const ARC_LEGANES_MAROC = {
  type: 'LineString' as const,
  coordinates: makeArcCoords(WAYPOINTS[0].lonLat, WAYPOINTS[1].lonLat, 16),
};
const ARC_MAROC_USA = {
  type: 'LineString' as const,
  coordinates: makeArcCoords(WAYPOINTS[1].lonLat, WAYPOINTS[2].lonLat, 34),
};
const ARC_USA_LEGANES = {
  type: 'LineString' as const,
  coordinates: makeArcCoords(WAYPOINTS[2].lonLat, WAYPOINTS[0].lonLat, 34),
};

interface RallyGlobeMapProps {
  progress: number;
  lang?: 'es' | 'en';
}

export function RallyGlobeMap({ progress, lang = 'es' }: RallyGlobeMapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressRef = useRef(progress);
  const langRef = useRef(lang);

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  useEffect(() => {
    langRef.current = lang;
  }, [lang]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const offscreen = document.createElement('canvas');
    const offCtx = offscreen.getContext('2d', { alpha: false })!;

    let animId = 0;
    let smoothProgress = progressRef.current;
    let lastBakedProgress = -999;
    let lastBakeTime = 0;
    let lastDrawTime = 0;
    let isVisible = true;
    let width = 0;
    let height = 0;
    let dpr = 1;

    const visObs = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.02 }
    );
    visObs.observe(canvas);

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      offscreen.width = canvas.width;
      offscreen.height = canvas.height;
      lastBakedProgress = -999;
    };
    resize();
    window.addEventListener('resize', resize);

    let cachedProjection = geoOrthographic();

    const bakeStaticMap = (prog: number) => {
      const segFloat = Math.min(
        WAYPOINTS.length - 1,
        Math.max(0, prog * (WAYPOINTS.length - 1))
      );
      const idxA = Math.floor(segFloat);
      const idxB = Math.min(WAYPOINTS.length - 1, idxA + 1);
      const localT = segFloat - idxA;
      const easedT = localT * localT * (3 - 2 * localT);

      const lonLat = geoInterpolate(
        WAYPOINTS[idxA].lonLat,
        WAYPOINTS[idxB].lonLat
      )(easedT);

      const zoomFactor =
        WAYPOINTS[idxA].zoomFactor +
        (WAYPOINTS[idxB].zoomFactor - WAYPOINTS[idxA].zoomFactor) * easedT;

      const isMobile = width < 768;
      const mobileZoom = isMobile ? 1 + (zoomFactor - 1) * 0.55 : zoomFactor;
      const baseRadius = isMobile
        ? Math.min(width * 0.36, height * 0.22)
        : Math.min(width, height) * 0.44;
      const scale = baseRadius * mobileZoom;
      const centerX = width > 960 ? width * 0.44 : width * 0.5;
      const centerY = isMobile ? height * 0.47 : height * 0.53;

      cachedProjection = geoOrthographic()
        .scale(scale)
        .translate([centerX, centerY])
        .rotate([-lonLat[0], -lonLat[1], 0])
        .clipAngle(90);

      const path = geoPath(cachedProjection, offCtx);

      offCtx.save();
      offCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      offCtx.fillStyle = '#0f0d02';
      offCtx.fillRect(0, 0, width, height);

      const atmosGrad = offCtx.createRadialGradient(
        centerX,
        centerY,
        scale * 0.85,
        centerX,
        centerY,
        scale * 1.18
      );
      atmosGrad.addColorStop(0, 'rgba(221, 88, 58, 0.14)');
      atmosGrad.addColorStop(0.55, 'rgba(146, 166, 167, 0.12)');
      atmosGrad.addColorStop(1, 'rgba(15, 13, 2, 0)');
      offCtx.fillStyle = atmosGrad;
      offCtx.fillRect(0, 0, width, height);

      offCtx.beginPath();
      path({ type: 'Sphere' });
      offCtx.fillStyle = '#151204';
      offCtx.fill();
      offCtx.strokeStyle = 'rgba(221, 88, 58, 0.45)';
      offCtx.lineWidth = 1.5;
      offCtx.stroke();

      offCtx.beginPath();
      path(graticule);
      offCtx.strokeStyle = 'rgba(146, 166, 167, 0.14)';
      offCtx.lineWidth = 0.75;
      offCtx.stroke();

      // Single fast fill call for all background landmasses
      offCtx.beginPath();
      path(mergedBgLand);
      offCtx.fillStyle = '#26220a';
      offCtx.fill();

      // Single stroke call for country borders
      offCtx.beginPath();
      path(bordersGeo);
      offCtx.strokeStyle = 'rgba(146, 166, 167, 0.34)';
      offCtx.lineWidth = 0.8;
      offCtx.stroke();

      // Only 3 target countries highlighted individually
      for (const feat of targetCountries.features) {
        offCtx.beginPath();
        path(feat);
        offCtx.fillStyle = '#4F4D3B';
        offCtx.fill();
        offCtx.strokeStyle =
          feat.id === '840' ? 'rgba(221, 88, 58, 0.9)' : 'rgba(203, 214, 101, 0.88)';
        offCtx.lineWidth = 1.5;
        offCtx.stroke();
      }

      const drawStaticArc = (arc: GeoJSON.LineString, color: string, alpha: number) => {
        offCtx.save();
        offCtx.beginPath();
        path(arc);
        offCtx.strokeStyle = color;
        offCtx.globalAlpha = alpha;
        offCtx.lineWidth = 2.0;
        offCtx.setLineDash([7, 5]);
        offCtx.stroke();
        offCtx.restore();
      };

      drawStaticArc(ARC_LEGANES_MAROC, '#CBD665', prog > 0.05 ? 0.95 : 0.35);
      drawStaticArc(ARC_MAROC_USA, '#DD583A', prog > 0.36 ? 0.95 : 0.25);
      drawStaticArc(ARC_USA_LEGANES, '#F7F2E8', prog > 0.7 ? 0.75 : 0.14);

      offCtx.restore();
    };

    const draw = (now: number) => {
      animId = requestAnimationFrame(draw);
      if (document.hidden || !isVisible) return;

      const diff = Math.abs(progressRef.current - smoothProgress);
      const isSettling = diff > 0.0008;

      if (!isSettling && now - lastDrawTime < 45) return;
      lastDrawTime = now;

      if (isSettling) {
        smoothProgress += (progressRef.current - smoothProgress) * 0.36;
      } else {
        smoothProgress = progressRef.current;
      }

      // Cap full globe re-bakes to <= 40Hz during fast scroll so Canvas2D never bottlenecks
      if (
        Math.abs(smoothProgress - lastBakedProgress) > 0.0006 &&
        (now - lastBakeTime >= 24 || !isSettling)
      ) {
        lastBakedProgress = smoothProgress;
        lastBakeTime = now;
        bakeStaticMap(smoothProgress);
      }

      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(offscreen, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const t = now * 0.001;
      const pathTest = geoPath(cachedProjection);
      const targetSegFloat = Math.min(
        WAYPOINTS.length - 1,
        Math.max(0, progressRef.current * (WAYPOINTS.length - 1))
      );
      const activeIdx = Math.min(WAYPOINTS.length - 1, Math.round(targetSegFloat));

      WAYPOINTS.slice(0, 3).forEach((wp, idx) => {
        const projected = cachedProjection(wp.lonLat);
        if (!projected || !pathTest({ type: 'Point', coordinates: wp.lonLat })) return;

        const [px, py] = projected;
        const isCurrent = activeIdx === idx || (activeIdx === 3 && idx === 0);

        if (isCurrent) {
          const pulseR = 10 + ((t * 18) % 22);
          const pulseAlpha = Math.max(0, 1 - (pulseR - 10) / 22);
          ctx.beginPath();
          ctx.arc(px, py, pulseR, 0, Math.PI * 2);
          ctx.strokeStyle = wp.color;
          ctx.globalAlpha = pulseAlpha * 0.85;
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }

        ctx.beginPath();
        ctx.arc(px, py, isCurrent ? 5.5 : 3.5, 0, Math.PI * 2);
        ctx.fillStyle = isCurrent ? wp.color : '#DD583A';
        ctx.fill();
        ctx.strokeStyle = '#110e02';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        if (width >= 700 || isCurrent) {
          const fullLabel = langRef.current === 'es' ? wp.labelEs : wp.labelEn;
          const shortLabel = idx === 0 ? 'MADRID' : idx === 1 ? 'MAROC' : langRef.current === 'es' ? 'EE. UU.' : 'USA';
          const label = width >= 700 ? fullLabel : shortLabel;
          ctx.font = '600 10px "JetBrains Mono", monospace';
          const tw = ctx.measureText(label).width;
          const lx = Math.min(width - tw - 16, Math.max(12, px + 10));
          const ly = py + 3;
          if (width < 700) {
            ctx.fillStyle = 'rgba(17, 14, 2, 0.86)';
            ctx.fillRect(lx - 4, ly - 10, tw + 8, 14);
          }
          ctx.fillStyle = isCurrent ? '#F7F2E8' : 'rgba(214, 209, 179, 0.72)';
          ctx.fillText(label, lx, ly);
        }
      });

      ctx.restore();
    };

    animId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animId);
      visObs.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
      }}
      aria-hidden="true"
    />
  );
}
