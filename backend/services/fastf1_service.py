# =============================================================================
# PITWALL — FastF1 Service
# =============================================================================
# Post-session data layer. All functions return plain Python dicts/lists —
# fully JSON-serialisable, ready to hand straight to FastAPI response models.
#
# SESSION CACHE: Sessions are cached in memory after first load.
# A 2026 session can take 10–20 seconds to load the first time; subsequent
# calls are instant. The cache persists for the lifetime of the server process.
# =============================================================================

import math
import fastf1
import pandas as pd
import numpy as np
from pathlib import Path
from typing import Optional

from config import CACHE_PATH, TEAM_COLOURS, DRIVER_TEAMS, COMPOUND_COLOURS

# ── Enable FastF1 cache (shared with your overlay scripts) ────────────────────
fastf1.Cache.enable_cache(str(CACHE_PATH))

# ── In-memory session cache: key = (year, race, session_type) ─────────────────
_SESSION_CACHE: dict = {}


# =============================================================================
# SESSION LOADING
# =============================================================================

def load_session(year: int, race: str, session_type: str):
    """
    Load a FastF1 session (with caching). Raises on failure.
    race: full name e.g. 'Japan', 'China', 'Miami'
    session_type: 'Q', 'R', 'FP1', 'FP2', 'FP3', 'SQ', 'SS'
    """
    key = (year, race, session_type)
    if key in _SESSION_CACHE:
        return _SESSION_CACHE[key]

    print(f"[FastF1] Loading {year} {race} {session_type}…")
    sess = fastf1.get_session(year, race, session_type)
    sess.load(laps=True, telemetry=False, weather=False, messages=False)
    _SESSION_CACHE[key] = sess
    print(f"[FastF1] Loaded — {len(sess.laps)} laps total")
    return sess


def get_available_races(year: int) -> list[dict]:
    """
    Return list of races for the given year from the FastF1 event schedule.
    Returns: [{"round": 1, "name": "China", "location": "Shanghai", "date": "2026-03-22"}, ...]
    """
    try:
        schedule = fastf1.get_event_schedule(year, include_testing=False)
        races = []
        for _, row in schedule.iterrows():
            races.append({
                "round":    int(row.get("RoundNumber", 0)),
                "name":     str(row.get("EventName", "")),
                "location": str(row.get("Location", "")),
                "country":  str(row.get("Country", "")),
                "date":     str(row.get("EventDate", ""))[:10],
            })
        return races
    except Exception as e:
        print(f"[FastF1] Schedule load error: {e}")
        # Fallback to known 2026 races
        return [
            {"round": 1, "name": "Chinese Grand Prix",    "location": "Shanghai",    "country": "China",   "date": "2026-03-22"},
            {"round": 2, "name": "Japanese Grand Prix",   "location": "Suzuka",      "country": "Japan",   "date": "2026-04-05"},
            {"round": 5, "name": "Miami Grand Prix",      "location": "Miami",       "country": "USA",     "date": "2026-05-04"},
            {"round": 8, "name": "Monaco Grand Prix",     "location": "Monaco",      "country": "Monaco",  "date": "2026-05-24"},
            {"round": 9, "name": "Spanish Grand Prix",    "location": "Barcelona",   "country": "Spain",   "date": "2026-06-01"},
        ]


def get_session_drivers(year: int, race: str, session_type: str) -> list[dict]:
    """
    Return driver list for a session, with team name and colour.
    Returns: [{"code": "NOR", "name": "Lando Norris", "team": "McLaren", "colour": "#FF8000"}, ...]
    """
    sess = load_session(year, race, session_type)
    drivers = []
    seen = set()
    for driver_code in sess.laps["Driver"].unique():
        if driver_code in seen:
            continue
        seen.add(driver_code)
        try:
            info = sess.get_driver(driver_code)
            team = str(info.get("TeamName", DRIVER_TEAMS.get(driver_code, "Unknown")))
            full_name = str(info.get("FullName", driver_code))
        except Exception:
            team = DRIVER_TEAMS.get(driver_code, "Unknown")
            full_name = driver_code
        colour = TEAM_COLOURS.get(team, "#FFFFFF")
        drivers.append({
            "code":   driver_code,
            "name":   full_name,
            "team":   team,
            "colour": colour,
        })
    return sorted(drivers, key=lambda d: d["code"])


# =============================================================================
# LAP DATA — used by LapTimeChart
# =============================================================================

def _filter_laps(laps_df: pd.DataFrame) -> pd.DataFrame:
    """
    Apply the same IQR outlier filter used in lap_time_chart.py.
    Keeps only 'IsAccurate' laps and drops statistical outliers.
    """
    df = laps_df.copy()
    df = df[df["IsAccurate"] == True].copy()
    df["LapTimeSec"] = df["LapTime"].dt.total_seconds()
    df = df.dropna(subset=["LapTimeSec"])
    if df.empty:
        return df

    q1  = df["LapTimeSec"].quantile(0.25)
    q3  = df["LapTimeSec"].quantile(0.75)
    iqr = q3 - q1
    df = df[
        (df["LapTimeSec"] >= q1 - 2.0 * iqr) &
        (df["LapTimeSec"] <= q3 + 2.0 * iqr)
    ].copy()
    df["Compound"] = df["Compound"].fillna("UNKNOWN").str.upper()
    return df.reset_index(drop=True)


def get_laps(year: int, race: str, session_type: str, drivers: list[str]) -> list[dict]:
    """
    Return lap-by-lap data for the given drivers.
    Used by: LapTimeChart, Gap panel.

    Returns: [
      {
        "lap": 1, "driver": "NOR", "time": 91.234,
        "compound": "SOFT", "stintNumber": 1,
        "isPitLap": false, "isOutLap": false,
        "teamColour": "#FF8000"
      }, ...
    ]
    """
    sess = load_session(year, race, session_type)
    result = []

    for driver in drivers:
        raw = sess.laps.pick_drivers(driver).copy()
        if raw.empty:
            continue

        # Mark pit/out laps BEFORE filtering (filtering removes them as outliers)
        raw["LapTimeSec_raw"] = raw["LapTime"].dt.total_seconds()
        pit_laps  = set(raw[raw["PitInTime"].notna()]["LapNumber"].tolist())
        out_laps  = set(raw[raw["PitOutTime"].notna()]["LapNumber"].tolist())

        filtered = _filter_laps(raw)
        if filtered.empty:
            continue

        try:
            info = sess.get_driver(driver)
            team = str(info.get("TeamName", DRIVER_TEAMS.get(driver, "Unknown")))
        except Exception:
            team = DRIVER_TEAMS.get(driver, "Unknown")
        colour = TEAM_COLOURS.get(team, "#FFFFFF")

        for _, row in filtered.iterrows():
            lap_num = int(row["LapNumber"])
            result.append({
                "lap":         lap_num,
                "driver":      driver,
                "time":        round(float(row["LapTimeSec"]), 3),
                "compound":    str(row["Compound"]),
                "stintNumber": int(row.get("Stint", 1)) if not pd.isna(row.get("Stint", 1)) else 1,
                "isPitLap":    lap_num in pit_laps,
                "isOutLap":    lap_num in out_laps,
                "teamColour":  colour,
            })

    return sorted(result, key=lambda x: (x["driver"], x["lap"]))


# =============================================================================
# STINT DATA — used by StintComparison
# =============================================================================

def _compute_stints(laps_df: pd.DataFrame, driver: str) -> list[dict]:
    """
    Build per-stint summary from filtered lap data.
    Returns list of dicts: one per stint.
    """
    stints = []
    if laps_df.empty:
        return stints

    # Group by Stint column (FastF1 assigns stint numbers)
    for stint_num, group in laps_df.groupby("Stint"):
        if group.empty:
            continue
        times    = group["LapTimeSec"].dropna()
        compound = str(group["Compound"].mode()[0]) if not group["Compound"].empty else "UNKNOWN"
        lap_start = int(group["LapNumber"].min())
        lap_end   = int(group["LapNumber"].max())
        n_laps    = len(times)
        avg_pace  = float(times.mean()) if not times.empty else float("nan")

        # Deg rate = slope of lap time vs lap-in-stint (seconds per lap)
        lap_in_stint = list(range(1, n_laps + 1))
        deg_rate = 0.0
        if n_laps >= 3:
            try:
                coeffs   = np.polyfit(lap_in_stint, times.values, 1)
                deg_rate = float(coeffs[0])  # slope in s/lap
            except Exception:
                deg_rate = 0.0

        stints.append({
            "driver":      driver,
            "stintNumber": int(stint_num),
            "compound":    compound,
            "lapStart":    lap_start,
            "lapEnd":      lap_end,
            "laps":        n_laps,
            "avgPace":     round(avg_pace, 3) if not math.isnan(avg_pace) else None,
            "degRate":     round(deg_rate, 4),
        })
    return stints


def get_stints(year: int, race: str, session_type: str, drivers: list[str]) -> list[dict]:
    """
    Return stint summary table for the given drivers.
    Used by: StintComparison panel.
    """
    sess = load_session(year, race, session_type)
    result = []

    for driver in drivers:
        raw      = sess.laps.pick_drivers(driver).copy()
        filtered = _filter_laps(raw)
        result.extend(_compute_stints(filtered, driver))

    return result


# =============================================================================
# TIRE DEG — used by TireDegChart
# =============================================================================

def get_tire_deg(year: int, race: str, session_type: str, drivers: list[str]) -> list[dict]:
    """
    Return lap-time-delta-from-stint-start for each driver/stint.
    The delta starts at 0.0 for the first lap of a stint and grows as the
    tyre degrades. Useful for comparing deg slopes across compounds/drivers.

    Returns: [
      {"lapInStint": 1, "driver": "NOR", "compound": "SOFT",
       "stintNumber": 1, "delta": 0.0}, ...
    ]
    """
    sess = load_session(year, race, session_type)
    result = []

    for driver in drivers:
        raw      = sess.laps.pick_drivers(driver).copy()
        filtered = _filter_laps(raw)
        if filtered.empty:
            continue

        for stint_num, group in filtered.groupby("Stint"):
            group = group.sort_values("LapNumber").reset_index(drop=True)
            compound = str(group["Compound"].mode()[0]) if not group["Compound"].empty else "UNKNOWN"
            times = group["LapTimeSec"].values

            if len(times) == 0:
                continue

            # Delta from the median of the first 3 laps (more stable than first lap alone)
            base_time = float(np.median(times[:min(3, len(times))]))

            for i, t in enumerate(times):
                result.append({
                    "lapInStint":  i + 1,
                    "driver":      driver,
                    "compound":    compound,
                    "stintNumber": int(stint_num),
                    "delta":       round(float(t) - base_time, 3),
                })

    return result


# =============================================================================
# PIT WINDOW — used by PitWindow panel
# =============================================================================

def get_pit_window(
    year: int, race: str, session_type: str,
    driver1: str, driver2: Optional[str] = None
) -> dict:
    """
    Simple undercut/overcut pit window analysis.
    For each driver: projects when their current tyre deg slope crosses
    the crossover threshold vs their optimal alternative compound.

    Returns a dict with projected optimal pit lap ranges.
    """
    drivers = [driver1] + ([driver2] if driver2 else [])
    stints  = get_stints(year, race, session_type, drivers)
    laps    = get_laps(year, race, session_type, drivers)

    if not stints or not laps:
        return {"error": "Insufficient data for pit window analysis"}

    # Find the latest/current stint for each driver
    windows = {}
    for driver in drivers:
        d_stints = [s for s in stints if s["driver"] == driver]
        d_laps   = [l for l in laps   if l["driver"] == driver]
        if not d_stints or not d_laps:
            continue

        # Get the last stint
        last_stint = max(d_stints, key=lambda s: s["stintNumber"])
        deg_rate   = last_stint["degRate"]  # s/lap

        # Current lap estimate (last clean lap number)
        current_lap  = max(l["lap"] for l in d_laps)
        stint_start  = last_stint["lapStart"]
        laps_on_tyre = current_lap - stint_start

        # Average time lost per lap: 1.5s tyre delta (standard compound crossover assumption)
        # Real undercut gain is typically 0.5–2s. We use a conservative 1.2s.
        TIME_DELTA_PER_LAP    = 1.2   # seconds gained per lap on fresher tyre
        PIT_STOP_TIME_LOSS    = 22.0  # seconds lost per pit stop (typical)

        if abs(deg_rate) < 0.001:
            # Not enough deg to model
            windows[driver] = {
                "optimalPitLap":    None,
                "windowOpen":       None,
                "windowClose":      None,
                "currentLap":       current_lap,
                "lapsOnTyre":       laps_on_tyre,
                "degRate":          deg_rate,
                "recommendation":   "Tyre deg insufficient to model pit window",
            }
            continue

        # Laps needed on new tyre to recover pit stop time loss:
        # pit_loss / (gain_per_lap - deg_rate_old) = laps needed
        gain_per_lap = TIME_DELTA_PER_LAP + abs(deg_rate)
        if gain_per_lap <= 0:
            laps_to_recover = 999
        else:
            laps_to_recover = math.ceil(PIT_STOP_TIME_LOSS / gain_per_lap)

        # Total race laps (approximation from lap count)
        total_laps = max(l["lap"] for l in d_laps)
        remaining  = total_laps - current_lap  # already wrong since we filtered — good enough

        optimal_pit_lap = current_lap + max(0, laps_to_recover - 5)
        window_open     = max(stint_start + 5, optimal_pit_lap - 3)
        window_close    = optimal_pit_lap + 4

        if abs(deg_rate) > 0.15:
            rec = f"Tyre deg is steep ({deg_rate:+.3f}s/lap). Pit soon."
        elif abs(deg_rate) > 0.07:
            rec = f"Moderate deg ({deg_rate:+.3f}s/lap). Optimal window is laps {window_open}–{window_close}."
        else:
            rec = f"Low deg ({deg_rate:+.3f}s/lap). Can extend."

        windows[driver] = {
            "optimalPitLap": optimal_pit_lap,
            "windowOpen":    window_open,
            "windowClose":   window_close,
            "currentLap":    current_lap,
            "lapsOnTyre":    laps_on_tyre,
            "degRate":       deg_rate,
            "recommendation": rec,
        }

    # If two drivers, add undercut note
    if driver2 and driver1 in windows and driver2 in windows:
        w1 = windows[driver1]["optimalPitLap"]
        w2 = windows[driver2]["optimalPitLap"]
        if w1 and w2:
            diff = w1 - w2
            if abs(diff) <= 3:
                note = f"Pit windows overlap — undercut risk is high between laps {min(w1,w2)}–{max(w1,w2)}."
            elif diff < 0:
                note = f"{driver1} should pit {abs(diff)} laps before {driver2}."
            else:
                note = f"{driver2} should pit {abs(diff)} laps before {driver1}."
            windows["note"] = note

    return windows
