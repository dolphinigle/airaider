#!/usr/bin/env bash
# Writes h01 to h08, three side by side; goes on after a stop: warm_all.sh ; stop with raw/run/STOP-warm
cd "$(dirname "$0")"; export RUN=1 EVD=table/run/ PYTHONUNBUFFERED=1
one() { [ -e raw/run/STOP-warm ] || for t in 1 2 3; do python3 warm_write.py run "$1" >> "raw/run/$1.log" 2>&1 && break; sleep 20; done; echo "$(date +%H:%M) $1 $(tail -1 "raw/run/$1.log")"; }; export -f one
printf '%s\n' h01 h02 h03 h04 h05 h06 h07 h08 | xargs -P 3 -I{} bash -c 'one {}'
