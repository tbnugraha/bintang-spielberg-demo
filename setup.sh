#!/bin/bash
set -e

DEMO_DIR="$(cd "$(dirname "$0")" && pwd)/engine"

echo ""
echo "=== Bintang Spielberg Demo — Setup ==="
echo ""

# ── 1. Check Node.js ──────────────────────────────────────────────────────────
if ! command -v node &> /dev/null; then
  echo "Node.js is not installed. Installing via nvm..."
  echo ""

  # Install nvm
  curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash

  # Try to load nvm into current shell session
  export NVM_DIR="$HOME/.nvm"
  [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

  # Check if nvm loaded successfully
  if ! command -v nvm &> /dev/null; then
    echo ""
    echo "────────────────────────────────────────────────"
    echo "  Node.js was installed but needs a terminal restart."
    echo ""
    echo "  Please:"
    echo "  1. Close this terminal"
    echo "  2. Open a new terminal"
    echo "  3. Run this script again: bash setup.sh"
    echo "────────────────────────────────────────────────"
    echo ""
    exit 0
  fi

  nvm install 20
  nvm use 20

  # Final check — node must be available now
  if ! command -v node &> /dev/null; then
    echo ""
    echo "────────────────────────────────────────────────"
    echo "  Almost there! Please restart your terminal and"
    echo "  run this script again: bash setup.sh"
    echo "────────────────────────────────────────────────"
    echo ""
    exit 0
  fi

  echo "Node.js installed: $(node -v)"
else
  echo "Node.js found: $(node -v)"
fi

# ── 2. Install engine deps ─────────────────────────────────────────────────────
echo ""
echo "Installing recorder dependencies..."
cd "$DEMO_DIR"
npm install --silent

# ── 3. Install Playwright browser ─────────────────────────────────────────────
echo "Installing Playwright browser (Chromium)..."
npx playwright install chromium --with-deps 2>&1 | tail -5

# ── 4. Install video deps ──────────────────────────────────────────────────────
echo ""
echo "Installing video renderer dependencies..."
cd "$DEMO_DIR/video"
npm install --silent

echo ""
echo "✓ Setup complete! Tell Claude to record a demo and it will handle the rest."
echo ""
