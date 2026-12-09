import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { DEPT_GROUPS, DEPT_LABELS_ES, getCardsForDept, RAW_ROSTER } from '../data/rastData';
import { telemetryAudio } from '../utils/telemetryFx';
import { useLanguage } from '../i18n/LanguageContext';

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

  return (
    <div style={{ paddingTop: '64px', position: 'relative', zIndex: 10 }}>
      {/* ========== HEADER (EXHAUST) ========== */}
      <section
        style={{
          background: 'var(--exhaust)',
          color: 'var(--cloud)',
          padding: '32px 0 54px',
          borderBottom: '2px solid var(--sienna)',
        }}
      >
        <div className="wrap">
          <div className="section-label">
            <span className="dot" />
            <span>{isEs ? '02 / EQUIPO EN PADDOCK' : '02 / PIT-WALL ROSTER'}</span>
            <span className="sp" />
            <span>{uniqueCount} {isEs ? 'MIEMBROS · UC3M' : 'MEMBERS · UC3M'}</span>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              flexWrap: 'wrap',
              gap: '24px',
              marginTop: '32px',
            }}
          >
            <h1 className="display" style={{ fontSize: 'clamp(36px, 6vw, 84px)', lineHeight: 0.88 }}>
              {isEs ? 'DIRECCIÓN.' : 'BOARD.'}
              <br />
              {isEs ? 'INGENIERÍA.' : 'ENGINEERS.'}
              <br />
              <span style={{ color: 'var(--sienna)' }}>{isEs ? 'ASESORÍA.' : 'ADVISORY.'}</span>
            </h1>

            <div style={{ display: 'flex', gap: '28px', flexWrap: 'wrap' }}>
              <div>
                <div className="mono" style={{ fontSize: '10px', color: 'var(--tacha)' }}>
                  {isEs ? 'DIRECCIÓN' : 'BOARD'}
                </div>
                <div className="display" style={{ fontSize: '38px' }}>
                  0{getCardsForDept('Board').length}
                </div>
              </div>
              <div>
                <div className="mono" style={{ fontSize: '10px', color: 'var(--sienna)' }}>
                  {isEs ? 'ÁREAS' : 'DEPTS'}
                </div>
                <div className="display" style={{ fontSize: '38px' }}>
                  05
                </div>
              </div>
              <div>
                <div className="mono" style={{ fontSize: '10px', color: 'var(--sky)' }}>
                  {isEs ? 'ASESORES' : 'ADVISORS'}
                </div>
                <div className="display" style={{ fontSize: '38px' }}>
                  0{getCardsForDept('Engineering Advisory').length}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========== TIMING BOARD DIRECTORY (OLIVE) ========== */}
      <section style={{ background: 'var(--olive)', color: 'var(--cloud)', padding: '44px 0 96px' }}>
        <div className="wrap">
          {/* Filter + Search Bar */}
          <div
            style={{
              background: 'var(--exhaust)',
              border: '1px solid rgba(247,242,232,0.2)',
              padding: '18px',
              marginBottom: '40px',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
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
              <span className="mono" style={{ fontSize: '10.5px', color: 'var(--tacha)' }}>
                {isEs ? '// FILTRAR POR DIVISIÓN' : '// FILTER BY DIVISION'}
              </span>
              <div style={{ position: 'relative', minWidth: '210px', width: '100%', maxWidth: '320px' }}>
                <Search
                  size={14}
                  style={{
                    position: 'absolute',
                    left: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--sky)',
                  }}
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={isEs ? 'Buscar miembro o rol...' : 'Search member or title...'}
                  aria-label={isEs ? 'Buscar en plantilla' : 'Search roster'}
                  style={{
                    width: '100%',
                    padding: '9px 12px 9px 34px',
                    background: 'rgba(247,242,232,0.06)',
                    border: '1px solid rgba(247,242,232,0.2)',
                    color: 'var(--cloud)',
                    fontFamily: 'var(--f-mono)',
                    fontSize: '11.5px',
                    outline: 'none',
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => {
                  setActiveFilter('ALL');
                  telemetryAudio.playRelayClick(700);
                }}
                className="mono"
                style={{
                  padding: '7px 12px',
                  fontSize: '10px',
                  fontWeight: 600,
                  border: '1px solid rgba(247,242,232,0.2)',
                  background: activeFilter === 'ALL' ? 'var(--sienna)' : 'transparent',
                  color: activeFilter === 'ALL' ? 'var(--exhaust)' : 'var(--cloud)',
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
                    className="mono"
                    style={{
                      padding: '7px 12px',
                      fontSize: '10px',
                      fontWeight: active ? 700 : 500,
                      border: '1px solid rgba(247,242,232,0.2)',
                      background: active ? 'var(--tacha)' : 'transparent',
                      color: active ? 'var(--exhaust)' : 'var(--sand)',
                    }}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Contact Sheet Rows */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '48px' }}>
            {visibleGroups.map(({ group, cards }) => {
              const dotColor =
                group.kind === 'board'
                  ? 'var(--tacha)'
                  : group.kind === 'advisor'
                  ? 'var(--sky)'
                  : 'var(--sienna)';
              return (
                <div key={group.key}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '8px',
                      borderBottom: '2px solid var(--cloud)',
                      paddingBottom: '12px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span
                        style={{
                          width: '9px',
                          height: '9px',
                          borderRadius: '50%',
                          background: dotColor,
                        }}
                      />
                      <h2 className="display" style={{ fontSize: 'clamp(18px, 2.4vw, 24px)' }}>
                        {group.label}
                      </h2>
                    </div>
                    <span className="mono" style={{ fontSize: '11px', color: 'var(--sand)' }}>
                      {String(cards.length).padStart(2, '0')} · {group.desc}
                    </span>
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
                      borderLeft: '1px solid rgba(247,242,232,0.18)',
                    }}
                  >
                    {cards.map((member, idx) => (
                      <div
                        key={`${group.key}-${member.name}`}
                        className="roster-cell"
                        style={{
                          padding: '16px 18px',
                          borderRight: '1px solid rgba(247,242,232,0.18)',
                          borderBottom: '1px solid rgba(247,242,232,0.18)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '6px',
                          transition: 'background 0.14s ease',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '8px',
                          }}
                        >
                          <span className="mono" style={{ fontSize: '10px', color: dotColor }}>
                            {String(idx + 1).padStart(2, '0')} // {member.pos}
                          </span>
                          {member.dual && (
                            <span
                              className="mono"
                              style={{
                                fontSize: '8.5px',
                                padding: '2px 5px',
                                background: 'var(--tacha)',
                                color: 'var(--exhaust)',
                                fontWeight: 700,
                              }}
                            >
                              DUAL
                            </span>
                          )}
                        </div>
                        <div
                          className="display"
                          style={{ fontSize: '14px', lineHeight: 1.25, overflowWrap: 'anywhere' }}
                        >
                          {member.name}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div
            style={{
              marginTop: '60px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '16px',
              paddingTop: '28px',
              borderTop: '1px solid rgba(247,242,232,0.22)',
            }}
          >
            <span className="mono" style={{ fontSize: '11px', color: 'var(--sand)' }}>
              {isEs
                ? 'LOS MIEMBROS CON DOBLE ROL APARECEN EN DIRECCIÓN Y SU ÁREA TÉCNICA'
                : 'DUAL ROLE MEMBERS APPEAR UNDER BOTH BOARD & THEIR ENGINEERING DIVISION'}
            </span>
            <Link to="/sponsors" className="btn primary">
              {isEs ? 'Patrocinar a RAST UC3M' : 'Sponsor RAST UC3M'} <span className="arr">→</span>
            </Link>
          </div>
        </div>
      </section>

      <style>{`
        .roster-cell:hover {
          background: rgba(25, 21, 2, 0.45);
        }
      `}</style>
    </div>
  );
}
