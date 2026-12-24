#!/usr/bin/env bash
# one.sh <slug-T#> ... : THE WAY: one painting from the text, then its front and its background, no crop and no second painting -> <slug-T#>o-{W,WF,WB}
cd "$(dirname "$0")"; P=raw/pics/rooms
for r in "$@"; do (g=big; [[ $r == library* ]] && g=big-deep; ./draw.sh rooms/${r}o-W raw/ref/mixed-${r##*-}.jpg raw/ref/size/$g.png && for l in WF WB; do ./draw.sh rooms/${r}o-$l $P/${r}o-W.png & done; wait) & done; wait
