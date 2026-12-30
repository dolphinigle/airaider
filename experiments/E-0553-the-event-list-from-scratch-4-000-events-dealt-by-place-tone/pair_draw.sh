#!/usr/bin/env bash
# Draws the men-only and women-only pictures (same.py) again and again while the missing plans are still being written; Haiku looks and the PNG archive beside it. Stop: raw/pair/STOP. Goes on after a stop (delete raw/pair/STOP and raw/pair/DONE).
cd "$(dirname "$0")"; export SET=pair GATE=table/art/same
on() { systemctl --user -q is-active "$1"; }
( while [ ! -e raw/pair/DONE ]; do ./men_watch.sh 5600 >> raw/pair/watch.log 2>&1; sleep 15; done ) &
( while [ ! -e raw/pair/DONE ]; do nice python3 men_archive.py >> raw/pair/archive.log 2>&1; sleep 600; done; nice python3 men_archive.py >> raw/pair/archive.log 2>&1 ) &
while [ ! -e raw/pair/STOP ]; do
  on airaider-same-read || on airaider-same-write; more=$?
  nice python3 -u men_draw.py ${LANES:-32} >> raw/pair/draw.log 2>&1
  [ $more = 0 ] || break; sleep 30
done
touch raw/pair/DONE; wait
