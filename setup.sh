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

  # Load nvm into current shell
  export NVM_DIR="$HOME/.nvm"
  [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

  nvm install 20
  nvm use 20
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
echo "✓ Setup complete! Claude will handle the rest."
echo ""
