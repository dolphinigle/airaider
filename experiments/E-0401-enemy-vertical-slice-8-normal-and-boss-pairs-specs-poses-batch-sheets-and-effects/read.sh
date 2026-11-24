#!/bin/bash
# E-0401: cut the slice's sheets and read them for the effects system (tools/fx-read.py, foe3 layout, the archetype and gear as the hint)
set -e
cd "$(dirname "$0")"; HERE=$(pwd); REPO=$(cd ../.. && pwd)
(cd "$REPO/v5" && python3 scripts/cut-foe-sheets.py s1 --exp E-0401 --out "$HERE/samples/frames" --report "$HERE/samples/frames/report.json")
SPECS=$(python3 -c "
import json
d={k:v for k,v in json.load(open('specs.json')).items() if k[0]!='_'}
print(' '.join(f\"'{k}=$HERE/samples/frames/{k}:foe3|{v['name']}, a {v['type']} {v['archetype']}: {v['gear']}'\" for k,v in d.items()))")
eval python3 "$REPO/tools/fx-read.py" "$HERE/reads" $SPECS
python3 renderer/build.py
