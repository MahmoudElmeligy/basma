#!/usr/bin/env bash
set -u
BASE=https://basma.awel-shoghlana.workers.dev
OUT=/downloads/live
mkdir -p "$OUT"
shoot() {
  google-chrome --headless --disable-gpu --no-sandbox --hide-scrollbars --force-device-scale-factor=1 \
    --window-size="$3,$4" --screenshot="$OUT/$1.png" "$2" >/dev/null 2>&1
  echo "$1 $(identify -format '%wx%h' "$OUT/$1.png" 2>/dev/null)"
}
shoot home-1280 "$BASE/" 1280 1150
shoot home-390 "$BASE/" 390 1500
shoot cafe-1280 "$BASE/b/ahwa-albalad" 1280 1400
shoot cafe-390 "$BASE/b/ahwa-albalad" 390 1750
shoot clinic-1280 "$BASE/b/eyada-alnour" 1280 1400
shoot barber-1280 "$BASE/b/hallaq-albrins" 1280 1400
shoot barber-390 "$BASE/b/hallaq-albrins" 390 1750
