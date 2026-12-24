#!/usr/bin/env bash
# chain.sh <slug-T#> ... : after short-chain.py, the finishing call and the layers -> <slug-T#>s-{W,WF,WB}
cd "$(dirname "$0")"; P=raw/pics/rooms; for r in "$@"; do (./draw.sh rooms/${r}s-W $P/cropped/${r}s-W.png && for l in WF WB; do ./draw.sh rooms/${r}s-$l $P/${r}s-W.png & done; wait) & done; wait
