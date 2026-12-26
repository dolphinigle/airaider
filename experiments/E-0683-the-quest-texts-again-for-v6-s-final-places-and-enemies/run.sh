#!/bin/bash
# the whole job: write, take near-copies out and write again, a cold reader on every text, what it fails is written again (twice round); safe to start again at any time
cd "$(dirname "$0")"; export LANES=11; L=raw/quests/run.log
say() { echo "== $(date +%H:%M) $*" >> $L; }
say write; nice python3 -u quests.py all >> $L 2>&1
for i in 1 2; do
  say "code $i"; python3 checks.py code fix >> $L 2>&1; nice python3 -u quests.py all >> $L 2>&1
  say "read $i"; LANES=8 nice python3 -u checks.py read 0 >> $L 2>&1; python3 checks.py drop >> $L 2>&1; nice python3 -u quests.py all >> $L 2>&1
done
say done; python3 checks.py code >> $L 2>&1; tail -70 $L
