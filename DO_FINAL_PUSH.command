#!/bin/bash
# =============================================================================
# PITWALL — Final push to GitHub
# Double-click this once to send all your code to GitHub.
# =============================================================================

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

GITHUB_URL="https://github.com/Prashant-423/Formula1_Pitwall.git"

clear
echo ""
echo "  PITWALL — Pushing to GitHub..."
echo ""

# Initialise git if not done yet
if [ ! -d ".git" ]; then
  echo "  Setting up git..."
  git init -b main
fi

# Stage all files
git add .

# Commit (skip if nothing to commit)
git diff --cached --quiet || git commit -m "feat: Pitwall v1.0 — F1 strategy dashboard (@prashantonf1)"

# Add remote (remove existing one first if there was a mistake)
git remote remove origin 2>/dev/null
git remote add origin "$GITHUB_URL"

# Set branch to main and push
git branch -M main

echo ""
echo "  Pushing to GitHub — this may ask for your GitHub password..."
echo "  (If prompted for password, use a GitHub Personal Access Token, not your regular password)"
echo ""

git push -u origin main

echo ""
if [ $? -eq 0 ]; then
  echo "  ✓ SUCCESS! Your code is now live on GitHub."
  echo ""
  echo "  View it at: https://github.com/Prashant-423/Formula1_Pitwall"
  echo ""
  open "https://github.com/Prashant-423/Formula1_Pitwall"
else
  echo "  ✗ Push failed. This usually means GitHub needs you to authenticate."
  echo ""
  echo "  Fix: Go to GitHub → Settings → Developer settings → Personal access tokens"
  echo "  Create a token with 'repo' scope, then use that as your password when prompted."
  echo ""
  open "https://github.com/settings/tokens/new?scopes=repo&description=Pitwall"
fi

echo ""
read -p "  Press ENTER to close."
