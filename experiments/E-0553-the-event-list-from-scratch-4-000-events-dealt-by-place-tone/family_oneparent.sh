#!/usr/bin/env bash
# The births by the mother and the birthdays by the father (D-1103 point 4025): written, read, mended, read. Unit airaider-family-onep, log raw/family/onep.log
cd "$(dirname "$0")"; export RUN=1; F=table/family; go() { [ -s $F/$1.jsonl ] || python3 -u family_events.py write $1; python3 -u family_events.py read $1; }
{ go bm1; go bm2; } & { go yd1; go yd2; } & wait
while systemctl --user -q is-active airaider-family-second; do sleep 3; done  # one mend at a time: they share twins.json
python3 -u family_events.py mend bm1 bm2 yd1 yd2; for n in bm1 bm2 yd1 yd2; do python3 -u family_events.py read $n & done; wait; echo ONEP DONE
