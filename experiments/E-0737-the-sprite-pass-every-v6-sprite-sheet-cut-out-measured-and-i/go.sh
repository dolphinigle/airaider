#!/usr/bin/env bash
# the whole cast: two processes cut ahead, the read follows; the same line goes on after a stop (raw/STOP ends it): SLOTS=12 ./go.sh
cd "$(dirname "$0")"; rm -f raw/STOP; nice -n 19 python3 -u -B cuts.py 2 >> raw/cuts.log 2>&1 & sleep 75
exec nice -n 10 python3 -u -B read.py bulk >> raw/bulk.log 2>&1
