#!/usr/bin/env bash
# Run in E-0580. Keep every output inside this experiment.
set -eu
sha256sum -c sources.sha256
mkdir -p raw/cuts
for n in 1 2 4 5; do
  ln -sfn "$(realpath ../E-0570*/raw/cuts/0$n)" "raw/cuts/A$n"
done
for f in raw/pics/[BCD][1245].png; do
  [ -f "$f" ] || continue
  d="raw/cuts/$(basename "$f" .png)"
  mkdir -p "$d"
  if ! cmp -s "$f" "$d/sheet.png" || [ ! -s "$d/report.json" ]; then
    cp "$f" "$d/sheet.png"
    python3 -B ../../v5/server/unitart/cut.py "$d" 180 --part sheet --no-ai --no-fx > "$d/cut.log"
  fi
  node -e 'const {checks:c}=require("./"+process.argv[1]+"/report.json"); console.log(process.argv[1],c.size,c.cells_found,c.frames_pass,c.flags)' "$d"
done

# A pale outside rule was counted as part of the actor on two sheets.
# Exclude the 2px border from the cut only. Keep the untrimmed source and measurements.
for k in B4 C2; do
  d="raw/cuts/$k"
  cp "$d/report.json" "$d/full-report.json"
  ffmpeg -loglevel error -y -i "raw/pics/$k.png" -vf 'crop=iw-4:ih-4:2:2' "$d/sheet.png"
  python3 -B ../../v5/server/unitart/cut.py "$d" 180 --part sheet --no-ai --no-fx > "$d/trimmed.log"
  node -e 'const {checks:c}=require("./"+process.argv[1]+"/report.json"); console.log("trim",process.argv[1],c.frames_pass,c.flags)' "$d"
done
