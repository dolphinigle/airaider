#!/usr/bin/env bash
# short.sh <slug-T#> ... : three calls with the short prompt, from scratch -> <slug-T#>short-{W,WF,WB}
cd "$(dirname "$0")"; P=raw/pics/rooms; for r in "$@"; do g=blank; [[ $r == library* ]] && g=blank-deep; (./draw.sh rooms/${r}short-W raw/ref/mixed-${r##*-}.jpg raw/ref/size/$g.png && for l in WF WB; do ./draw.sh rooms/${r}short-$l $P/${r}short-W.png & done; wait) & done; wait
