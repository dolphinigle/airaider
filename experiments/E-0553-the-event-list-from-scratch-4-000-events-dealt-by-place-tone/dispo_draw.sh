#!/usr/bin/env bash
# Draws the pictures of dispo2 through the gate, 12 at a time, then two Haiku looks each: dispo_draw.sh [ID..]
cd "$(dirname "$0")"; export P=$PWD/raw/dispo/prompts O=$PWD/raw/dispo/pics
one() { node ../../tools/art-gate.mjs table/dispo "$1" && ./draw.sh "$1" && ./dispo_look.sh "$1"; }; export -f one
[ $# -gt 0 ] || set -- $(python3 -c "import json;print(*[t['id'] for t in json.load(open('table/dispo/table.json'))])")
printf '%s\n' "$@" | xargs -P 12 -I{} bash -c 'one {}'
