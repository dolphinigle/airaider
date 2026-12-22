#!/usr/bin/env bash
# the ten of sample.json with the thrall-life lines: prompts-life/ -> raw/life (as drawn, faces on magenta) -> raw/lifek (keyed), then the two measures. ./demo.sh
cd "$(dirname "$0")"; set -- $(python3 -c "import json;print(*json.load(open('sample.json')))")
mv prompts prompts-keep; python3 write.py prompts "$@" > raw/life-prompts.log; rm -rf prompts-life; mv prompts prompts-life; mv prompts-keep prompts
P=prompts-life O=life ./draw.sh "${@:1:5}"; P=prompts-life O=life ./draw.sh "${@:6}"
mkdir -p raw/lifek; for k in raw/life/*.png; do python3 facekey.py $k raw/lifek/$(basename $k); done; python3 frame.py raw/life/*.png & python3 alpha.py raw/lifek/*.png; wait
