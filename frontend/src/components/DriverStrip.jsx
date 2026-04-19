// =============================================================================
// DriverStrip — Driver Selector
// =============================================================================
// Sits between the header and the main content area.
// Shows all drivers from the loaded session as toggleable buttons.
// Up to 2 drivers can be selected; they're numbered 1 and 2 in selection order.
// =============================================================================
import { useSessionContext } from '../context/SessionContext.jsx'
import { hexToRgba } from '../constants.js'

export default function DriverStrip() {
  const { session, selectedDrivers, setSelectedDrivers } = useSessionContext()

  if (!session || !session.drivers?.length) return null

  const toggleDriver = (code) => {
    setSelectedDrivers(prev => {
      if (prev.includes(code)) return prev.filter(d => d !== code)
      if (prev.length >= 2)   return [prev[1], code]   // replace oldest selection
      return [...prev, code]
    })
  }

  // Group drivers by team for visual clustering
  const byTeam = {}
  session.drivers.forEach(d => {
    if (!byTeam[d.team]) byTeam[d.team] = []
    byTeam[d.team].push(d)
  })

  return (
    <div
      style={{
        borderBottom: '1px solid var(--brand-border)',
        padding: '8px 20px',
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        flexWrap: 'wrap',
        backgroundColor: 'rgba(0,0,0,0.15)',
      }}
    >
      {/* Label */}
      <span style={{
        color: '#3d6655', fontSize: 9, letterSpacing: '0.1em',
        fontFamily: 'Formula1, sans-serif', marginRight: 6, whiteSpace: 'nowrap'
      }}>
        SELECT UP TO 2
      </span>

      {/* Driver buttons — grouped by team with a subtle divider */}
      {Object.entries(byTeam).map(([team, drivers], teamIdx) => (
        <div key={team} className="flex items-center gap-1" style={{ display: 'flex', gap: 4 }}>
          {teamIdx > 0 && (
            <div style={{ width: 1, height: 20, backgroundColor: 'var(--brand-border)', margin: '0 2px' }} />
          )}
          {drivers.map(d => {
            const selected  = selectedDrivers.includes(d.code)
            const idx       = selectedDrivers.indexOf(d.code)
            const selColour = d.colour

            return (
              <div key={d.code} style={{ position: 'relative', display: 'inline-flex' }}>
                <button
                  onClick={() => toggleDriver(d.code)}
                  title={`${d.name} — ${d.team}`}
                  style={{
                    backgroundColor: selected ? hexToRgba(selColour, 0.15) : 'transparent',
                    border: `1px solid ${selected ? selColour : '#2a4a3a'}`,
                    borderRadius: 4,
                    color: selected ? selColour : '#3d6655',
                    padding: '3px 9px',
                    fontSize: 11,
                    fontFamily: 'Formula1, sans-serif',
                    fontWeight: 700,
                    cursor: 'pointer',
                    letterSpacing: '0.04em',
                    transition: 'all 0.12s ease',
                    lineHeight: '16px',
                    // Left accent bar on selected
                    borderLeft: selected ? `3px solid ${selColour}` : '1px solid #2a4a3a',
                  }}
                >
                  {d.code}
                </button>

                {/* Selection order badge — outside the button to avoid clip */}
                {selected && (
                  <span style={{
                    position: 'absolute',
                    top: -6, right: -6,
                    width: 14, height: 14,
                    borderRadius: '50%',
                    backgroundColor: selColour,
                    color: '#000',
                    fontSize: 8,
                    fontWeight: 900,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1,
                    pointerEvents: 'none',
                    boxShadow: `0 0 0 2px var(--brand-bg)`,  // ring to separate from button
                  }}>
                    {idx + 1}
                  </span>
                )}
              </div>
            )
          })}
        </div>
      ))}

      {/* Selection summary */}
      {selectedDrivers.length > 0 && (
        <>
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8 }}>
            {selectedDrivers.map((code, i) => {
              const d = session.drivers.find(dr => dr.code === code)
              if (!d) return null
              return (
                <span key={code} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span style={{
                    width: 6, height: 6, borderRadius: '50%',
                    backgroundColor: d.colour, display: 'inline-block'
                  }} />
                  <span style={{ color: d.colour, fontSize: 10, fontFamily: 'Formula1, sans-serif', fontWeight: 700 }}>
                    {code}
                  </span>
                  <span style={{ color: '#3d6655', fontSize: 9 }}>{d.team}</span>
                  {i === 0 && selectedDrivers.length === 2 && (
                    <span style={{ color: '#2a4a3a', fontSize: 10 }}>vs</span>
                  )}
                </span>
              )
            })}
            <button
              onClick={() => setSelectedDrivers([])}
              style={{
                background: 'none', border: 'none',
                color: '#3d6655', fontSize: 10, cursor: 'pointer',
                padding: '0 4px',
              }}
              title="Clear selection"
            >
              ✕
            </button>
          </div>
        </>
      )}
    </div>
  )
}
