#!/usr/bin/env bash
# E-0564: the tables of one gender, one after another (pt 1779): draft, review and tune in turn, so each draft sees the ones before it; each table is written out behind it. Every step skips what is done, so a stopped chain is started again the same way.
# Usage: chain.sh man|woman RACE..   log: tables/RACE-GENDER/run.log
cd "$(dirname "$0")"; g=$1; shift; fin=
for r in "$@"; do
  t=$r-$g; mkdir -p tables/$t
  { python3 unit_table.py draft $t && python3 unit_table.py review $t; } >> tables/$t/run.log 2>&1 || { echo "$t stopped at the draft"; tail -3 tables/$t/run.log; break; }
  echo "$(date +%H:%M) $t drafted"
  [[ -n $fin ]] && wait $fin
  { python3 unit_table.py finish $t >> tables/$t/run.log 2>&1 && echo "$(date +%H:%M) $t finished" || echo "$t stopped at the write-out"; } & fin=$!
done
wait; echo "$g chain ended"
