import { useLanguage } from '../../i18n/LanguageContext';

/** Segmented motorsport timing strip */
export function PaceMarquee() {
  const { lang } = useLanguage();
  const cells =
    lang === 'es'
      ? [
          { code: '01', label: '2020 · LADA NIVA', accent: 'var(--sienna)' },
          { code: '02', label: '2022 · MAROC XVIII', accent: 'var(--tacha)' },
          { code: '03', label: '2023 · BAJA SAE USA', accent: 'var(--sienna)' },
          { code: '04', label: '28 MIEMBROS · UC3M', accent: 'var(--sky)' },
        ]
      : [
          { code: '01', label: '2020 · LADA NIVA', accent: 'var(--sienna)' },
          { code: '02', label: '2022 · MAROC XVIII', accent: 'var(--tacha)' },
          { code: '03', label: '2023 · BAJA SAE USA', accent: 'var(--sienna)' },
          { code: '04', label: '28 MEMBERS · UC3M', accent: 'var(--sky)' },
        ];

  return (
    <div
      style={{
        background: 'var(--exhaust-deep)',
        borderBottom: '1px solid rgba(247,242,232,0.12)',
      }}
    >
      <div
        className="wrap"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
        }}
      >
        {cells.map((cell, i) => (
          <div
            key={cell.code}
            className="mono"
            style={{
              padding: '15px 18px',
              fontSize: '10.5px',
              letterSpacing: '0.18em',
              color: 'var(--cloud)',
              borderLeft: i > 0 ? '1px solid rgba(247,242,232,0.08)' : 'none',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            <span style={{ color: cell.accent, fontWeight: 700 }}>{cell.code}</span>
            <span style={{ opacity: 0.88 }}>{cell.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
