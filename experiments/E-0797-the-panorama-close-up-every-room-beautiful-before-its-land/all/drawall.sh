#!/usr/bin/env bash
# drawall.sh <lanes> <land-season>...: every piece of these on Codex; stops when 94% of the week is used (the designer, 2 January 2027: stop when 6% is left)
H=$(dirname "$(realpath "$0")"); D=/mnt/work/airaider/airaider-data/panorama-all; n=$1; shift; export H
left(){ python3 /mnt/work/airaider/2/experiments/E-0553*/codexleft.py 2>/dev/null | grep -o '"usedPercent": [0-9]*' | head -1 | grep -o '[0-9]*$'; }
( while sleep 120; do u=$(left); echo "$(date +%H:%M) codex used ${u:-?}%" >> $D/used.log; [[ -n "$u" && "$u" -ge 94 ]] && touch $D/STOP; done ) & w=$!; trap 'kill $w' EXIT
u=$(left); echo "codex used ${u:-?}%"; [[ -n "$u" && "$u" -ge 94 ]] && { touch $D/STOP; exit 3; }
for pass in 1 2 3; do for l in "$@"; do while read -r i; do [[ -f $D/$l/raw/pics/$i.png || -f $D/$l/raw/pics/$i.webp ]] || echo "$l $i"; done < $D/$l/todo.txt; done > $D/queue-$$.txt; [[ -s $D/queue-$$.txt && ! -f $D/STOP ]] || break; echo "pass $pass: $(wc -l < $D/queue-$$.txt)"; xargs -a $D/queue-$$.txt -P "$n" -L1 "$H/draw.sh"; done
rm -f $D/queue-$$.txt; echo "codex used $(left)%"
