#!/usr/bin/env bash
# The tier-ups' 129 pictures (D-1103 point 3322): eight at a time on the Codex subscription, through the art gate; finished pictures are skipped
cd "$(dirname "$0")"; ls raw/tiers/all/prompts | sed 's/\.txt$//' | P=$PWD/raw/tiers/all/prompts O=$PWD/raw/tiers/all/pics xargs -P 8 -I{} sh -c 'node ../../tools/art-gate.mjs . {} && ./draw.sh {}'
