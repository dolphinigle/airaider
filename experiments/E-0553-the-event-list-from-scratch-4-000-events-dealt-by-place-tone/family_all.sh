#!/usr/bin/env bash
# The 161 family events after the pilot: written, read, mended, read, mended once more. Unit airaider-family-write, log raw/family/all.log. A finished table is skipped after a stop.
cd "$(dirname "$0")"; export RUN=1; F=table/family
go() { [ -s $F/$1.jsonl ] || python3 family_events.py write $1; [ -s $F/$1-read.json ] || python3 family_events.py read $1; }
go a1 & go a2 & { for n in w1 w2 w3 w4; do go $n; done; } & wait
[ -e raw/family/m1 ] || { python3 family_events.py mend a1 a2 w1 w2 w3 w4 && touch raw/family/m1; }
for n in a1 a2 w1 w2 w3 w4; do python3 family_events.py read $n & [ $n = a2 ] || [ $n = w2 ] && wait; done; wait
[ -e raw/family/m2 ] || { python3 family_events.py mend a1 a2 w1 w2 w3 w4 && touch raw/family/m2; }
for n in a1 a2 w1; do python3 family_events.py read $n & done; wait; for n in w2 w3 w4; do python3 family_events.py read $n & done; wait
echo "$(date +%H:%M) FAMILY WRITTEN"
