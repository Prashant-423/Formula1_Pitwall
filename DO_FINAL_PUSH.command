#!/bin/bash
# =============================================================================
# PITWALL — Push to GitHub (with token authentication)
# =============================================================================

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

GITHUB_REPO="Prashant-423/Formula1_Pitwall"

clear
echo ""
echo "  PITWALL — Pushing to GitHub"
echo "  ================================"
echo ""
echo "  Paste your GitHub Personal Access Token below."
echo "  (It starts with ghp_ — get it from github.com/settings/tokens)"
echo "  Note: nothing will appear as you type. That is normal."
echo ""
read -s -p "  Token: " TOKEN
echo ""

if [ -z "$TOKEN" ]; then
  echo ""
  echo "  ✗ No token entered. Please run the script again and paste your token."
  echo ""
  read -p "  Press ENTER to close."
  exit 1
fi

REMOTE_URL="https://${TOKEN}@github.com/${GITHUB_REPO}.git"

echo ""
echo "  Setting up git..."

# Initialise git if needed
if [ ! -d ".git" ]; then
  git init -b main
fi

# Stage everything
git add .

# Commit only if there are changes
if ! git diff --cached --quiet; then
  git commit -m "feat: Pitwall v1.0 — F1 strategy dashboard (@prashantonf1)"
fi

# Set remote with token embedded in URL
git remote remove origin 2>/dev/null
git remote add origin "$REMOTE_URL"
git branch -M main

echo "  Pushing your code..."
echo ""

git push -u origin main
PUSH_RESULT=$?

echo ""
if [ $PUSH_RESULT -eq 0 ]; then
  echo "  ✓ SUCCESS! Your code is live on GitHub."
  echo ""
  echo "  https://github.com/${GITHUB_REPO}"
  echo ""
  open "https://github.com/${GITHUB_REPO}"
else
  echo "  ✗ Push failed."
  echo ""
  echo "  Most likely cause: the token was wrong or expired."
  echo "  Go to github.com/settings/tokens and generate a new one,"
  echo "  then run this script again."
  echo ""
  open "https://github.com/settings/tokens/new?scopes=repo&description=Pitwall"
fi

echo ""
read -p "  Press ENTER to close."
