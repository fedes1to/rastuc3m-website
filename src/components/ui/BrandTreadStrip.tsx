interface BrandTreadStripProps {
  variant?: 'sienna' | 'olive' | 'sky';
}

/** Static architectural mechanical tread-chevron band matching RAST UC3M Brand Guidelines */
export function BrandTreadStrip({ variant = 'sienna' }: BrandTreadStripProps) {
  const palette =
    variant === 'olive'
      ? { bg: '#4F4D3B', fg: '#F7F2E8', teeth: '#191502' }
      : variant === 'sky'
      ? { bg: '#92A6A7', fg: '#191502', teeth: '#F7F2E8' }
      : { bg: '#DD583A', fg: '#191502', teeth: '#191502' };

  return (
    <div
      aria-hidden="true"
      style={{
        background: palette.bg,
        borderTop: '2px solid var(--exhaust)',
        borderBottom: '2px solid var(--exhaust)',
        userSelect: 'none',
      }}
    >
      <div
        className="wrap"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          paddingTop: '8px',
          paddingBottom: '8px',
        }}
      >
        <span
          className="display"
          style={{ fontSize: '12px', letterSpacing: '0.14em', color: palette.fg }}
        >
          RAST UC3M
        </span>
        <div
          style={{
            flex: 1,
            height: '10px',
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='10' viewBox='0 0 24 10'%3E%3Cpolygon points='0,10 6,0 12,0 6,10' fill='${encodeURIComponent(
              palette.teeth
            )}'/%3E%3Cpolygon points='12,10 18,0 24,0 18,10' fill='${encodeURIComponent(
              palette.teeth
            )}'/%3E%3C/svg%3E")`,
            backgroundRepeat: 'repeat-x',
            opacity: 0.85,
          }}
        />
        <span
          className="mono"
          style={{ fontSize: '10px', letterSpacing: '0.18em', color: palette.fg, fontWeight: 700 }}
        >
          MMXX · BAJA SAE
        </span>
      </div>
    </div>
  );
}

/** Compact Official RAST UC3M Horizontal Wordmark Box (from PDF Brand Guidelines) */
export function BrandWordmarkPlate() {
  return (
    <div
      style={{
        display: 'inline-flex',
        flexDirection: 'column',
        border: '2px solid var(--cloud)',
        background: 'var(--exhaust)',
        padding: '6px 10px 5px',
        width: 'fit-content',
      }}
    >
      <span
        className="display"
        style={{
          fontSize: '12px',
          letterSpacing: '0.12em',
          color: 'var(--cloud)',
          lineHeight: 1,
        }}
      >
        RAST UC3M
      </span>
      <div
        style={{
          height: '7px',
          marginTop: '4px',
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='7' viewBox='0 0 16 7'%3E%3Cpolygon points='0,7 4,0 8,0 4,7' fill='%23F7F2E8'/%3E%3Cpolygon points='8,7 12,0 16,0 12,7' fill='%23F7F2E8'/%3E%3C/svg%3E")`,
          backgroundRepeat: 'repeat-x',
        }}
      />
    </div>
  );
}
