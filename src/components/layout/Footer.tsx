import { Link } from 'react-router-dom';
import { TEAM_META } from '../../data/rastData';
import { BrandTreadStrip } from '../ui/BrandTreadStrip';
import { useLanguage } from '../../i18n/LanguageContext';

export function Footer() {
  const { lang } = useLanguage();
  const isEs = lang === 'es';

  return (
    <footer
      style={{
        position: 'relative',
        zIndex: 10,
        backgroundColor: '#191502',
        color: 'var(--cloud)',
      }}
    >
      <BrandTreadStrip variant="olive" />
      <div className="wrap" style={{ paddingTop: '56px', paddingBottom: '34px' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: '36px',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <img
              src="/assets/rast-logo.svg"
              alt="RAST UC3M"
              style={{ width: '215px', maxWidth: '100%' }}
            />
            <p
              className="mono"
              style={{
                fontSize: '11px',
                letterSpacing: '0.18em',
                color: 'var(--sky)',
                lineHeight: 1.6,
              }}
            >
              {TEAM_META.fullTitle} · EST {TEAM_META.founded}
            </p>
            <div className="mono" style={{ color: 'var(--sienna)', fontSize: '13px', fontWeight: 600 }}>
              {TEAM_META.slogan}
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '4px' }}>
              {TEAM_META.socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  className="btn ghost"
                  style={{ padding: '9px 13px', fontSize: '10px' }}
                >
                  {s.label} →
                </a>
              ))}
            </div>
          </div>

          <div>
            <h5
              className="mono"
              style={{ color: 'var(--sienna)', marginBottom: '16px', fontSize: '11px', fontWeight: 600 }}
            >
              {isEs ? 'Sectores' : 'Sectors'}
            </h5>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <li>
                <Link to="/" className="foot-link">
                  {isEs ? '00 · Tramo 3D' : '00 · Stage'}
                </Link>
              </li>
              <li>
                <Link to="/story" className="foot-link">
                  {isEs ? '01 · Historia & Maroc → Baja SAE' : '01 · Story & Maroc → Baja SAE'}
                </Link>
              </li>
              <li>
                <Link to="/team" className="foot-link">
                  {isEs ? '02 · Equipo y Áreas' : '02 · Team & Departments'}
                </Link>
              </li>
              <li>
                <Link to="/sponsors" className="foot-link">
                  {isEs ? '03 · Patrocinadores y Dossier' : '03 · Sponsors & Dossier'}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h5
              className="mono"
              style={{ color: 'var(--sienna)', marginBottom: '16px', fontSize: '11px', fontWeight: 600 }}
            >
              {isEs ? 'Colaboraciones' : 'Partnerships'}
            </h5>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <li>
                <Link to="/sponsors" className="foot-link">
                  {isEs ? 'Ser patrocinador' : 'Become a sponsor'}
                </Link>
              </li>
              <li>
                <a
                  href={`mailto:${TEAM_META.email}?subject=RAST%20UC3M%20Sponsorship%20Dossier`}
                  className="foot-link"
                >
                  {isEs ? 'Solicitar dossier de patrocinio' : 'Request sponsorship dossier'}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${TEAM_META.email}?subject=RAST%20UC3M%20Press%20Kit`}
                  className="foot-link"
                >
                  {isEs ? 'Kit de prensa' : 'Press kit'}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h5
              className="mono"
              style={{ color: 'var(--sienna)', marginBottom: '16px', fontSize: '11px', fontWeight: 600 }}
            >
              {isEs ? 'Taller' : 'Workshop'}
            </h5>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <li style={{ fontSize: '14px', color: 'var(--sand)' }}>Av. Universidad 30</li>
              <li style={{ fontSize: '14px', color: 'var(--sand)' }}>Leganés 28911 · Madrid · ES</li>
              <li className="mono" style={{ fontSize: '11px', color: 'var(--sky)' }}>
                {TEAM_META.coordinates}
              </li>
              <li>
                <a href={`mailto:${TEAM_META.email}`} className="foot-link">
                  {TEAM_META.email}
                </a>
              </li>
              <li>
                <a href={`tel:${TEAM_META.phone.replace(/\s+/g, '')}`} className="foot-link">
                  {TEAM_META.phone}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div
          style={{
            marginTop: '48px',
            paddingTop: '22px',
            borderTop: '1px solid rgba(247, 242, 232, 0.14)',
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '14px',
            fontFamily: 'var(--f-mono)',
            fontSize: '11px',
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
            color: 'var(--sky)',
          }}
        >
          <div>© RAST UC3M · Rally Student Team</div>
          <div>{isEs ? 'Diseñado en Leganés · Probado en tierra' : 'Built in Leganés · Raced on gravel'}</div>
          <div>2020 Lada Niva → 2022 Maroc → Baja SAE</div>
        </div>
      </div>
      <style>{`
        .foot-link {
          font-size: 14px;
          color: var(--cloud);
          opacity: 0.78;
          transition: opacity 0.2s ease, color 0.2s ease;
        }
        .foot-link:hover {
          opacity: 1;
          color: var(--sienna);
        }
      `}</style>
    </footer>
  );
}
