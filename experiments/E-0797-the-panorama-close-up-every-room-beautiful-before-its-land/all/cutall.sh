#!/usr/bin/env bash
# cutall.sh: every land and season in pieces (two at a time); what has a todo.txt is left
H=$(dirname "$(realpath "$0")"); D=/mnt/work/airaider/airaider-data/panorama-all
for l in hills forest mountains jungle wasteland taiga waterside plains riverlands savanna tundra volcanic desert marsh; do for s in summer spring autumn winter; do [[ -f $D/$l-$s/todo.txt ]] || echo $l $s; done; done | xargs -P 2 -L1 nice -n 15 python3 "$H/cut.py"
