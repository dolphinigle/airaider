#!/usr/bin/env bash
cd "$(dirname "$0")"; R=raw/refs
for s in broker prison museum embassy; do ./draw3.sh r18-$s-fixed $R/r18/ref-$s.png $R/r18/done-1-farm.jpg $R/fort-4.jpg $R/week-1-merc-company.jpg $R/r18/cast-$s.png & done
./draw3.sh r18-warroom-edit raw/pics/r18-warroom.png $R/r18/ref-warroom.png & wait
