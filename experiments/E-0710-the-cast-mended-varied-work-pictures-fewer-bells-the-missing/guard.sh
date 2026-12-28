#!/usr/bin/env bash
# guard.sh LIST WIDTH [sheet]: draws every id of LIST, WIDTH at once; starts nothing new once raw/sp/STOP exists or 90% of the Codex week is used; pictures under way finish
cd "$(dirname "$0")"; rm -f raw/sp/STOP; L=$1; W=$2; K=${3:-}; me=$$
( while kill -0 $me 2>/dev/null; do u=$(timeout 60 python3 /tmp/claude-1000/s/949761096634/scratchpad/codexleft.py 2>/dev/null | grep -o '"usedPercent": [0-9]*' | head -1 | grep -o '[0-9]*$'); [ -n "$u" ] && echo "$(date +%H:%M) $u%" >> raw/sp/used.log && [ "$u" -ge 90 ] && touch raw/sp/STOP; sleep 240; done ) &
w=$!; export K
one(){ [ -e raw/sp/STOP ] && exit 0; if [ "$K" = sheet ]; then ./draw.sh "sheet-$1" raw/in/template.png "raw/in/$1.png"; else ./draw.sh "$1"; fi; }; export -f one
nice xargs -a "$L" -P "$W" -I{} bash -c 'one "$1"' _ {}
kill $w 2>/dev/null; echo "end $(date) $( [ -e raw/sp/STOP ] && echo STOPPED )"
