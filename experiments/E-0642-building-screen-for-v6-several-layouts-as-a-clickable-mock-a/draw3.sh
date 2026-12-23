#!/usr/bin/env bash
# draw.sh with up to 3 tries
cd "$(dirname "$0")"; for t in 1 2 3; do ./draw.sh "$@"; [[ -f raw/pics/$1.png ]] && exit 0; sleep $((40*t)); done; echo "$1 FAILED after 3 tries"
