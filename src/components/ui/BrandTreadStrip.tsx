import { useLanguage } from '../../i18n/LanguageContext';

interface BrandTreadStripProps {
  variant?: 'sienna' | 'olive' | 'sky';
}

/** Architectural mechanical tread-chevron band matching RAST UC3M Brand Guidelines */
export function BrandTreadStrip({ variant = 'sienna' }: BrandTreadStripProps) {
  const palette =
    variant === 'olive'
      ? { bg: '#28261a', fg: '#F7F2E8', teeth: '#DD583A', border: 'rgba(247,242,232,0.12)' }
      : variant === 'sky'
      ? { bg: '#92A6A7', fg: '#141102', teeth: '#141102', border: 'rgba(20,17,2,0.3)' }
      : { bg: '#DD583A', fg: '#141102', teeth: '#141102', border: '#141102' };

  return (
    <div
      aria-hidden="true"
      style={{
        background: palette.bg,
        borderTop: `1px solid ${palette.border}`,
        borderBottom: `1px solid ${palette.border}`,
        userSelect: 'none',
      }}
    >
      <div
        className="wrap"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '18px',
          paddingTop: '9px',
          paddingBottom: '9px',
        }}
      >
        <span
          className="display"
          style={{ fontSize: '11.5px', letterSpacing: '0.16em', color: palette.fg, lineHeight: 1 }}
        >
          RAST UC3M
        </span>
        <div
          style={{
            flex: 1,
            height: '8px',
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='22' height='8' viewBox='0 0 22 8'%3E%3Cpolygon points='0,8 5.5,0 11,0 5.5,8' fill='${encodeURIComponent(
              palette.teeth
            )}'/%3E%3Cpolygon points='11,8 16.5,0 22,0 16.5,8' fill='${encodeURIComponent(
              palette.teeth
            )}'/%3E%3C/svg%3E")`,
            backgroundRepeat: 'repeat-x',
            opacity: variant === 'olive' ? 0.55 : 0.72,
          }}
        />
        <span
          className="mono"
          style={{ fontSize: '9.5px', letterSpacing: '0.2em', color: palette.fg, fontWeight: 600 }}
        >
          MMXX · BAJA SAE
        </span>
      </div>
    </div>
  );
}

/** Refined Official RAST UC3M Horizontal Wordmark Plate */
export function BrandWordmarkPlate() {
  const { lang } = useLanguage();
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '10px',
        border: '1px solid rgba(247, 242, 232, 0.22)',
        background: 'rgba(16, 13, 2, 0.68)',
        backdropFilter: 'blur(8px)',
        padding: '6px 12px 6px 8px',
        width: 'fit-content',
      }}
    >
      <span
        style={{
          width: '6px',
          height: '6px',
          borderRadius: '50%',
          background: 'var(--tacha)',
          boxShadow: '0 0 8px var(--tacha-glow)',
        }}
      />
      <span
        className="mono"
        style={{
          fontSize: '10px',
          letterSpacing: '0.2em',
          color: 'var(--cloud)',
          fontWeight: 600,
        }}
      >
        {lang === 'es' ? 'BAJA SAE · PRIMERO EN ESPAÑA' : 'BAJA SAE · FIRST IN SPAIN'}
      </span>
    </div>
  );
}
