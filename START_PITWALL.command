#!/bin/bash
# ============================================================
# PITWALL — Start Everything
# Double-click this file to launch the Pitwall dashboard.
# It opens two Terminal windows and your browser automatically.
# ============================================================

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
BACKEND_DIR="$SCRIPT_DIR/backend"
FRONTEND_DIR="$SCRIPT_DIR/frontend"
VENV="$SCRIPT_DIR/../.venv"

echo ""
echo "  PITWALL — Starting up..."
echo ""

# ── Window 1: Python backend ─────────────────────────────────
osascript <<EOF
tell application "Terminal"
  set backendWin to do script "
    echo ''; echo '  ● PITWALL BACKEND'; echo '';
    cd '$BACKEND_DIR';
    '$VENV/bin/pip' install -r requirements.txt -q;
    '$VENV/bin/uvicorn' main:app --reload --port 8000
  "
  set custom title of backendWin to "Pitwall — Engine"
  activate
end tell
EOF

echo "  Backend window opened. Waiting 5 seconds for it to start..."
sleep 5

# ── Window 2: React frontend ──────────────────────────────────
osascript <<EOF
tell application "Terminal"
  set frontendWin to do script "
    echo ''; echo '  ● PITWALL FRONTEND'; echo '';
    cd '$FRONTEND_DIR';
    npm install --silent;
    npm run dev
  "
  set custom title of frontendWin to "Pitwall — Screen"
  activate
end tell
EOF

echo "  Frontend window opened. Waiting 8 seconds for it to compile..."
sleep 8

# ── Open browser ──────────────────────────────────────────────
echo "  Opening browser..."
open "http://localhost:5173"

echo ""
echo "  Done. Your browser should have opened."
echo "  If it's blank, wait 10 more seconds and refresh."
echo ""
