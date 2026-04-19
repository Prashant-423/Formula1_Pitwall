# Pitwall — @prashantonf1 Strategy Dashboard

Browser-based F1 strategy command centre. Post-session analysis + live race-day companion.

---

## First-time setup (run once)

### 1. Install backend dependencies into your existing venv
```bash
# From Formula1/ root:
.venv/bin/pip install -r pitwall/backend/requirements.txt
```
This installs FastAPI + uvicorn on top of your existing FastF1 environment. Takes ~30 seconds.

### 2. Install frontend dependencies
```bash
# Requires Node.js v18+. Check with: node -v
cd pitwall/frontend
npm install
```

---

## Running the dashboard

Open **two terminals**, both from your `Formula1/` folder:

**Terminal 1 — Backend:**
```bash
cd pitwall/backend
../../.venv/bin/uvicorn main:app --reload --port 8000
```
Backend API: http://localhost:8000  
API docs (auto-generated): http://localhost:8000/docs

**Terminal 2 — Frontend:**
```bash
cd pitwall/frontend
npm run dev
```
Dashboard: **http://localhost:5173**

---

## Using the dashboard

1. Open http://localhost:5173
2. Select **2026** → **Japan** (or China) → **Q** → click **Load**
3. First load takes ~15 seconds (FastF1 fetches the data — uses your existing cache/ if already cached)
4. Select up to 2 drivers using the driver buttons in the top bar
5. All strategy panels update automatically

---

## Week 1 panels (built)

| Panel | Description |
|-------|-------------|
| Lap Time Chart | Lap times vs lap number, compound-coloured dots, pit stop markers |
| Tyre Degradation | Delta from stint-start pace, deg slope per compound |
| Stint Comparison | Side-by-side stint table with avg pace + deg rate |
| Pit Window | Undercut/overcut window estimation (race sessions) |

## Week 2 panels (coming next)
Telemetry Traces · Track Domination · Position Chart · Gap to Leader · Overtake Log

## Week 3 panels (coming)
Live Timing Board · Live Tyre Tracker · Race Control Feed · Screenshot Export

---

## Project structure
```
pitwall/
├── backend/
│   ├── main.py                  ← FastAPI app entry — run this
│   ├── config.py                ← Brand colours, team colours, paths
│   ├── requirements.txt         ← pip install this first
│   ├── services/
│   │   └── fastf1_service.py    ← All data logic (sessions, laps, stints, deg)
│   └── routers/
│       ├── session.py           ← /api/sessions/* endpoints
│       └── strategy.py          ← /api/strategy/* endpoints
└── frontend/
    ├── package.json
    ├── vite.config.js           ← Proxies /api → localhost:8000
    ├── tailwind.config.js       ← Brand colours as Tailwind classes
    └── src/
        ├── App.jsx              ← Root layout
        ├── context/SessionContext.jsx  ← Global session state
        ├── hooks/useSession.js  ← Data fetching hook
        ├── styles/brand.css     ← F1 font + CSS variables
        └── components/
            ├── SessionPicker.jsx
            ├── LapTimeChart.jsx
            ├── TireDegChart.jsx
            ├── StintComparison.jsx
            ├── PitWindow.jsx
            └── views/StrategyView.jsx
```
