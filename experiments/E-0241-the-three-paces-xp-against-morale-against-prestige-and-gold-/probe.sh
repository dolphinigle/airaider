#!/bin/bash
# E-0241: one probe: games.ts 6 x 120 (round.sh g120) with --set, then the pace tables and the quest lines. Run from v5/ under the heavy lock: bash probe.sh <label> [k=v,...]
set -e
E=$(ls -d ../experiments/E-0241-*); L=$1; S=$2
if [ -n "$S" ]; then bash $E/round.sh $L g120 --set "$S"; else bash $E/round.sh $L g120; fi
F=$E/raw/$L-g120-1.json,$E/raw/$L-g120-3.json,$E/raw/$L-g120-5.json
node $E/paces.mjs $L=$F --bands 1-20,21-40,41-80,81-120 --roles > $E/raw/$L-paces.txt
node $E/timeline.mjs $F 20 >> $E/raw/$L-paces.txt
grep -E "quests by|shown board|deaths|^  normal · all|^  boss · all" $E/raw/$L-g120.txt >> $E/raw/$L-paces.txt
cat $E/raw/$L-paces.txt
