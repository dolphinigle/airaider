#!/usr/bin/env bash
# The swaying rooms' season pictures (D-1103 point 4002): 24 pictures on Codex, never at 90% of its week or more. One room first (watchtower-t1-winter); the others only when its two pictures came and could be cut. Goes on after a stop. Log raw/go-season.log
cd "$(dirname "$0")"; export SET=fort
left() { u=$(timeout 60 python3 -B ../E-0553-*/codexleft.py | grep -o '"usedPercent": [0-9]*' | head -1 | grep -o '[0-9]*$'); echo "$(date +%H:%M) Codex week used: ${u:-?}%"; [[ -n $u && $u -lt 90 ]]; }
both() { left || { echo "WAITS: the Codex week"; exit 1; }; for r in "$@"; do node ../../tools/art-gate.mjs . "$r" || exit 1; done
  printf '%s\n' "$@" | xargs -P 3 -I{} bash -c 'b=$(python3 -B -c "import rooms; print(rooms.base(\"{}\"))"); bash pic.sh {} "" "$b"; bash pic.sh {}-mask "" "$b"'; bash cut-all.sh "$@"; }
one=watchtower-t1-winter; both $one; [[ -f raw/pics/$one.png && -f raw/pics/$one-mask.png && -s raw/cut/$one.json ]] || { echo "STOPPED: look at $one first"; exit 1; }
both $(grep -v "^$one$" todo-season.txt); echo SEASONDONE
