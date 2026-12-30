#!/usr/bin/env bash
# Draws both mixed pictures of the heartwarming events after the women-only ones are done (one men_draw.py at a time), again and again while warm_art.py still plans; Haiku looks and the PNG archive beside it. Stop: raw/heart/STOP
cd "$(dirname "$0")"; export SET=heart GATE=table/art/heart
on() { systemctl --user -q is-active "$1"; }
while on airaider-women-draw; do sleep 20; done
python3 warm_art.py file >> raw/heart/draw.log 2>&1
( while [ ! -e raw/heart/DONE ]; do ./men_watch.sh 5400 >> raw/heart/watch.log 2>&1; sleep 15; done ) &
( while [ ! -e raw/heart/DONE ]; do sleep 1200; nice python3 men_archive.py >> raw/heart/archive.log 2>&1; done; nice python3 men_archive.py >> raw/heart/archive.log 2>&1 ) &
while [ ! -e raw/heart/STOP ]; do
  on airaider-warm-art; more=$?
  nice python3 -u men_draw.py ${LANES:-14} >> raw/heart/draw.log 2>&1
  [ $more = 0 ] || break; sleep 30
done
touch raw/heart/DONE; wait
