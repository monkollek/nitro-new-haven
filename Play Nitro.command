#!/bin/bash
# Double-click to play. Starts the game on this Mac only, then opens it in your browser.
# Keep this window open while you play. Closing it stops the game.
cd "$(dirname "$0")" || exit 1
export PATH="$PATH:/usr/local/bin:/opt/homebrew/bin"

stop() { echo; echo "$1"; echo; read -n 1 -s -r -p "Press any key to close."; echo; exit 1; }

command -v node >/dev/null || stop "This needs Node.js 22.12 or newer. Get it from https://nodejs.org, then double-click this file again."
[ -d node_modules/vite ] || stop "The game's tools are not installed yet. In Terminal, run:  cd \"$PWD\" && npm install"
[ -f public/world/manifest.json ] || stop "The street files are missing from public/world."

GAME=http://127.0.0.1:5173/
if curl -s -m 2 "${GAME}src/config/app.ts" | grep -q "Nitro New Haven"; then
  echo "Nitro is already running, so this just opens it again. You can close this window."
  open "$GAME"; exit 0
fi

echo "Starting Nitro. Your browser will open in a moment."
echo "Keep this window open while you play. Press Control-C here to stop."
npm run dev -- --host 127.0.0.1 --open || stop "The game stopped with an error. The lines above say why."
