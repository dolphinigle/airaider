#!/bin/bash
# the sprite sheets of the 325 on the Codex subscription, N at once (8), in the order of raw/sheets.txt; stops by itself at 98% of the week (point 4036) and goes on where it was when started again. raw/STOP ends it
#   ./sheets.sh [HOW MANY] [N]
cd "$(dirname "$0")"; export HOW=${1:-400}; rm -f raw/STOP
one() { n=$1; [ -f raw/STOP ] && exit 0; [ -f "raw/pics/sheet-$n.png" ] && exit 0; u=$(timeout 60 python3 -B ../E-0553-*/codexleft.py 2>/dev/null | grep -o '"usedPercent": [0-9]*' | head -1 | grep -o '[0-9]*$'); [ "${u:-0}" -ge 98 ] && { echo "STOP at $u%"; touch raw/STOP; exit 0; }; nice ./draw.sh "sheet-$n" raw/in/template.png "raw/in/$n.png"; }
export -f one; head -n "$HOW" raw/sheets.txt | xargs -P "${2:-8}" -I{} bash -c 'one "$1"' _ {} 2>&1 | tee -a raw/sheets.log
echo "drawn: $(ls raw/pics/sheet-*.png 2>/dev/null | wc -l) of 325"
