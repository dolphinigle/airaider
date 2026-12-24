#!/usr/bin/env bash
# finish.sh <slug-T#> ... : after norm.py. The cropped room is painted again sharp and whole (its -FIN prompt), then its two layers; the result is <slug-T#>n-{W,WF,WB}, the cropped pictures go to raw/pics/rooms/cropped
cd "$(dirname "$0")"; P=raw/pics/rooms; mkdir -p $P/cropped
for r in "$@"; do (for l in W WF WB; do mv $P/${r}n-$l.png $P/cropped/$r-$l.png; done; cp prompts/rooms/$r-FIN.txt prompts/rooms/${r}n-W.txt; for l in WF WB; do cp prompts/rooms/$r-$l.txt prompts/rooms/${r}n-$l.txt; done
 ./draw.sh rooms/${r}n-W $P/cropped/$r-W.png && for l in WF WB; do ./draw.sh rooms/${r}n-$l $P/${r}n-W.png & done; wait) & done; wait
