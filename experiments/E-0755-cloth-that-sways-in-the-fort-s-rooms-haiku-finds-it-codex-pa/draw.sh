#!/usr/bin/env bash
# Step 3. bash draw.sh embassy-t4 ...: on Codex, three at once, about 80 s each; skips what is drawn. Attached: the accepted room (E-0691 raw/final). The art gate first
cd "$(dirname "$0")"; F=$(ls -d ../E-0691-*/raw/final)
for n in "$@"; do node ../../tools/art-gate.mjs . "$n" || exit 1; done
printf '%s\n' "$@" | xargs -P 3 -I{} bash -c 'bash pic.sh "{}" "" "'"$F"'/{}.png"'
