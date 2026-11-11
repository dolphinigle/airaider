#!/bin/sh
# E-0189 fix round (D-0530): the hungry line traced to P.food.fedShare 0.6 against a two-item Food basket whose second item is
# near-empty (cover (1 + 0.1..0.2) / 2 = 0.55-0.58 < 0.6, with Food in stock). Re-bench that line on the same seeds with fedShare 0.5.
cd "$(dirname "$0")"
E=$(pwd)
V5=/home/irvan/airaider-pressure/v5
L=/tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/heavy.lock
b() { out=$1; shift; (cd "$V5" && flock $L npm run -s cli -- bench "$@" --dump $E/raw/$out.json > $E/raw/$out.txt 2>&1); echo "$out $(date +%T)" >> $E/raw/progress; }
b fed05-s111-114x240 --seeds 4 --from 111 --weeks 240 --set food.fedShare=0.5
b fed05-s115-118x120 --seeds 4 --from 115 --weeks 120 --set food.fedShare=0.5
echo DONE > $E/raw/fix.done
