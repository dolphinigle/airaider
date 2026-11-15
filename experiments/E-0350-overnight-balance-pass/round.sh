#!/bin/bash
# E-0350 (from E-0241): one round. Run from v5/ under the heavy lock: bash ../experiments/E-0350-*/round.sh <label> <what: g60|g120|quick|b120|all> [--set k=v,...]
# g60: games.ts seeds 1-12 x 60 in three processes (1-4, 5-8, 9-12); g120: games.ts seeds 1-6 x 120 in three; quick: bench --quick;
# b120: bench seeds 1-6 x 120 --jobs 3 with the dump and E-0219's summary; b60: bench seeds 1-12 x 60 (E-0350: the opening, the Prestige trap).
set -e
E=$(ls -d ../experiments/E-0350-*); R=$E/raw; L=$1; W=$2; shift 2
SETS=""; [ "$1" = "--set" ] && SETS="$2"
GS=(); [ -n "$SETS" ] && GS=(--set "$SETS")
if [[ $W == g60 ]]; then
  for f in 1 5 9; do npx tsx $E/games.ts --from $f --seeds 4 --weeks 60 "${GS[@]}" --dump $R/$L-g60-$f.json > $R/$L-g60-$f.txt 2>/dev/null & done; wait
  npx tsx $E/games.ts --merge $R/$L-g60-1.json,$R/$L-g60-5.json,$R/$L-g60-9.json > $R/$L-g60.txt
fi
if [[ $W == g120 || $W == all ]]; then
  for f in 1 3 5; do npx tsx $E/games.ts --from $f --seeds 2 --weeks 120 "${GS[@]}" --dump $R/$L-g120-$f.json > $R/$L-g120-$f.txt 2>/dev/null & done; wait
  npx tsx $E/games.ts --merge $R/$L-g120-1.json,$R/$L-g120-3.json,$R/$L-g120-5.json > $R/$L-g120.txt
fi
BS=(); [ -n "$SETS" ] && BS=(--set "$SETS")
if [[ $W == quick || $W == all ]]; then npm run -s cli -- bench --quick "${BS[@]}" --dump $R/$L-quick.json > $R/$L-quick.txt; fi
if [[ $W == b60 || $W == all ]]; then npm run -s cli -- bench --seeds 12 --weeks 60 --jobs 3 "${BS[@]}" --dump $R/$L-b60.json > $R/$L-b60.txt; node $E/summarise.mjs $L=$R/$L-b60.json > $R/$L-b60-sum.txt; fi
if [[ $W == b120 || $W == all ]]; then npm run -s cli -- bench --seeds 6 --weeks 120 --jobs 3 "${BS[@]}" --dump $R/$L-b120.json > $R/$L-b120.txt; node $E/summarise.mjs $L=$R/$L-b120.json > $R/$L-b120-sum.txt; fi
echo done $L $W
