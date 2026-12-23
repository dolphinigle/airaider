#!/usr/bin/env bash
# E-0615 round 13: the three edits at once, up to 3 tries each
cd "$(dirname "$0")"; src=$(ls -d ../E-0624*)/raw/pics
one() { for t in 1 2 3; do ./draw.sh "$1" "$2"; [[ -f raw/pics/$1.png ]] && return; sleep $((40*t)); done; echo "$1 FAILED"; }
one C1 "$src/PA1m.png" & one C2 "$src/PA2m.png" & one C4 "$src/PA4m.png" & wait
