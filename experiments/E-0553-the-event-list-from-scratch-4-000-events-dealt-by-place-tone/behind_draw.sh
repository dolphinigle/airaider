#!/usr/bin/env bash
# The pilot of who stands behind (D-1103 point 3270): behind_draw.sh ; eight at a time, on the Codex subscription, through the art gate; finished pictures are skipped
cd "$(dirname "$0")"; python3 -c "import json;[print(i) for v in json.load(open('table/art/behind-pilot.json')).values() for i in v]" | P=$PWD/raw/behind/prompts O=$PWD/raw/behind/pics xargs -P 8 -I{} sh -c 'node ../../tools/art-gate.mjs . {} && ./draw.sh {}'
