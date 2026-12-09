import { useState, type FormEvent } from 'react';
import { Check, Copy, Mail, MapPin, Phone, Send } from 'lucide-react';
import { ShowroomCarCanvas } from '../components/three/ShowroomCarCanvas';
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
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div style={{ paddingTop: '64px', position: 'relative', zIndex: 10 }}>
      {/* ========== HERO WITH 3D KINETIC RINGS (EXHAUST) ========== */}
      <section
        style={{
          background: 'var(--exhaust)',
          color: 'var(--cloud)',
          padding: '28px 0 56px',
          borderBottom: '2px solid var(--sienna)',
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
                    fontSize: 'clamp(34px, 5.4vw, 72px)',
                    marginTop: '14px',
                    lineHeight: 0.9,
                  }}
                >
                  {isEs ? 'PON TU MARCA' : 'PUT YOUR BRAND'}
                  <br />
                  <span style={{ color: 'var(--sienna)' }}>
                    {isEs ? 'EN LA SALIDA.' : 'ON THE START LINE.'}
                  </span>
                </h1>
              </KineticReveal>
              <div style={{ marginTop: '26px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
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

            <div
              className="cad-corner sponsor-canvas-frame"
              style={{
                border: '1px solid rgba(247,242,232,0.16)',
                background: 'radial-gradient(circle at 50% 50%, rgba(79,77,59,0.22), #0f0c01 82%)',
              }}
            >
              <ShowroomCarCanvas fallbackImage="/images/niva-paddock.jpg" />
            </div>
          </div>
        </div>
      </section>

      {/* ========== TIERS SPEC MATRIX (CLOUD) ========== */}
      <section style={{ background: 'var(--cloud)', color: 'var(--exhaust)', padding: '68px 0' }}>
        <div className="wrap">
          <h2 className="display" style={{ fontSize: 'clamp(28px, 4vw, 48px)', marginBottom: '26px' }}>
            {isEs ? 'NIVELES DE PATROCINIO' : 'PARTNERSHIP TIERS'}
          </h2>

          <div className="tiers-grid">
            <div style={{ display: 'flex', flexDirection: 'column' }}>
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
                    style={{
                      textAlign: 'left',
                      padding: '20px',
                      border: '1px solid var(--exhaust)',
                      marginBottom: '-1px',
                      background: active ? 'var(--exhaust)' : 'transparent',
                      color: active ? 'var(--cloud)' : 'var(--exhaust)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '10px',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span
                          style={{
                            width: '10px',
                            height: '10px',
                            borderRadius: '50%',
                            background: tier.badgeColor,
                          }}
                        />
                        <span className="display" style={{ fontSize: 'clamp(16px, 2.6vw, 20px)' }}>
                          {isEs ? tier.tierNameEs : tier.tierName}
                        </span>
                      </div>
                      <span
                        className="mono"
                        style={{
                          fontSize: '10px',
                          color: active ? 'var(--tacha)' : 'var(--sienna)',
                        }}
                      >
                        {active ? (isEs ? 'ACTIVO' : 'SELECTED') : isEs ? 'VER →' : 'SELECT →'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div
              className="stamp-shadow-sienna"
              style={{
                background: 'var(--olive)',
                color: 'var(--cloud)',
                padding: '28px',
                border: '2px solid var(--exhaust)',
              }}
            >
              <div className="mono" style={{ fontSize: '10.5px', color: 'var(--tacha)' }}>
                // {isEs ? 'UBICACIÓN' : 'PLACEMENT'}: {isEs ? activeTier.placementEs : activeTier.placement}
              </div>
              <ul
                style={{
                  listStyle: 'none',
                  marginTop: '18px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                }}
              >
                {(isEs ? activeTier.perksEs : activeTier.perks).map((perk) => (
                  <li key={perk} style={{ fontSize: '15px', display: 'flex', gap: '10px' }}>
                    <span style={{ color: 'var(--sienna)' }}>▸</span>
                    <span>{perk}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ========== DIRECT BRIEF DISPATCH (EXHAUST) ========== */}
      <section
        id="inquiry-form"
        style={{ background: 'var(--exhaust)', color: 'var(--cloud)', padding: '68px 0' }}
      >
        <div className="wrap">
          <div className="inquiry-grid">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="eyebrow">{isEs ? 'Contacto Directo' : 'Direct Desk'}</div>
              <h2 className="display" style={{ fontSize: 'clamp(28px, 4vw, 48px)' }}>
                {isEs ? 'CONECTA CON ' : 'CONNECT WITH '}
                <span style={{ color: 'var(--sienna)' }}>RAST UC3M.</span>
              </h2>

              <a href={`mailto:${TEAM_META.email}`} className="contact-row">
                <Mail size={17} color="var(--sienna)" />
                <span>{TEAM_META.email}</span>
              </a>
              <a href={`tel:${TEAM_META.phone.replace(/\s+/g, '')}`} className="contact-row">
                <Phone size={17} color="var(--tacha)" />
                <span>{TEAM_META.phone}</span>
              </a>
              <div className="contact-row">
                <MapPin size={17} color="var(--sienna)" />
                <span>{TEAM_META.address}</span>
              </div>
            </div>

            <form
              onSubmit={handleSubmit}
              className="cad-corner"
              style={{
                border: '1px solid rgba(247,242,232,0.22)',
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
                background: '#110e02',
              }}
            >
              <div className="mono" style={{ fontSize: '10.5px', color: 'var(--tacha)' }}>
                {isEs ? '// ENVÍO DE PROPUESTA' : '// SPONSOR BRIEF DISPATCH'}
              </div>
              <input
                type="text"
                required
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder={isEs ? 'Empresa / Institución' : 'Company / Organization'}
                style={inputStyle}
              />
              <input
                type="email"
                required
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder={isEs ? 'Correo de contacto' : 'Contact Email'}
                style={inputStyle}
              />
              <select
                value={tierChoice}
                onChange={(e) => setTierChoice(e.target.value)}
                style={inputStyle}
              >
                <option value="gold">{isEs ? 'Principal & Oro' : 'Title & Gold'}</option>
                <option value="silver">{isEs ? 'Técnico & Plata' : 'Technical & Silver'}</option>
                <option value="bronze">{isEs ? 'Colaborador & Bronce' : 'Supporter & Bronze'}</option>
                <option value="hardware">
                  {isEs ? 'Soporte Técnico / Material' : 'Hardware / Material Support'}
                </option>
              </select>
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={isEs ? 'Notas o solicitud del dossier...' : 'Notes or dossier request...'}
                style={{ ...inputStyle, resize: 'vertical' }}
              />
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button type="submit" className="btn primary" style={{ flex: 1 }}>
                  <Send size={14} />
                  <span>{isEs ? 'Enviar Mensaje' : 'Send Dispatch'}</span>
                </button>
                <button type="button" onClick={handleCopy} className="btn ghost">
                  {copied ? <Check size={14} /> : <Copy size={14} />}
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
          gap: 32px;
          align-items: center;
          margin-top: 28px;
        }
        .tiers-grid,
        .inquiry-grid {
          margin-top: 0;
          align-items: start;
        }
        .contact-row {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 15px 18px;
          border: 1px solid rgba(247,242,232,0.16);
          font-family: var(--f-mono);
          font-size: 13px;
          overflow-wrap: anywhere;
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

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '12px 14px',
  background: 'rgba(247,242,232,0.04)',
  border: '1px solid rgba(247,242,232,0.2)',
  color: 'var(--cloud)',
  fontFamily: 'var(--f-mono)',
  fontSize: '12px',
  outline: 'none',
};
