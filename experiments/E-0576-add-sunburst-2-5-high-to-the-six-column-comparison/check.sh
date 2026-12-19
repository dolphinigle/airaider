#!/bin/bash
set -eu
cd "$(dirname "$0")"
ln -sf sheet01S.png raw/pics/01.png
bash ../E-0570-*/check.sh
BROWSER_PATH=/usr/bin/google-chrome node ../E-0570-*/review.mjs
for id in B C; do
  d="raw/unit-$id"
  mkdir -p "$d"
  cp "raw/pics/splash01$id.png" "$d/splash.png"
  python3 -B ../../v5/server/unitart/cut.py "$d" 180 --part splash --no-ai --no-fx > "$d/cut.log"
  node -e 'const {checks:c}=require("./"+process.argv[1]+"/report.json"); console.log(process.argv[1],c.splash.face_lines_found,c.splash.splash,c.flags)' "$d"
done
