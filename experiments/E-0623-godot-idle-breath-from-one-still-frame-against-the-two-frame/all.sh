#!/usr/bin/env bash
# E-0623: renders and measures all five units, one at a time.  OUT=<frames dir> PY=<python with cv2> ./all.sh [frames per unit; default one breath]
set -euo pipefail
E="$(cd "$(dirname "$0")" && pwd)"; P=(189 252 216 216 189)
for i in ${UNITS:-0 1 2 3 4}; do FRAMES="${1:-$((P[i] + 10))}" "$E/run.sh" unit "$i"; nice -n 19 "${PY:-python3}" "$E/measure.py" "$OUT/unit$i" "$i" "$OUT/unit$i.json" > /dev/null; echo "unit $i done"; done
