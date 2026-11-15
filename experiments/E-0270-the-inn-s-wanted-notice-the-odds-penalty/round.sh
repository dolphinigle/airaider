#!/bin/bash
# E-0270: one round, from v5/ under the heavy lock: bash ../experiments/E-0270-*/round.sh <label> [--set k=v]
# the bench 6 x 120 --jobs 3 of this build (the auto-player buys and uses the Wanted notice), main's as the baseline (no notice),
# and use.ts seeds 1-3 x 120 (when it is bought and what it names).
set -e
E=$(ls -d ../experiments/E-0270-*); R=$E/raw; L=$1; shift
SETS=(); [ "$1" = "--set" ] && SETS=(--set "$2")
npm run -s cli -- bench --seeds 6 --weeks 120 --jobs 3 "${SETS[@]}" --dump $R/$L-b120.json > $R/$L-b120.txt
[ -f $R/main-b120.txt ] || npm run -s cli -- bench --seeds 6 --weeks 120 --jobs 3 --baseline main --dump $R/main-b120.json > $R/main-b120.txt
npx tsx $E/use.ts --seeds 3 --weeks 120 "${SETS[@]}" > $R/$L-use.txt
echo done $L
