#!/bin/bash
set -eu
cd "$(dirname "$0")"
for i in 01 05 07; do
  [ -s raw/pics/sheet$i.png ] || continue
  ln -sf sheet$i.png raw/pics/$i.png
done
bash ../E-0570-*/check.sh
for i in 01 07; do
  [ -s raw/pics/splash$i.png ] || continue
  d=raw/unit$i
  mkdir -p "$d"
  if ! cmp -s raw/pics/splash$i.png "$d/splash.png" || [ ! -s "$d/report.json" ]; then
    cp raw/pics/splash$i.png "$d/splash.png"
    python3 -B ../../v5/server/unitart/cut.py "$d" 180 --part splash --no-ai --no-fx > "$d/cut.log"
  fi
  node -e 'const {checks:c}=require("./"+process.argv[1]+"/report.json"); console.log(process.argv[1],c.splash.face_lines_found,c.splash.faces,c.flags)' "$d"
done
BROWSER_PATH=/usr/bin/google-chrome node ../E-0570-*/review.mjs
