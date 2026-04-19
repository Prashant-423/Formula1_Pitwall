# =============================================================================
# PITWALL — Strategy Router
# /api/strategy/*
# =============================================================================

from fastapi import APIRouter, HTTPException, Query
from typing import Optional
from services.fastf1_service import (
    get_laps,
    get_stints,
    get_tire_deg,
    get_pit_window,
)

router = APIRouter()


def _parse_drivers(drivers_param: str) -> list[str]:
    """Parse comma-separated driver codes into a list, e.g. 'NOR,VER' → ['NOR', 'VER']"""
    return [d.strip().upper() for d in drivers_param.split(",") if d.strip()]


@router.get("/laps")
def laps_endpoint(
    year:        int    = Query(..., description="Season year, e.g. 2026"),
    race:        str    = Query(..., description="Race name, e.g. 'Japan'"),
    session:     str    = Query(..., description="Session type: Q, R, FP1, FP2, FP3"),
    drivers:     str    = Query(..., description="Comma-separated driver codes, e.g. 'NOR,VER'"),
):
    """
    GET /api/strategy/laps?year=2026&race=Japan&session=Q&drivers=NOR,VER

    Returns lap-by-lap data for selected drivers.
    Used by: LapTimeChart
    """
    try:
        driver_list = _parse_drivers(drivers)
        data = get_laps(year, race, session, driver_list)
        return {"laps": data, "drivers": driver_list}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/stints")
def stints_endpoint(
    year:    int = Query(...),
    race:    str = Query(...),
    session: str = Query(...),
    drivers: str = Query(...),
):
    """
    GET /api/strategy/stints?year=2026&race=Japan&session=Q&drivers=NOR,VER

    Returns per-stint summary table.
    Used by: StintComparison
    """
    try:
        driver_list = _parse_drivers(drivers)
        data = get_stints(year, race, session, driver_list)
        return {"stints": data, "drivers": driver_list}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/tire-deg")
def tire_deg_endpoint(
    year:    int = Query(...),
    race:    str = Query(...),
    session: str = Query(...),
    drivers: str = Query(...),
):
    """
    GET /api/strategy/tire-deg?year=2026&race=Japan&session=Q&drivers=NOR,VER

    Returns lap-time-delta-from-stint-start per driver/stint.
    Used by: TireDegChart
    """
    try:
        driver_list = _parse_drivers(drivers)
        data = get_tire_deg(year, race, session, driver_list)
        return {"tireDeg": data, "drivers": driver_list}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/pit-window")
def pit_window_endpoint(
    year:    int           = Query(...),
    race:    str           = Query(...),
    session: str           = Query(...),
    driver1: str           = Query(...),
    driver2: Optional[str] = Query(None),
):
    """
    GET /api/strategy/pit-window?year=2026&race=Japan&session=R&driver1=NOR&driver2=VER

    Returns pit window analysis for up to 2 drivers.
    Used by: PitWindow panel
    """
    try:
        data = get_pit_window(year, race, session, driver1.upper(), driver2.upper() if driver2 else None)
        return {"pitWindow": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
