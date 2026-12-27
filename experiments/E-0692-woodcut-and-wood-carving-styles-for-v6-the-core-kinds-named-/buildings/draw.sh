#!/usr/bin/env bash
# bash buildings/draw.sh key ...: both drawings of each building on Codex, four buildings at once; skips what is drawn
# The art gate (docs/design/tables.md) stops a building whose table the designer has not said yes to: art-table.json, after `make.py table`
cd "$(dirname "$0")/.."
one(){ bash draw.sh "wb-$1-br" 1536x1024 && bash draw.sh "wb-$1-tl" 1536x1024 "raw/pics/wb-$1-br.png"; }
for k in "$@"; do node ../../tools/art-gate.mjs . "$k" || exit 1; done
for k in "$@"; do one "$k" & while (( $(jobs -rp | wc -l) >= 4 )); do wait -n; done; done; wait
