import { useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Check, Copy, Mail, MapPin, Phone, Send, Wrench } from 'lucide-react';
import { ShowroomCarCanvas } from '../components/three/ShowroomCarCanvas';
import { BrandTreadStrip } from '../components/ui/BrandTreadStrip';
import { KineticReveal } from '../components/ui/KineticReveal';
import { SPONSOR_TIERS, TEAM_META } from '../data/rastData';
import { telemetryAudio } from '../utils/telemetryFx';
import { useLanguage } from '../i18n/LanguageContext';

export function SponsorsPage() {
  const { lang } = useLanguage();
  const isEs = lang === 'es';
  const [selectedTierId, setSelectedTierId] = useState(SPONSOR_TIERS[0].id);
  const [company, setCompany] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [tierChoice, setTierChoice] = useState(SPONSOR_TIERS[0].id);
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);

  const activeTier = SPONSOR_TIERS.find((t) => t.id === selectedTierId) ?? SPONSOR_TIERS[0];
  const selectedChoiceLabel =
    SPONSOR_TIERS.find((t) => t.id === tierChoice)?.[isEs ? 'tierNameEs' : 'tierName'] ??
    (isEs ? 'Soporte Técnico / Material' : 'Hardware / Material Support');

  const buildBriefText = () =>
    isEs
      ? [
          'Consulta de Patrocinio RAST UC3M',
          `Empresa / Institución: ${company || '[Empresa / Institución]'}`,
          `Email: ${contactEmail || '[Email de contacto]'}`,
          `Nivel: ${selectedChoiceLabel}`,
          `Notas: ${message || 'Solicitamos el dossier de patrocinio Baja SAE de RAST UC3M.'}`,
        ].join('\n')
      : [
          'RAST UC3M Sponsorship Inquiry',
          `Organization: ${company || '[Company / Institution]'}`,
          `Email: ${contactEmail || '[Contact Email]'}`,
          `Tier: ${selectedChoiceLabel}`,
          `Notes: ${message || 'Requesting the RAST UC3M Baja SAE sponsorship dossier.'}`,
        ].join('\n');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(
      `[RAST UC3M Sponsor] ${selectedChoiceLabel}${company ? ` — ${company}` : ''}`
    );
    window.location.href = `mailto:${TEAM_META.email}?subject=${subject}&body=${encodeURIComponent(
      buildBriefText()
    )}`;
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildBriefText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div style={{ paddingTop: '66px', position: 'relative', zIndex: 10 }}>
      {/* ========== HERO WITH 3D SHOWROOM ========== */}
      <section
        className="blueprint-grid"
        style={{
          background:
            'radial-gradient(ellipse 60% 70% at 78% 45%, rgba(221, 88, 58, 0.14), transparent 64%), var(--exhaust-deep)',
          color: 'var(--cloud)',
          padding: '28px 0 64px',
        }}
      >
        <div className="wrap">
          <div className="section-label">
            <span className="dot" />
            <span>{isEs ? '03 / PATROCINADORES Y DOSSIER' : '03 / SPONSORS & DOSSIER'}</span>
            <span className="sp" />
            <span>{isEs ? 'BAJA SAE · ESPAÑA' : 'BAJA SAE · SPAIN'}</span>
          </div>

          <div className="sponsor-hero-grid">
            <div>
              <div className="eyebrow">{isEs ? 'Dossier de Patrocinio' : 'Sponsorship Dossier'}</div>
              <KineticReveal triggerOnScroll={false}>
                <h1
                  className="display"
                  style={{
                    fontSize: 'clamp(34px, 4.8vw, 66px)',
                    marginTop: '14px',
                    lineHeight: 1.03,
                    letterSpacing: '-0.03em',
                  }}
                >
                  {isEs ? 'PON TU MARCA' : 'PUT YOUR BRAND'}
                  <br />
                  <span style={{ color: 'var(--sienna)' }}>
                    {isEs ? 'EN LA SALIDA.' : 'ON THE START LINE.'}
                  </span>
                </h1>
              </KineticReveal>

              <p
                style={{
                  marginTop: '18px',
                  fontSize: '16px',
                  lineHeight: 1.6,
                  color: 'rgba(247,242,232,0.78)',
                  maxWidth: '480px',
                }}
              >
                {isEs
                  ? 'Impulsa al primer equipo español y europeo rumbo a Baja SAE. Visibilidad en pista, co-ingeniería real y acceso directo a talento de la UC3M.'
                  : "Power Spain and Europe's first university entry toward Baja SAE. Trackside visibility, real co-engineering and direct access to UC3M talent."}
              </p>

              <div style={{ marginTop: '28px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <a
                  href={`mailto:${TEAM_META.email}?subject=RAST%20UC3M%20Sponsorship%20Dossier`}
                  className="btn primary"
                >
                  <span>{isEs ? 'Solicitar Dossier' : 'Request Dossier'}</span>
                  <span className="arr">→</span>
                </a>
                <a href="#inquiry-form" className="btn ghost">
                  <span>{isEs ? 'Enviar Propuesta' : 'Send Brief'}</span>
                  <span className="arr">→</span>
                </a>
              </div>
            </div>

            {/* CAD Showroom Viewport Frame */}
            <div
              className="cad-corner sponsor-canvas-frame"
              style={{
                position: 'relative',
                border: '1px solid rgba(247,242,232,0.16)',
                background: 'radial-gradient(circle at 50% 55%, rgba(79,77,59,0.28), #0b0901 82%)',
                boxShadow: '0 26px 70px rgba(0, 0, 0, 0.5)',
              }}
            >
              <div
                className="mono"
                style={{
                  position: 'absolute',
                  top: '14px',
                  left: '16px',
                  right: '16px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '9px',
                  color: 'var(--sand)',
                  zIndex: 5,
                  pointerEvents: 'none',
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
                  <span className="live-dot tacha" />
                  <span>RAST-01 // CAD SHOWROOM</span>
                </span>
                <span style={{ color: 'var(--sky)' }}>SOLIDWORKS 1:1</span>
              </div>

              <ShowroomCarCanvas fallbackImage="/images/niva-paddock.jpg" />

              <div
                className="mono"
                style={{
                  position: 'absolute',
                  bottom: '12px',
                  left: '16px',
                  fontSize: '9px',
                  color: 'var(--sky)',
                  zIndex: 5,
                  pointerEvents: 'none',
                  letterSpacing: '0.18em',
                }}
              >
                {isEs ? 'ARRASTRA PARA GIRAR · 360°' : 'DRAG TO ORBIT · 360°'}
              </div>
            </div>
          </div>
        </div>
      </section>

      <BrandTreadStrip variant="sienna" />

      {/* ========== TIERS SPEC MATRIX (CLOUD) ========== */}
      <section style={{ background: 'var(--cloud)', color: 'var(--exhaust)', padding: '78px 0' }}>
        <div className="wrap">
          <div style={{ marginBottom: '34px' }}>
            <div className="eyebrow" style={{ marginBottom: '10px' }}>
              {isEs ? 'Estructura de Colaboración' : 'Partnership Matrix'}
            </div>
            <h2 className="display" style={{ fontSize: 'clamp(28px, 3.8vw, 46px)' }}>
              {isEs ? 'NIVELES DE PATROCINIO' : 'PARTNERSHIP TIERS'}
            </h2>
          </div>

          <div className="tiers-grid">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {SPONSOR_TIERS.map((tier) => {
                const active = tier.id === selectedTierId;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => {
                      setSelectedTierId(tier.id);
                      setTierChoice(tier.id);
                      telemetryAudio.playRelayClick(780);
                    }}
                    className="tier-btn"
                    style={{
                      textAlign: 'left',
                      padding: '22px 24px',
                      border: active ? '1px solid var(--exhaust)' : '1px solid var(--line-dark)',
                      borderLeft: active ? `4px solid ${tier.badgeColor}` : '4px solid transparent',
                      background: active ? 'var(--exhaust)' : 'var(--cloud-dim)',
                      color: active ? 'var(--cloud)' : 'var(--exhaust)',
                      transition: 'all 0.2s var(--ease-race)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '12px',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span
                          style={{
                            width: '12px',
                            height: '12px',
                            borderRadius: '50%',
                            background: tier.badgeColor,
                            boxShadow: active ? `0 0 12px ${tier.badgeColor}` : 'none',
                            flexShrink: 0,
                          }}
                        />
                        <div>
                          <div className="display" style={{ fontSize: 'clamp(16px, 2vw, 19px)', lineHeight: 1.15 }}>
                            {isEs ? tier.tierNameEs : tier.tierName}
                          </div>
                          <div
                            className="mono"
                            style={{
                              fontSize: '9.5px',
                              marginTop: '4px',
                              color: active ? 'var(--sky)' : 'var(--ink-muted)',
                            }}
                          >
                            {isEs ? tier.placementEs : tier.placement}
                          </div>
                        </div>
                      </div>
                      <span
                        className="mono"
                        style={{
                          fontSize: '9.5px',
                          color: active ? 'var(--tacha)' : 'var(--sienna)',
                          fontWeight: 700,
                          flexShrink: 0,
                        }}
                      >
                        {active ? (isEs ? 'ACTIVO' : 'ACTIVE') : isEs ? 'VER →' : 'VIEW →'}
                      </span>
                    </div>
                  </button>
                );
              })}

              {/* Hardware / In-kind callout */}
              <button
                type="button"
                onClick={() => {
                  setTierChoice('hardware');
                  document.getElementById('inquiry-form')?.scrollIntoView({ behavior: 'smooth' });
                }}
                style={{
                  textAlign: 'left',
                  padding: '16px 20px',
                  border: '1px dashed var(--line-dark-strong)',
                  background: 'transparent',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  marginTop: '4px',
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', fontSize: '13.5px', color: '#3b3520' }}>
                  <Wrench size={15} color="var(--sienna)" />
                  <span>
                    {isEs
                      ? '¿Mecanizado, materiales o software CAD? Consulta soporte técnico.'
                      : 'Machining, materials or CAD software? Ask about technical support.'}
                  </span>
                </span>
                <ArrowUpRight size={16} color="var(--sienna)" />
              </button>
            </div>

            {/* Active Tier Showcase Panel */}
            <div
              className="cad-corner"
              style={{
                background: 'var(--exhaust)',
                color: 'var(--cloud)',
                padding: '34px 32px',
                border: '1px solid var(--exhaust)',
                boxShadow: '12px 12px 0 rgba(221, 88, 58, 0.25)',
                minHeight: '280px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTier.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
                      <span
                        style={{
                          width: '10px',
                          height: '10px',
                          borderRadius: '50%',
                          background: activeTier.badgeColor,
                        }}
                      />
                      <span className="display" style={{ fontSize: '22px' }}>
                        {isEs ? activeTier.tierNameEs : activeTier.tierName}
                      </span>
                    </div>
                    <span className="mono" style={{ fontSize: '9.5px', color: 'var(--tacha)' }}>
                      {isEs ? 'DOSSIER 2026' : 'DOSSIER 2026'}
                    </span>
                  </div>

                  <div
                    className="mono"
                    style={{
                      fontSize: '10px',
                      color: 'var(--sky)',
                      marginTop: '14px',
                      paddingBottom: '16px',
                      borderBottom: '1px solid rgba(247,242,232,0.14)',
                    }}
                  >
                    {isEs ? 'UBICACIÓN' : 'PLACEMENT'}:{' '}
                    <span style={{ color: 'var(--cloud)' }}>
                      {isEs ? activeTier.placementEs : activeTier.placement}
                    </span>
                  </div>

                  <ul
                    style={{
                      listStyle: 'none',
                      marginTop: '20px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '14px',
                    }}
                  >
                    {(isEs ? activeTier.perksEs : activeTier.perks).map((perk) => (
                      <li key={perk} style={{ fontSize: '15px', lineHeight: 1.5, display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                        <span
                          style={{
                            width: '18px',
                            height: '18px',
                            display: 'grid',
                            placeItems: 'center',
                            background: 'rgba(221, 88, 58, 0.18)',
                            color: 'var(--sienna)',
                            flexShrink: 0,
                            marginTop: '2px',
                            fontSize: '11px',
                            fontWeight: 700,
                          }}
                        >
                          ▸
                        </span>
                        <span style={{ color: 'rgba(247,242,232,0.9)' }}>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </AnimatePresence>

              <div style={{ marginTop: '28px', paddingTop: '18px', borderTop: '1px solid rgba(247,242,232,0.1)' }}>
                <a href="#inquiry-form" className="btn primary" style={{ width: '100%' }}>
                  <span>
                    {isEs ? `Consultar ${activeTier.tierNameEs}` : `Inquire about ${activeTier.tierName}`}
                  </span>
                  <span className="arr">→</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========== DIRECT BRIEF DISPATCH ========== */}
      <section
        id="inquiry-form"
        className="blueprint-grid"
        style={{ background: 'var(--exhaust)', color: 'var(--cloud)', padding: '78px 0' }}
      >
        <div className="wrap">
          <div className="inquiry-grid">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="eyebrow">{isEs ? 'Contacto Directo' : 'Direct Desk'}</div>
              <h2 className="display" style={{ fontSize: 'clamp(28px, 3.8vw, 46px)', lineHeight: 1.04 }}>
                {isEs ? 'CONECTA CON ' : 'CONNECT WITH '}
                <span style={{ color: 'var(--sienna)' }}>RAST UC3M.</span>
              </h2>
              <p style={{ fontSize: '15px', color: 'var(--sand)', lineHeight: 1.6, maxWidth: '420px', opacity: 0.88 }}>
                {isEs
                  ? 'Envíanos tu propuesta o solicita el dossier completo en PDF. Respondemos directamente desde la dirección del equipo en Leganés.'
                  : 'Send a brief or request our full PDF sponsorship dossier. Inquiries go straight to the team board in Leganés.'}
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '8px' }}>
                <a href={`mailto:${TEAM_META.email}`} className="contact-row">
                  <Mail size={17} color="var(--sienna)" />
                  <span style={{ flex: 1 }}>{TEAM_META.email}</span>
                  <ArrowUpRight size={15} color="var(--sky)" />
                </a>
                <a href={`tel:${TEAM_META.phone.replace(/\s+/g, '')}`} className="contact-row">
                  <Phone size={17} color="var(--tacha)" />
                  <span style={{ flex: 1 }}>{TEAM_META.phone}</span>
                  <ArrowUpRight size={15} color="var(--sky)" />
                </a>
                <div className="contact-row">
                  <MapPin size={17} color="var(--sienna)" />
                  <span>{TEAM_META.address}</span>
                </div>
              </div>
            </div>

            <form
              onSubmit={handleSubmit}
              className="cad-corner"
              style={{
                border: '1px solid rgba(247,242,232,0.18)',
                padding: '28px',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
                background: 'rgba(12, 10, 1, 0.86)',
                boxShadow: '0 24px 60px rgba(0,0,0,0.42)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingBottom: '12px',
                  borderBottom: '1px solid rgba(247,242,232,0.1)',
                }}
              >
                <span className="mono" style={{ fontSize: '10px', color: 'var(--tacha)' }}>
                  {isEs ? '// ENVÍO DE PROPUESTA' : '// SPONSOR BRIEF DISPATCH'}
                </span>
                <span className="mono" style={{ fontSize: '9px', color: 'var(--sky)' }}>
                  MAILTO
                </span>
              </div>

              <label className="form-field">
                <span className="mono form-label">{isEs ? 'Empresa / Institución' : 'Company / Organization'}</span>
                <input
                  type="text"
                  required
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder={isEs ? 'Ej. Acme Engineering' : 'e.g. Acme Engineering'}
                  className="form-input"
                />
              </label>

              <label className="form-field">
                <span className="mono form-label">{isEs ? 'Correo de contacto' : 'Contact Email'}</span>
                <input
                  type="email"
                  required
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="partner@company.com"
                  className="form-input"
                />
              </label>

              <label className="form-field">
                <span className="mono form-label">{isEs ? 'Nivel de interés' : 'Tier of interest'}</span>
                <select
                  value={tierChoice}
                  onChange={(e) => setTierChoice(e.target.value)}
                  className="form-input"
                >
                  <option value="gold" style={{ background: '#141102' }}>
                    {isEs ? 'Principal & Oro' : 'Title & Gold'}
                  </option>
                  <option value="silver" style={{ background: '#141102' }}>
                    {isEs ? 'Técnico & Plata' : 'Technical & Silver'}
                  </option>
                  <option value="bronze" style={{ background: '#141102' }}>
                    {isEs ? 'Colaborador & Bronce' : 'Supporter & Bronze'}
                  </option>
                  <option value="hardware" style={{ background: '#141102' }}>
                    {isEs ? 'Soporte Técnico / Material' : 'Hardware / Material Support'}
                  </option>
                </select>
              </label>

              <label className="form-field">
                <span className="mono form-label">{isEs ? 'Mensaje' : 'Notes'}</span>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={
                    isEs
                      ? 'Cuéntanos cómo te gustaría colaborar o solicita el dossier...'
                      : 'Tell us how you would like to partner or request the dossier...'
                  }
                  className="form-input"
                  style={{ resize: 'vertical' }}
                />
              </label>

              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '4px' }}>
                <button type="submit" className="btn primary" style={{ flex: 1 }}>
                  <Send size={14} />
                  <span>{isEs ? 'Enviar Mensaje' : 'Send Dispatch'}</span>
                </button>
                <button type="button" onClick={handleCopy} className="btn ghost">
                  {copied ? <Check size={14} color="var(--tacha)" /> : <Copy size={14} />}
                  <span>{copied ? (isEs ? 'Copiado' : 'Copied') : isEs ? 'Copiar' : 'Copy'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      <style>{`
        .sponsor-hero-grid,
        .tiers-grid,
        .inquiry-grid {
          display: grid;
          grid-template-columns: 1fr 1.05fr;
          gap: 38px;
          align-items: center;
          margin-top: 32px;
        }
        .tiers-grid,
        .inquiry-grid {
          margin-top: 0;
          align-items: start;
        }
        .tier-btn:hover {
          border-color: var(--exhaust) !important;
        }
        .contact-row {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 15px 18px;
          border: 1px solid rgba(247,242,232,0.14);
          background: rgba(12, 10, 1, 0.55);
          font-family: var(--f-mono);
          font-size: 12.5px;
          overflow-wrap: anywhere;
          transition: border-color 0.18s ease, transform 0.18s var(--ease-race), background 0.18s ease;
        }
        a.contact-row:hover {
          border-color: var(--sienna);
          background: rgba(221, 88, 58, 0.08);
          transform: translateX(3px);
        }
        .form-field {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .form-label {
          font-size: 9.5px;
          color: var(--sand);
          letter-spacing: 0.16em;
        }
        .form-input {
          width: 100%;
          padding: 12px 14px;
          background: rgba(247,242,232,0.04);
          border: 1px solid rgba(247,242,232,0.18);
          color: var(--cloud);
          font-family: var(--f-mono);
          font-size: 12px;
          outline: none;
          transition: border-color 0.18s ease, background 0.18s ease;
        }
        .form-input:focus {
          border-color: var(--sienna);
          background: rgba(247,242,232,0.07);
        }
        @media (max-width: 960px) {
          .sponsor-hero-grid,
          .tiers-grid,
          .inquiry-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
