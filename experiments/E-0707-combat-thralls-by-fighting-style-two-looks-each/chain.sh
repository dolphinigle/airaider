#!/usr/bin/env bash
# E-0707: the tables of one gender in turn (draft, review), each written out behind it, so every draft sees the ones before it. Usage: chain.sh man|woman RACE..   log: tables/RACE-GENDER/run.log
cd "$(dirname "$0")"; export RUN=1; g=$1; shift
for r in "$@"; do t=$r-$g; mkdir -p tables/$t
  { nice python3 -B combat.py draft $t && nice python3 -B combat.py review $t; } >> tables/$t/run.log 2>&1 || { echo "$t stopped at the draft"; tail -3 tables/$t/run.log; break; }
  echo "$(date +%H:%M) $t drafted"
  { nice python3 -B combat.py write $t && nice python3 -B combat.py write $t && nice python3 -B combat.py outfits $t && nice python3 -B combat.py trim $t; } >> tables/$t/run.log 2>&1 && echo "$(date +%H:%M) $t written" || echo "$t stopped at the write-out" &
done; wait; echo "$g chain ended"
