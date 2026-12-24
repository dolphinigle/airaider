#!/usr/bin/env bash
# full.sh <slug-T#> ... : a room from the short prompt, start to end: 1 the room, crop to the people's size, 2 painted again sharp, 3 its front, 4 its background -> <slug-T#>s-{W,WF,WB}
cd "$(dirname "$0")"; P=raw/pics/rooms; mkdir -p $P/cropped
for r in "$@"; do (g=blank; [[ $r == library* ]] && g=blank-deep
 ./draw.sh rooms/${r}short-W raw/ref/mixed-${r##*-}.jpg raw/ref/size/$g.png && python3 short-chain.py $r && ./draw.sh rooms/${r}s-W $P/cropped/${r}s-W.png && for l in WF WB; do ./draw.sh rooms/${r}s-$l $P/${r}s-W.png & done; wait) & done; wait
