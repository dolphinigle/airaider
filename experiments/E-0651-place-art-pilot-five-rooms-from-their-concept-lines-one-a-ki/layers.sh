#!/usr/bin/env bash
# the four rooms side by side, each its two calls in order; and the one-call trial
cd "$(dirname "$0")"
for r in warroom-T3 mine-T1 pillory-T3 port-T2; do (./draw.sh $r-Lback raw/ref/mixed-${r##*-}.jpg; ./draw.sh $r-Lfront raw/pics/$r-Lback.png) & done
./draw.sh warroom-T3-one raw/ref/mixed-T3.jpg & wait
