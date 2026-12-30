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
        background:
          'radial-gradient(ellipse 80% 60% at 15% 0%, rgba(221, 88, 58, 0.11), transparent 60%), var(--exhaust-deep)',
        color: 'var(--cloud)',
      }}
    >
      <BrandTreadStrip variant="olive" />
      <div className="wrap" style={{ paddingTop: '64px', paddingBottom: '36px' }}>
        <div className="footer-grid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <img
              src="/assets/rast-logo.svg"
              alt="RAST UC3M"
              style={{ width: '200px', maxWidth: '100%' }}
            />
            <p
              style={{
                fontSize: '14px',
                color: 'var(--sand)',
                lineHeight: 1.6,
                maxWidth: '340px',
                opacity: 0.86,
              }}
            >
              {isEs
                ? 'Primer equipo universitario español y europeo en competir en Baja SAE. Ingeniería off-road diseñada y fabricada desde cero en la UC3M.'
                : 'First Spanish and European student motorsport team to enter Baja SAE. Off-road engineering designed and built from scratch at UC3M.'}
            </p>
            <div className="mono" style={{ color: 'var(--sienna)', fontSize: '12px', fontWeight: 700, letterSpacing: '0.2em' }}>
              {TEAM_META.slogan}
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '6px' }}>
              {TEAM_META.socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  className="btn ghost"
                  style={{ padding: '8px 13px', fontSize: '10px' }}
                >
                  {s.label} <span className="arr">↗</span>
                </a>
              ))}
            </div>
          </div>

          <div>
            <h5
              className="mono"
              style={{ color: 'var(--tacha)', marginBottom: '16px', fontSize: '10.5px', fontWeight: 600 }}
            >
              {isEs ? 'Sectores' : 'Sectors'}
            </h5>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '11px' }}>
              <li>
                <Link to="/" className="foot-link">
                  <span className="foot-idx">00</span>
                  <span>{isEs ? 'Tramo 3D' : 'Stage'}</span>
                </Link>
              </li>
              <li>
                <Link to="/story" className="foot-link">
                  <span className="foot-idx">01</span>
                  <span>{isEs ? 'Historia · Maroc → Baja' : 'Story · Maroc → Baja'}</span>
                </Link>
              </li>
              <li>
                <Link to="/team" className="foot-link">
                  <span className="foot-idx">02</span>
                  <span>{isEs ? 'Equipo y Áreas' : 'Team & Departments'}</span>
                </Link>
              </li>
              <li>
                <Link to="/sponsors" className="foot-link">
                  <span className="foot-idx">03</span>
                  <span>{isEs ? 'Patrocinadores' : 'Sponsors & Dossier'}</span>
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h5
              className="mono"
              style={{ color: 'var(--tacha)', marginBottom: '16px', fontSize: '10.5px', fontWeight: 600 }}
            >
              {isEs ? 'Colaboraciones' : 'Partnerships'}
            </h5>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '11px' }}>
              <li>
                <Link to="/sponsors" className="foot-link">
                  <span>{isEs ? 'Ser patrocinador' : 'Become a sponsor'}</span>
                </Link>
              </li>
              <li>
                <a
                  href={`mailto:${TEAM_META.email}?subject=RAST%20UC3M%20Sponsorship%20Dossier`}
                  className="foot-link"
                >
                  <span>{isEs ? 'Solicitar dossier' : 'Request dossier'}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${TEAM_META.email}?subject=RAST%20UC3M%20Press%20Kit`}
                  className="foot-link"
                >
                  <span>{isEs ? 'Kit de prensa' : 'Press kit'}</span>
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h5
              className="mono"
              style={{ color: 'var(--tacha)', marginBottom: '16px', fontSize: '10.5px', fontWeight: 600 }}
            >
              {isEs ? 'Taller' : 'Workshop'}
            </h5>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <li style={{ fontSize: '14px', color: 'var(--sand)' }}>Av. Universidad 30</li>
              <li style={{ fontSize: '14px', color: 'var(--sand)' }}>Leganés 28911 · Madrid · ES</li>
              <li className="mono" style={{ fontSize: '10px', color: 'var(--sky)', paddingTop: '2px' }}>
                {TEAM_META.coordinates}
              </li>
              <li style={{ paddingTop: '4px' }}>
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
            marginTop: '52px',
            paddingTop: '22px',
            borderTop: '1px solid rgba(247, 242, 232, 0.1)',
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
            fontFamily: 'var(--f-mono)',
            fontSize: '10px',
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
            color: 'rgba(146, 166, 167, 0.85)',
          }}
        >
          <div>© RAST UC3M · EST {TEAM_META.founded}</div>
          <div>{isEs ? 'Diseñado en Leganés · Probado en tierra' : 'Built in Leganés · Raced on gravel'}</div>
          <div>2020 Lada Niva → 2022 Maroc → Baja SAE</div>
        </div>
      </div>
      <style>{`
        .footer-grid {
          display: grid;
          grid-template-columns: minmax(260px, 1.45fr) repeat(3, minmax(150px, 1fr));
          gap: 42px;
        }
        @media (max-width: 960px) {
          .footer-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 32px;
          }
        }
        @media (max-width: 560px) {
          .footer-grid {
            grid-template-columns: 1fr;
            gap: 28px;
          }
        }
        .foot-link {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          font-size: 14px;
          color: var(--cloud);
          opacity: 0.78;
          transition: opacity 0.18s ease, color 0.18s ease, transform 0.18s var(--ease-race);
        }
        .foot-link:hover {
          opacity: 1;
          color: var(--sienna);
          transform: translateX(3px);
        }
        .foot-idx {
          font-family: var(--f-mono);
          font-size: 10px;
          color: var(--sienna);
          letter-spacing: 0.1em;
        }
      `}</style>
    </footer>
  );
}
