#!/usr/bin/env bash
# bash draw.sh farm-t2-winter ...: on Codex, four at once; skips what is drawn. The art gate first (docs/design/tables.md)
cd "$(dirname "$0")"; F=$(ls -d ../E-0691-*/raw/final)
for n in "$@"; do node ../../tools/art-gate.mjs . "$n" || exit 1; done
printf '%s\n' "$@" | xargs -P 4 -I{} bash -c 'n={}; bash pic.sh "$n" "" "'"$F"'/${n%-*}.png"'
