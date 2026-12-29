#!/usr/bin/env bash
# the read of the whole cast, after the cut (cutter.py) is done; the same line goes on after a stop (raw/STOP ends it): SLOTS=12 ./go.sh
cd "$(dirname "$0")"; rm -f raw/STOP; exec nice -n 10 python3 -u -B read.py bulk >> raw/bulk.log 2>&1
