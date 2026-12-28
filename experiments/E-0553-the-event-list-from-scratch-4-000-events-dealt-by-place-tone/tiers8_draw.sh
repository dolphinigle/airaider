#!/usr/bin/env bash
# The second events' pictures on the Codex subscription, 8 at a time, through the art gate: tiers8_draw.sh [ID..] (none = all that are missing). Prompts: tiers8_plan.py prompts
cd "$(dirname "$0")"; export P=$PWD/raw/tiers/two/prompts O=$PWD/raw/tiers/two/pics
one() { [[ -f $O/$1.png ]] && exit 0; node ../../tools/art-gate.mjs . "$1" || exit 1; ./draw.sh "$1"; }; export -f one
{ if (($#)); then printf '%s\n' "$@"; else ls "$P" | sed 's/\.txt$//'; fi; } | xargs -P 8 -I{} bash -c 'one {}'
