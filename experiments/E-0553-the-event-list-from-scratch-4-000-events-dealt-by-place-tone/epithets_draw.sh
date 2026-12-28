#!/usr/bin/env bash
# The epithet pictures, eight at a time, on the Codex subscription, through the art gate; finished ones are skipped
cd "$(dirname "$0")"; ls raw/epithets/prompts | sed 's/\.txt$//' | P=$PWD/raw/epithets/prompts O=$PWD/raw/epithets/pics xargs -P 8 -I{} sh -c 'node ../../tools/art-gate.mjs . {} && ./draw.sh {}'
