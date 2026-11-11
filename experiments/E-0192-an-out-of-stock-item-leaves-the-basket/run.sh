#!/bin/sh
# E-0192 (D-0531): an item with none in stock leaves the basket; the auto-player's Food/Drink empty-good untick deleted.
# Serial under the heavy-process lock, AI off (bench default), fedShare 0.5 unchanged. Baseline = main 48864147 (E-0189's code plus
# fedShare 0.5, D-0530), extracted with `git archive 48864147 v5` into the scratchpad (node_modules symlinked).
cd "$(dirname "$0")"
E=$(pwd)
V5=/home/irvan/airaider-empty/v5
BASE=/tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/e0192-base/v5
L=/tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/heavy.lock
mkdir -p raw
b() { out=$1; dir=$2; shift 2; (cd "$dir" && flock $L npm run -s cli -- bench "$@" --dump $E/raw/$out.json > $E/raw/$out.txt 2>&1); echo "$out $(date +%T)" >> $E/raw/progress; }
b new-s1-8      $V5   --seeds 8 --from 1   --weeks 120
b new-s111-118  $V5   --seeds 8 --from 111 --weeks 120
b base-s1-8     $BASE --seeds 8 --from 1   --weeks 120
b base-s111-118 $BASE --seeds 8 --from 111 --weeks 120
echo DONE > $E/raw/all.done
