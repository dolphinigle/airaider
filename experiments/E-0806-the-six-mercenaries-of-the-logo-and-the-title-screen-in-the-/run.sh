#!/usr/bin/env bash
# the splashes, two at a time, by words alone as the finished cast was drawn: ./run.sh ID ..
cd "$(dirname "$0")"; printf '%s\n' "$@" | xargs -P 2 -I{} nice -n 19 ./draw.sh {}
