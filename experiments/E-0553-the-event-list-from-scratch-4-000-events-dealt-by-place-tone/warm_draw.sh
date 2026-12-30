#!/usr/bin/env bash
# Draws the pictures of warm2 through the gate, 12 at a time, then two Haiku looks each: warm_draw.sh [ID..]
cd "$(dirname "$0")"; export P=$PWD/raw/warm/prompts O=$PWD/raw/warm/pics
one() { node ../../tools/art-gate.mjs table/warm "$1" && ./draw.sh "$1" && ./warm_look.sh "$1"; }; export -f one
[ $# -gt 0 ] || set -- $(python3 -c "import json;print(*[t['id'] for t in json.load(open('table/warm/table.json'))])")
printf '%s\n' "$@" | xargs -P 12 -I{} bash -c 'one {}'
