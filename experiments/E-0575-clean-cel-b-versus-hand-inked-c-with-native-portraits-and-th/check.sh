#!/bin/bash
set -eu
cd "$(dirname "$0")"
for id in low medium high 25medium codex; do
  src=raw/pics/splash01-$id.png
  [ -s "$src" ] || continue
  d=raw/unit-$id
  mkdir -p "$d"
  if ! cmp -s "$src" "$d/splash.png" || [ ! -s "$d/report.json" ]; then
    cp "$src" "$d/splash.png"
    python3 -B ../../v5/server/unitart/cut.py "$d" 180 --part splash --no-ai --no-fx > "$d/cut.log"
  fi
  node -e 'const {checks:c}=require("./"+process.argv[1]+"/report.json"); console.log(process.argv[1],c.splash.face_lines_found,c.splash.splash,c.flags)' "$d"
done
