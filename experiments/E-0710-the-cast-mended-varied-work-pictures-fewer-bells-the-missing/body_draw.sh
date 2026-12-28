#!/usr/bin/env bash
cd "$(dirname "$0")"; python3 -c "import json;[print('body-'+i.replace('/','~')) for i in json.load(open('body/pilot.json'))]" | xargs -P 10 -I{} ./draw.sh {}; echo DRAWN
