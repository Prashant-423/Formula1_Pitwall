# =============================================================================
# PITWALL — FastAPI Entry Point
# =============================================================================
#
# HOW TO RUN:
#   cd Formula1/
#   .venv/bin/uvicorn pitwall.backend.main:app --reload --port 8000
#
#   OR from pitwall/backend/:
#   ../../../.venv/bin/uvicorn main:app --reload --port 8000
#
# Dashboard:   http://localhost:5173  (React dev server)
# API docs:    http://localhost:8000/docs  (FastAPI auto-generated)
# =============================================================================

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config import CORS_ORIGINS
from routers import session, strategy

app = FastAPI(
    title="Pitwall — @prashantonf1",
    description="F1 strategy dashboard API. Post-session via FastF1, live via OpenF1.",
    version="1.0.0",
)

# ── CORS — allow the React dev server to call the API ─────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ───────────────────────────────────────────────────────────────────
app.include_router(session.router,   prefix="/api/sessions",  tags=["Sessions"])
app.include_router(strategy.router,  prefix="/api/strategy",  tags=["Strategy"])

# ── Health check ──────────────────────────────────────────────────────────────
@app.get("/api/health")
def health():
    return {"status": "ok", "app": "pitwall"}
