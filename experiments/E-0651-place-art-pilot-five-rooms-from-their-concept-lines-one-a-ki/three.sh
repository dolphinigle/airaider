#!/usr/bin/env bash
# three.sh <slug-T#> ... : a room from scratch in three calls: the whole room, then its front pieces and its background side by side from that picture
cd "$(dirname "$0")"; for r in "$@"; do (./draw.sh rooms/$r-W raw/ref/mixed-${r##*-}.jpg raw/ref/people.png && for l in WF WB; do ./draw.sh rooms/$r-$l raw/pics/rooms/$r-W.png & done; wait) & done; wait
