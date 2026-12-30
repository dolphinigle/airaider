#!/usr/bin/env bash
# E-0763: one gender's tables in turn (each draft sees the ones before it), then their reviews. Goes on where it stopped. Usage: chain.sh man|woman
cd "$(dirname "$0")"; g=$1
for r in elf northerner westerner easterner southerner orc wolfkin catkin dragonkin; do t=$r-$g
  nice python3 -B new.py draft $t >> raw/$t.log 2>&1 || { echo "$t stopped at the draft"; tail -3 raw/$t.log; exit 1; }
  echo "$(date +%H:%M) $t drafted"
  { nice python3 -B new.py review $t >> raw/$t.log 2>&1 && echo "$(date +%H:%M) $t reviewed" || echo "$t STOPPED at the review"; } &
done; wait; echo "$g chain ended"
