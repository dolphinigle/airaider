#!/usr/bin/env bash
# Run from this directory. No calls to the AI services. Equal preview height.
set -eu
for f in raw/pics/0?.png; do
  [ -f "$f" ] || continue
  d="raw/cuts/$(basename "$f" .png)"
  mkdir -p "$d"
  if ! cmp -s "$f" "$d/sheet.png" || [ ! -s "$d/report.json" ]; then
    cp "$f" "$d/sheet.png"
    python3 -B ../../v5/server/unitart/cut.py "$d" 180 --part sheet --no-ai --no-fx > "$d/cut.log"
  fi
  node -e 'const {checks:c}=require("./"+process.argv[1]+"/report.json"); console.log(process.argv[1],c.size,c.cells_found,c.frames_pass,c.flags)' "$d"
done
