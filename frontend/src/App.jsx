// =============================================================================
// PITWALL — Root App Layout
// =============================================================================
import { useSessionContext } from './context/SessionContext.jsx'
import SessionPicker from './components/SessionPicker.jsx'
import DriverStrip   from './components/DriverStrip.jsx'
import StrategyView  from './components/views/StrategyView.jsx'

const NAV_ITEMS = [
  { id: 'strategy',  label: 'Strategy',  icon: StrategyIcon },
  { id: 'telemetry', label: 'Telemetry', icon: TelemetryIcon, disabled: true },
  { id: 'live',      label: 'Live',      icon: LiveIcon,      disabled: true },
]

export default function App() {
  const { activeView, setActiveView, session } = useSessionContext()

  return (
    <div className="flex flex-col h-screen overflow-hidden" style={{ backgroundColor: 'var(--brand-bg)' }}>

      {/* ── Top bar: logo + session picker ────────────────────────────────── */}
      <header
        className="flex items-center gap-4 px-5 shrink-0"
        style={{ borderBottom: '1px solid var(--brand-border)', height: 52 }}
      >
        {/* Logo */}
        <div className="flex items-center gap-2 shrink-0 mr-2">
          <span style={{
            color: 'var(--brand-green)',
            fontFamily: 'Formula1, sans-serif',
            fontSize: 15,
            fontWeight: 700,
            letterSpacing: '0.06em',
          }}>
            PITWALL
          </span>
          <span style={{
            color: 'var(--brand-green)',
            fontSize: 9,
            opacity: 0.45,
            letterSpacing: '0.04em',
            paddingTop: 2,
          }}>
            @prashantonf1
          </span>
        </div>

        {/* Separator */}
        <div style={{ width: 1, height: 24, backgroundColor: 'var(--brand-border)' }} />

        {/* Session Picker */}
        <div className="flex-1 min-w-0">
          <SessionPicker />
        </div>
      </header>

      {/* ── Driver strip — appears only when a session is loaded ──────────── */}
      <DriverStrip />

      {/* ── Body: sidebar + main ──────────────────────────────────────────── */}
      <div className="flex flex-1 min-h-0">

        {/* Sidebar nav */}
        <nav
          className="flex flex-col gap-1 py-4 px-2 shrink-0"
          style={{ width: 64, borderRight: '1px solid var(--brand-border)' }}
        >
          {NAV_ITEMS.map(item => {
            const Icon     = item.icon
            const isActive = activeView === item.id

            return (
              <button
                key={item.id}
                onClick={() => !item.disabled && setActiveView(item.id)}
                disabled={item.disabled}
                title={item.disabled ? `${item.label} — coming Week 2` : item.label}
                style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center',
                  gap: 4, padding: '10px 4px',
                  borderRadius: 6, border: 'none', cursor: item.disabled ? 'default' : 'pointer',
                  backgroundColor: isActive ? 'rgba(0,217,163,0.08)' : 'transparent',
                  transition: 'background 0.15s',
                  position: 'relative',
                }}
              >
                {/* Icon */}
                <Icon
                  size={18}
                  color={
                    item.disabled ? '#3d6655'
                    : isActive    ? 'var(--brand-green)'
                    :               '#5a7a6a'
                  }
                />

                {/* Label */}
                <span style={{
                  fontSize: 8,
                  letterSpacing: '0.06em',
                  color: item.disabled ? '#3d6655'
                       : isActive    ? 'var(--brand-green)'
                       :               '#5a7a6a',
                  fontFamily: 'Formula1, sans-serif',
                }}>
                  {item.label.toUpperCase()}
                </span>

                {/* SOON badge on disabled items — so users know they're coming */}
                {item.disabled && (
                  <span style={{
                    position: 'absolute', top: 6, right: 4,
                    fontSize: 6, letterSpacing: '0.05em',
                    color: '#3d6655',
                    fontFamily: 'Formula1, sans-serif',
                    backgroundColor: '#0f1f18',
                    padding: '1px 3px',
                    borderRadius: 2,
                    border: '1px solid #1a3329',
                  }}>
                    SOON
                  </span>
                )}
              </button>
            )
          })}

          {/* Version */}
          <div className="mt-auto text-center" style={{ color: '#2a4a3a', fontSize: 8, paddingBottom: 4 }}>
            v1.0
          </div>
        </nav>

        {/* Main content */}
        <main className="flex-1 min-w-0 overflow-auto p-4">
          {!session ? (
            <EmptyState />
          ) : activeView === 'strategy' ? (
            <StrategyView />
          ) : (
            <ComingSoon view={activeView} />
          )}
        </main>
      </div>
    </div>
  )
}

// ── Inline SVG icons (no dependency, no Unicode glyphs) ───────────────────────
function StrategyIcon({ size = 18, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none">
      <polyline points="2,14 6,9 10,11 16,4" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx="6" cy="9" r="1.5" fill={color}/>
      <circle cx="10" cy="11" r="1.5" fill={color}/>
    </svg>
  )
}

function TelemetryIcon({ size = 18, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none">
      <path d="M2 9 L5 5 L7 11 L10 7 L12 10 L16 9" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

function LiveIcon({ size = 18, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none">
      <circle cx="9" cy="9" r="3" fill={color}/>
      <circle cx="9" cy="9" r="6" stroke={color} strokeWidth="1" opacity="0.4"/>
    </svg>
  )
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
      <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
        <rect x="4" y="28" width="40" height="8" rx="4" fill="#1a3329"/>
        <rect x="8" y="22" width="32" height="8" rx="2" fill="#00D9A3" opacity="0.2"/>
        <circle cx="14" cy="36" r="5" fill="#1a3329" stroke="#2a4a3a" strokeWidth="2"/>
        <circle cx="34" cy="36" r="5" fill="#1a3329" stroke="#2a4a3a" strokeWidth="2"/>
        <path d="M8 28 L16 18 L30 20 L40 28" stroke="#00D9A3" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
      <div>
        <p style={{ color: 'var(--brand-green)', fontSize: 16, fontFamily: 'Formula1, sans-serif', marginBottom: 8 }}>
          Select a session to begin
        </p>
        <p style={{ color: '#5a7a6a', fontSize: 12, maxWidth: 300, lineHeight: 1.6 }}>
          Choose a year, race, and session above, then click <strong style={{ color: '#888' }}>Load</strong>.
          First load takes ~15 seconds while FastF1 fetches the data.
        </p>
      </div>
    </div>
  )
}

function ComingSoon({ view }) {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-3">
      <p style={{ color: 'var(--brand-yellow)', fontFamily: 'Formula1, sans-serif', fontSize: 14 }}>
        {view.charAt(0).toUpperCase() + view.slice(1)}
      </p>
      <p style={{ color: '#5a7a6a', fontSize: 12 }}>Coming in Week 2.</p>
    </div>
  )
}
