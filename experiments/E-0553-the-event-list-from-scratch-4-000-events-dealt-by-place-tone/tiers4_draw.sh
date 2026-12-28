#!/usr/bin/env bash
# The demo of 20 tier-up events (D-1103 point 3278): tiers4_draw.sh ; eight at a time, on the Codex subscription, through the art gate; finished pictures are skipped
cd "$(dirname "$0")"; ls raw/tiers/prompts | sed 's/\.txt$//' | P=$PWD/raw/tiers/prompts O=$PWD/raw/tiers/pics xargs -P 8 -I{} sh -c 'node ../../tools/art-gate.mjs . {} && ./draw.sh {}'
