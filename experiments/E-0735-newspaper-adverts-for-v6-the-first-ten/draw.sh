#!/usr/bin/env bash
# bash draw.sh sheet1 ...: the adverts on Codex, nine to a sheet; skips what is drawn. The art gate first (docs/design/tables.md)
cd "$(dirname "$0")"
for n in "$@"; do for k in $(python3 -c "import make;print(*make.SHEETS['$n'])"); do node ../../tools/art-gate.mjs . "$k" || exit 1; done; done
for n in "$@"; do bash pic.sh "$n" 1536x1024 style-small.png & done; wait
