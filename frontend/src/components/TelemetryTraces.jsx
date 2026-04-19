// =============================================================================
// TelemetryTraces — Telemetry Channels vs Distance (Tier 2, Panel 6)
// =============================================================================
// The detailed lap breakdown panel. Shows speed, throttle, brake, and gear for
// two drivers overlaid on the same axes, aligned by distance.
//
// LAYOUT (stacked charts, shared x-axis = distance in metres):
//   ┌──────────────────────┐
//   │  Speed (km/h)        │  ← main chart, largest
//   ├──────────────────────┤
//   │  Throttle %          │  ← 0–100
//   ├──────────────────────┤
//   │  Brake               │  ← binary on/off bar
//   ├──────────────────────┤
//   │  Gear                │  ← 1–8
//   └──────────────────────┘
//
// FEATURES:
//   - Hover syncs across all 4 charts simultaneously
//   - Driver 1 in brand green, Driver 2 in yellow
//   - Click on track map (Track Domination panel) to jump to that distance
//
// DATA SOURCE: GET /api/telemetry/traces
//
// BUILT IN: Week 2, Day 5
// =============================================================================

// [ PLACEHOLDER — code goes here in Week 2 ]
