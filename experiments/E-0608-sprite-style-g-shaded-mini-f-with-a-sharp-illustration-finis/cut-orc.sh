#!/usr/bin/env bash
set -eu
for f in raw/pics/orcG.png; do
  [ -f "$f" ] || continue
  d="raw/cuts/$(basename "$f" .png)"
  mkdir -p "$d"
  if [ ! -s "$d/report.json" ]; then
    cp "$f" "$d/sheet.png"
    python3 -B ../../v5/server/unitart/cut.py "$d" 180 --part sheet --no-ai --no-fx > "$d/cut.log"
    if node -e 'const {checks:c}=require("./"+process.argv[1]+"/report.json");process.exit(c.frames_pass<14 && c.flags.some(s=>/outer edge/.test(s))?0:1)' "$d"; then
      cp "$d/report.json" "$d/uncropped.json"
      ffmpeg -loglevel error -y -i "$f" -vf "crop=iw-4:ih-4:2:2" "$d/sheet.png"
      python3 -B ../../v5/server/unitart/cut.py "$d" 180 --part sheet --no-ai --no-fx > "$d/trimmed.log"
    fi
  fi
  node -e 'const {checks:c}=require("./"+process.argv[1]+"/report.json"); console.log(process.argv[1],c.size,c.cells_found,c.frames_pass,c.flags,c.canvas_clip)' "$d"
done
