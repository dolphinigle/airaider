#!/usr/bin/env bash
# four rooms side by side: the whole room, then its two layers side by side
cd "$(dirname "$0")"
for r in warroom-T3 mine-T1 pillory-T3 port-T2; do (./draw.sh $r-W raw/ref/mixed-${r##*-}.jpg; ./draw.sh $r-WF raw/pics/$r-W.png & ./draw.sh $r-WB raw/pics/$r-W.png & wait) & done; wait
