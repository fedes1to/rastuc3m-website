import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUpRight, Compass, Cpu, Flag, Wrench } from 'lucide-react';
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

  const uniqueMemberCount = new Set(RAW_ROSTER.map((r) => r.name)).size;
  const engDeptsCount = DEPT_GROUPS.filter((g) => g.kind === 'eng').length;

  const indexRows = isEs
    ? [
        {
          num: '01',
          to: '/story',
          code: '2020 LADA NIVA → 2022 MAROC → BAJA SAE',
          title: 'NUESTRA HISTORIA',
          sub: 'Del rescate de un Lada Niva #368 en Leganés a cruzar el Sahara y dar el salto a EE. UU.',
          meta: 'RUTA Y GLOBO 3D',
        },
        {
          num: '02',
          to: '/team',
          code: 'DIRECCIÓN · 5 ÁREAS · ASESORÍA',
          title: 'EL EQUIPO UC3M',
          sub: `${uniqueMemberCount} estudiantes y asesores repartidos en ingeniería mecánica, dinámica, electrónica y gestión.`,
          meta: `${uniqueMemberCount} MIEMBROS`,
        },
        {
          num: '03',
          to: '/sponsors',
          code: 'PRINCIPAL · TÉCNICO · COLABORADOR',
          title: 'PATROCINADORES',
          sub: 'Únete al primer equipo universitario español en competir en Baja SAE. Dossier y visor 3D.',
          meta: 'DOSSIER Y CONTACTO',
        },
      ]
    : [
        {
          num: '01',
          to: '/story',
          code: '2020 LADA NIVA → 2022 MAROC → BAJA SAE',
          title: 'THE JOURNEY',
          sub: 'From restoring Lada Niva #368 in Leganés to crossing Morocco and racing toward Baja SAE USA.',
          meta: 'ROUTE & 3D GLOBE',
        },
        {
          num: '02',
          to: '/team',
          code: 'BOARD · 5 DEPARTMENTS · ADVISORY',
          title: 'THE UC3M TEAM',
          sub: `${uniqueMemberCount} students and alumni advisors across chassis, powertrain, drivetrain, dynamics and electronics.`,
          meta: `${uniqueMemberCount} MEMBERS`,
        },
        {
          num: '03',
          to: '/sponsors',
          code: 'TITLE · TECHNICAL · SUPPORTER',
          title: 'PARTNERSHIPS',
          sub: "Back Spain's first university Baja SAE entry. Explore livery tiers, dossier and live 3D chassis.",
          meta: 'DOSSIER & CONTACT',
        },
      ];

  const pillars = isEs
    ? [
        {
          icon: Flag,
          tag: 'HITO HISTÓRICO',
          title: 'Pioneros en España',
          desc: 'Primer equipo universitario español y europeo en afrontar el reto Baja SAE.',
        },
        {
          icon: Wrench,
          tag: 'INGENIERÍA REAL',
          title: 'Diseño desde cero',
          desc: 'Chasis tubular, suspensión, transmisión y dirección modelados en SolidWorks.',
        },
        {
          icon: Compass,
          tag: 'ADN RALLY',
          title: 'Probados en Marruecos',
          desc: 'Experiencia real en el Sahara con nuestro Lada Niva #368 en la XVIII Maroc Challenge.',
        },
        {
          icon: Cpu,
          tag: 'FABRICACIÓN UC3M',
          title: 'Taller en Leganés',
          desc: 'Cinco departamentos de ingeniería trabajando en el campus de la Universidad Carlos III.',
        },
      ]
    : [
        {
          icon: Flag,
          tag: 'MILESTONE',
          title: 'First in Spain',
          desc: 'First Spanish and European student team stepping onto the Baja SAE stage.',
        },
        {
          icon: Wrench,
          tag: 'PURE ENGINEERING',
          title: 'Built From Scratch',
          desc: 'Tubular roll cage, suspension, steering and drivetrain engineered in SolidWorks.',
        },
        {
          icon: Compass,
          tag: 'RALLY DNA',
          title: 'Desert Proven',
          desc: 'Real rally-raid mileage earned with Lada Niva #368 at the XVIII Maroc Challenge.',
        },
        {
          icon: Cpu,
          tag: 'UC3M WORKSHOP',
          title: 'Engineered in Leganés',
          desc: 'Five specialized engineering divisions collaborating inside Universidad Carlos III.',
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

  return (
    <div style={{ position: 'relative' }}>
      {/* Fixed 3D Baja Rally Car & Dusk Desert Stage */}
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
          right: '26px',
          top: '50%',
          transform: 'translateY(-50%)',
          zIndex: 13,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          gap: '10px',
          pointerEvents: 'none',
          opacity: clipBottomPx > 320 || stageCovered || scrollProgress > 0.96 ? 0 : 1,
          transition: 'opacity 0.25s ease',
        }}
      >
        <div className="mono" style={{ fontSize: '9px', color: 'var(--tacha)', letterSpacing: '0.2em' }}>
          {(scrollProgress * 12.8).toFixed(1)} KM
        </div>
        <div
          style={{
            width: '2px',
            height: '140px',
            background: 'rgba(247,242,232,0.16)',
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
              background: 'linear-gradient(180deg, var(--sienna), var(--tacha))',
              boxShadow: '0 0 12px var(--sienna-glow)',
            }}
          />
        </div>
        <div className="mono" style={{ fontSize: '9px', color: 'var(--sand)', opacity: 0.7 }}>
          {String(Math.round(scrollProgress * 100)).padStart(3, '0')}%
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
          transition: 'opacity 0.22s ease',
        }}
      >
        <div
          className="wrap home-bottom-inner"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
            paddingBottom: '20px',
          }}
        >
          <div
            className="mono hud-panel home-stage-hint"
            style={{
              fontSize: '9.5px',
              color: 'var(--sand)',
              padding: '9px 14px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              letterSpacing: '0.18em',
            }}
          >
            <span className="live-dot" />
            <span>
              {isEs
                ? 'RAST-01 CAD // SCROLL PARA RECORRER · MUEVE EL RATÓN'
                : 'RAST-01 CAD // SCROLL TO CHASE · MOVE TO ORBIT'}
            </span>
          </div>

          {/* Center scroll cue visible near top */}
          <div
            className="mono home-scroll-cue"
            style={{
              fontSize: '9.5px',
              color: 'var(--sand)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              letterSpacing: '0.22em',
              opacity: scrollProgress < 0.08 ? 0.85 : 0,
              transition: 'opacity 0.3s ease',
              animation: 'float-cue 2.2s ease-in-out infinite',
              pointerEvents: 'none',
            }}
          >
            <span>{isEs ? 'DESLIZA' : 'SCROLL'}</span>
            <ArrowDown size={13} color="var(--sienna)" />
          </div>

          <div className="home-control-btns" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={toggleBoost}
              className="mono stage-ctrl-btn"
              style={{
                padding: '9px 14px',
                fontSize: '10px',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                backdropFilter: 'blur(12px)',
                border: boostMode ? '1px solid var(--sienna)' : '1px solid rgba(247,242,232,0.22)',
                background: boostMode ? 'var(--sienna)' : 'rgba(16,13,2,0.72)',
                color: boostMode ? 'var(--exhaust-deep)' : 'var(--cloud)',
                boxShadow: boostMode ? '0 0 22px rgba(221,88,58,0.45)' : 'none',
                transition: 'all 0.18s ease',
              }}
            >
              <span
                style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  background: boostMode ? 'var(--exhaust-deep)' : 'var(--sienna)',
                }}
              />
              <span>{isEs ? 'GAS A FONDO' : 'FULL THROTTLE'}</span>
            </button>
            <button
              type="button"
              onClick={toggleWire}
              className="mono stage-ctrl-btn"
              style={{
                padding: '9px 14px',
                fontSize: '10px',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                backdropFilter: 'blur(12px)',
                border: wireMode ? '1px solid var(--tacha)' : '1px solid rgba(247,242,232,0.22)',
                background: wireMode ? 'var(--tacha)' : 'rgba(16,13,2,0.72)',
                color: wireMode ? 'var(--exhaust-deep)' : 'var(--cloud)',
                transition: 'all 0.18s ease',
              }}
            >
              <span
                style={{
                  width: '6px',
                  height: '6px',
                  border: `1.5px solid ${wireMode ? 'var(--exhaust-deep)' : 'var(--tacha)'}`,
                }}
              />
              <span>{isEs ? 'ESTRUCTURA' : 'WIREFRAME'}</span>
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
            paddingBottom: '92px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            position: 'relative',
          }}
        >
          {/* Soft left atmospheric gradient for crystal-clear headline contrast over 3D */}
          <div
            aria-hidden="true"
            className="hero-scrim"
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'radial-gradient(ellipse 58% 68% at 18% 46%, rgba(14,11,2,0.82) 0%, rgba(14,11,2,0.34) 55%, rgba(14,11,2,0) 100%)',
              pointerEvents: 'none',
            }}
          />

          <div className="wrap" style={{ position: 'relative', zIndex: 2 }}>
            <div
              className="home-hero-meta"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderBottom: '1px solid rgba(247,242,232,0.14)',
                paddingBottom: '12px',
                gap: '12px',
                flexWrap: 'wrap',
              }}
            >
              <span className="mono" style={{ fontSize: '10px', color: 'var(--sky)', letterSpacing: '0.18em' }}>
                {TEAM_META.coordinates} · {isEs ? 'Leganés · Madrid' : 'Leganés · Madrid · ES'}
              </span>
              <span
                className="mono"
                style={{ fontSize: '10px', color: 'var(--tacha)', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
              >
                <span className="live-dot tacha" />
                <span>RAST UC3M · EST {TEAM_META.founded}</span>
              </span>
            </div>

            <div className="home-hero-panel" style={{ marginTop: 'clamp(22px, 6.5vh, 76px)', maxWidth: '640px' }}>
              <div style={{ marginBottom: '18px' }}>
                <BrandWordmarkPlate />
              </div>

              <KineticReveal triggerOnScroll={false} delay={0.05}>
                <h1
                  className="display"
                  style={{
                    fontSize: 'clamp(36px, 5.2vw, 76px)',
                    lineHeight: 0.96,
                    letterSpacing: '-0.03em',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    gap: '6px',
                  }}
                >
                  <span style={{ color: 'var(--cloud)' }}>RALLY</span>
                  <span
                    style={{
                      background: 'var(--sienna)',
                      color: 'var(--exhaust-deep)',
                      padding: '2px 14px 4px',
                      display: 'inline-block',
                    }}
                  >
                    STUDENT
                  </span>
                  <span style={{ color: 'var(--sand)' }}>TEAM</span>
                </h1>
              </KineticReveal>

              <KineticReveal triggerOnScroll={false} delay={0.14}>
                <p
                  className="home-hero-lead"
                  style={{
                    marginTop: '20px',
                    fontSize: 'clamp(15px, 1.3vw, 17px)',
                    lineHeight: 1.55,
                    color: 'rgba(247, 242, 232, 0.8)',
                    maxWidth: '470px',
                  }}
                >
                  {isEs
                    ? 'Ingeniería off-road diseñada y fabricada desde cero por estudiantes de la Universidad Carlos III de Madrid.'
                    : 'Off-road competition engineering designed and built from scratch by students at Universidad Carlos III de Madrid.'}
                </p>
              </KineticReveal>

              <KineticReveal triggerOnScroll={false} delay={0.2}>
                <div
                  style={{
                    marginTop: '18px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '14px',
                    flexWrap: 'wrap',
                  }}
                >
                  <span className="mono" style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '0.2em' }}>
                    <em style={{ fontStyle: 'normal', color: 'var(--sienna)' }}>GRIP FAST,</em>{' '}
                    <span style={{ color: 'var(--cloud)' }}>RIDE RAST.</span>
                  </span>
                  <img
                    src="/assets/rast-badge.svg"
                    alt="RAST UC3M"
                    style={{ width: '32px', height: 'auto', opacity: 0.92 }}
                  />
                </div>
              </KineticReveal>

              <div className="home-hero-ctas" style={{ marginTop: '24px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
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
          className="home-beat-section"
          style={{
            minHeight: '85vh',
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <div className="wrap">
            <div
              className="hud-panel cad-corner home-beat-card"
              style={{
                maxWidth: '450px',
                padding: '30px 32px',
                borderLeft: '3px solid var(--sienna)',
              }}
            >
              <div className="mono" style={{ fontSize: '10px', color: 'var(--tacha)', letterSpacing: '0.18em' }}>
                // 2020 NIVA → 2022 MAROC → BAJA SAE
              </div>
              <KineticReveal>
                <h2
                  className="display"
                  style={{
                    fontSize: 'clamp(24px, 3vw, 38px)',
                    lineHeight: 1.06,
                    marginTop: '14px',
                  }}
                >
                  {isEs ? (
                    <>
                      DE MARRUECOS A{' '}
                      <span style={{ color: 'var(--sienna)' }}>BAJA SAE.</span>
                    </>
                  ) : (
                    <>
                      MOROCCAN DUNES TO{' '}
                      <span style={{ color: 'var(--sienna)' }}>BAJA SAE USA.</span>
                    </>
                  )}
                </h2>
              </KineticReveal>
              <p style={{ marginTop: '14px', fontSize: '14.5px', color: 'var(--sand)', lineHeight: 1.6, opacity: 0.9 }}>
                {isEs
                  ? 'Tras cruzar el desierto en la XVIII Maroc Challenge, damos el salto al certamen universitario off-road más exigente.'
                  : 'After crossing the Sahara in the XVIII Maroc Challenge, we are stepping onto North America’s toughest student off-road stage.'}
              </p>
              <div
                className="home-beat-stats"
                style={{
                  marginTop: '24px',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '16px',
                  borderTop: '1px solid rgba(247,242,232,0.14)',
                  paddingTop: '18px',
                }}
              >
                <div>
                  <div className="mono" style={{ fontSize: '9px', color: 'var(--sky)' }}>
                    RALLY 2022
                  </div>
                  <div className="display tabular" style={{ fontSize: '18px', marginTop: '5px', color: 'var(--cloud)' }}>
                    XVIII
                  </div>
                </div>
                <div style={{ borderLeft: '1px solid rgba(247,242,232,0.12)', paddingLeft: '14px' }}>
                  <div className="mono" style={{ fontSize: '9px', color: 'var(--sky)' }}>
                    {isEs ? 'MIEMBROS' : 'MEMBERS'}
                  </div>
                  <div className="display tabular" style={{ fontSize: '18px', marginTop: '5px', color: 'var(--tacha)' }}>
                    {uniqueMemberCount}
                  </div>
                </div>
                <div style={{ borderLeft: '1px solid rgba(247,242,232,0.12)', paddingLeft: '14px' }}>
                  <div className="mono" style={{ fontSize: '9px', color: 'var(--sky)' }}>
                    {isEs ? 'ÁREAS' : 'DIVISIONS'}
                  </div>
                  <div className="display tabular" style={{ fontSize: '18px', marginTop: '5px', color: 'var(--sienna)' }}>
                    0{engDeptsCount}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* BEAT 03: REAR CHASE — BUILT FROM SCRATCH */}
        <section
          className="home-beat-section"
          style={{
            minHeight: '90vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
          }}
        >
          <div className="wrap" style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <div
              className="hud-panel cad-corner home-beat-right"
              style={{
                maxWidth: '440px',
                textAlign: 'left',
                padding: '32px 34px',
                borderRight: '3px solid var(--tacha)',
              }}
            >
              <div className="mono" style={{ fontSize: '10px', color: 'var(--sienna)', letterSpacing: '0.18em' }}>
                // UNIVERSIDAD CARLOS III DE MADRID
              </div>
              <KineticReveal>
                <h2
                  className="display"
                  style={{
                    fontSize: 'clamp(24px, 3vw, 38px)',
                    lineHeight: 1.06,
                    marginTop: '14px',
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
              <p style={{ marginTop: '14px', fontSize: '14.5px', color: 'var(--sand)', lineHeight: 1.6, opacity: 0.9 }}>
                {isEs
                  ? 'El modelo 3D que ves en pantalla procede directamente de nuestros ensamblajes reales de SolidWorks.'
                  : 'The 3D chassis on screen comes directly from our team’s real SolidWorks master assemblies.'}
              </p>
              <div style={{ marginTop: '20px' }}>
                <Link to="/sponsors" className="btn ghost" style={{ padding: '11px 18px', fontSize: '10.5px' }}>
                  <span>{isEs ? 'Ver Showroom CAD' : 'Open CAD Showroom'}</span>
                  <span className="arr">→</span>
                </Link>
              </div>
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

        {/* Mission Pillars Grid */}
        <div
          style={{
            borderBottom: '1px solid var(--line-dark)',
            background: 'var(--cloud-dim)',
          }}
        >
          <div className="wrap" style={{ paddingTop: '56px', paddingBottom: '56px' }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
                gap: '20px',
              }}
            >
              {pillars.map((p) => {
                const Icon = p.icon;
                return (
                  <div
                    key={p.tag}
                    className="pillar-card"
                    style={{
                      background: 'var(--cloud)',
                      border: '1px solid var(--line-dark)',
                      padding: '24px 22px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '12px',
                      transition: 'transform 0.2s var(--ease-race), border-color 0.2s ease, box-shadow 0.2s ease',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span className="mono" style={{ fontSize: '9.5px', color: 'var(--sienna)', fontWeight: 700 }}>
                        {p.tag}
                      </span>
                      <Icon size={17} color="var(--exhaust)" strokeWidth={1.8} />
                    </div>
                    <h3 className="display" style={{ fontSize: '16px', lineHeight: 1.18, color: 'var(--exhaust)' }}>
                      {p.title}
                    </h3>
                    <p style={{ fontSize: '14px', lineHeight: 1.55, color: '#3b3520' }}>
                      {p.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sector Index Rows */}
        <div className="wrap" style={{ paddingTop: '76px', paddingBottom: '92px' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              paddingBottom: '22px',
              borderBottom: '2px solid var(--exhaust)',
              gap: '16px',
              flexWrap: 'wrap',
            }}
          >
            <div>
              <div className="eyebrow" style={{ marginBottom: '10px' }}>
                {isEs ? 'Navegación del Proyecto' : 'Project Directory'}
              </div>
              <KineticReveal>
                <h2 className="display" style={{ fontSize: 'clamp(30px, 4.4vw, 52px)' }}>
                  {isEs ? 'EXPLORA RAST' : 'EXPLORE RAST'}
                </h2>
              </KineticReveal>
            </div>
            <span className="mono" style={{ fontSize: '10.5px', color: 'var(--ink-muted)' }}>
              {TEAM_META.coordinates} · LEGANÉS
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
                    gridTemplateColumns: '84px 1fr auto',
                    alignItems: 'center',
                    gap: '24px',
                    padding: '32px 24px',
                    borderBottom: '1px solid var(--line-dark)',
                    background: active ? 'var(--exhaust)' : 'transparent',
                    color: active ? 'var(--cloud)' : 'var(--exhaust)',
                    transition: 'background 0.2s var(--ease-race), color 0.2s ease, padding 0.22s var(--ease-race)',
                    paddingLeft: active ? '32px' : '24px',
                  }}
                >
                  <span
                    className="display tabular"
                    style={{
                      fontSize: 'clamp(28px, 3vw, 44px)',
                      color: active ? 'var(--tacha)' : 'var(--sienna)',
                      transition: 'color 0.2s ease',
                    }}
                  >
                    {row.num}
                  </span>

                  <div style={{ minWidth: 0 }}>
                    <div
                      className="mono"
                      style={{
                        fontSize: '10px',
                        color: active ? 'var(--sky)' : 'var(--ink-muted)',
                        marginBottom: '6px',
                      }}
                    >
                      <ScrambleText text={row.code} trigger={active} speedMs={16} />
                    </div>
                    <div
                      className="display"
                      style={{ fontSize: 'clamp(21px, 2.8vw, 34px)', lineHeight: 1.06 }}
                    >
                      {row.title}
                    </div>
                    <p
                      style={{
                        marginTop: '6px',
                        fontSize: '14.5px',
                        color: active ? 'rgba(247,242,232,0.76)' : '#4c452c',
                        maxWidth: '580px',
                      }}
                    >
                      {row.sub}
                    </p>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <span
                      className="mono sector-meta-hide"
                      style={{
                        fontSize: '10px',
                        color: active ? 'var(--tacha)' : 'var(--ink-muted)',
                        letterSpacing: '0.18em',
                      }}
                    >
                      {row.meta}
                    </span>
                    <span
                      style={{
                        width: '44px',
                        height: '44px',
                        display: 'grid',
                        placeItems: 'center',
                        border: active ? '1px solid var(--sienna)' : '1px solid var(--line-dark-strong)',
                        background: active ? 'var(--sienna)' : 'transparent',
                        color: active ? 'var(--exhaust-deep)' : 'var(--exhaust)',
                        transition: 'all 0.2s var(--ease-race)',
                        transform: active ? 'translate(2px, -2px)' : 'none',
                      }}
                    >
                      <ArrowUpRight size={19} strokeWidth={2.2} />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <style>{`
        .pillar-card:hover {
          transform: translateY(-3px);
          border-color: var(--sienna) !important;
          box-shadow: 0 12px 28px rgba(20, 17, 2, 0.08);
        }
        @media (max-width: 960px) {
          .home-scroll-cue { display: none !important; }
        }
        @media (max-width: 780px) {
          .stage-rail-hide,
          .sector-meta-hide,
          .home-stage-hint { display: none !important; }
          .hero-scrim {
            background: linear-gradient(180deg, rgba(14,11,2,0.94) 0%, rgba(14,11,2,0.78) 46%, rgba(14,11,2,0.12) 100%) !important;
          }
          .home-hero-section {
            padding-top: 76px !important;
            padding-bottom: 84px !important;
          }
          .home-hero-panel {
            margin-top: 14px !important;
          }
          .home-hero-lead {
            margin-top: 12px !important;
            font-size: 13.5px !important;
            line-height: 1.45 !important;
          }
          .home-hero-ctas {
            margin-top: 16px !important;
            gap: 8px !important;
          }
          .home-hero-ctas .btn {
            padding: 11px 15px !important;
            font-size: 10px !important;
          }
          .home-control-btns {
            width: 100%;
            justify-content: flex-end;
          }
          .stage-ctrl-btn {
            padding: 8px 11px !important;
            font-size: 9px !important;
          }
          .home-beat-card,
          .home-beat-right {
            padding: 24px 20px !important;
            border-right: none !important;
            border-left: 3px solid var(--tacha) !important;
          }
          .home-beat-stats {
            gap: 10px !important;
          }
          .sector-row {
            grid-template-columns: 46px 1fr auto !important;
            gap: 12px !important;
            padding: 24px 10px !important;
          }
        }
      `}</style>
    </div>
  );
}
