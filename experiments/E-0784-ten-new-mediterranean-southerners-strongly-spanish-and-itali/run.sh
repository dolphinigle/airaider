#!/usr/bin/env bash
# the ten: poses and places, prompts, then the splashes, five at a time
cd "$(dirname "$0")"; export RUN=1; python3 -B draw_new.py splash && python3 -B draw_new.py prompts || exit 1
python3 -c "import json;print(*json.load(open('art-table.json'))['pilot']['ids'],sep='\n')" | xargs -P 5 -I{} ./draw.sh {}
