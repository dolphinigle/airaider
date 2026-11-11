#!/bin/sh
# E-0192 rounds 2 and 3: round 2, the rule only in Food and Drink baskets (round 1 applied it to every basket); round 3 adds the auto-player read (rationDraws) that mirrors it.
# Same seeds and baseline as run.sh (base-* runs are reused); then the golden check against main.
cd "$(dirname "$0")"
E=$(pwd)
V5=/home/irvan/airaider-empty/v5
L=/tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/heavy.lock
b() { out=$1; shift; (cd "$V5" && flock $L npm run -s cli -- bench "$@" --dump $E/raw/$out.json > $E/raw/$out.txt 2>&1); echo "$out $(date +%T)" >> $E/raw/progress; }
b new-s1-8     --seeds 8 --from 1   --weeks 120
b new-s111-118 --seeds 8 --from 111 --weeks 120
OLD=/tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/e0192-base/v5 flock $L npx --prefix $V5 tsx golden-check.mts > raw/golden-check.txt 2>&1
echo DONE > $E/raw/r2.done
