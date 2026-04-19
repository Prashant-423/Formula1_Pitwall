#!/bin/bash
# =============================================================================
# PITWALL — Push to GitHub
# Double-click this file to set up your GitHub repository.
# =============================================================================

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

clear
echo ""
echo "  ╔══════════════════════════════════════╗"
echo "  ║   PITWALL — GitHub Setup             ║"
echo "  ╚══════════════════════════════════════╝"
echo ""

# ── Step 1: Check git is available ───────────────────────────────────────────
if ! command -v git &> /dev/null; then
  echo "  ✗ Git not found."
  echo ""
  echo "  Please install Xcode Command Line Tools by running this in Terminal:"
  echo "    xcode-select --install"
  echo ""
  read -p "  Press ENTER to exit."
  exit 1
fi

echo "  ✓ Git found: $(git --version)"
echo ""

# ── Step 2: Initialise git repo (only if not already done) ───────────────────
if [ -d ".git" ]; then
  echo "  ✓ Git repo already initialised."
else
  echo "  Initialising git repository..."
  git init -b main
  echo "  ✓ Repo initialised."
fi

echo ""

# ── Step 3: Make the first commit ─────────────────────────────────────────────
if git diff --cached --quiet && git diff --quiet && [ -z "$(git status --porcelain)" ]; then
  echo "  ✓ Nothing new to commit — repo is already up to date."
else
  echo "  Adding files and making first commit..."
  git add .
  git commit -m "feat: Pitwall v1.0 — F1 strategy dashboard (@prashantonf1)

  Week 1 complete:
  - FastAPI backend with FastF1 data pipeline
  - Lap time chart, tyre degradation chart, stint comparison, pit window
  - React + Vite + Recharts frontend
  - Formula1 brand design system"
  echo ""
  echo "  ✓ First commit done."
fi

echo ""
echo "  ════════════════════════════════════════"
echo "  NEXT: Create the repo on GitHub"
echo "  ════════════════════════════════════════"
echo ""
echo "  Your browser is opening GitHub now."
echo "  Follow these steps:"
echo ""
echo "    1. Click 'New repository' (green button)"
echo "    2. Repository name: pitwall"
echo "    3. Set to Private (recommended) or Public"
echo "    4. !! Do NOT tick README, .gitignore, or licence !!"
echo "    5. Click 'Create repository'"
echo "    6. On the next page, COPY the URL ending in .git"
echo "       (it looks like: https://github.com/YourName/pitwall.git)"
echo ""

sleep 1
open "https://github.com/new"

echo ""
echo "  ════════════════════════════════════════"
echo "  LAST STEP: Run these 3 commands in Terminal"
echo "  ════════════════════════════════════════"
echo ""
echo "  Replace YOUR_URL with the .git URL you just copied:"
echo ""
echo "    git -C \"$SCRIPT_DIR\" remote add origin YOUR_URL"
echo "    git -C \"$SCRIPT_DIR\" branch -M main"
echo "    git -C \"$SCRIPT_DIR\" push -u origin main"
echo ""
echo "  Example (with a real URL):"
echo "    git -C \"$SCRIPT_DIR\" remote add origin https://github.com/prashantonf1/pitwall.git"
echo "    git -C \"$SCRIPT_DIR\" branch -M main"
echo "    git -C \"$SCRIPT_DIR\" push -u origin main"
echo ""
echo "  ✓ Once pushed, your code is live on GitHub."
echo ""
read -p "  Press ENTER to close this window."
