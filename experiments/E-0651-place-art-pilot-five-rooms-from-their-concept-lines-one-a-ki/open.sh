#!/usr/bin/env bash
# open rooms side by side: the whole room, then its background with the outdoors in magenta
cd "$(dirname "$0")"; for r in "$@"; do (./draw.sh rooms/$r-W raw/ref/mixed-${r##*-}.jpg && ./draw.sh rooms/$r-WB raw/pics/rooms/$r-W.png) & done; wait
