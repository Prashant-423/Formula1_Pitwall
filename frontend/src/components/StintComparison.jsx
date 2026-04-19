// =============================================================================
// StintComparison — Stint Summary Table (Panel 4)
// =============================================================================
import { useMemo } from 'react'
import { useSessionContext } from '../context/SessionContext.jsx'
import { useApiData } from '../hooks/useSession.js'
import { COMPOUND_COLOURS, fmtLapTime } from '../constants.js'

function CompoundBadge({ compound }) {
  const colour = COMPOUND_COLOURS[compound] || '#888'
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
      <span style={{
        width: 8, height: 8, borderRadius: '50%',
        backgroundColor: colour,
        display: 'inline-block', flexShrink: 0,
        boxShadow: compound === 'HARD' ? '0 0 0 1px #444' : 'none',
      }} />
      <span style={{ color: '#9ab', fontSize: 11 }}>{compound}</span>
    </span>
  )
}

export default function StintComparison() {
  const { session, selectedDrivers } = useSessionContext()

  const params = session && selectedDrivers.length > 0 ? {
    year: session.year, race: session.race,
    session: session.sessionType, drivers: selectedDrivers.join(',')
  } : null

  const { data, isLoading, error } = useApiData('/api/strategy/stints', params)

  const { d1Stints, d2Stints, d1Colour, d2Colour } = useMemo(() => {
    if (!data?.stints || !session?.drivers) {
      return { d1Stints: [], d2Stints: [], d1Colour: '#00D9A3', d2Colour: '#f0e04e' }
    }
    const colourMap = {}
    session.drivers.forEach(d => { colourMap[d.code] = d.colour })
    const [d1, d2] = selectedDrivers
    return {
      d1Stints: data.stints.filter(s => s.driver === d1),
      d2Stints: data.stints.filter(s => s.driver === d2),
      d1Colour: colourMap[d1] || '#00D9A3',
      d2Colour: colourMap[d2] || '#f0e04e',
    }
  }, [data, selectedDrivers, session])

  const thStyle = {
    color: '#3d6655', fontSize: 9, letterSpacing: '0.1em',
    padding: '5px 8px', textAlign: 'left', fontWeight: 400,
    borderBottom: '1px solid #1a3329', whiteSpace: 'nowrap',
    fontFamily: 'Formula1, sans-serif',
  }
  const tdStyle = {
    padding: '6px 8px', fontSize: 12,
    borderBottom: '1px solid #0d1a14',
    verticalAlign: 'middle',
  }

  function StintRow({ stint, colour }) {
    if (!stint) return <tr><td colSpan={5} style={{ ...tdStyle, height: 34 }} /></tr>
    const degSign    = stint.degRate > 0 ? '+' : ''
    const degColour  = Math.abs(stint.degRate) > 0.1  ? 'var(--brand-red)'
                     : Math.abs(stint.degRate) > 0.05 ? 'var(--brand-yellow)'
                     :                                   'var(--brand-green)'
    return (
      <tr style={{ transition: 'background 0.1s' }}>
        {/* Stint number badge */}
        <td style={tdStyle}>
          <span style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: 20, height: 20, borderRadius: 4,
            backgroundColor: `${colour}1a`,
            border: `1px solid ${colour}55`,
            color: colour, fontSize: 10, fontWeight: 700,
          }}>
            {stint.stintNumber}
          </span>
        </td>
        <td style={tdStyle}><CompoundBadge compound={stint.compound} /></td>
        <td style={{ ...tdStyle, color: '#7a9a8a' }}>
          {stint.lapStart}–{stint.lapEnd}
          <span style={{ color: '#3d6655', fontSize: 10, marginLeft: 4 }}>({stint.laps})</span>
        </td>
        <td style={{ ...tdStyle, color: 'var(--brand-green)', fontFamily: 'monospace', fontWeight: 700 }}>
          {fmtLapTime(stint.avgPace)}
        </td>
        <td style={{ ...tdStyle, color: degColour, fontFamily: 'monospace' }}>
          {degSign}{stint.degRate?.toFixed(3)}s/lap
        </td>
      </tr>
    )
  }

  function DriverTable({ driver, stints, colour }) {
    if (!driver) return null
    return (
      <div style={{ flex: 1, minWidth: 240 }}>
        <p style={{
          color: colour, fontSize: 11, fontWeight: 700, marginBottom: 8,
          letterSpacing: '0.08em', fontFamily: 'Formula1, sans-serif',
          display: 'flex', alignItems: 'center', gap: 6,
        }}>
          <span style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: colour, display: 'inline-block' }} />
          {driver}
        </p>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={thStyle}>#</th>
              <th style={thStyle}>COMPOUND</th>
              <th style={thStyle}>LAPS</th>
              <th style={thStyle}>AVG PACE</th>
              <th style={thStyle}>DEG RATE</th>
            </tr>
          </thead>
          <tbody>
            {stints.map((s, i) => <StintRow key={i} stint={s} colour={colour} />)}
          </tbody>
        </table>
      </div>
    )
  }

  const hasData = d1Stints.length > 0 || d2Stints.length > 0

  return (
    // minHeight matches TireDegChart so side-by-side row stays visually even
    <div className="panel-card" style={{ minHeight: 320 }}>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 12 }}>
        <h2 style={{ color: 'var(--brand-yellow)', fontFamily: 'Formula1, sans-serif', fontSize: 13, margin: 0 }}>
          STINT COMPARISON
        </h2>
      </div>

      {!session && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 220 }}>
          <p style={{ color: '#5a7a6a', fontSize: 12 }}>Load a session</p>
        </div>
      )}
      {isLoading && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, height: 220 }}>
          <span className="spinner" />
          <span style={{ color: '#5a7a6a', fontSize: 12 }}>Loading…</span>
        </div>
      )}
      {error && <p style={{ color: 'var(--brand-red)', fontSize: 12 }}>⚠ {error}</p>}

      {!isLoading && !error && hasData && (
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <DriverTable driver={selectedDrivers[0]} stints={d1Stints} colour={d1Colour} />

          {selectedDrivers[1] && d2Stints.length > 0 && (
            <>
              <div style={{ width: 1, backgroundColor: 'var(--brand-border)', alignSelf: 'stretch' }} />
              <DriverTable driver={selectedDrivers[1]} stints={d2Stints} colour={d2Colour} />
            </>
          )}
        </div>
      )}
    </div>
  )
}
