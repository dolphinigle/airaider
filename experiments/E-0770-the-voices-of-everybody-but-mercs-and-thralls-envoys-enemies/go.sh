#!/bin/bash
# The envoys' recording: goes on where it stopped, then makes the game's clips. Started by airaider-envoys.timer.
cd "$(dirname "$(readlink -f "$0")")" || exit 1
nice -n 10 python3 -u -W ignore envoys_record.py >> raw/envoys.log 2>&1 && nice -n 10 python3 -W ignore envoys_ogg.py >> raw/envoys.log 2>&1
echo "ENDED $(date '+%F %T')" >> raw/envoys.log
