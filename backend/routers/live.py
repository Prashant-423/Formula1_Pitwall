# =============================================================================
# PITWALL — Live Data Router
# =============================================================================
# Powers the Tier 3 real-time panels via WebSocket and REST snapshots.
#
# ENDPOINTS:
#   WS  /ws/live
#       → WebSocket connection. Backend polls OpenF1 every 5s and pushes:
#         { "type": "positions" | "tires" | "race_control", "data": [...] }
#       → React frontend subscribes and updates panels in real-time
#
#   GET /api/live/session-status
#       → Is a session currently live? Returns { "live": true/false, "session": "Q" }
#
#   GET /api/live/positions
#       → Current running order snapshot (REST fallback)
#
#   GET /api/live/tire-tracker
#       → Current compound + stint age per driver
#       → Response: [{"driver": "NOR", "compound": "SOFT", "stint_lap": 12, "projected_window": [3, 8]}]
#
#   GET /api/live/race-control
#       → Latest race control messages (flags, SC, VSC, penalties)
#       → Response: [{"time": "14:32:01", "flag": "YELLOW", "message": "Incident T3"}]
#
# USED BY: LiveTimingBoard.jsx, LiveTireTracker.jsx, RaceControlFeed.jsx (Week 3)
# =============================================================================

# [ PLACEHOLDER — code goes here in Week 3 ]
