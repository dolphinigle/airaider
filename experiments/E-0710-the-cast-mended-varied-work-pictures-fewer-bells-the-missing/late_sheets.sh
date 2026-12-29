#!/usr/bin/env bash
# waits for the running sheets, then the 167 men's (raw/late-go.json)
cd "$(dirname "$0")"; while pgrep -f "[r]un_sheets.py" >/dev/null; do sleep 3; done; ROUND=x exec nice python3 -B run_sheets.py 11 raw/late-go.json
