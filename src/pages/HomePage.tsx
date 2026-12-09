import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { RallyStageCanvas } from '../components/three/RallyStageCanvas';
import { PaceMarquee } from '../components/ui/PaceMarquee';
import { BrandTreadStrip, BrandWordmarkPlate } from '../components/ui/BrandTreadStrip';
import { ScrambleText } from '../components/ui/ScrambleText';
import { KineticReveal } from '../components/ui/KineticReveal';
import { TEAM_META, DEPT_GROUPS, RAW_ROSTER } from '../data/rastData';
import { telemetryAudio } from '../utils/telemetryFx';
import { useLanguage } from '../i18n/LanguageContext';

gsap.registerPlugin(ScrollTrigger);

export function HomePage() {
  const { lang } = useLanguage();
  const isEs = lang === 'es';
  const [boostMode, setBoostMode] = useState(false);
  const [wireMode, setWireMode] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [stageCovered, setStageCovered] = useState(false);
  const [clipBottomPx, setClipBottomPx] = useState(0);
  const [hoveredRow, setHoveredRow] = useState<string | null>(null);

  const stageTrackRef = useRef<HTMLDivElement>(null);
  const exploreRef = useRef<HTMLElement>(null);

  const indexRows = isEs
    ? [
        {
          num: '01',
          to: '/story',
          code: '2020 LADA NIVA → 2022 MAROC → BAJA SAE',
          title: 'NUESTRA HISTORIA.',
          meta: 'RUTA Y CRONOLOGÍA',
        },
        {
          num: '02',
          to: '/team',
          code: 'DIRECCIÓN · 5 ÁREAS · ASESORÍA',
          title: '20+ INGENIEROS UC3M.',
          meta: `${RAW_ROSTER.length} ROLES · LEGANÉS`,
        },
        {
          num: '03',
          to: '/sponsors',
          code: 'PRINCIPAL · TÉCNICO · COLABORADOR',
          title: 'PON TU MARCA EN LA SALIDA.',
          meta: 'DOSSIER Y CONTACTO',
        },
      ]
    : [
        {
          num: '01',
          to: '/story',
          code: '2020 LADA NIVA → 2022 MAROC → BAJA SAE',
          title: 'THE JOURNEY.',
          meta: 'ROUTE & TIMELINE',
        },
        {
          num: '02',
          to: '/team',
          code: 'BOARD · 5 DEPARTMENTS · ADVISORY',
          title: '20+ UC3M ENGINEERS.',
          meta: `${RAW_ROSTER.length} ROLES · LEGANÉS`,
        },
        {
          num: '03',
          to: '/sponsors',
          code: 'TITLE · TECHNICAL · SUPPORTER',
          title: 'PUT YOUR BRAND ON THE START LINE.',
          meta: 'DOSSIER & CONTACT',
        },
      ];

  useEffect(() => {
    const el = stageTrackRef.current;
    if (!el) return;

    const trigger = ScrollTrigger.create({
      trigger: el,
      start: 'top top',
      end: 'bottom top',
      scrub: true,
      onUpdate: (self) => {
        setScrollProgress(self.progress);
      },
    });

    const onScroll = () => {
      if (exploreRef.current) {
        const top = exploreRef.current.getBoundingClientRect().top;
        setStageCovered(top <= 0);
        const occluded = Math.max(0, Math.min(window.innerHeight, window.innerHeight - top));
        setClipBottomPx(occluded);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    return () => {
      trigger.kill();
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const toggleBoost = () => {
    setBoostMode((prev) => {
      const next = !prev;
      telemetryAudio.playRevSweep(next);
      return next;
    });
  };

  const toggleWire = () => {
    setWireMode((prev) => {
      telemetryAudio.playRelayClick(900);
      return !prev;
    });
  };

  const engDeptsCount = DEPT_GROUPS.filter((g) => g.kind === 'eng').length;

  return (
    <div style={{ position: 'relative' }}>
      {/* Fixed 3D Baja Rally Car & Desert Stage driven by Lenis + ScrollTrigger */}
      <RallyStageCanvas
        boostMode={boostMode}
        wireMode={wireMode}
        scrollProgress={scrollProgress}
        paused={stageCovered}
        clipBottomPx={clipBottomPx}
        zIndex={11}
      />

      {/* Right-Edge Stage Progress Rail */}
      <div
        className="stage-rail-hide"
        style={{
          position: 'fixed',
          right: '24px',
          top: '50%',
          transform: 'translateY(-50%)',
          zIndex: 13,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          gap: '10px',
          pointerEvents: 'none',
          opacity: clipBottomPx > 350 || stageCovered || scrollProgress > 0.96 ? 0 : 1,
          transition: 'opacity 0.2s ease',
        }}
      >
        <div className="mono" style={{ fontSize: '9px', color: 'var(--tacha)' }}>
          {isEs ? 'TRAMO' : 'STAGE'} {(scrollProgress * 12.8).toFixed(1)} KM
        </div>
        <div
          style={{
            width: '3px',
            height: '130px',
            background: 'rgba(247,242,232,0.18)',
            position: 'relative',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: `${Math.round(scrollProgress * 100)}%`,
              background: 'var(--sienna)',
            }}
          />
        </div>
      </div>

      {/* Bottom Corner Stage Controls */}
      <div
        className="home-bottom-controls"
        style={{
          position: 'fixed',
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 13,
          pointerEvents: clipBottomPx > 50 || stageCovered ? 'none' : 'auto',
          opacity: clipBottomPx > 50 || stageCovered ? 0 : 1,
          transition: 'opacity 0.2s ease',
        }}
      >
        <div
          className="wrap home-bottom-inner"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '10px',
            paddingBottom: '18px',
          }}
        >
          <div
            className="mono home-stage-hint"
            style={{
              fontSize: '10px',
              color: 'var(--sand)',
              background: 'rgba(25,21,2,0.82)',
              padding: '8px 12px',
              borderLeft: '3px solid var(--sienna)',
            }}
          >
            {isEs
              ? 'RAST-01 BAJA SAE // SCROLL PARA PERSEGUIR · MUEVE PARA GIRAR'
              : 'RAST-01 BAJA SAE // SCROLL TO CHASE · MOVE TO STEER'}
          </div>

          <div className="home-control-btns" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={toggleBoost}
              className="mono"
              style={{
                padding: '10px 14px',
                fontSize: '10.5px',
                fontWeight: 600,
                border: boostMode ? '1px solid var(--sienna)' : '1px solid rgba(247,242,232,0.34)',
                background: boostMode ? 'var(--sienna)' : 'rgba(25,21,2,0.84)',
                color: boostMode ? 'var(--exhaust)' : 'var(--cloud)',
              }}
            >
              {boostMode
                ? isEs
                  ? '● GAS A FONDO'
                  : '● FULL THROTTLE'
                : isEs
                  ? '○ GAS A FONDO'
                  : '○ FULL THROTTLE'}
            </button>
            <button
              type="button"
              onClick={toggleWire}
              className="mono"
              style={{
                padding: '10px 14px',
                fontSize: '10.5px',
                fontWeight: 600,
                border: wireMode ? '1px solid var(--tacha)' : '1px solid rgba(247,242,232,0.34)',
                background: wireMode ? 'var(--tacha)' : 'rgba(25,21,2,0.84)',
                color: wireMode ? 'var(--exhaust)' : 'var(--cloud)',
              }}
            >
              {wireMode
                ? isEs
                  ? '■ ESTRUCTURA: ON'
                  : '■ WIREFRAME: ON'
                : isEs
                  ? '□ ESTRUCTURA'
                  : '□ WIREFRAME'}
            </button>
          </div>
        </div>
      </div>

      {/* ========== 3-BEAT SCROLL CHOREOGRAPHY ========== */}
      <div ref={stageTrackRef} style={{ position: 'relative', zIndex: 12 }}>
        {/* BEAT 01: HERO */}
        <section
          className="home-hero-section"
          style={{
            minHeight: '100vh',
            paddingTop: '92px',
            paddingBottom: '96px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            position: 'relative',
          }}
        >
          <div className="wrap">
            <div
              className="home-hero-meta"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderBottom: '1px solid rgba(247,242,232,0.18)',
                paddingBottom: '12px',
                gap: '12px',
                flexWrap: 'wrap',
              }}
            >
              <span className="mono" style={{ fontSize: '10.5px', color: 'var(--sky)' }}>
                {TEAM_META.coordinates} · {isEs ? 'Leganés · Madrid · España' : TEAM_META.location}
              </span>
              <span className="mono" style={{ fontSize: '10.5px', color: 'var(--tacha)' }}>
                <span className="live-dot tacha" style={{ marginRight: '8px' }} />
                RAST UC3M · EST 2020
              </span>
            </div>

            <div className="home-hero-panel" style={{ marginTop: 'clamp(14px, 4.5vh, 64px)', maxWidth: '720px' }}>
              <div style={{ marginBottom: '14px' }}>
                <BrandWordmarkPlate />
              </div>

              <KineticReveal triggerOnScroll={false} delay={0.05}>
                <h1
                  className="display"
                  style={{
                    fontSize: 'clamp(34px, 5vw, 80px)',
                    lineHeight: 0.94,
                    letterSpacing: '-0.02em',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    gap: '7px',
                  }}
                >
                  <span style={{ color: 'var(--cloud)' }}>RALLY</span>
                  <span
                    style={{
                      background: 'var(--sienna)',
                      color: 'var(--exhaust)',
                      padding: '4px 16px 6px',
                      boxShadow: '6px 6px 0 var(--tacha)',
                      display: 'inline-block',
                    }}
                  >
                    STUDENT
                  </span>
                  <span style={{ color: 'var(--sand)' }}>TEAM</span>
                </h1>
              </KineticReveal>

              <KineticReveal triggerOnScroll={false} delay={0.18}>
                <div
                  style={{
                    marginTop: '18px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '14px',
                    flexWrap: 'wrap',
                  }}
                >
                  <span className="display" style={{ fontSize: 'clamp(16px, 2.2vw, 24px)' }}>
                    <em style={{ fontStyle: 'normal', color: 'var(--sienna)' }}>GRIP FAST,</em> RIDE RAST.
                  </span>
                  <img
                    src="/assets/rast-badge.svg"
                    alt="RAST UC3M"
                    style={{ width: '40px', height: 'auto' }}
                  />
                </div>
              </KineticReveal>

              <div className="home-hero-ctas" style={{ marginTop: '18px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <Link to="/story" className="btn primary">
                  <span>{isEs ? '2020 → Baja SAE' : '2020 → Baja SAE'}</span>
                  <span className="arr">→</span>
                </Link>
                <Link to="/sponsors" className="btn ghost">
                  <span>{isEs ? 'Ser Patrocinador' : 'Become a Sponsor'}</span>
                  <span className="arr">→</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* BEAT 02: WHEEL-LEVEL CHASE — MAROC TO BAJA SAE */}
        <section
          style={{
            minHeight: '85vh',
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <div className="wrap">
            <div
              className="home-beat-card"
              style={{
                maxWidth: '640px',
                background: 'rgba(25,21,2,0.86)',
                padding: '32px 34px',
                borderLeft: '4px solid var(--sienna)',
                clipPath: 'polygon(0 0, 100% 0, 96% 100%, 0% 100%)',
              }}
            >
              <div className="mono" style={{ fontSize: '11px', color: 'var(--tacha)' }}>
                // 2020 LADA NIVA → 2022 XVIII MAROC CHALLENGE → 2023 BAJA SAE
              </div>
              <KineticReveal>
                <h2
                  className="display"
                  style={{
                    fontSize: 'clamp(28px, 4.8vw, 58px)',
                    lineHeight: 0.92,
                    marginTop: '14px',
                  }}
                >
                  {isEs ? (
                    <>
                      DE LAS DUNAS DE MARRUECOS A{' '}
                      <span style={{ color: 'var(--sienna)' }}>BAJA SAE EE. UU.</span>
                    </>
                  ) : (
                    <>
                      FROM MOROCCAN DUNES TO{' '}
                      <span style={{ color: 'var(--sienna)' }}>BAJA SAE USA.</span>
                    </>
                  )}
                </h2>
              </KineticReveal>
              <div
                style={{
                  marginTop: '22px',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(92px, 1fr))',
                  gap: '14px',
                  borderTop: '1px solid rgba(247,242,232,0.22)',
                  paddingTop: '16px',
                }}
              >
                <div>
                  <div className="mono" style={{ fontSize: '9.5px', color: 'var(--sky)' }}>
                    {isEs ? 'RALLY 2022' : '2022 RALLY'}
                  </div>
                  <div className="display" style={{ fontSize: '20px', marginTop: '4px' }}>
                    MAROC XVIII
                  </div>
                </div>
                <div>
                  <div className="mono" style={{ fontSize: '9.5px', color: 'var(--sky)' }}>
                    {isEs ? 'EQUIPO' : 'TEAM'}
                  </div>
                  <div className="display" style={{ fontSize: '20px', marginTop: '4px', color: 'var(--tacha)' }}>
                    {isEs ? '20+ ESTUDIANTES' : '20+ STUDENTS'}
                  </div>
                </div>
                <div>
                  <div className="mono" style={{ fontSize: '9.5px', color: 'var(--sky)' }}>
                    {isEs ? 'ÁREAS' : 'DIVISIONS'}
                  </div>
                  <div className="display" style={{ fontSize: '20px', marginTop: '4px', color: 'var(--sienna)' }}>
                    {isEs ? `0${engDeptsCount} ÁREAS` : `0${engDeptsCount} DEPTS`}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* BEAT 03: REAR CHASE — BUILT FROM SCRATCH */}
        <section
          style={{
            minHeight: '95vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
          }}
        >
          <div className="wrap" style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <div
              className="home-beat-right"
              style={{
                maxWidth: '460px',
                textAlign: 'right',
                background: 'rgba(25,21,2,0.88)',
                padding: '28px 32px',
                borderRight: '4px solid var(--tacha)',
                clipPath: 'polygon(4% 0, 100% 0, 100% 100%, 0% 100%)',
              }}
            >
              <div className="mono" style={{ fontSize: '11px', color: 'var(--sienna)' }}>
                // UNIVERSIDAD CARLOS III DE MADRID
              </div>
              <KineticReveal>
                <h2
                  className="display"
                  style={{
                    fontSize: 'clamp(26px, 3.8vw, 48px)',
                    lineHeight: 0.92,
                    marginTop: '12px',
                  }}
                >
                  {isEs ? (
                    <>
                      DISEÑADO Y FABRICADO{' '}
                      <span style={{ color: 'var(--tacha)' }}>DESDE CERO.</span>
                    </>
                  ) : (
                    <>
                      DESIGNED &amp; BUILT{' '}
                      <span style={{ color: 'var(--tacha)' }}>FROM SCRATCH.</span>
                    </>
                  )}
                </h2>
              </KineticReveal>
            </div>
          </div>
        </section>
      </div>

      {/* ========== OPAQUE CLOUD SECTOR INDEX ========== */}
      <section
        ref={exploreRef}
        style={{
          position: 'relative',
          zIndex: 10,
          background: 'var(--cloud)',
          color: 'var(--exhaust)',
        }}
      >
        <BrandTreadStrip variant="sienna" />
        <PaceMarquee />

        <div className="wrap" style={{ paddingTop: '68px', paddingBottom: '88px' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              paddingBottom: '20px',
              borderBottom: '2px solid var(--exhaust)',
              gap: '12px',
              flexWrap: 'wrap',
            }}
          >
            <KineticReveal>
              <h2 className="display" style={{ fontSize: 'clamp(30px, 4.5vw, 56px)' }}>
                {isEs ? 'EXPLORA RAST' : 'EXPLORE RAST'}
              </h2>
            </KineticReveal>
            <span className="mono" style={{ fontSize: '11px', color: '#5c5438' }}>
              LEGANÉS · MADRID
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {indexRows.map((row) => {
              const active = hoveredRow === row.num;
              return (
                <Link
                  key={row.num}
                  to={row.to}
                  onMouseEnter={() => {
                    setHoveredRow(row.num);
                    telemetryAudio.playRelayClick(640);
                  }}
                  onMouseLeave={() => setHoveredRow(null)}
                  className="sector-row"
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '70px 1fr auto',
                    alignItems: 'center',
                    gap: '24px',
                    padding: '30px 18px',
                    borderBottom: '1px solid rgba(25,21,2,0.22)',
                    background: active ? 'var(--exhaust)' : 'transparent',
                    color: active ? 'var(--cloud)' : 'var(--exhaust)',
                    transition: 'background 0.14s ease, color 0.14s ease, padding 0.14s ease',
                    paddingLeft: active ? '28px' : '18px',
                  }}
                >
                  <span
                    className="display"
                    style={{
                      fontSize: 'clamp(28px, 3vw, 42px)',
                      color: active ? 'var(--tacha)' : 'var(--sienna)',
                    }}
                  >
                    {row.num}
                  </span>

                  <div>
                    <div
                      className="mono"
                      style={{
                        fontSize: '10.5px',
                        color: active ? 'var(--sky)' : '#6a6246',
                        marginBottom: '6px',
                      }}
                    >
                      <ScrambleText text={row.code} trigger={active} speedMs={16} />
                    </div>
                    <div
                      className="display"
                      style={{ fontSize: 'clamp(20px, 3vw, 38px)', lineHeight: 0.98 }}
                    >
                      {row.title}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <span
                      className="mono sector-meta-hide"
                      style={{ fontSize: '10.5px', color: active ? 'var(--sand)' : '#5c5438' }}
                    >
                      {row.meta}
                    </span>
                    <span
                      className="display"
                      style={{
                        fontSize: '24px',
                        color: active ? 'var(--sienna)' : 'var(--exhaust)',
                      }}
                    >
                      →
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <style>{`
        @media (max-width: 780px) {
          .stage-rail-hide,
          .sector-meta-hide,
          .home-stage-hint { display: none !important; }
          .home-hero-section {
            padding-top: 76px !important;
            padding-bottom: 84px !important;
            background: linear-gradient(180deg, rgba(25,21,2,0.88) 0%, rgba(25,21,2,0.52) 56%, rgba(25,21,2,0.18) 100%);
          }
          .home-hero-panel {
            margin-top: 16px !important;
          }
          .home-hero-ctas .btn.ghost {
            background: rgba(25, 21, 2, 0.78);
          }
          .home-control-btns {
            width: 100%;
            justify-content: flex-end;
          }
          .home-control-btns button {
            padding: 8px 11px !important;
            font-size: 9.5px !important;
          }
          .home-beat-card,
          .home-beat-right {
            padding: 22px 18px !important;
            clip-path: none !important;
          }
          .home-beat-right {
            text-align: left !important;
            border-right: none !important;
            border-left: 4px solid var(--tacha) !important;
          }
          .sector-row {
            grid-template-columns: 44px 1fr auto !important;
            gap: 12px !important;
            padding: 22px 8px !important;
          }
        }
      `}</style>
    </div>
  );
}
