#!/usr/bin/env bash
# Draws pictures of the new stories through the gate, 5 at a time, then a Haiku look each: gentle_draw.sh SETNAME ID.. -> raw/gentle/pics/ID.png, ID.look
cd "$(dirname "$0")"; export N=$1 P=$PWD/raw/gentle/prompts O=$PWD/raw/gentle/pics; shift
one() { node ../../tools/art-gate.mjs table/art/gentle/$N "$1" && ./draw.sh "$1" && ./gentle_look.sh "$N" "$1"; }; export -f one
printf '%s\n' "$@" | xargs -P 5 -I{} bash -c 'one {}'
