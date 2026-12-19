#!/usr/bin/env bash
set -eu
for f in raw/pics/0[134567][BN].png; do
  root="raw/cuts/$(basename "$f" .png)"
  if [ -s "$root/report.json" ] && cmp -s "$root/splash.png" "$f"; then continue; fi
  mkdir -p "$root"
  cp "$f" "$root/splash.png"
  python3 -B ../../v5/server/unitart/cut.py "$root" 180 --part splash --no-ai --no-fx > "$root/cut.log"
  node -e 'const {checks:s}=require("./"+process.argv[1]+"/report.json");console.log(process.argv[1],s.splash.face_lines_found,s.flags)' "$root"
done
