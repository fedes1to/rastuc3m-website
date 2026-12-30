import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { RallyGlobeMap } from '../components/map/RallyGlobeMap';
import { ShowroomCarCanvas } from '../components/three/ShowroomCarCanvas';
import { BrandTreadStrip } from '../components/ui/BrandTreadStrip';
import { TEAM_META } from '../data/rastData';
import { telemetryAudio } from '../utils/telemetryFx';
import { useLanguage } from '../i18n/LanguageContext';

gsap.registerPlugin(ScrollTrigger);

interface StageStop {
  id: string;
  year: string;
  coords: string;
  location: string;
  title: string;
  accentWord?: string;
  fact: string;
  badge: string;
  scrollFraction: number;
}

const STAGES_BY_LANG: Record<'es' | 'en', StageStop[]> = {
  es: [
    {
      id: 'niva-2020',
      year: '2020',
      coords: '40°19′N · 03°45′W',
      location: 'LEGANÉS · MADRID · ESPAÑA',
      title: 'CINCO AMIGOS. UN',
      accentWord: 'LADA NIVA.',
      fact: 'Restaurar un Lada Niva #368 en la UC3M fue el punto de partida de todo.',
      badge: 'ARCHIVO // LADA NIVA #368 · PADDOCK',
      scrollFraction: 0.0,
    },
    {
      id: 'maroc-2022',
      year: '2022',
      coords: '31°06′N · 04°00′W',
      location: 'SAHARA MARROQUÍ · XVIII EDICIÓN',
      title: 'XVIII MAROC',
      accentWord: 'CHALLENGE.',
      fact: 'Llevamos nuestro Lada Niva #368 a cruzar las dunas del desierto de Marruecos.',
      badge: 'XVIII MAROC CHALLENGE · DESIERTO DE MARRUECOS',
      scrollFraction: 0.34,
    },
    {
      id: 'baja-2023',
      year: '2023',
      coords: '36°10′N · 86°47′W',
      location: 'EUROPA → ESTADOS UNIDOS',
      title: 'NUEVA ETAPA:',
      accentWord: 'BAJA SAE.',
      fact: 'Damos el salto del Lada Niva a diseñar y construir un Baja SAE para Estados Unidos.',
      badge: 'CAMBIO DE ETAPA // LADA NIVA → RAST BAJA SAE',
      scrollFraction: 0.68,
    },
    {
      id: 'today',
      year: 'HOY',
      coords: '40°19′N · 03°45′W',
      location: 'TALLER UC3M · LEGANÉS',
      title: '28 MIEMBROS.',
      accentWord: 'DESDE CERO.',
      fact: 'Diseñando y fabricando desde cero nuestro primer vehículo off-road de competición.',
      badge: 'RAST-01 // FABRICACIÓN EN LEGANÉS',
      scrollFraction: 0.96,
    },
  ],
  en: [
    {
      id: 'niva-2020',
      year: '2020',
      coords: '40°19′N · 03°45′W',
      location: 'LEGANÉS · MADRID · SPAIN',
      title: 'FIVE FRIENDS. ONE',
      accentWord: 'LADA NIVA.',
      fact: 'Restoring a classic Lada Niva #368 at UC3M sparked everything.',
      badge: 'ARCHIVE // LADA NIVA #368 · PADDOCK',
      scrollFraction: 0.0,
    },
    {
      id: 'maroc-2022',
      year: '2022',
      coords: '31°06′N · 04°00′W',
      location: 'MOROCCAN SAHARA · XVIII EDITION',
      title: 'XVIII MAROC',
      accentWord: 'CHALLENGE.',
      fact: 'Taking our Lada Niva #368 across the desert dunes of Morocco.',
      badge: 'XVIII MAROC CHALLENGE · MOROCCO DESERT',
      scrollFraction: 0.34,
    },
    {
      id: 'baja-2023',
      year: '2023',
      coords: '36°10′N · 86°47′W',
      location: 'EUROPE → UNITED STATES',
      title: 'NEW PHASE:',
      accentWord: 'BAJA SAE.',
      fact: 'Transitioning from the Lada Niva challenge to building a Baja SAE racer for the United States.',
      badge: 'PHASE SHIFT // LADA NIVA → RAST BAJA SAE',
      scrollFraction: 0.68,
    },
    {
      id: 'today',
      year: 'NOW',
      coords: '40°19′N · 03°45′W',
      location: 'UC3M WORKSHOP · LEGANÉS',
      title: '28 MEMBERS.',
      accentWord: 'FROM SCRATCH.',
      fact: 'Designing and manufacturing our first off-road competition vehicle from zero.',
      badge: 'RAST-01 // BUILT IN LEGANÉS',
      scrollFraction: 0.96,
    },
  ],
};

export function StoryPage() {
  const { lang } = useLanguage();
  const isEs = lang === 'es';
  const stages = STAGES_BY_LANG[lang];
  const trackRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    const trigger = ScrollTrigger.create({
      trigger: el,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => setProgress(self.progress),
    });

    return () => trigger.kill();
  }, []);

  const segFloat = Math.min(stages.length - 1, Math.max(0, progress * (stages.length - 1)));
  const activeIndex = Math.min(stages.length - 1, Math.round(segFloat));
  const activeStage = stages[activeIndex];
  const transitionPct = Math.min(1, Math.max(0, (progress - 0.44) / 0.3));

  const jumpToStage = (fraction: number) => {
    const el = trackRef.current;
    if (!el) return;
    telemetryAudio.playRelayClick(760);
    const maxScroll = el.offsetHeight - window.innerHeight;
    const top = el.offsetTop + maxScroll * fraction;
    window.scrollTo({ top, behavior: 'smooth' });
  };

  return (
    <div style={{ position: 'relative', zIndex: 10, background: 'var(--exhaust-deep)' }}>
      {/* ========== FULLSCREEN NATURAL-EARTH 3D GLOBE MAP TRACK ========== */}
      <div ref={trackRef} className="story-track" style={{ height: '380vh', position: 'relative' }}>
        <div
          className="story-sticky"
          style={{
            position: 'sticky',
            top: 0,
            height: '100vh',
            width: '100%',
            overflow: 'hidden',
            background: '#0d0b02',
          }}
        >
          <RallyGlobeMap progress={progress} lang={lang} />

          {/* Edge vignette only on outer sides so central globe + pins remain unobstructed */}
          <div
            aria-hidden="true"
            className="story-vignette"
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(90deg, rgba(13,11,2,0.88) 0%, rgba(13,11,2,0.34) 29%, rgba(13,11,2,0) 46%, rgba(13,11,2,0) 68%, rgba(13,11,2,0.6) 100%)',
              pointerEvents: 'none',
            }}
          />

          <div
            className="wrap story-hud"
            style={{
              position: 'relative',
              zIndex: 4,
              height: '100%',
              paddingTop: '88px',
              paddingBottom: '26px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            {/* Top Telemetry Bar */}
            <div
              className="story-topbar"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '8px',
                borderBottom: '1px solid rgba(247,242,232,0.14)',
                paddingBottom: '10px',
              }}
            >
              <div
                className="mono"
                style={{ fontSize: '10.5px', color: 'var(--tacha)', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
              >
                <span className="live-dot tacha" />
                <span>{activeStage.location}</span>
              </div>
              <div className="mono" style={{ fontSize: '10.5px', color: 'var(--sky)' }}>
                {activeStage.coords} · {String(Math.round(progress * 100)).padStart(3, '0')}%
              </div>
            </div>

            {/* 3-Zone Grid: Text Left | Open Globe Window Center | Photo Right */}
            <div className="story-map-grid">
              <motion.div
                key={`${lang}-${activeStage.id}`}
                initial={{ opacity: 0.7, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="story-copy-col"
              >
                <div className="mono" style={{ fontSize: '10.5px', color: 'var(--sienna)', letterSpacing: '0.2em' }}>
                  {isEs ? 'ETAPA' : 'STAGE'} 0{activeIndex + 1} // {activeStage.year}
                </div>
                <h1
                  className="display story-title"
                  style={{
                    fontSize: 'clamp(28px, 3.3vw, 48px)',
                    lineHeight: 1.02,
                    marginTop: '10px',
                    color: 'var(--cloud)',
                  }}
                >
                  {activeStage.title}
                  {activeStage.accentWord && (
                    <>
                      <br />
                      <span style={{ color: 'var(--sienna)' }}>{activeStage.accentWord}</span>
                    </>
                  )}
                </h1>
                <p
                  className="story-fact"
                  style={{
                    marginTop: '14px',
                    fontSize: '16px',
                    lineHeight: 1.55,
                    color: 'var(--sand)',
                    maxWidth: '370px',
                  }}
                >
                  {activeStage.fact}
                </p>

                {/* Connected Year Selector */}
                <div className="story-years" style={{ marginTop: '20px' }}>
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      border: '1px solid rgba(247,242,232,0.18)',
                      background: 'rgba(13,11,2,0.78)',
                      backdropFilter: 'blur(8px)',
                    }}
                  >
                    {stages.map((st, idx) => {
                      const active = idx === activeIndex;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => jumpToStage(st.scrollFraction)}
                          className="mono"
                          style={{
                            padding: '8px 13px',
                            fontSize: '10px',
                            borderLeft: idx > 0 ? '1px solid rgba(247,242,232,0.12)' : 'none',
                            background: active ? 'var(--sienna)' : 'transparent',
                            color: active ? 'var(--exhaust-deep)' : 'var(--cloud)',
                            fontWeight: 700,
                            transition: 'background 0.16s ease, color 0.16s ease',
                          }}
                        >
                          {st.year}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </motion.div>

              {/* Center Spacer keeps desktop globe + pins completely unobstructed */}
              <div className="story-globe-window" aria-hidden="true" />

              {/* Compact Right-Hand Media Frame */}
              <div
                className="cad-corner story-media-box"
                style={{
                  position: 'relative',
                  aspectRatio: '16 / 10.5',
                  width: '100%',
                  border: '1px solid rgba(247,242,232,0.28)',
                  background: '#0d0b02',
                  overflow: 'hidden',
                  boxShadow: '0 24px 64px rgba(0, 0, 0, 0.58)',
                }}
              >
                <img
                  src="/images/niva-paddock.jpg"
                  alt="RAST UC3M Lada Niva #368 en paddock"
                  className="photo-paddock"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    opacity: activeIndex === 0 ? 1 : 0,
                    transform: activeIndex === 0 ? 'scale(1)' : 'scale(1.06)',
                    transition: 'opacity 0.4s ease, transform 0.65s ease',
                  }}
                />

                <img
                  src="/images/niva-maroc-sunset.jpg"
                  alt="RAST UC3M Lada Niva #368 en el desierto de Marruecos al atardecer"
                  className="photo-archive"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: 'right center',
                    opacity: activeIndex === 1 || (activeIndex === 2 && transitionPct < 1) ? 1 : 0,
                    clipPath:
                      activeIndex === 2
                        ? `inset(0 ${Math.round(transitionPct * 100)}% 0 0)`
                        : 'inset(0 0% 0 0)',
                    transition: 'opacity 0.35s ease',
                  }}
                />

                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    opacity: activeIndex >= 2 ? 1 : 0,
                    pointerEvents: activeIndex >= 2 ? 'auto' : 'none',
                    background:
                      'radial-gradient(circle at 50% 55%, rgba(79,77,59,0.28), #0d0b02 82%)',
                    transition: 'opacity 0.4s ease',
                  }}
                >
                  {activeIndex >= 2 && <ShowroomCarCanvas fallbackImage="/images/niva-maroc-sunset.jpg" />}
                </div>

                {activeIndex === 2 && transitionPct > 0.02 && transitionPct < 0.98 && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 0,
                      bottom: 0,
                      left: `${100 - transitionPct * 100}%`,
                      width: '3px',
                      background: 'var(--tacha)',
                      boxShadow: '0 0 18px var(--sienna)',
                      zIndex: 6,
                    }}
                  />
                )}

                {/* Full-width bottom gradient caption bar */}
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    bottom: 0,
                    zIndex: 8,
                    padding: '28px 14px 11px',
                    background: 'linear-gradient(180deg, rgba(13,11,2,0) 0%, rgba(13,11,2,0.88) 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  <span style={{ width: '10px', height: '2px', background: 'var(--sienna)', flexShrink: 0 }} />
                  <span className="mono" style={{ fontSize: '9px', color: 'var(--cloud)', letterSpacing: '0.16em' }}>
                    {activeIndex === 2
                      ? `${activeStage.badge} (${Math.round(transitionPct * 100)}%)`
                      : activeStage.badge}
                  </span>
                </div>
              </div>
            </div>

            {/* Bottom Controls */}
            <div
              className="story-bottombar"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '12px',
              }}
            >
              <span className="mono story-scroll-hint" style={{ fontSize: '10px', color: 'var(--sky)' }}>
                {activeIndex < 3
                  ? isEs
                    ? 'HAZ SCROLL O PULSA EL AÑO PARA GIRAR EL GLOBO ↓'
                    : 'SCROLL OR CLICK YEAR TO ROTATE & ZOOM GLOBE ↓'
                  : isEs
                    ? 'FIN DE RUTA // CONOCE AL EQUIPO →'
                    : 'END OF ROUTE // MEET THE TEAM →'}
              </span>
              <Link to="/team" className="btn primary" style={{ padding: '11px 20px', fontSize: '10.5px' }}>
                <span>{isEs ? 'Equipo y Áreas' : 'Team & Roster'}</span>
                <span className="arr">→</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* ========== CLEAN SUMMARY BAND (CLOUD) ========== */}
      <section style={{ background: 'var(--cloud)', color: 'var(--exhaust)' }}>
        <BrandTreadStrip variant="sienna" />
        <div className="wrap" style={{ paddingTop: '72px', paddingBottom: '78px' }}>
          <div style={{ marginBottom: '28px' }}>
            <div className="eyebrow" style={{ marginBottom: '8px' }}>
              {isEs ? 'Cronología Completa' : 'Full Timeline'}
            </div>
            <h2 className="display" style={{ fontSize: 'clamp(26px, 3.6vw, 42px)' }}>
              {isEs ? 'DE LEGANÉS A BAJA SAE' : 'FROM LEGANÉS TO BAJA SAE'}
            </h2>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '18px',
            }}
          >
            {stages.map((st, idx) => (
              <div
                key={st.id}
                className="story-summary-card"
                style={{
                  background: 'var(--cloud-dim)',
                  border: '1px solid var(--line-dark)',
                  borderTop: `3px solid ${idx === 2 ? 'var(--sienna)' : idx === 3 ? 'var(--exhaust)' : 'var(--olive)'}`,
                  padding: '26px 22px',
                  transition: 'transform 0.2s var(--ease-race), box-shadow 0.2s ease',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <div className="display tabular" style={{ fontSize: '30px', color: 'var(--sienna)' }}>
                    {st.year}
                  </div>
                  <span className="mono" style={{ fontSize: '9.5px', color: 'var(--ink-muted)' }}>
                    0{idx + 1}
                  </span>
                </div>
                <div className="mono" style={{ fontSize: '9.5px', color: 'var(--ink-muted)', marginTop: '10px' }}>
                  {st.location}
                </div>
                <div className="display" style={{ fontSize: '16px', marginTop: '10px', lineHeight: 1.15 }}>
                  {st.title} {st.accentWord}
                </div>
                <p style={{ fontSize: '14px', marginTop: '10px', color: '#332d18', lineHeight: 1.55 }}>
                  {st.fact}
                </p>
              </div>
            ))}
          </div>

          <div
            style={{
              marginTop: '38px',
              paddingTop: '24px',
              borderTop: '1px solid var(--line-dark)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '14px',
            }}
          >
            <span className="mono" style={{ fontSize: '10.5px', color: 'var(--ink-muted)' }}>
              {TEAM_META.fullTitle}
            </span>
            <Link to="/sponsors" className="btn dark">
              {isEs ? 'Ser Patrocinador' : 'Become a Sponsor'} <span className="arr">→</span>
            </Link>
          </div>
        </div>
      </section>

      <style>{`
        .story-summary-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 26px rgba(20, 17, 2, 0.08);
        }
        .story-map-grid {
          display: grid;
          grid-template-columns: minmax(290px, 380px) minmax(120px, 1fr) minmax(300px, 410px);
          gap: 24px;
          align-items: center;
        }
        @media (max-width: 1120px) {
          .story-map-grid {
            grid-template-columns: 0.9fr 1fr;
          }
          .story-globe-window {
            display: none;
          }
        }
        @media (max-width: 960px) {
          .story-map-grid {
            grid-template-columns: 1fr;
            gap: 16px;
          }
        }
        @media (max-width: 768px) {
          .story-track {
            height: 300vh !important;
          }
          .story-sticky {
            height: 100svh !important;
          }
          .story-hud {
            padding-top: 74px !important;
            padding-bottom: 14px !important;
            justify-content: space-between !important;
          }
          .story-topbar {
            padding-bottom: 6px !important;
          }
          .story-topbar .mono {
            font-size: 9px !important;
          }
          .story-map-grid {
            flex: 1 !important;
            display: flex !important;
            flex-direction: column !important;
            justify-content: space-between !important;
            gap: 12px !important;
            padding: 8px 0 !important;
          }
          .story-title {
            font-size: clamp(23px, 6.5vw, 31px) !important;
            margin-top: 4px !important;
          }
          .story-fact {
            margin-top: 6px !important;
            font-size: 13px !important;
            line-height: 1.4 !important;
          }
          .story-years {
            margin-top: 10px !important;
          }
          .story-years button {
            padding: 6px 10px !important;
            font-size: 9.5px !important;
          }
          .story-media-box {
            height: 170px !important;
            aspect-ratio: auto !important;
            margin-top: auto !important;
          }
          .story-scroll-hint {
            display: none !important;
          }
          .story-bottombar {
            justify-content: flex-end !important;
            padding-top: 4px !important;
          }
          .story-vignette {
            background: linear-gradient(
              180deg,
              rgba(13,11,2,0.92) 0%,
              rgba(13,11,2,0.28) 28%,
              rgba(13,11,2,0) 48%,
              rgba(13,11,2,0.34) 74%,
              rgba(13,11,2,0.9) 100%
            ) !important;
          }
        }
      `}</style>
    </div>
  );
}
