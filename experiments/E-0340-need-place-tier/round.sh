#!/bin/bash
# E-0340: one bench round (6 seeds x 120, --jobs 3) with P.base.needPlaceTier / needStanding as v5/src/engine/params.ts holds them.
# Run from v5/ under the heavy lock: bash ../experiments/E-0340-need-place-tier/round.sh <label>
set -e
E=../experiments/E-0340-need-place-tier; R=$E/raw; L=$1
npm run -s cli -- bench --seeds 6 --weeks 120 --jobs 3 --dump $R/$L.json > $R/$L.txt
node $E/read.mjs $L=$R/$L.json > $R/$L-read.txt
echo done $L
