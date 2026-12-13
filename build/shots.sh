#!/usr/bin/env bash
# Local visual pass: boot wrangler dev, shoot the screens, shut it down.
set -u
cd "$(dirname "$0")/.."
OUT=${OUT:-/downloads/shots}
mkdir -p "$OUT"
npx wrangler dev --port 8787 --local > /tmp/wd.log 2>&1 &
PID=$!
for i in $(seq 1 40); do
  sleep 1
  if curl -sf -o /dev/null http://127.0.0.1:8787/; then break; fi
done
shoot() { # name url w h
  google-chrome --headless --disable-gpu --no-sandbox --hide-scrollbars --force-device-scale-factor=1 \
    --window-size="$3,$4" --screenshot="$OUT/$1.png" "$2" >/dev/null 2>&1
  echo "$1 $(identify -format '%wx%h' "$OUT/$1.png" 2>/dev/null || echo ok)"
}
shoot home-1280 http://127.0.0.1:8787/ 1280 1250
shoot home-390 http://127.0.0.1:8787/ 390 1500
shoot cafe-1280 http://127.0.0.1:8787/b/ahwa-albalad 1280 1500
shoot cafe-390 http://127.0.0.1:8787/b/ahwa-albalad 390 1900
shoot clinic-1280 http://127.0.0.1:8787/b/eyada-alnour 1280 1500
shoot barber-1280 http://127.0.0.1:8787/b/hallaq-albrins 1280 1500
shoot sweets-390 http://127.0.0.1:8787/b/halawiyat-om-kolthoum 390 1900
shoot admin-1280 http://127.0.0.1:8787/admin 1280 900
kill $PID 2>/dev/null
wait $PID 2>/dev/null
echo "done $OUT"
