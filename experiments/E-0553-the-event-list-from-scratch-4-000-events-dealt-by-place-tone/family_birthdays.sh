#!/usr/bin/env bash
# All 153 first birthdays, father x mother x child (D-1103 point 4028). Unit airaider-family-birthdays, log raw/family/birthdays.log
cd "$(dirname "$0")"; export RUN=1; F=table/family
for k in 1 2; do [ -s $F/yg$k.jsonl ] || python3 -u family_events.py write yg$k; done &
while systemctl --user -q is-active airaider-family-onep; do sleep 3; done
[ -s $F/yf.jsonl ] || python3 -u family_events.py mothers; wait
for n in yf yg1 yg2; do python3 -u family_events.py read $n & done; wait
while systemctl --user -q is-active airaider-family-births; do sleep 3; done  # one mend at a time
python3 -u family_events.py mend yf yg1 yg2; for n in yf yg1 yg2; do python3 -u family_events.py read $n & done; wait; echo BIRTHDAYS DONE
