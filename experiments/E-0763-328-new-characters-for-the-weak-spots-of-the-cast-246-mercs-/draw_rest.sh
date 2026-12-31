#!/usr/bin/env bash
# E-0763: draws raw/draw-rest.txt on Codex, LANES at once (8); skips what is there, so it can be started again. At 98% of the Codex week (D-1103 point 4036) it waits until the week is reset.
# Stop: touch raw/STOP.   Log: raw/draw.log
cd "$(dirname "$0")"; export E553=$(echo ../E-0553-*); rm -f raw/WAIT
used() { (cd "$E553" && timeout 60 python3 codexleft.py | grep -oP '"usedPercent": \K[0-9]+' | head -1); }
( while :; do u=$(used); if [ -n "$u" ]; then if [ "$u" -ge 98 ]; then [ -e raw/WAIT ] || echo "$(date '+%d %H:%M') at $u %, waiting"; touch raw/WAIT; elif [ "$u" -lt 90 ] || [ ! -e raw/WAIT ]; then rm -f raw/WAIT; fi; fi; sleep 240; done ) & w=$!
one() { while [ -e raw/WAIT ] && [ ! -e raw/STOP ]; do sleep 30; done; [ -e raw/STOP ] || nice ./draw.sh "$1"; }; export -f one
for round in 1 2; do xargs -a raw/draw-rest.txt -P${LANES:-8} -I{} bash -c 'one {}'; done
kill $w; n=0; while read -r i; do [ -f "raw/pics/$i.png" ] || { echo "MISSING $i"; n=$((n+1)); }; done < raw/draw-rest.txt; echo "$(date '+%d %H:%M') end, $n missing"
