# =============================================================================
# PITWALL — Session Router
# /api/sessions/*
# =============================================================================

from fastapi import APIRouter, HTTPException
from services.fastf1_service import (
    get_available_races,
    load_session,
    get_session_drivers,
)

router = APIRouter()


@router.get("/{year}")
def list_races(year: int):
    """
    GET /api/sessions/{year}
    Returns list of races in the calendar for the given year.
    Used by the Year + Race dropdowns in SessionPicker.
    """
    try:
        races = get_available_races(year)
        return {"year": year, "races": races}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{year}/{race}/{session_type}")
def load_session_endpoint(year: int, race: str, session_type: str):
    """
    GET /api/sessions/{year}/{race}/{session_type}
    Loads the session via FastF1 and returns basic metadata + driver list.
    This is the endpoint called when the user clicks [Load] in SessionPicker.

    First call will trigger FastF1 download (10–20s). Subsequent calls are instant.
    """
    try:
        sess    = load_session(year, race, session_type)
        drivers = get_session_drivers(year, race, session_type)
        return {
            "year":        year,
            "race":        race,
            "sessionType": session_type,
            "totalLaps":   int(sess.laps["LapNumber"].max()) if not sess.laps.empty else 0,
            "drivers":     drivers,
            "status":      "loaded",
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to load session: {str(e)}")


@router.get("/{year}/{race}/{session_type}/drivers")
def get_drivers(year: int, race: str, session_type: str):
    """
    GET /api/sessions/{year}/{race}/{session_type}/drivers
    Returns driver list with team info. Session must already be loaded.
    """
    try:
        drivers = get_session_drivers(year, race, session_type)
        return {"drivers": drivers}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
