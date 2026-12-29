#!/usr/bin/env bash
# bash large.sh sheet2 ...: the large pictures on Codex, four to a sheet; skips what is drawn. The art gate first (large/art-table.json: a pilot of six)
cd "$(dirname "$0")"
for s in "$@"; do for k in $(python3 -c "import large;print(*large.SHEETS['$s'])"); do node ../../tools/art-gate.mjs large "large-$k" || exit 1; done; done
for s in "$@"; do bash pic.sh "large-$s" "" style-large-sheet.png & done; wait
