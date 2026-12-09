import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '../../i18n/LanguageContext';

export function SectorTransition() {
  const location = useLocation();
  const { lang } = useLanguage();
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    setFlash(true);
    const t = setTimeout(() => setFlash(false), 420);
    return () => clearTimeout(t);
  }, [location.pathname]);

  const routeLabels: Record<string, string> =
    lang === 'es'
      ? {
          '/': 'SECTOR 00 // TRAMO 3D',
          '/story': 'SECTOR 01 // MAROC → BAJA SAE',
          '/team': 'SECTOR 02 // EQUIPO Y ÁREAS',
          '/sponsors': 'SECTOR 03 // PATROCINADORES',
        }
      : {
          '/': 'SECTOR 00 // STAGE',
          '/story': 'SECTOR 01 // MAROC → BAJA SAE',
          '/team': 'SECTOR 02 // TEAM & DEPARTMENTS',
          '/sponsors': 'SECTOR 03 // SPONSORS',
        };

  const label = routeLabels[location.pathname] || 'RAST UC3M';

  return (
    <AnimatePresence>
      {flash && (
        <motion.div
          key={location.pathname}
          initial={{ scaleX: 0, opacity: 1 }}
          animate={{ scaleX: 1, opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
          style={{
            position: 'fixed',
            top: '64px',
            left: 0,
            right: 0,
            height: '3px',
            background: 'linear-gradient(90deg, var(--sienna), var(--tacha), var(--sienna))',
            transformOrigin: 'left center',
            zIndex: 70,
            pointerEvents: 'none',
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'absolute',
              top: '10px',
              right: '24px',
              background: 'var(--exhaust)',
              border: '1px solid var(--sienna)',
              color: 'var(--cloud)',
              padding: '4px 10px',
              fontFamily: 'var(--f-mono)',
              fontSize: '10px',
              letterSpacing: '0.18em',
            }}
          >
            {label}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
