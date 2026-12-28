#!/usr/bin/env bash
# ./go.sh e-1 e-2 ...   draws emblem sheets on Codex, four at once; skips what is drawn; the art gate first
cd "$(dirname "$0")"; one() { for k in $(python3 -c "import json;print(*json.load(open('sheets.json'))['$1'])"); do node ../../tools/art-gate.mjs . "${k%-2}" || return 1; done; bash draw.sh "$1" 1536x1024; }; export -f one
printf '%s\n' "$@" | xargs -P 4 -I{} bash -c 'one {}'
