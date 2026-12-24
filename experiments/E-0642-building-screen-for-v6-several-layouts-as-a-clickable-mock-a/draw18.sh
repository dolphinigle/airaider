#!/usr/bin/env bash
# Round 18 in batches of five. Usage: draw18.sh [name ...]
cd "$(dirname "$0")"; R=raw/refs; L=("$@"); (( $# )) || L=(farm farm-ups smithy tavern warehouse broker dormitory dormitory-rooms prison museum torture pit embassy warroom gate)
one() { case $1 in farm) ./draw3.sh r18-farm $R/r18/done-1-farm.jpg $R/r18/ref-farm.png;; farm-ups) ./draw3.sh r18-farm-ups $R/r18/done-2-farm-upgrades.jpg $R/r18/ref-farm-ups.png;; smithy) ./draw3.sh r18-smithy $R/r18/done-3-smithy.jpg $R/r18/ref-smithy.png;;
  dormitory-rooms) ./draw3.sh r18-$1 $R/r18/ref-dormitory-more.png $R/r18/done-1-farm.jpg $R/fort-4.jpg $R/week-1-merc-company.jpg $R/quest-1-selection.jpg;;
  *) ./draw3.sh r18-$1 $R/r18/ref-$1.png $R/r18/done-1-farm.jpg $R/fort-4.jpg $R/week-1-merc-company.jpg $R/quest-1-selection.jpg;; esac; }
for n in "${L[@]}"; do while (( $(jobs -rp | wc -l) >= 5 )); do wait -n; done; one $n & done; wait
