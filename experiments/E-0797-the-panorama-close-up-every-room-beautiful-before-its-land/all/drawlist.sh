#!/usr/bin/env bash
# drawlist.sh <list> <lanes>: every line "folder id [second picture]" drawn on Codex (draw.sh, or draw2.sh with a second picture); what is there is skipped; none is started once 94% of the week is used
H=$(dirname "$(realpath "$0")"); D=/mnt/work/airaider/airaider-data/panorama-all; export H D
left(){ python3 /mnt/work/airaider/2/experiments/E-0553*/codexleft.py 2>/dev/null | grep -o '"usedPercent": [0-9]*' | head -1 | grep -o '[0-9]*$'; }
( while sleep 120; do u=$(left); echo "$(date +%H:%M) codex used ${u:-?}%" >> $D/used.log; [[ -n "$u" && "$u" -ge 94 ]] && touch $D/STOP; done ) & w=$!; trap 'kill $w' EXIT
u=$(left); echo "codex used ${u:-?}%"; [[ -n "$u" && "$u" -ge 94 ]] && { touch $D/STOP; exit 3; }
one(){ [[ -f $D/STOP || -f $D/$1/raw/pics/$2.png || -f $D/$1/raw/pics/$2.webp ]] && exit 0; if [[ -n ${3:-} ]]; then "$H/draw2.sh" "$1" "$2" "$3"; else "$H/draw.sh" "$1" "$2"; fi; }; export -f one
for pass in 1 2; do xargs -a "$1" -P "$2" -L1 bash -c 'one "$@"' _; done
echo "ALL; codex used $(left)%"
