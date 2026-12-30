import { useState, useEffect } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Volume2, VolumeX } from 'lucide-react';
import { TEAM_META } from '../../data/rastData';
import { telemetryAudio } from '../../utils/telemetryFx';
import { useLanguage } from '../../i18n/LanguageContext';

export function Navbar() {
  const { lang, setLang } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);
  const [audioOn, setAudioOn] = useState(telemetryAudio.enabled);
  const location = useLocation();

  const navItems =
    lang === 'es'
      ? [
          { to: '/', num: '00', label: 'Tramo' },
          { to: '/story', num: '01', label: 'Historia' },
          { to: '/team', num: '02', label: 'Equipo' },
          { to: '/sponsors', num: '03', label: 'Patrocinadores' },
        ]
      : [
          { to: '/', num: '00', label: 'Stage' },
          { to: '/story', num: '01', label: 'Story' },
          { to: '/team', num: '02', label: 'Team' },
          { to: '/sponsors', num: '03', label: 'Sponsors' },
        ];

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 20);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrollPct(max > 0 ? Math.min(1, Math.max(0, y / max)) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [location.pathname]);

  const handleToggleAudio = () => {
    const next = telemetryAudio.toggle();
    setAudioOn(next);
  };

  return (
    <header
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 60,
        background: scrolled ? 'rgba(16, 13, 2, 0.92)' : 'rgba(16, 13, 2, 0.56)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderBottom: scrolled
          ? '1px solid rgba(247, 242, 232, 0.16)'
          : '1px solid rgba(247, 242, 232, 0.08)',
        transition: 'background 0.24s ease, border-color 0.24s ease',
      }}
    >
      {/* Subtle scroll progress hairline */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: 0,
          bottom: '-1px',
          height: '2px',
          width: `${(scrollPct * 100).toFixed(2)}%`,
          background: 'linear-gradient(90deg, var(--sienna), var(--tacha))',
          transition: 'width 0.08s linear',
          pointerEvents: 'none',
        }}
      />

      <div
        className="wrap"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          height: '66px',
        }}
      >
        <Link
          to="/"
          onClick={() => telemetryAudio.playRelayClick(820)}
          aria-label="RAST UC3M home"
          style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}
        >
          <img
            src="/assets/rast-logo.svg"
            alt="RAST UC3M"
            style={{ height: '30px', width: 'auto' }}
          />
          <span
            className="mono nav-hide-sm"
            style={{
              fontSize: '9.5px',
              color: 'var(--sand)',
              borderLeft: '1px solid rgba(247,242,232,0.18)',
              paddingLeft: '12px',
              letterSpacing: '0.2em',
              opacity: 0.85,
            }}
          >
            BAJA SAE · UC3M
          </span>
        </Link>

        <nav className="nav-desktop" aria-label="Main navigation">
          <ul
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              listStyle: 'none',
              padding: '4px',
              background: 'rgba(247, 242, 232, 0.03)',
              border: '1px solid rgba(247, 242, 232, 0.08)',
            }}
          >
            {navItems.map((item) => {
              const isActive =
                item.to === '/'
                  ? location.pathname === '/'
                  : location.pathname.startsWith(item.to);
              return (
                <li key={item.to} style={{ position: 'relative' }}>
                  <NavLink
                    to={item.to}
                    onClick={() => telemetryAudio.playRelayClick(700)}
                    className="nav-link-item"
                    style={{
                      fontFamily: 'var(--f-mono)',
                      fontSize: '10.5px',
                      fontWeight: isActive ? 600 : 500,
                      letterSpacing: '0.16em',
                      textTransform: 'uppercase',
                      padding: '8px 14px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '7px',
                      color: isActive ? 'var(--cloud)' : 'rgba(247, 242, 232, 0.62)',
                      position: 'relative',
                      zIndex: 1,
                      transition: 'color 0.18s ease',
                    }}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-pill"
                        transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                        style={{
                          position: 'absolute',
                          inset: 0,
                          background: 'rgba(221, 88, 58, 0.16)',
                          borderBottom: '2px solid var(--sienna)',
                          zIndex: -1,
                        }}
                      />
                    )}
                    <span style={{ color: isActive ? 'var(--tacha)' : 'var(--sienna)', fontSize: '9.5px' }}>
                      {item.num}
                    </span>
                    <span>{item.label}</span>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div
            role="group"
            aria-label={lang === 'es' ? 'Selector de idioma' : 'Language selector'}
            style={{
              display: 'inline-flex',
              border: '1px solid rgba(247,242,232,0.2)',
              background: 'rgba(12,10,1,0.7)',
            }}
          >
            <button
              type="button"
              onClick={() => {
                telemetryAudio.playRelayClick(740);
                setLang('es');
              }}
              className="mono"
              aria-pressed={lang === 'es'}
              style={{
                padding: '6px 9px',
                fontSize: '10px',
                fontWeight: 700,
                background: lang === 'es' ? 'var(--sienna)' : 'transparent',
                color: lang === 'es' ? 'var(--exhaust-deep)' : 'var(--sand)',
                transition: 'background 0.16s ease, color 0.16s ease',
              }}
            >
              ES
            </button>
            <button
              type="button"
              onClick={() => {
                telemetryAudio.playRelayClick(780);
                setLang('en');
              }}
              className="mono"
              aria-pressed={lang === 'en'}
              style={{
                padding: '6px 9px',
                fontSize: '10px',
                fontWeight: 700,
                borderLeft: '1px solid rgba(247,242,232,0.16)',
                background: lang === 'en' ? 'var(--sienna)' : 'transparent',
                color: lang === 'en' ? 'var(--exhaust-deep)' : 'var(--sand)',
                transition: 'background 0.16s ease, color 0.16s ease',
              }}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            onClick={handleToggleAudio}
            aria-label={audioOn ? (lang === 'es' ? 'Silenciar SFX' : 'Mute SFX') : lang === 'es' ? 'Activar SFX' : 'Enable SFX'}
            title={audioOn ? 'SFX ON' : 'SFX OFF'}
            className="mono nav-hide-sm"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '34px',
              height: '32px',
              border: audioOn
                ? '1px solid var(--tacha)'
                : '1px solid rgba(247,242,232,0.18)',
              color: audioOn ? 'var(--tacha)' : 'var(--sky)',
              background: audioOn ? 'rgba(203,214,101,0.12)' : 'rgba(12,10,1,0.5)',
              transition: 'border-color 0.16s ease, color 0.16s ease, background 0.16s ease',
            }}
          >
            {audioOn ? <Volume2 size={14} /> : <VolumeX size={14} />}
          </button>

          <Link
            to="/sponsors"
            onClick={() => telemetryAudio.playRelayClick(880)}
            className="btn primary nav-cta-desktop"
            style={{ padding: '9px 15px', fontSize: '10px' }}
          >
            <span>{lang === 'es' ? 'Patrocinar' : 'Sponsor'}</span>
            <span className="arr">→</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="nav-mobile-btn"
            aria-label={mobileOpen ? (lang === 'es' ? 'Cerrar menú' : 'Close navigation menu') : lang === 'es' ? 'Abrir menú' : 'Open navigation menu'}
            style={{
              width: '38px',
              height: '38px',
              display: 'none',
              placeItems: 'center',
              border: '1px solid rgba(247,242,232,0.24)',
              color: 'var(--cloud)',
              background: 'rgba(12,10,1,0.5)',
            }}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            style={{
              overflow: 'hidden',
              background: 'rgba(14, 11, 2, 0.98)',
              borderTop: '1px solid rgba(247,242,232,0.12)',
              borderBottom: '2px solid var(--sienna)',
            }}
          >
            <div className="wrap" style={{ padding: '18px 18px 26px' }}>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column' }}>
                {navItems.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      style={({ isActive }) => ({
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '15px 4px',
                        borderBottom: '1px solid rgba(247,242,232,0.08)',
                        fontFamily: 'var(--f-display)',
                        fontSize: '16px',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        color: isActive ? 'var(--sienna)' : 'var(--cloud)',
                      })}
                    >
                      <span>{item.label}</span>
                      <span className="mono" style={{ color: 'var(--sky)', fontSize: '11px' }}>
                        {item.num}
                      </span>
                    </NavLink>
                  </li>
                ))}
              </ul>
              <div
                style={{
                  marginTop: '18px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '12px',
                  flexWrap: 'wrap',
                }}
              >
                <span className="mono" style={{ fontSize: '10px', color: 'var(--sand)' }}>
                  {TEAM_META.email}
                </span>
                <Link to="/sponsors" className="btn primary" style={{ padding: '10px 16px' }}>
                  {lang === 'es' ? 'Patrocínanos →' : 'Sponsor Us →'}
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .nav-link-item:hover {
          color: var(--cloud) !important;
        }
        @media (max-width: 960px) {
          .nav-desktop, .nav-cta-desktop, .nav-hide-sm { display: none !important; }
          .nav-mobile-btn { display: grid !important; }
        }
      `}</style>
    </header>
  );
}
