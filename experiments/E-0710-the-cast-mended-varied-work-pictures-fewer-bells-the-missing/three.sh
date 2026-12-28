#!/usr/bin/env bash
# three.sh ID N: draws one picture N times, one after another, into raw/cand/ID-1..N.png
cd "$(dirname "$0")"; for k in $(seq "$2"); do ./draw.sh "$1"; [ -e "raw/pics/$1.png" ] && mv "raw/pics/$1.png" "raw/cand/$1-$k.png"; done; echo end
