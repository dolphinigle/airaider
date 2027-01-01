#!/bin/bash
# one of the four once more (same.py), on the Codex subscription:  ./same.sh ID TRY
cd "$(dirname "$0")"; b=$(python3 -c "import json,sys;print(json.load(open('same.json'))[sys.argv[1]]['neighbour'])" "$1"); cp "raw/pics/sheet-$b.png" "raw/in/near-$1.png"; python3 -B same.py prompt "$1" "$2" && ./draw.sh "sheet-$1@n$2" raw/in/template.png "raw/in/$1.png" "raw/in/near-$1.png"
