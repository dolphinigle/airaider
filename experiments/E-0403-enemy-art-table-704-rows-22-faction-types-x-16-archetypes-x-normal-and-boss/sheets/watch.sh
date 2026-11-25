#!/bin/bash
# E-0403 run n1: poll every 4 min; resubmit types whose batch failed on the enqueued-token cap; stop when all 352 sheets are saved.
cd "$(dirname "$0")/.."
for i in $(seq 1 120); do
  node run.mjs poll n1 | tail -1
  n=$(ls raw/n1/*-sheet.png 2>/dev/null | wc -l)
  [ "$n" -ge 352 ] && { echo "ALL $n SHEETS"; exit 0; }
  node run.mjs submit n1 2>&1 | grep -v "sent already"
  sleep 240
done
echo "gave up after 8 h: $n sheets"
