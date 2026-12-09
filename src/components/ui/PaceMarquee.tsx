import { useLanguage } from '../../i18n/LanguageContext';

/** Clean static segmented motorsport timing bar (replaces repetitive scrolling marquee) */
export function PaceMarquee() {
  const { lang } = useLanguage();
  const cells =
    lang === 'es'
      ? [
          { code: '01', label: '2020 · LADA NIVA' },
          { code: '02', label: '2022 · MAROC XVIII' },
          { code: '03', label: '2023 · BAJA SAE' },
          { code: '04', label: '20+ INGENIEROS UC3M' },
        ]
      : [
          { code: '01', label: '2020 · LADA NIVA' },
          { code: '02', label: '2022 · MAROC XVIII' },
          { code: '03', label: '2023 · BAJA SAE' },
          { code: '04', label: '20+ UC3M ENGINEERS' },
        ];

  return (
    <div
      style={{
        background: 'var(--exhaust)',
        borderBottom: '1px solid rgba(247,242,232,0.16)',
      }}
    >
      <div
        className="wrap"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
        }}
      >
        {cells.map((cell) => (
          <div
            key={cell.code}
            className="mono"
            style={{
              padding: '13px 14px',
              fontSize: '10.5px',
              letterSpacing: '0.18em',
              color: 'var(--sand)',
              borderRight: '1px solid rgba(247,242,232,0.1)',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            <span style={{ color: 'var(--sienna)', fontWeight: 700 }}>{cell.code}</span>
            <span>{cell.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
