// =============================================================================
// PITWALL — Shared Constants
// Single source of truth for colours, labels, and mappings used across
// multiple components. Import from here — never redefine locally.
// =============================================================================

export const COMPOUND_COLOURS = {
  SOFT:    '#E8002D',
  MEDIUM:  '#FFF200',
  HARD:    '#FFFFFF',
  INTER:   '#39B54A',
  WET:     '#0067FF',
  UNKNOWN: '#888888',
}

export const COMPOUND_ORDER = ['SOFT', 'MEDIUM', 'HARD', 'INTER', 'WET']

export const SESSION_LABELS = {
  FP1: 'Practice 1',
  FP2: 'Practice 2',
  FP3: 'Practice 3',
  SQ:  'Sprint Qualifying',
  SS:  'Sprint',
  Q:   'Qualifying',
  R:   'Race',
}

// Which session types support pit window / strategy analysis
export const RACE_SESSIONS = ['R', 'SS']

// Convert hex colour to rgba string
export function hexToRgba(hex, alpha) {
  const clean = hex.replace('#', '')
  const r = parseInt(clean.slice(0, 2), 16)
  const g = parseInt(clean.slice(2, 4), 16)
  const b = parseInt(clean.slice(4, 6), 16)
  return `rgba(${r},${g},${b},${alpha})`
}

// Format seconds → m:ss.sss
export function fmtLapTime(secs) {
  if (!secs) return '—'
  const m = Math.floor(secs / 60)
  const s = (secs - m * 60).toFixed(3).padStart(6, '0')
  return `${m}:${s}`
}
