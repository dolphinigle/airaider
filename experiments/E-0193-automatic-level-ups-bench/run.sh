#!/bin/sh
# E-0193 (D-0544): level-ups automatic at End week, the auto-player's level-up click deleted. Serial under the heavy-process lock,
# AI off (bench default), seeds 1-8 x 120. Baseline = main 7aac1da9, extracted with `git archive 7aac1da9 v5` into the scratchpad
# (node_modules symlinked).
cd "$(dirname "$0")"
E=$(pwd)
V5=/home/irvan/airaider-autolv/v5
BASE=/tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/e0193-base/v5
L=/tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/heavy.lock
mkdir -p raw
b() { out=$1; dir=$2; shift 2; (cd "$dir" && flock $L npm run -s cli -- bench "$@" --dump $E/raw/$out.json > $E/raw/$out.txt 2>&1); echo "$out $(date +%T)" >> $E/raw/progress; }
b new-s1-8      $V5   --seeds 8 --from 1   --weeks 120
b base-s1-8     $BASE --seeds 8 --from 1   --weeks 120
echo DONE > $E/raw/all.done
