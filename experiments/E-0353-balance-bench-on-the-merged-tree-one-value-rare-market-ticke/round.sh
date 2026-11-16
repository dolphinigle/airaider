#!/bin/bash
# E-0353 (from E-0350's round.sh): one round of benches. Run from v5/ under the heavy lock:
#   bash ../experiments/E-0353-*/round.sh <label> <what: b120|b60|b240|all> [--set k=v,...]
# b120: bench seeds 1-6 x 120 --jobs 3; b60: seeds 1-12 x 60 (the opening, the Prestige trap); b240: seeds 1-3 x 240 (the late game).
set -e
E=$(ls -d ../experiments/E-0353-*); R=$E/raw; L=$1; W=$2; shift 2
BS=(); [ "$1" = "--set" ] && BS=(--set "$2")
if [[ $W == b120 || $W == all ]]; then npm run -s cli -- bench --seeds 6 --weeks 120 --jobs 3 "${BS[@]}" --dump $R/$L-b120.json > $R/$L-b120.txt; node $E/summarise.mjs $L=$R/$L-b120.json > $R/$L-b120-sum.txt; fi
if [[ $W == b60 || $W == all ]]; then npm run -s cli -- bench --seeds 12 --weeks 60 --jobs 3 "${BS[@]}" --dump $R/$L-b60.json > $R/$L-b60.txt; node $E/summarise.mjs $L=$R/$L-b60.json > $R/$L-b60-sum.txt; fi
if [[ $W == b240 || $W == all ]]; then npm run -s cli -- bench --seeds 3 --weeks 240 --jobs 3 "${BS[@]}" --dump $R/$L-b240.json > $R/$L-b240.txt; node $E/summarise.mjs $L=$R/$L-b240.json > $R/$L-b240-sum.txt; fi
echo done $L $W
