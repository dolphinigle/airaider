#!/bin/sh
# E-0189: the held-out re-bench of the pressure stage, seeds 111-118 (never tuned on). Serial under the heavy-process lock, AI off (bench default).
# Normal player = the default spread profile. Baseline = the post-world-level code (23bdc7f1: D-0521/D-0522, before D-0526's tuning), extracted
# with `git archive 23bdc7f1 v5` into the scratchpad (node_modules symlinked), for the rungs-within-10% line.
cd "$(dirname "$0")"
E=$(pwd)
V5=/home/irvan/airaider-pressure/v5
BASE=/tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/e0189-base/v5
L=/tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/heavy.lock
mkdir -p raw
b() { out=$1; dir=$2; shift 2; (cd "$dir" && flock $L npm run -s cli -- bench "$@" --dump $E/raw/$out.json > $E/raw/$out.txt 2>&1); echo "$out $(date +%T)" >> $E/raw/progress; }
b normal-s111-114x240 $V5 --seeds 4 --from 111 --weeks 240
b base-s111-118x120   $BASE --seeds 8 --from 111 --weeks 120
b normal-s115-118x120 $V5 --seeds 4 --from 115 --weeks 120
b quest-s111-114x120    $V5 --seeds 4 --from 111 --weeks 120 --profile quest
b requests-s111-114x120 $V5 --seeds 4 --from 111 --weeks 120 --profile requests
b ignore-s111-114x120   $V5 --seeds 4 --from 111 --weeks 120 --ignore true
echo PHASE1 > $E/raw/phase1.done
b normal-s115-118x240 $V5 --seeds 4 --from 115 --weeks 240
echo DONE > $E/raw/all.done
