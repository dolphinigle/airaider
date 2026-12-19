#!/usr/bin/env bash
set -eu
for i in "$@"; do
  d=raw/cuts/$i
  mkdir -p "$d"
  cp "raw/pics/$i.png" "$d/splash.png"
  python3 -B ../../v5/server/unitart/cut.py "$d" 180 --part splash --no-ai --no-fx > "$d/cut.log"
done
