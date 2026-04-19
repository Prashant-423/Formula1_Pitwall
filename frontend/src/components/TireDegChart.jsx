// =============================================================================
// TireDegChart — Tire Degradation (Panel 3)
// Lap time delta from stint start. Steeper slope = more degradation.
//
// COLOUR ENCODING (fixed):
//   Driver identity = line colour (team colour from session)
//   Stint number within driver = opacity (S1=100%, S2=65%, S3=45%)
//   Compound = line dash pattern (solid=Soft/Hard, dashed=Medium, dotted=Inter/Wet)
// =============================================================================
import { useMemo } from 'react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ReferenceLine, ResponsiveContainer
} from 'recharts'
import { useSessionContext } from '../context/SessionContext.jsx'
import { useApiData } from '../hooks/useSession.js'
import { hexToRgba } from '../constants.js'

// Dash pattern by compound — driver colours handle identity, compound handles line style
const COMPOUND_DASH = {
  SOFT:    '0',         // solid
  HARD:    '0',         // solid (but heavier weight)
  MEDIUM:  '8 3',       // dashed
  INTER:   '4 2',       // short dash
  WET:     '2 2',       // dotted
  UNKNOWN: '4 4',
}

// Opacity by stint index (0-based) within a driver
const STINT_OPACITY = [1.0, 0.6, 0.4, 0.3]

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: '#0f1f18', border: '1px solid #1a3329',
      borderRadius: 6, padding: '10px 14px', fontSize: 12,
    }}>
      <p style={{ color: '#5a7a6a', margin: '0 0 8px', fontSize: 11 }}>Lap in stint: {label}</p>
      {payload.map((p, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '3px 0' }}>
          <span style={{
            width: 20, height: 2,
            backgroundColor: p.stroke,
            display: 'inline-block',
            flexShrink: 0,
          }} />
          <span style={{ color: p.stroke, fontWeight: 700, minWidth: 80 }}>{p.name}</span>
          <span style={{ color: p.value >= 0 ? '#ff6666' : 'var(--brand-green)', fontFamily: 'monospace' }}>
            {p.value >= 0 ? '+' : ''}{p.value?.toFixed(3)}s
          </span>
        </div>
      ))}
    </div>
  )
}

export default function TireDegChart() {
  const { session, selectedDrivers } = useSessionContext()

  // Build colour map from session driver data
  const colourMap = useMemo(() => {
    const map = {}
    session?.drivers?.forEach(d => { map[d.code] = d.colour })
    return map
  }, [session])

  const params = session && selectedDrivers.length > 0 ? {
    year: session.year, race: session.race,
    session: session.sessionType, drivers: selectedDrivers.join(',')
  } : null

  const { data, isLoading, error } = useApiData('/api/strategy/tire-deg', params)

  const { series, chartData } = useMemo(() => {
    if (!data?.tireDeg) return { series: [], chartData: [] }

    const raw = data.tireDeg

    // Group by driver+stintNumber — key order determines opacity tier
    const stintsByDriver = {}
    raw.forEach(row => {
      if (!stintsByDriver[row.driver]) stintsByDriver[row.driver] = new Set()
      stintsByDriver[row.driver].add(row.stintNumber)
    })
    // Sort stint numbers per driver so S1 always gets highest opacity
    const stintIdxMap = {}  // { "NOR-1": 0, "NOR-2": 1, ... }
    Object.entries(stintsByDriver).forEach(([driver, stintSet]) => {
      const sorted = [...stintSet].sort((a, b) => a - b)
      sorted.forEach((stint, idx) => { stintIdxMap[`${driver}-${stint}`] = idx })
    })

    // Build series list
    const groups = {}
    raw.forEach(row => {
      const key = `${row.driver} S${row.stintNumber} (${row.compound[0]})`
      if (!groups[key]) {
        groups[key] = {
          driver:   row.driver,
          compound: row.compound,
          stint:    row.stintNumber,
          stintIdx: stintIdxMap[`${row.driver}-${row.stintNumber}`] ?? 0,
          points:   [],
        }
      }
      groups[key].points.push({ x: row.lapInStint, y: row.delta })
    })

    const series = Object.entries(groups).map(([label, g]) => ({ label, ...g }))

    // Pivot to chart data by lapInStint
    const maxLap = Math.max(...raw.map(r => r.lapInStint), 1)
    const chartData = Array.from({ length: maxLap }, (_, i) => {
      const row = { lap: i + 1 }
      series.forEach(s => {
        const pt = s.points.find(p => p.x === i + 1)
        if (pt) row[s.label] = pt.y
      })
      return row
    })

    return { series, chartData }
  }, [data])

  // Resolve line colour: team colour + opacity by stint index
  function resolveColour(driver, stintIdx) {
    const base    = colourMap[driver] || '#00D9A3'
    const opacity = STINT_OPACITY[Math.min(stintIdx, STINT_OPACITY.length - 1)]
    return hexToRgba(base, opacity)
  }

  return (
    <div className="panel-card" style={{ minHeight: 320 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <h2 style={{ color: 'var(--brand-yellow)', fontFamily: 'Formula1, sans-serif', fontSize: 13, margin: 0 }}>
          TYRE DEGRADATION
        </h2>
        {/* Replaced footer annotation with inline hint — less clutter */}
        <span
          title="Delta starts at 0 for the first lap of each stint. A rising slope means the tyre is losing pace."
          style={{ color: '#3d6655', fontSize: 10, cursor: 'help', userSelect: 'none' }}
        >
          Δ from stint-start ⓘ
        </span>
      </div>

      {!session && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 220 }}>
          <p style={{ color: '#5a7a6a', fontSize: 12 }}>Load a session</p>
        </div>
      )}
      {isLoading && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, height: 220 }}>
          <span className="spinner" />
          <p style={{ color: '#5a7a6a', fontSize: 12 }}>Fetching…</p>
        </div>
      )}
      {error && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 220 }}>
          <p style={{ color: 'var(--brand-red)', fontSize: 12 }}>⚠ {error}</p>
        </div>
      )}

      {!isLoading && !error && chartData.length > 0 && (
        <ResponsiveContainer width="100%" height={256}>
          <LineChart data={chartData} margin={{ top: 5, right: 10, left: 5, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1a3329" vertical={false} />
            <XAxis
              dataKey="lap"
              stroke="#1a3329"
              tick={{ fill: '#5a7a6a', fontSize: 11 }}
              label={{ value: 'Lap in stint', fill: '#3d6655', fontSize: 10, position: 'insideBottomRight', offset: -5 }}
            />
            <YAxis
              stroke="#1a3329"
              tick={{ fill: '#5a7a6a', fontSize: 11 }}
              tickFormatter={v => `${v >= 0 ? '+' : ''}${v.toFixed(2)}s`}
              width={54}
            />
            <Tooltip content={<CustomTooltip />} />
            {/* Zero line — the reference pace */}
            <ReferenceLine y={0} stroke="#2a4a3a" strokeDasharray="4 2" label={{ value: 'base', fill: '#2a4a3a', fontSize: 9, position: 'insideTopLeft' }} />

            {series.map(s => (
              <Line
                key={s.label}
                type="monotone"
                dataKey={s.label}
                name={s.label}
                stroke={resolveColour(s.driver, s.stintIdx)}
                strokeWidth={2}
                strokeDasharray={COMPOUND_DASH[s.compound] || '0'}
                dot={false}
                isAnimationActive={false}
                connectNulls={false}
              />
            ))}

            <Legend
              wrapperStyle={{ paddingTop: 8 }}
              formatter={(value) => {
                const s = series.find(x => x.label === value)
                if (!s) return <span style={{ color: '#888', fontSize: 10 }}>{value}</span>
                return (
                  <span style={{ color: resolveColour(s.driver, s.stintIdx), fontSize: 10 }}>
                    {value}
                  </span>
                )
              }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
