#!/bin/bash
# E-0626: starts the splash run again where it stopped (only on the designer's word: it spends Codex tokens).  bash resume.sh [AT ONCE, 6]
cd "$(dirname "$0")"; D=/mnt/work/airaider-splash
mountpoint -q /mnt/work || { echo "/mnt/work is not mounted"; exit 1; }
pgrep -f "^python3 -B run.py [0-9]" >/dev/null && { echo "already running"; exit 1; }
codex login status 2>&1 | grep -qi "chatgpt" || { echo "codex is not logged in with ChatGPT"; exit 1; }
[ -f $D/run.log ] && cat $D/run.log >> $D/run-1.log; rm -f $D/STOP
nohup python3 -B run.py ${1:-6} > $D/run.log 2>&1 &
sleep 3; cat $D/run.log; pgrep -fa "^python3 -B run.py [0-9]"
