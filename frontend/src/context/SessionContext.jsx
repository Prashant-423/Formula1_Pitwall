// =============================================================================
// SessionContext — Global Session State
// =============================================================================
// Provides the active F1 session and selected drivers to the entire app.
// Any component can call useSessionContext() to read or update this state.
// =============================================================================

import { createContext, useContext, useState, useCallback } from 'react'

const SessionContext = createContext(null)

export function SessionProvider({ children }) {
  // ── Active session ─────────────────────────────────────────────────────────
  const [session, setSession] = useState(null)
  // session shape: { year, race, sessionType, totalLaps, drivers[], status }

  // ── Selected drivers for charts (up to 2) ─────────────────────────────────
  const [selectedDrivers, setSelectedDrivers] = useState([])

  // ── Loading / error state ──────────────────────────────────────────────────
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError]         = useState(null)

  // ── Active dashboard view ──────────────────────────────────────────────────
  const [activeView, setActiveView] = useState('strategy')
  // 'strategy' | 'telemetry' | 'live'

  // ── Load a session ─────────────────────────────────────────────────────────
  const loadSession = useCallback(async (year, race, sessionType) => {
    setIsLoading(true)
    setError(null)
    setSelectedDrivers([])
    try {
      const res = await fetch(`/api/sessions/${year}/${encodeURIComponent(race)}/${sessionType}`)
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.detail || 'Failed to load session')
      }
      const data = await res.json()
      setSession(data)
      // Auto-select first two drivers as a convenience
      if (data.drivers?.length >= 2) {
        setSelectedDrivers([data.drivers[0].code, data.drivers[1].code])
      } else if (data.drivers?.length === 1) {
        setSelectedDrivers([data.drivers[0].code])
      }
    } catch (e) {
      setError(e.message)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const value = {
    session,
    selectedDrivers,
    setSelectedDrivers,
    isLoading,
    error,
    loadSession,
    activeView,
    setActiveView,
  }

  return (
    <SessionContext.Provider value={value}>
      {children}
    </SessionContext.Provider>
  )
}

// Convenience hook
export function useSessionContext() {
  const ctx = useContext(SessionContext)
  if (!ctx) throw new Error('useSessionContext must be used inside <SessionProvider>')
  return ctx
}
