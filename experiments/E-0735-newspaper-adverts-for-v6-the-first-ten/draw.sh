#!/usr/bin/env bash
# bash draw.sh key ...: the adverts on Codex, four at once; skips what is drawn. The art gate first (docs/design/tables.md)
cd "$(dirname "$0")"; S=style-black.png # the accepted sample (docs/img/concept-art/paper/style-newspaper-engraving.jpg) in black on white: in brown, the painter copies the brown
for k in "$@"; do node ../../tools/art-gate.mjs . "$k" || exit 1; done
for k in "$@"; do { s=$S; [[ $k == mill ]] && s=style-black-mill.png; bash pic.sh "$k" 1536x1024 $s; } & while (( $(jobs -rp | wc -l) >= 4 )); do wait -n; done; done; wait
