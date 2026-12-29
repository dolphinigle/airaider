#!/usr/bin/env bash
# Writes the 32 tables of about 24 (94 at once ran into the writer's output limit), five side by side; goes on after a stop: warm_all.sh ; stop with raw/run/STOP-warm
cd "$(dirname "$0")"; export RUN=1 EVD=table/run/ PYTHONUNBUFFERED=1
one() { [ -e raw/run/STOP-warm ] || for t in 1 2 3; do python3 warm_write.py run "$1" >> "raw/run/$1.log" 2>&1 && break; sleep 20; done; echo "$(date +%H:%M) $1 $(tail -1 "raw/run/$1.log")"; }; export -f one
ls table/run/h??-deal.json | sed 's/.*run.//; s/-deal.json//' | grep -v 'h00\|h10' | xargs -P ${LANES:-5} -I{} bash -c 'one {}'
