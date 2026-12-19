#!/bin/bash
# Offline only. Reuse E-0570's cutter and layout for the saved sheets.
set -eu
cd "$(dirname "$0")"
mkdir -p raw/cuts
for id in 01 02 03 04 05; do
  q=low
  prefix=
  if [ "$id" = 05 ]; then q=high; fi
  if [ "$id" = 02 ] || [ "$id" = 04 ]; then q=medium; fi
  if [ "$id" = 03 ] || [ "$id" = 04 ]; then prefix=flare-; fi
  if [ -s "raw/pics/${prefix}sheet01-$q.png" ]; then ln -sf "${prefix}sheet01-$q.png" "raw/pics/$id.png"; fi
  if [ -s "raw/pics/${prefix}splash01-$q.png" ]; then
    d="raw/unit-${prefix}$q"
    mkdir -p "$d"
    if ! cmp -s "raw/pics/${prefix}splash01-$q.png" "$d/splash.png" || [ ! -s "$d/report.json" ]; then
      cp "raw/pics/${prefix}splash01-$q.png" "$d/splash.png"
      python3 -B ../../v5/server/unitart/cut.py "$d" 180 --part splash --no-ai --no-fx > "$d/cut.log"
    fi
    node -e 'const {checks:c}=require("./"+process.argv[1]+"/report.json"); console.log(process.argv[1],c.splash.face_lines_found,c.splash.splash,c.flags)' "$d"
  fi
done
bash ../E-0570-*/check.sh
BROWSER_PATH=/usr/bin/google-chrome node ../E-0570-*/review.mjs
