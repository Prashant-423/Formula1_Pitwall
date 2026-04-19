// =============================================================================
// LapTimeChart — Lap Time vs Lap Number (Panel 2)
// =============================================================================
import { useMemo } from 'react'
import {
  ComposedChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ReferenceLine, ResponsiveContainer,
} from 'recharts'
import { useSessionContext } from '../context/SessionContext.jsx'
import { useApiData } from '../hooks/useSession.js'
import { COMPOUND_COLOURS, COMPOUND_ORDER, fmtLapTime } from '../constants.js'

// Custom dot: colour by compound
function CompoundDot({ cx, cy, payload, dataKey }) {
  const compound = payload?.[dataKey + '_compound'] || 'UNKNOWN'
  const fill     = COMPOUND_COLOURS[compound] || '#888'
  if (!cx || !cy) return null
  return <circle cx={cx} cy={cy} r={4} fill={fill} stroke="#09110D" strokeWidth={1} opacity={0.9} />
}

// Custom tooltip
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: '#0f1f18', border: '1px solid #1a3329',
      borderRadius: 6, padding: '10px 14px', fontSize: 12,
    }}>
      <p style={{ color: '#5a7a6a', margin: '0 0 8px', fontSize: 11 }}>Lap {label}</p>
      {payload.map((p, i) => {
        const compound = p.payload[p.dataKey + '_compound']
        const cColour  = COMPOUND_COLOURS[compound] || '#888'
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '3px 0' }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: cColour, display: 'inline-block', flexShrink: 0 }} />
            <span style={{ color: p.color, fontWeight: 700, minWidth: 36 }}>{p.dataKey}</span>
            <span style={{ color: '#ccc', fontFamily: 'monospace' }}>{fmtLapTime(p.value)}</span>
            {compound && (
              <span style={{ color: cColour, fontSize: 9, letterSpacing: '0.05em' }}>{compound}</span>
            )}
          </div>
        )
      })}
    </div>
  )
}

export default function LapTimeChart() {
  const { session, selectedDrivers } = useSessionContext()

  const params = session && selectedDrivers.length > 0 ? {
    year: session.year, race: session.race,
    session: session.sessionType, drivers: selectedDrivers.join(',')
  } : null

  const { data, isLoading, error } = useApiData('/api/strategy/laps', params)

  const { chartData, pitLines, driverColours, usedCompounds } = useMemo(() => {
    if (!data?.laps) return { chartData: [], pitLines: [], driverColours: {}, usedCompounds: [] }

    const laps    = data.laps
    const drivers = [...new Set(laps.map(l => l.driver))]

    // Colour map from session
    const colours = {}
    session?.drivers?.forEach(d => { colours[d.code] = d.colour })

    // All laps across all drivers, sorted
    const allLaps = [...new Set(laps.map(l => l.lap))].sort((a, b) => a - b)

    // Pivot rows
    const pivoted = allLaps.map(lap => {
      const row = { lap }
      drivers.forEach(d => {
        const entry = laps.find(l => l.lap === lap && l.driver === d)
        if (entry) {
          row[d]               = entry.time
          row[d + '_compound'] = entry.compound
          row[d + '_stint']    = entry.stintNumber
          row[d + '_pit']      = entry.isPitLap
          row[d + '_out']      = entry.isOutLap
        }
      })
      return row
    })

    // Pit stop lines (first lap of each new stint)
    const pitLines = []
    drivers.forEach(d => {
      const dl = laps.filter(l => l.driver === d).sort((a, b) => a.lap - b.lap)
      dl.forEach((l, i) => {
        if (i > 0 && l.stintNumber !== dl[i - 1].stintNumber) {
          pitLines.push({ lap: l.lap, colour: colours[d] || '#555' })
        }
      })
    })

    // FIXED: Only show compounds that actually appear in this data
    const usedSet = new Set()
    laps.forEach(l => { if (l.compound && l.compound !== 'UNKNOWN') usedSet.add(l.compound) })
    const usedCompounds = COMPOUND_ORDER.filter(c => usedSet.has(c))

    return { chartData: pivoted, pitLines, driverColours: colours, usedCompounds }
  }, [data, session])

  const drivers = session ? selectedDrivers : []

  const allTimes = chartData.flatMap(row => drivers.map(d => row[d]).filter(Boolean))
  const yMin = allTimes.length ? Math.floor(Math.min(...allTimes) - 0.5) : 80
  const yMax = allTimes.length ? Math.ceil(Math.max(...allTimes)  + 0.5) : 100

  return (
    <div className="panel-card" style={{ minHeight: 360 }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <h2 style={{ color: 'var(--brand-yellow)', fontFamily: 'Formula1, sans-serif', fontSize: 13, margin: 0 }}>
          LAP TIMES
        </h2>
        {session && (
          <span style={{ color: '#3d6655', fontSize: 11 }}>
            {session.year} · {session.race} · {session.sessionType}
          </span>
        )}
      </div>

      {/* Empty / loading states — standardised height, improved contrast */}
      {!session && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 280 }}>
          <p style={{ color: '#5a7a6a', fontSize: 12 }}>Load a session to see lap times</p>
        </div>
      )}
      {session && selectedDrivers.length === 0 && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 280 }}>
          <p style={{ color: '#5a7a6a', fontSize: 12 }}>Select drivers in the strip above</p>
        </div>
      )}
      {isLoading && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, height: 280 }}>
          <span className="spinner" />
          <p style={{ color: '#5a7a6a', fontSize: 12 }}>Fetching lap data…</p>
        </div>
      )}
      {error && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 280 }}>
          <p style={{ color: 'var(--brand-red)', fontSize: 12 }}>⚠ {error}</p>
        </div>
      )}

      {/* Chart */}
      {!isLoading && !error && chartData.length > 0 && (
        <ResponsiveContainer width="100%" height={300}>
          <ComposedChart data={chartData} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1a3329" vertical={false} />
            <XAxis
              dataKey="lap"
              stroke="#1a3329"
              tick={{ fill: '#5a7a6a', fontSize: 11 }}
              label={{ value: 'Lap', fill: '#3d6655', fontSize: 11, position: 'insideBottomRight', offset: -5 }}
            />
            <YAxis
              domain={[yMin, yMax]}
              stroke="#1a3329"
              tick={{ fill: '#5a7a6a', fontSize: 11 }}
              tickFormatter={fmtLapTime}
              width={56}
            />
            <Tooltip content={<CustomTooltip />} />

            {/* Pit stop reference lines */}
            {pitLines.map((pl, i) => (
              <ReferenceLine
                key={i} x={pl.lap}
                stroke={pl.colour} strokeDasharray="4 3"
                strokeOpacity={0.4} strokeWidth={1}
              />
            ))}

            {/* Driver lines */}
            {drivers.map(d => (
              <Line
                key={d}
                type="monotone"
                dataKey={d}
                stroke={driverColours[d] || '#00D9A3'}
                strokeWidth={2.5}
                dot={<CompoundDot dataKey={d} />}
                activeDot={{ r: 6, stroke: driverColours[d], strokeWidth: 2, fill: '#09110D' }}
                connectNulls={false}
                isAnimationActive={false}
              />
            ))}

            <Legend
              formatter={(value) => (
                <span style={{
                  color: driverColours[value] || '#ccc',
                  fontFamily: 'Formula1, sans-serif', fontSize: 11
                }}>
                  {value}
                </span>
              )}
            />
          </ComposedChart>
        </ResponsiveContainer>
      )}

      {/* FIXED compound legend — only shows compounds actually in this session's data */}
      {!isLoading && chartData.length > 0 && usedCompounds.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 8, flexWrap: 'wrap' }}>
          {usedCompounds.map(name => (
            <div key={name} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{
                width: 8, height: 8, borderRadius: '50%',
                backgroundColor: COMPOUND_COLOURS[name],
                display: 'inline-block',
                boxShadow: name === 'HARD' ? '0 0 0 1px #444' : 'none',
              }} />
              <span style={{ color: '#5a7a6a', fontSize: 10 }}>{name}</span>
            </div>
          ))}
          <span style={{ color: '#3d6655', fontSize: 10, marginLeft: 'auto' }}>
            Dots = compound · dashed line = pit stop
          </span>
        </div>
      )}
    </div>
  )
}
