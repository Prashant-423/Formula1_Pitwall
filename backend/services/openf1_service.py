# =============================================================================
# PITWALL — OpenF1 Live Data Service
# =============================================================================
# Real-time data layer. Polls the OpenF1 API (openf1.org) during live sessions
# and caches responses to avoid hammering the API.
#
# WHAT THIS FILE DOES:
#   - Polls OpenF1 every 5 seconds for: positions, intervals, sector times,
#     tire compounds, stints, race control messages, weather
#   - Normalises the OpenF1 response format into the same shape as FastF1 data
#     (so the frontend components don't need to care which source is active)
#   - Detects whether a session is live (compares session start time to now)
#   - Provides a clean async generator for the WebSocket router to consume
#
# ENDPOINTS THIS POWERS:
#   WS  /ws/live               → WebSocket stream of live session updates
#   GET /api/live/positions    → current running order snapshot
#   GET /api/live/tire-tracker → current compound + stint age per driver
#   GET /api/live/race-control → flag/SC/VSC/penalty messages
#
# OPENF1 ENDPOINTS USED:
#   /position, /intervals, /stints, /car_data, /race_control, /weather
#   Full docs: https://openf1.org/#introduction
#
# BUILT IN: Week 3, Day 9
# =============================================================================

# [ PLACEHOLDER — code goes here in Week 3 ]
