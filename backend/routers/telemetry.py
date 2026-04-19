# =============================================================================
# PITWALL — Telemetry Router
# =============================================================================
# Powers the Tier 2 visual analysis panels.
#
# ENDPOINTS:
#   GET /api/telemetry/traces
#       → Speed, throttle, brake, nGear vs distance for two drivers on a lap
#       → Params: year, race, session, d1, d2, lap (default: fastest)
#       → Response: [{"distance": 0, "speed_d1": 312, "speed_d2": 308, ...}]
#
#   GET /api/telemetry/domination
#       → 32-sector track domination data — which driver is faster in each mini-sector
#       → Response: [{"sector": 0, "winner": "NOR", "gap_ms": 45, "colour": "#ff8700"}, ...]
#
#   GET /api/telemetry/positions
#       → Race position vs lap for all drivers (Position Chart panel)
#       → Response: [{"lap": 1, "driver": "NOR", "position": 1, "team_colour": "#ff8700"}]
#
#   GET /api/telemetry/gaps
#       → Time gap to leader over the race (Gap to Leader panel)
#       → Response: [{"lap": 1, "driver": "NOR", "gap": 0.0}, {"lap": 1, "driver": "VER", "gap": 1.234}]
#
#   GET /api/telemetry/overtakes
#       → Auto-detected overtakes (reuses Overtake_Analysis logic)
#       → Response: [{"lap": 23, "overtaking": "NOR", "overtaken": "VER", "speed_delta": 18.3, "drs": true}]
#
# USED BY: TelemetryTraces.jsx, TrackDomination.jsx, PositionChart.jsx (Week 2)
# =============================================================================

# [ PLACEHOLDER — code goes here in Week 2 ]
