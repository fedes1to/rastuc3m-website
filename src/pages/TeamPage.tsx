import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { DEPT_GROUPS, DEPT_LABELS_ES, getCardsForDept, RAW_ROSTER } from '../data/rastData';
import { BrandTreadStrip } from '../components/ui/BrandTreadStrip';
import { telemetryAudio } from '../utils/telemetryFx';
import { useLanguage } from '../i18n/LanguageContext';

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter((p) => p.length > 2 || p === p.toUpperCase());
  const first = parts[0]?.[0] ?? name[0] ?? '';
  const second = parts[1]?.[0] ?? '';
  return `${first}${second}`.toUpperCase();
}

export function TeamPage() {
  const { lang } = useLanguage();
  const isEs = lang === 'es';
  const [activeFilter, setActiveFilter] = useState<string>('ALL');
  const [query, setQuery] = useState<string>('');

  const uniqueCount = useMemo(() => new Set(RAW_ROSTER.map((r) => r.name)).size, []);

  const visibleGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DEPT_GROUPS.filter((g) => activeFilter === 'ALL' || g.key === activeFilter)
      .map((g) => {
        const localized = isEs ? DEPT_LABELS_ES[g.key] : undefined;
        const label = localized?.label ?? g.label;
        const desc = localized?.desc ?? g.desc;
        const cards = getCardsForDept(g.key).filter(
          (c) =>
            !q ||
            c.name.toLowerCase().includes(q) ||
            c.pos.toLowerCase().includes(q) ||
            g.label.toLowerCase().includes(q) ||
            label.toLowerCase().includes(q)
        );
        return { group: { ...g, label, desc }, cards };
      })
      .filter((entry) => entry.cards.length > 0);
  }, [activeFilter, query, isEs]);

  const matchedRolesCount = useMemo(
    () => visibleGroups.reduce((acc, g) => acc + g.cards.length, 0),
    [visibleGroups]
  );

  return (
    <div style={{ paddingTop: '66px', position: 'relative', zIndex: 10 }}>
      {/* ========== HEADER ========== */}
      <section
        className="blueprint-grid"
        style={{
          background:
            'radial-gradient(ellipse 65% 80% at 88% 18%, rgba(221, 88, 58, 0.16), transparent 62%), var(--exhaust-deep)',
          color: 'var(--cloud)',
          padding: '28px 0 58px',
          borderBottom: '1px solid rgba(247,242,232,0.12)',
        }}
      >
        <div className="wrap">
          <div className="section-label">
            <span className="dot" />
            <span>{isEs ? '02 / EQUIPO EN PADDOCK' : '02 / PIT-WALL ROSTER'}</span>
            <span className="sp" />
            <span>
              {uniqueCount} {isEs ? 'MIEMBROS · UC3M' : 'MEMBERS · UC3M'}
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              flexWrap: 'wrap',
              gap: '30px',
              marginTop: '36px',
            }}
          >
            <div>
              <div className="eyebrow" style={{ marginBottom: '14px' }}>
                {isEs ? 'Campus de Leganés · Madrid' : 'Leganés Campus · Madrid'}
              </div>
              <h1
                className="display"
                style={{
                  fontSize: 'clamp(34px, 5.4vw, 76px)',
                  lineHeight: 1.06,
                  letterSpacing: '-0.03em',
                }}
              >
                {isEs ? 'DIRECCIÓN.' : 'BOARD.'}
                <br />
                {isEs ? 'INGENIERÍA.' : 'ENGINEERS.'}
                <br />
                <span style={{ color: 'var(--sienna)' }}>{isEs ? 'ASESORÍA.' : 'ADVISORY.'}</span>
              </h1>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(96px, 1fr))',
                gap: '12px',
              }}
            >
              {[
                { label: isEs ? 'DIRECCIÓN' : 'BOARD', value: `0${getCardsForDept('Board').length}`, color: 'var(--tacha)' },
                { label: isEs ? 'ÁREAS' : 'DEPTS', value: '05', color: 'var(--sienna)' },
                { label: isEs ? 'ASESORES' : 'ADVISORS', value: `0${getCardsForDept('Engineering Advisory').length}`, color: 'var(--sky)' },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  style={{
                    background: 'rgba(247, 242, 232, 0.03)',
                    border: '1px solid rgba(247, 242, 232, 0.12)',
                    borderTop: `3px solid ${kpi.color}`,
                    padding: '16px 18px',
                  }}
                >
                  <div className="mono" style={{ fontSize: '9.5px', color: kpi.color }}>
                    {kpi.label}
                  </div>
                  <div className="display tabular" style={{ fontSize: '34px', marginTop: '6px' }}>
                    {kpi.value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <BrandTreadStrip variant="olive" />

      {/* ========== STICKY FILTER BAR + ROSTER ========== */}
      <section
        style={{
          background: 'linear-gradient(180deg, #1d1a0d 0%, #141102 100%)',
          color: 'var(--cloud)',
          padding: '0 0 96px',
        }}
      >
        {/* Sticky Filter Bar */}
        <div
          style={{
            position: 'sticky',
            top: '66px',
            zIndex: 25,
            background: 'rgba(18, 15, 5, 0.9)',
            backdropFilter: 'blur(14px)',
            WebkitBackdropFilter: 'blur(14px)',
            borderBottom: '1px solid rgba(247,242,232,0.12)',
          }}
        >
          <div
            className="wrap"
            style={{
              paddingTop: '14px',
              paddingBottom: '14px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '12px',
              }}
            >
              <span className="mono" style={{ fontSize: '10px', color: 'var(--tacha)' }}>
                {isEs
                  ? `// ${matchedRolesCount} POSICIONES MOSTRADAS`
                  : `// ${matchedRolesCount} ROLES DISPLAYED`}
              </span>

              <div style={{ position: 'relative', minWidth: '220px', width: '100%', maxWidth: '320px' }}>
                <Search
                  size={14}
                  style={{
                    position: 'absolute',
                    left: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--sky)',
                    pointerEvents: 'none',
                  }}
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={isEs ? 'Buscar miembro o rol...' : 'Search member or title...'}
                  aria-label={isEs ? 'Buscar en plantilla' : 'Search roster'}
                  className="roster-search"
                  style={{
                    width: '100%',
                    padding: '9px 32px 9px 34px',
                    background: 'rgba(247,242,232,0.05)',
                    border: '1px solid rgba(247,242,232,0.18)',
                    color: 'var(--cloud)',
                    fontFamily: 'var(--f-mono)',
                    fontSize: '11px',
                    outline: 'none',
                    transition: 'border-color 0.16s ease',
                  }}
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label={isEs ? 'Limpiar búsqueda' : 'Clear search'}
                    style={{
                      position: 'absolute',
                      right: '8px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: 'var(--sand)',
                      display: 'grid',
                      placeItems: 'center',
                      padding: '2px',
                    }}
                  >
                    <X size={13} />
                  </button>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => {
                  setActiveFilter('ALL');
                  telemetryAudio.playRelayClick(700);
                }}
                className="mono filter-chip"
                style={{
                  padding: '6px 12px',
                  fontSize: '9.5px',
                  fontWeight: 600,
                  border: activeFilter === 'ALL' ? '1px solid var(--sienna)' : '1px solid rgba(247,242,232,0.16)',
                  background: activeFilter === 'ALL' ? 'var(--sienna)' : 'rgba(247,242,232,0.02)',
                  color: activeFilter === 'ALL' ? 'var(--exhaust-deep)' : 'var(--sand)',
                }}
              >
                {isEs ? 'TODOS' : 'ALL'}
              </button>
              {DEPT_GROUPS.map((g) => {
                const active = activeFilter === g.key;
                const label = isEs ? (DEPT_LABELS_ES[g.key]?.label ?? g.label) : g.label;
                return (
                  <button
                    key={g.key}
                    type="button"
                    onClick={() => {
                      setActiveFilter(g.key);
                      telemetryAudio.playRelayClick(740);
                    }}
                    className="mono filter-chip"
                    style={{
                      padding: '6px 12px',
                      fontSize: '9.5px',
                      fontWeight: active ? 700 : 500,
                      border: active ? '1px solid var(--tacha)' : '1px solid rgba(247,242,232,0.16)',
                      background: active ? 'var(--tacha)' : 'rgba(247,242,232,0.02)',
                      color: active ? 'var(--exhaust-deep)' : 'var(--sand)',
                    }}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Contact Sheet Sections */}
        <div className="wrap" style={{ paddingTop: '48px' }}>
          {visibleGroups.length === 0 ? (
            <div
              style={{
                padding: '64px 24px',
                textAlign: 'center',
                border: '1px solid rgba(247,242,232,0.12)',
                background: 'rgba(247,242,232,0.02)',
              }}
            >
              <div className="display" style={{ fontSize: '18px', color: 'var(--sand)' }}>
                {isEs ? 'SIN RESULTADOS' : 'NO MATCHES FOUND'}
              </div>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setActiveFilter('ALL');
                }}
                className="btn ghost"
                style={{ marginTop: '18px', padding: '10px 18px' }}
              >
                {isEs ? 'Restablecer filtros' : 'Reset filters'}
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '56px' }}>
              {visibleGroups.map(({ group, cards }) => {
                const accent =
                  group.kind === 'board'
                    ? 'var(--tacha)'
                    : group.kind === 'advisor'
                    ? 'var(--sky)'
                    : 'var(--sienna)';
                const isBoard = group.kind === 'board';

                return (
                  <div key={group.key}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-end',
                        flexWrap: 'wrap',
                        gap: '10px',
                        borderBottom: `1px solid rgba(247,242,232,0.22)`,
                        paddingBottom: '12px',
                        marginBottom: '18px',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span
                          className="mono"
                          style={{
                            fontSize: '9.5px',
                            color: 'var(--exhaust-deep)',
                            background: accent,
                            padding: '3px 7px',
                            fontWeight: 700,
                          }}
                        >
                          {group.code}
                        </span>
                        <h2 className="display" style={{ fontSize: 'clamp(19px, 2.3vw, 25px)', lineHeight: 1.08 }}>
                          {group.label}
                        </h2>
                      </div>
                      <span className="mono" style={{ fontSize: '10.5px', color: 'var(--sand)', opacity: 0.8 }}>
                        {String(cards.length).padStart(2, '0')} · {group.desc}
                      </span>
                    </div>

                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: isBoard
                          ? 'repeat(auto-fill, minmax(275px, 1fr))'
                          : 'repeat(auto-fill, minmax(248px, 1fr))',
                        gap: '14px',
                      }}
                    >
                      {cards.map((member, idx) => (
                        <div
                          key={`${group.key}-${member.name}`}
                          className="roster-card"
                          style={{
                            background: isBoard ? 'rgba(34, 30, 12, 0.78)' : 'rgba(255, 250, 236, 0.03)',
                            border: '1px solid rgba(247,242,232,0.1)',
                            borderTop: `2px solid ${accent}`,
                            padding: isBoard ? '20px' : '16px 18px',
                            display: 'flex',
                            gap: '14px',
                            alignItems: 'flex-start',
                            transition: 'transform 0.18s var(--ease-race), border-color 0.18s ease, background 0.18s ease',
                          }}
                        >
                          <div
                            className="display"
                            style={{
                              width: isBoard ? '42px' : '36px',
                              height: isBoard ? '42px' : '36px',
                              flexShrink: 0,
                              display: 'grid',
                              placeItems: 'center',
                              fontSize: isBoard ? '12px' : '10.5px',
                              color: accent,
                              background: 'rgba(12, 10, 1, 0.65)',
                              border: `1px solid rgba(247,242,232,0.14)`,
                              letterSpacing: '0.04em',
                            }}
                          >
                            {getInitials(member.name)}
                          </div>

                          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '5px' }}>
                            <div
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                gap: '6px',
                              }}
                            >
                              <span className="mono" style={{ fontSize: '9px', color: 'var(--sky)' }}>
                                {String(idx + 1).padStart(2, '0')}
                              </span>
                              {member.dual && (
                                <span
                                  className="mono"
                                  style={{
                                    fontSize: '8px',
                                    padding: '2px 5px',
                                    background: 'var(--tacha)',
                                    color: 'var(--exhaust-deep)',
                                    fontWeight: 700,
                                    letterSpacing: '0.12em',
                                    flexShrink: 0,
                                  }}
                                >
                                  DUAL
                                </span>
                              )}
                            </div>

                            <div
                              className="display"
                              style={{
                                fontSize: isBoard ? '14.5px' : '13px',
                                lineHeight: 1.24,
                                overflowWrap: 'anywhere',
                                color: 'var(--cloud)',
                              }}
                            >
                              {member.name}
                            </div>

                            <div
                              className="mono"
                              style={{
                                fontSize: '9.5px',
                                color: accent,
                                letterSpacing: '0.1em',
                                lineHeight: 1.35,
                              }}
                            >
                              {member.pos}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div
            style={{
              marginTop: '68px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '16px',
              paddingTop: '28px',
              borderTop: '1px solid rgba(247,242,232,0.14)',
            }}
          >
            <span className="mono" style={{ fontSize: '10.5px', color: 'var(--sand)', opacity: 0.85 }}>
              {isEs
                ? 'LOS MIEMBROS CON DOBLE ROL APARECEN EN DIRECCIÓN Y SU ÁREA TÉCNICA'
                : 'DUAL ROLE MEMBERS APPEAR UNDER BOTH BOARD & THEIR ENGINEERING DIVISION'}
            </span>
            <Link to="/sponsors" className="btn primary">
              <span>{isEs ? 'Patrocinar a RAST UC3M' : 'Sponsor RAST UC3M'}</span>
              <span className="arr">→</span>
            </Link>
          </div>
        </div>
      </section>

      <style>{`
        .roster-search:focus {
          border-color: var(--sienna) !important;
        }
        .filter-chip {
          transition: background 0.16s ease, color 0.16s ease, border-color 0.16s ease;
        }
        .filter-chip:hover {
          border-color: rgba(247,242,232,0.45) !important;
        }
        .roster-card:hover {
          transform: translateY(-2px);
          background: rgba(255, 250, 236, 0.065) !important;
          border-color: rgba(247,242,232,0.28) !important;
        }
      `}</style>
    </div>
  );
}
