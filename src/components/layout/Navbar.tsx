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
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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
        background: scrolled ? 'rgba(25, 21, 2, 0.94)' : 'rgba(25, 21, 2, 0.72)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        borderBottom: scrolled
          ? '1px solid var(--sienna)'
          : '1px solid rgba(247, 242, 232, 0.14)',
        transition: 'background 0.2s ease, border-color 0.2s ease',
      }}
    >
      <div
        className="wrap"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '20px',
          height: '64px',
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
              color: 'var(--tacha)',
              borderLeft: '1px solid rgba(247,242,232,0.2)',
              paddingLeft: '12px',
              letterSpacing: '0.18em',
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
              gap: '6px',
              listStyle: 'none',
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
                    style={{
                      fontFamily: 'var(--f-mono)',
                      fontSize: '11px',
                      fontWeight: 500,
                      letterSpacing: '0.18em',
                      textTransform: 'uppercase',
                      padding: '10px 14px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '7px',
                      color: isActive ? 'var(--cloud)' : 'rgba(247, 242, 232, 0.65)',
                      position: 'relative',
                    }}
                  >
                    <span style={{ color: isActive ? 'var(--tacha)' : 'var(--sienna)' }}>
                      {item.num}
                    </span>
                    <span>{item.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-bar"
                        transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                        style={{
                          position: 'absolute',
                          left: '14px',
                          right: '14px',
                          bottom: '2px',
                          height: '2px',
                          background: 'var(--sienna)',
                        }}
                      />
                    )}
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
              border: '1px solid rgba(247,242,232,0.24)',
              background: 'rgba(25,21,2,0.85)',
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
                color: lang === 'es' ? 'var(--exhaust)' : 'var(--cloud)',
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
                borderLeft: '1px solid rgba(247,242,232,0.18)',
                background: lang === 'en' ? 'var(--sienna)' : 'transparent',
                color: lang === 'en' ? 'var(--exhaust)' : 'var(--cloud)',
              }}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            onClick={handleToggleAudio}
            aria-label={audioOn ? (lang === 'es' ? 'Silenciar SFX' : 'Mute SFX') : lang === 'es' ? 'Activar SFX' : 'Enable SFX'}
            className="mono nav-hide-sm"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '10px',
              padding: '7px 11px',
              whiteSpace: 'nowrap',
              border: audioOn
                ? '1px solid var(--tacha)'
                : '1px solid rgba(247,242,232,0.2)',
              color: audioOn ? 'var(--tacha)' : 'var(--sky)',
              background: audioOn ? 'rgba(203,214,101,0.1)' : 'transparent',
            }}
          >
            {audioOn ? <Volume2 size={13} /> : <VolumeX size={13} />}
            <span>{audioOn ? 'SFX ON' : 'SFX OFF'}</span>
          </button>

          <Link
            to="/sponsors"
            onClick={() => telemetryAudio.playRelayClick(880)}
            className="btn primary nav-cta-desktop"
            style={{ padding: '9px 15px', fontSize: '10.5px' }}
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
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            style={{
              overflow: 'hidden',
              background: 'var(--exhaust)',
              borderTop: '1px solid rgba(247,242,232,0.14)',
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
                        padding: '14px 4px',
                        borderBottom: '1px solid rgba(247,242,232,0.1)',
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
                  marginTop: '16px',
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
        @media (max-width: 920px) {
          .nav-desktop, .nav-cta-desktop, .nav-hide-sm { display: none !important; }
          .nav-mobile-btn { display: grid !important; }
        }
      `}</style>
    </header>
  );
}
