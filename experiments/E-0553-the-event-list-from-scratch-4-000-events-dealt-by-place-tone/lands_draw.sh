#!/usr/bin/env bash
# The land and region events' pictures (l03 ..), on the Codex subscription: lands_draw.sh ID.. ; through the art gate (docs/design/tables.md). Prompts: art_lean.prompts -> raw/lands/prompts
cd "$(dirname "$0")"; for id in "$@"; do node ../../tools/art-gate.mjs . "$id" || exit 1; P=$PWD/raw/lands/prompts O=$PWD/raw/lands/pics ./draw.sh "$id" & done; wait
