#!/usr/bin/env bash
# free.sh <slug-T#> ... : the finishing call with the front left to the tool -> <slug-T#>free-{W,WF,WB}
cd "$(dirname "$0")"; P=raw/pics/rooms; for r in "$@"; do (./draw.sh rooms/${r}free-W $P/cropped/$r-W.png && for l in WF WB; do ./draw.sh rooms/${r}free-$l $P/${r}free-W.png & done; wait) & done; wait
