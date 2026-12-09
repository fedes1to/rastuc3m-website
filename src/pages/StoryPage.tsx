import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { RallyGlobeMap } from '../components/map/RallyGlobeMap';
import { ShowroomCarCanvas } from '../components/three/ShowroomCarCanvas';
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
      accentWord: 'RAST BAJA SAE.',
      fact: 'Damos el salto del Lada Niva a diseñar y construir un Baja SAE para Estados Unidos.',
      badge: 'CAMBIO DE ETAPA // LADA NIVA → RAST BAJA SAE',
      scrollFraction: 0.68,
    },
    {
      id: 'today',
      year: 'HOY',
      coords: '40°19′N · 03°45′W',
      location: 'TALLER UC3M · LEGANÉS',
      title: '20+ ESTUDIANTES.',
      accentWord: 'DESDE CERO.',
      fact: 'Diseñando y fabricando desde cero nuestro primer vehículo off-road de competición.',
      badge: 'RAST-01 // 20+ ESTUDIANTES · DESDE CERO',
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
      accentWord: 'RAST BAJA SAE.',
      fact: 'Transitioning from the Lada Niva challenge to building a Baja SAE racer for the United States.',
      badge: 'PHASE SHIFT // LADA NIVA → RAST BAJA SAE',
      scrollFraction: 0.68,
    },
    {
      id: 'today',
      year: 'NOW',
      coords: '40°19′N · 03°45′W',
      location: 'UC3M WORKSHOP · LEGANÉS',
      title: '20+ STUDENTS.',
      accentWord: 'FROM SCRATCH.',
      fact: 'Designing and manufacturing our first off-road competition vehicle from zero.',
      badge: 'RAST-01 // 20+ STUDENTS · BUILT FROM SCRATCH',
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
    <div style={{ position: 'relative', zIndex: 10, background: 'var(--exhaust)' }}>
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
            background: '#110e02',
          }}
        >
          {/* Real 110m Natural Earth Orthographic Globe */}
          <RallyGlobeMap progress={progress} lang={lang} />

          {/* Subtle Side Vignette for Text Legibility while keeping center globe crisp */}
          <div
            aria-hidden="true"
            className="story-vignette"
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(90deg, rgba(15,13,2,0.78) 0%, rgba(15,13,2,0.18) 44%, rgba(15,13,2,0.1) 100%)',
              pointerEvents: 'none',
            }}
          />

          {/* FOREGROUND HUD + REAL LADA NIVA PHOTOS + PHASE TRANSITION */}
          <div
            className="wrap story-hud"
            style={{
              position: 'relative',
              zIndex: 4,
              height: '100%',
              paddingTop: '88px',
              paddingBottom: '30px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div
              className="story-topbar"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '8px',
                borderBottom: '1px solid rgba(247,242,232,0.18)',
                paddingBottom: '10px',
              }}
            >
              <div className="mono" style={{ fontSize: '11px', color: 'var(--tacha)' }}>
                <span className="live-dot tacha" style={{ marginRight: '8px' }} />
                {activeStage.location}
              </div>
              <div className="mono" style={{ fontSize: '11px', color: 'var(--sky)' }}>
                {activeStage.coords} · SCROLL {Math.round(progress * 100)}%
              </div>
            </div>

            <div className="story-map-grid">
              <motion.div
                key={`${lang}-${activeStage.id}`}
                initial={{ opacity: 0.85, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
              >
                <div className="mono" style={{ fontSize: '11px', color: 'var(--sienna)' }}>
                  {isEs ? 'ETAPA' : 'STAGE'} 0{activeIndex + 1} // {activeStage.year}
                </div>
                <h1
                  className="display story-title"
                  style={{
                    fontSize: 'clamp(34px, 4.6vw, 62px)',
                    lineHeight: 0.92,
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
                    fontSize: '18px',
                    lineHeight: 1.5,
                    color: 'var(--sand)',
                    maxWidth: '460px',
                  }}
                >
                  {activeStage.fact}
                </p>

                <div className="story-years" style={{ display: 'flex', gap: '8px', marginTop: '18px', flexWrap: 'wrap' }}>
                  {stages.map((st, idx) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => jumpToStage(st.scrollFraction)}
                      className="mono"
                      style={{
                        padding: '8px 13px',
                        fontSize: '10.5px',
                        border:
                          idx === activeIndex
                            ? '1px solid var(--tacha)'
                            : '1px solid rgba(247,242,232,0.24)',
                        background:
                          idx === activeIndex ? 'var(--sienna)' : 'rgba(25,21,2,0.78)',
                        color: idx === activeIndex ? 'var(--exhaust)' : 'var(--cloud)',
                        fontWeight: 700,
                      }}
                    >
                      {st.year}
                    </button>
                  ))}
                </div>
              </motion.div>

              <div
                className="cad-corner story-media-box"
                style={{
                  position: 'relative',
                  aspectRatio: '16 / 10',
                  width: '100%',
                  border: '2px solid rgba(247,242,232,0.28)',
                  background: '#110e02',
                  overflow: 'hidden',
                }}
              >
                <img
                  src="/images/niva-paddock.jpg"
                  alt="RAST UC3M Lada Niva #368 en paddock"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    opacity: activeIndex === 0 ? 1 : 0,
                    transform: activeIndex === 0 ? 'scale(1)' : 'scale(1.05)',
                    transition: 'opacity 0.4s ease, transform 0.6s ease',
                  }}
                />

                <img
                  src="/images/niva-maroc-sunset.jpg"
                  alt="RAST UC3M Lada Niva #368 en el desierto de Marruecos al atardecer"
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
                      'radial-gradient(circle at 50% 50%, rgba(79,77,59,0.32), #110e02 82%)',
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
                      width: '4px',
                      background: 'var(--tacha)',
                      boxShadow: '0 0 18px var(--sienna)',
                      zIndex: 6,
                    }}
                  />
                )}

                <div
                  className="mono"
                  style={{
                    position: 'absolute',
                    left: '10px',
                    bottom: '10px',
                    right: '10px',
                    width: 'fit-content',
                    maxWidth: 'calc(100% - 20px)',
                    zIndex: 8,
                    padding: '6px 10px',
                    background: 'rgba(25,21,2,0.9)',
                    borderLeft: '3px solid var(--sienna)',
                    fontSize: '9.5px',
                    color: 'var(--cloud)',
                  }}
                >
                  {activeIndex === 2
                    ? `${activeStage.badge} (${Math.round(transitionPct * 100)}%)`
                    : activeStage.badge}
                </div>
              </div>
            </div>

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
              <span className="mono story-scroll-hint" style={{ fontSize: '10.5px', color: 'var(--sky)' }}>
                {activeIndex < 3
                  ? isEs
                    ? 'HAZ SCROLL O PULSA EL AÑO PARA GIRAR EL GLOBO ↓'
                    : 'SCROLL OR CLICK YEAR TO ROTATE & ZOOM GLOBE ↓'
                  : isEs
                    ? 'FIN DE RUTA // CONOCE AL EQUIPO →'
                    : 'END OF ROUTE // MEET THE TEAM →'}
              </span>
              <Link to="/team" className="btn primary" style={{ padding: '11px 18px' }}>
                <span>{isEs ? 'Equipo y Áreas' : 'Team & Roster'}</span>
                <span className="arr">→</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* ========== CLEAN SUMMARY BAND (CLOUD) ========== */}
      <section style={{ background: 'var(--cloud)', color: 'var(--exhaust)', padding: '64px 0' }}>
        <div className="wrap">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
              borderTop: '2px solid var(--exhaust)',
              borderLeft: '1px solid rgba(25,21,2,0.2)',
            }}
          >
            {stages.map((st) => (
              <div
                key={st.id}
                style={{
                  padding: '24px 20px',
                  borderRight: '1px solid rgba(25,21,2,0.2)',
                  borderBottom: '1px solid rgba(25,21,2,0.2)',
                }}
              >
                <div className="display" style={{ fontSize: '32px', color: 'var(--sienna)' }}>
                  {st.year}
                </div>
                <div className="mono" style={{ fontSize: '10px', color: '#5c5438', marginTop: '6px' }}>
                  {st.location}
                </div>
                <div className="display" style={{ fontSize: '17px', marginTop: '10px' }}>
                  {st.title} {st.accentWord}
                </div>
                <p style={{ fontSize: '14px', marginTop: '8px', color: '#2d2814' }}>{st.fact}</p>
              </div>
            ))}
          </div>

          <div
            style={{
              marginTop: '34px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '14px',
            }}
          >
            <span className="mono" style={{ fontSize: '11px', color: '#5c5438' }}>
              {TEAM_META.fullTitle}
            </span>
            <Link to="/sponsors" className="btn dark">
              {isEs ? 'Ser Patrocinador' : 'Become a Sponsor'} <span className="arr">→</span>
            </Link>
          </div>
        </div>
      </section>

      <style>{`
        .story-map-grid {
          display: grid;
          grid-template-columns: 0.9fr 0.95fr;
          gap: 48px;
          align-items: center;
          justify-content: space-between;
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
            padding-top: 72px !important;
            padding-bottom: 14px !important;
            justify-content: space-between !important;
          }
          .story-topbar {
            padding-bottom: 6px !important;
          }
          .story-topbar .mono {
            font-size: 9.5px !important;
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
            font-size: clamp(23px, 6.8vw, 31px) !important;
            margin-top: 4px !important;
          }
          .story-fact {
            margin-top: 6px !important;
            font-size: 13px !important;
            line-height: 1.38 !important;
          }
          .story-years {
            margin-top: 10px !important;
            gap: 6px !important;
          }
          .story-years button {
            padding: 6px 10px !important;
            font-size: 10px !important;
          }
          .story-media-box {
            height: 168px !important;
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
              rgba(15,13,2,0.88) 0%,
              rgba(15,13,2,0.22) 26%,
              rgba(15,13,2,0.0) 48%,
              rgba(15,13,2,0.38) 74%,
              rgba(15,13,2,0.88) 100%
            ) !important;
          }
        }
      `}</style>
    </div>
  );
}
