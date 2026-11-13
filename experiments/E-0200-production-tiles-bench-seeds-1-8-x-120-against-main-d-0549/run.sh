#!/bin/sh
# E-0200 (D-0549, D-0553): production tiles. Serial under the heavy-process lock, AI off (bench default), normal player, seeds 1-8 x 120.
# Baseline = main 165968e1 (the branch point of code/tiles), extracted with `git archive 165968e1 v5` into the scratchpad (node_modules symlinked).
cd "$(dirname "$0")"
E=$(pwd)
V5=/home/irvan/airaider-tiles/v5
BASE=/tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/tiles-base/v5
L=/tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/heavy.lock
mkdir -p raw
b() { out=$1; dir=$2; shift 2; (cd "$dir" && flock $L npm run -s cli -- bench "$@" --dump $E/raw/$out.json > $E/raw/$out.txt 2>&1); echo "$out $(date +%T)" >> $E/raw/progress; }
b ${TAG:-new}-s1-8 $V5   --seeds 8 --from 1 --weeks 120 ${SETS:+--set $SETS}
[ -n "$SKIP_BASE" ] || b base-s1-8 $BASE --seeds 8 --from 1 --weeks 120
echo DONE > $E/raw/all.done
