#!/usr/bin/env bash
# beam.sh <slug-T#> ... : the finished room painted again with the top beam and only what hangs from it or stands on the floor in front, then its two layers -> <slug-T#>b-{W,WF,WB}
cd "$(dirname "$0")"; P=raw/pics/rooms
for r in "$@"; do (./draw.sh rooms/${r}b-W $P/${r}s-W.png && for l in WF WB; do ./draw.sh rooms/${r}b-$l $P/${r}b-W.png & done; wait) & done; wait
