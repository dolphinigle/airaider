#!/usr/bin/env bash
set -eu
for id in 01T 04T 05T; do
  dir=raw/cuts/$id
  mkdir -p "$dir"
  cp "raw/pics/$id.png" "$dir/splash.png"
  python3 -B ../../v5/server/unitart/cut.py "$dir" 180 --part splash --no-ai --no-fx > "$dir/cut.log"
done
python3 -B ../E-0585-*/check.py
