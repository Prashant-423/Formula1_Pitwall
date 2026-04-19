// =============================================================================
// useSession — Session Data Fetcher Hook
// =============================================================================
// Generic data-fetching hook for any strategy API endpoint.
// Handles loading state, error state, and automatic refetch when params change.
//
// Usage:
//   const { data, isLoading, error } = useSession('/api/strategy/laps', { year, race, session, drivers })
// =============================================================================

import { useState, useEffect, useRef } from 'react'

export function useApiData(endpoint, params) {
  const [data, setData]         = useState(null)
  const [isLoading, setLoading] = useState(false)
  const [error, setError]       = useState(null)

  // Build query string from params object
  const queryString = params
    ? '?' + Object.entries(params)
        .filter(([, v]) => v !== null && v !== undefined && v !== '')
        .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
        .join('&')
    : ''

  const url = endpoint + queryString

  // Track previous URL to avoid duplicate fetches
  const prevUrl = useRef(null)

  useEffect(() => {
    if (!endpoint || !params) return

    // Don't refetch if nothing changed
    if (url === prevUrl.current) return
    prevUrl.current = url

    // Don't fetch if required params are missing
    const hasRequired = params && Object.values(params).every(v => v !== null && v !== undefined && v !== '')
    if (!hasRequired) return

    setLoading(true)
    setError(null)

    const controller = new AbortController()

    fetch(url, { signal: controller.signal })
      .then(res => {
        if (!res.ok) return res.json().then(e => { throw new Error(e.detail || 'API error') })
        return res.json()
      })
      .then(json => {
        setData(json)
        setLoading(false)
      })
      .catch(e => {
        if (e.name !== 'AbortError') {
          setError(e.message)
          setLoading(false)
        }
      })

    return () => controller.abort()
  }, [url])

  return { data, isLoading, error }
}
