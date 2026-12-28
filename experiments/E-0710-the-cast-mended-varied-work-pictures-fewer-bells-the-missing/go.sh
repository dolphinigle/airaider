#!/usr/bin/env bash
# waits for a stopping run to finish, plans again, starts the whole run: ./go.sh WIDTH   (raw/hold.json = who waits)
cd "$(dirname "$0")"; export ROUND=x; while pgrep -f "[r]un_sheets.py" >/dev/null; do sleep 3; done; nice python3 -B sheetplan.py > raw/plan.log; exec nice python3 -B run_sheets.py "$1" > raw/run.out 2>&1
