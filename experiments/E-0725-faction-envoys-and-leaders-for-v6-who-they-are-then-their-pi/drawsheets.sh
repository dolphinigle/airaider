#!/usr/bin/env bash
# The envoys' sprite sheets, four at a time: ./drawsheets.sh id ...   (prompts/sheet-<id>.txt and raw/in/<id>.png from sheets.py)
cd "$(dirname "$0")"; printf '%s\n' "$@" | xargs -P 4 -I{} ./draw.sh sheet-{} 1280x1008 raw/in/template.png raw/in/{}.png
