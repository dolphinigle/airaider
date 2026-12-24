#!/usr/bin/env bash
# redraw.sh <slug-T#> ... : the same room built to the size of the people standing in it (guide-make.py first), then its two layers side by side
cd "$(dirname "$0")"; for r in "$@"; do (./draw.sh rooms/$r-R raw/ref/size/$r.png && cp raw/pics/rooms/$r-R.png raw/pics/rooms/$r-W.png && for l in WF WB; do ./draw.sh rooms/$r-$l raw/pics/rooms/$r-W.png & done; wait) & done; wait
