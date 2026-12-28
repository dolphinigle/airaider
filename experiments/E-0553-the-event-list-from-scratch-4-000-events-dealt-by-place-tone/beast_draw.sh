#!/usr/bin/env bash
# The Beast Handler events' pictures, on the Codex subscription: beast_draw.sh ID.. ; through the art gate (docs/design/tables.md). Prompts: art_lean.prompts -> raw/beast/prompts
cd "$(dirname "$0")"; for id in "$@"; do node ../../tools/art-gate.mjs . "$id" || exit 1; P=$PWD/raw/beast/prompts O=$PWD/raw/beast/pics ./draw.sh "$id" & done; wait
