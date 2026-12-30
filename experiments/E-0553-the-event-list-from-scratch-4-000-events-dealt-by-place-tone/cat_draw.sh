#!/usr/bin/env bash
# The pilot's pictures on the Codex subscription, 6 at a time beside the big run, through the art gate: cat_draw.sh [ID..] (none = all that are missing)
cd "$(dirname "$0")"; export P=$PWD/raw/k/prompts O=$PWD/raw/k/pics
one() { [[ -f $O/$1.png ]] && exit 0; node ../../tools/art-gate.mjs table/art/catpilot "$1" || exit 1; ./draw.sh "$1"; }; export -f one
{ if (($#)); then printf '%s\n' "$@"; else ls "$P" | sed 's/\.txt$//'; fi; } | xargs -P 6 -I{} bash -c 'one {}'
