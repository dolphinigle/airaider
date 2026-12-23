#!/usr/bin/env bash
# E-0633 draw.sh with up to 3 tries
cd /home/irvan/airaider/5/experiments/E-0633-mid-quest-interface-concept-art-for-v6-the-quest-pictures-wi
for t in 1 2 3; do ./draw.sh "$@"; [[ -f raw/pics/$1.png ]] && exit 0; sleep $((40*t)); done
echo "$1 FAILED after 3 tries"
