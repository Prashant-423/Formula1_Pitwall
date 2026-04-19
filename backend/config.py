# =============================================================================
# PITWALL — Backend Config
# =============================================================================
# Central configuration. Edit this when a new race is added to the calendar
# or when team colours change mid-season.
# =============================================================================

from pathlib import Path

# ── Paths ─────────────────────────────────────────────────────────────────────
PROJECT_ROOT = Path(__file__).parent.parent.parent   # → Formula1/
CACHE_PATH   = PROJECT_ROOT / "cache"                 # → Formula1/cache/

# ── Brand colours ─────────────────────────────────────────────────────────────
BRAND = {
    "background":   "#09110D",
    "green":        "#00D9A3",
    "yellow":       "#f0e04e",
    "red":          "#ff4444",
    "data_gap":     "#00FF87",
    "teammate":     "#dd44ff",
    "panel":        "#0f1f18",
    "border":       "#1a3329",
}

# ── Tyre compound colours ──────────────────────────────────────────────────────
COMPOUND_COLOURS = {
    "SOFT":    "#E8002D",
    "MEDIUM":  "#FFF200",
    "HARD":    "#FFFFFF",
    "INTER":   "#39B54A",
    "WET":     "#0067FF",
    "UNKNOWN": "#888888",
}

# ── 2026 team colours (mirrors overlay_config.py) ─────────────────────────────
TEAM_COLOURS = {
    "Red Bull Racing":  "#3671C6",
    "McLaren":          "#FF8000",
    "Ferrari":          "#E80020",
    "Mercedes":         "#27F4D2",
    "Aston Martin":     "#229971",
    "Alpine":           "#FF87BC",
    "Williams":         "#64C4FF",
    "Racing Bulls":     "#6692FF",
    "Sauber":           "#52E252",
    "Haas F1 Team":     "#B6BABD",
    # fallback
    "Unknown":          "#FFFFFF",
}

# ── 2026 driver → team mapping ─────────────────────────────────────────────────
DRIVER_TEAMS = {
    "VER": "Red Bull Racing",   "LAW": "Red Bull Racing",
    "NOR": "McLaren",           "PIA": "McLaren",
    "LEC": "Ferrari",           "HAM": "Ferrari",
    "RUS": "Mercedes",          "ANT": "Mercedes",
    "ALO": "Aston Martin",      "STR": "Aston Martin",
    "GAS": "Alpine",            "DOO": "Alpine",
    "SAI": "Williams",          "ALB": "Williams",
    "TSU": "Racing Bulls",      "HAD": "Racing Bulls",
    "HUL": "Sauber",            "BOR": "Sauber",
    "OCO": "Haas F1 Team",      "BEA": "Haas F1 Team",
}

# ── Session type labels ────────────────────────────────────────────────────────
SESSION_LABELS = {
    "FP1": "Practice 1",
    "FP2": "Practice 2",
    "FP3": "Practice 3",
    "SQ":  "Sprint Qualifying",
    "SS":  "Sprint",
    "Q":   "Qualifying",
    "R":   "Race",
}

# ── OpenF1 base URL ────────────────────────────────────────────────────────────
OPENF1_BASE_URL = "https://api.openf1.org/v1"

# ── CORS origins (React dev server) ───────────────────────────────────────────
CORS_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]
