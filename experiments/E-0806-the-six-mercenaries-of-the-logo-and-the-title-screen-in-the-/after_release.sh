#!/usr/bin/env bash
# The effects of the five, then the woodcutter's, once folder 5's 0.6.5 stands and no release runs any more (seen twice, 30 s apart). Not there by 21:15: nothing is started, raw/wait.log says ASK
cd "$(dirname "$0")"; B=/mnt/work/airaider/airaider-data/releases/builds/0.6.5; end=$(date -d '2027-01-02 21:15' +%s); ok=0
runs() { ps -eo args | grep -qE '^([^ ]*/)?bash ([^ ]*/)?release\.sh( |$)'; }
until [ $ok -ge 2 ]; do
  if [ -d "$B" ] && ! runs; then ok=$((ok + 1)); else ok=0; fi
  [ $ok -lt 2 ] && [ "$(date +%s)" -ge "$end" ] && { echo "ASK $(date +%H:%M): 0.6.5 is not ready" >> raw/wait.log; exit 1; }
  [ $ok -lt 2 ] && sleep 30
done
echo "START $(date +%H:%M)" >> raw/wait.log
./effects.sh > raw/effects.log 2>&1 && grep -q "ALL DONE" raw/effects.log && WHO=orc-man/athletics-6 RUN=1 ./effects.sh > raw/effects-one.log 2>&1
echo "ENDED $(date +%H:%M)" >> raw/wait.log
