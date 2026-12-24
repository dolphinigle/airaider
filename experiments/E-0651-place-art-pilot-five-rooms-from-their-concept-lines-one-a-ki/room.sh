#!/usr/bin/env bash
# rooms side by side: room.sh <slug-T#> ...  the whole room, then its two layers
cd "$(dirname "$0")"
for r in "$@"; do (./draw.sh rooms/$r-W raw/ref/mixed-${r##*-}.jpg; ./draw.sh rooms/$r-WF raw/pics/rooms/$r-W.png & ./draw.sh rooms/$r-WB raw/pics/rooms/$r-W.png & wait) & done; wait
