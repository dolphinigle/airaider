#!/usr/bin/env bash
# All 153 births, father x mother x child (D-1103 point 4026). Unit airaider-family-births, log raw/family/births.log
cd "$(dirname "$0")"; export RUN=1; F=table/family
python3 -u family_events.py neutral &
for k in 1 2; do [ -s $F/bg$k.jsonl ] || python3 -u family_events.py write bg$k; done &
while systemctl --user -q is-active airaider-family-onep; do sleep 3; done
[ -s $F/bf.jsonl ] || python3 -u family_events.py fathers; wait
for n in bf bg1 bg2; do python3 -u family_events.py read $n & done; wait
while systemctl --user -q is-active airaider-family-returns; do sleep 3; done  # one mend at a time
python3 -u family_events.py mend bf bg1 bg2; for n in bf bg1 bg2; do python3 -u family_events.py read $n & done; wait; echo BIRTHS DONE
