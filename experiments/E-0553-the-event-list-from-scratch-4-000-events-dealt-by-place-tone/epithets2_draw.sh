#!/usr/bin/env bash
# The epithet events' pictures on the Codex subscription, 8 at a time, through the art gate: epithets2_draw.sh [ID..] (none = all that are missing). Prompts: epithets2_art.py prompts
cd "$(dirname "$0")"; export P=$PWD/raw/epithets2/prompts O=$PWD/raw/epithets2/pics
one() { [[ -f $O/$1.png ]] && exit 0; node ../../tools/art-gate.mjs . "$1" || exit 1; ./draw.sh "$1"; }; export -f one
{ if (($#)); then printf '%s\n' "$@"; else ls "$P" | sed 's/\.txt$//'; fi; } | xargs -P 8 -I{} bash -c 'one {}'
