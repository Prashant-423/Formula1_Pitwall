// =============================================================================
// PitWindow — Undercut/Overcut Pit Window Analysis (Panel 5)
// Only meaningful for race sessions (R, SS). Auto-hides for qualifying/practice.
// =============================================================================
import { useSessionContext } from '../context/SessionContext.jsx'
import { useApiData } from '../hooks/useSession.js'
import { RACE_SESSIONS } from '../constants.js'

export default function PitWindow() {
  const { session, selectedDrivers } = useSessionContext()
  const [d1, d2] = selectedDrivers

  // ── Guard: only render for race-type sessions ──────────────────────────────
  if (session && !RACE_SESSIONS.includes(session.sessionType)) {
    return (
      <div className="panel-card" style={{ opacity: 0.5 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
          <h2 style={{ color: 'var(--brand-yellow)', fontFamily: 'Formula1, sans-serif', fontSize: 13, margin: 0 }}>
            PIT WINDOW
          </h2>
        </div>
        <p style={{ color: '#5a7a6a', fontSize: 12 }}>
          Load a race session (R or Sprint) to see pit strategy analysis.
        </p>
      </div>
    )
  }

  const params = session && d1 ? {
    year: session.year, race: session.race, session: session.sessionType,
    driver1: d1, ...(d2 ? { driver2: d2 } : {})
  } : null

  const { data, isLoading, error } = useApiData('/api/strategy/pit-window', params)
  const windows = data?.pitWindow

  // Colour map
  const colourMap = {}
  session?.drivers?.forEach(d => { colourMap[d.code] = d.colour })

  function DriverWindow({ driver, w, colour }) {
    if (!w) return null
    const hasWindow = w.optimalPitLap !== null

    return (
      <div style={{
        flex: 1, minWidth: 200,
        background: '#091510', borderRadius: 6,
        padding: '12px 16px',
        border: `1px solid ${colour}33`,
      }}>
        {/* Driver name */}
        <p style={{ color: colour, fontWeight: 700, fontSize: 13, marginBottom: 10, letterSpacing: '0.06em', fontFamily: 'Formula1, sans-serif' }}>
          {driver}
        </p>

        {hasWindow ? (
          <>
            {/* Stats row */}
            <div style={{ display: 'flex', gap: 20, marginBottom: 12 }}>
              <Stat label="LAPS ON TYRE" value={w.lapsOnTyre} />
              <Stat
                label="DEG RATE"
                value={`${w.degRate >= 0 ? '+' : ''}${w.degRate?.toFixed(3)}s/lap`}
                valueColour={
                  Math.abs(w.degRate) > 0.1  ? 'var(--brand-red)'
                : Math.abs(w.degRate) > 0.05 ? 'var(--brand-yellow)'
                :                              'var(--brand-green)'
                }
              />
            </div>

            {/* Pit window pill */}
            <div style={{ marginBottom: 12 }}>
              <p style={{ color: '#3d6655', fontSize: 9, letterSpacing: '0.1em', marginBottom: 6, fontFamily: 'Formula1, sans-serif' }}>
                WINDOW
              </p>
              <div style={{
                display: 'flex', alignItems: 'center', gap: 6,
                background: '#0a1a12', borderRadius: 5, padding: '7px 10px',
              }}>
                <span style={{ color: '#5a7a6a', fontSize: 11 }}>Lap</span>
                <span style={{
                  padding: '3px 10px',
                  backgroundColor: `${colour}1a`,
                  border: `1px solid ${colour}`,
                  borderRadius: 4,
                  color: colour, fontWeight: 700, fontSize: 14,
                  fontFamily: 'Formula1, sans-serif', letterSpacing: '0.04em',
                }}>
                  {w.windowOpen}–{w.windowClose}
                </span>
                <span style={{ color: '#3d6655', fontSize: 10 }}>
                  optimal: {w.optimalPitLap}
                </span>
              </div>
            </div>

            <p style={{ color: '#7a9a8a', fontSize: 11, lineHeight: 1.6, margin: 0 }}>
              {w.recommendation}
            </p>
          </>
        ) : (
          <p style={{ color: '#5a7a6a', fontSize: 11 }}>{w.recommendation || 'Insufficient data'}</p>
        )}
      </div>
    )
  }

  function Stat({ label, value, valueColour = 'var(--brand-green)' }) {
    return (
      <div>
        <p style={{ color: '#3d6655', fontSize: 9, letterSpacing: '0.1em', marginBottom: 3, fontFamily: 'Formula1, sans-serif' }}>
          {label}
        </p>
        <p style={{ color: valueColour, fontFamily: 'monospace', fontSize: 14, margin: 0, fontWeight: 700 }}>
          {value ?? '—'}
        </p>
      </div>
    )
  }

  return (
    <div className="panel-card">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <h2 style={{ color: 'var(--brand-yellow)', fontFamily: 'Formula1, sans-serif', fontSize: 13, margin: 0 }}>
          PIT WINDOW
        </h2>
        <span style={{ color: '#3d6655', fontSize: 10 }}>estimation · 22s stop assumed</span>
      </div>

      {!session && (
        <p style={{ color: '#5a7a6a', fontSize: 12 }}>Load a race session</p>
      )}
      {isLoading && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="spinner" />
          <span style={{ color: '#5a7a6a', fontSize: 12 }}>Calculating…</span>
        </div>
      )}
      {error && <p style={{ color: 'var(--brand-red)', fontSize: 12 }}>⚠ {error}</p>}

      {!isLoading && !error && windows && (
        <div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {d1 && <DriverWindow driver={d1} w={windows[d1]} colour={colourMap[d1] || 'var(--brand-green)'} />}
            {d2 && <DriverWindow driver={d2} w={windows[d2]} colour={colourMap[d2] || 'var(--brand-yellow)'} />}
          </div>

          {/* Undercut conflict note */}
          {windows.note && (
            <div style={{
              marginTop: 12, padding: '9px 14px',
              backgroundColor: 'rgba(240,224,78,0.06)',
              border: '1px solid rgba(240,224,78,0.18)',
              borderRadius: 5,
              display: 'flex', alignItems: 'flex-start', gap: 8,
            }}>
              <span style={{ color: 'var(--brand-yellow)', fontSize: 14, lineHeight: 1 }}>⚡</span>
              <p style={{ color: 'var(--brand-yellow)', fontSize: 12, margin: 0, lineHeight: 1.5 }}>
                {windows.note}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
