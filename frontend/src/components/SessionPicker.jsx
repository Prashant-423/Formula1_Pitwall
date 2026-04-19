// =============================================================================
// SessionPicker — Year → Race → Session → Load
// Driver selection lives in DriverStrip.jsx
// =============================================================================
import { useState, useEffect } from 'react'
import { useSessionContext } from '../context/SessionContext.jsx'
import { SESSION_LABELS } from '../constants.js'

const SESSION_TYPES = ['Q', 'R', 'FP1', 'FP2', 'FP3', 'SQ', 'SS']

// Hardcoded 2026 calendar — used as fallback if the backend isn't running yet.
// The backend always returns the authoritative list; this just keeps the UI usable.
const FALLBACK_RACES = {
  2026: [
    'China', 'Japan', 'Bahrain', 'Saudi Arabia', 'Miami',
    'Emilia-Romagna', 'Monaco', 'Spain', 'Canada', 'Austria',
    'Great Britain', 'Belgium', 'Hungary', 'Netherlands', 'Italy',
    'Azerbaijan', 'Singapore', 'United States', 'Mexico City',
    'São Paulo', 'Las Vegas', 'Qatar', 'Abu Dhabi',
  ],
  2025: [
    'Australia', 'China', 'Japan', 'Bahrain', 'Saudi Arabia', 'Miami',
    'Emilia-Romagna', 'Monaco', 'Spain', 'Canada', 'Austria',
    'Great Britain', 'Belgium', 'Hungary', 'Netherlands', 'Italy',
    'Azerbaijan', 'Singapore', 'United States', 'Mexico City',
    'São Paulo', 'Las Vegas', 'Qatar', 'Abu Dhabi',
  ],
  2024: [
    'Bahrain', 'Saudi Arabia', 'Australia', 'Japan', 'China',
    'Miami', 'Emilia-Romagna', 'Monaco', 'Canada', 'Spain',
    'Austria', 'Great Britain', 'Hungary', 'Belgium', 'Netherlands',
    'Italy', 'Azerbaijan', 'Singapore', 'United States', 'Mexico City',
    'São Paulo', 'Las Vegas', 'Qatar', 'Abu Dhabi',
  ],
  2023: [
    'Bahrain', 'Saudi Arabia', 'Australia', 'Azerbaijan', 'Miami',
    'Monaco', 'Spain', 'Canada', 'Austria', 'Great Britain',
    'Hungary', 'Belgium', 'Netherlands', 'Italy', 'Singapore',
    'Japan', 'Qatar', 'United States', 'Mexico City', 'São Paulo',
    'Las Vegas', 'Abu Dhabi',
  ],
}

const selectStyle = {
  backgroundColor: '#0f1f18',
  border: '1px solid var(--brand-border)',
  borderRadius: 5,
  color: '#ccc',
  padding: '5px 10px',
  fontSize: 12,
  fontFamily: 'Formula1, sans-serif',
  cursor: 'pointer',
  outline: 'none',
  height: 34,
  minWidth: 0,
}

export default function SessionPicker() {
  const { loadSession, isLoading, error, session } = useSessionContext()

  const [year,         setYear]         = useState(2026)
  const [races,        setRaces]        = useState(FALLBACK_RACES[2026] || [])
  const [race,         setRace]         = useState('')
  const [sessionType,  setSessionType]  = useState('Q')
  const [apiStatus,    setApiStatus]    = useState('idle') // 'idle' | 'loading' | 'ok' | 'fallback'

  // Try to fetch the authoritative race calendar from backend.
  // If it fails, the hardcoded fallback list is already loaded above.
  useEffect(() => {
    setApiStatus('loading')
    setRace('')
    fetch(`/api/sessions/${year}`)
      .then(r => r.json())
      .then(d => {
        if (d.races?.length > 0) {
          setRaces(d.races.map(r => r.name))
          setApiStatus('ok')
        } else {
          setRaces(FALLBACK_RACES[year] || [])
          setApiStatus('fallback')
        }
      })
      .catch(() => {
        setRaces(FALLBACK_RACES[year] || [])
        setApiStatus('fallback')
      })
  }, [year])

  // Detect if picker has drifted from the currently loaded session
  const hasDrifted = session && (
    session.year !== year ||
    session.race !== race ||
    session.sessionType !== sessionType
  )

  const canLoad    = race && sessionType && !isLoading

  const handleLoad = () => {
    if (!canLoad) return
    loadSession(year, race, sessionType)
  }

  // Button appearance
  const btnBg     = isLoading  ? '#0f1f18'
                  : canLoad    ? 'var(--brand-green)'
                  :              '#1a3329'
  const btnColour = isLoading  ? 'var(--brand-green)'
                  : canLoad    ? '#000'
                  :              '#3d6655'
  const btnBorder = isLoading  ? '1px solid var(--brand-border)' : 'none'

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>

      {/* Year */}
      <select value={year} onChange={e => setYear(Number(e.target.value))} style={{ ...selectStyle, width: 68 }}>
        {[2026, 2025, 2024, 2023].map(y => <option key={y} value={y}>{y}</option>)}
      </select>

      {/* Race */}
      <select
        value={race}
        onChange={e => setRace(e.target.value)}
        style={{ ...selectStyle, minWidth: 150, flex: '1 1 150px', maxWidth: 220 }}
      >
        <option value="">{apiStatus === 'loading' ? 'Loading…' : '— Race —'}</option>
        {races.map(r => <option key={r} value={r}>{r}</option>)}
      </select>

      {/* Session type */}
      <select value={sessionType} onChange={e => setSessionType(e.target.value)} style={{ ...selectStyle, width: 126 }}>
        {SESSION_TYPES.map(s => (
          <option key={s} value={s}>{SESSION_LABELS[s] || s}</option>
        ))}
      </select>

      {/* Load / Reload / Loaded button */}
      <button
        onClick={handleLoad}
        disabled={!canLoad}
        style={{
          backgroundColor: btnBg,
          color: btnColour,
          border: btnBorder,
          borderRadius: 5,
          padding: '0 18px',
          height: 34,
          fontSize: 12,
          fontFamily: 'Formula1, sans-serif',
          fontWeight: 700,
          letterSpacing: '0.05em',
          cursor: canLoad ? 'pointer' : 'not-allowed',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          whiteSpace: 'nowrap',
          transition: 'background 0.15s, color 0.15s',
          flexShrink: 0,
        }}
      >
        {isLoading ? (
          <>
            <span className="spinner" style={{ width: 12, height: 12, borderWidth: 2 }} />
            Loading…
          </>
        ) : hasDrifted ? (
          '↺ Reload'
        ) : session ? (
          '✓ Loaded'
        ) : (
          'Load'
        )}
      </button>

      {/* Fallback notice — only shows when backend is offline */}
      {apiStatus === 'fallback' && !error && (
        <span style={{ color: '#3d6655', fontSize: 10, whiteSpace: 'nowrap' }}>
          (offline calendar)
        </span>
      )}

      {/* Error from loadSession */}
      {error && (
        <span style={{ color: 'var(--brand-red)', fontSize: 11, whiteSpace: 'nowrap' }}>
          ⚠ {error}
        </span>
      )}

    </div>
  )
}
