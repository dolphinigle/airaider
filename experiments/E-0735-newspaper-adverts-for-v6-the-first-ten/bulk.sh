#!/usr/bin/env bash
# bash bulk.sh sheet5 news2 large-sheet4 ...: many sheets on Codex, SLOTS (4) at a time, each through its own script and the art gate; skips what is drawn
cd "$(dirname "$0")"
printf '%s\n' "$@" | xargs -P "${SLOTS:-4}" -I{} bash -c 'n={}; if [[ $n == large-* ]]; then bash large.sh "${n#large-}"; else bash draw.sh "$n"; fi'
