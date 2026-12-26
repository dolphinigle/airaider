#!/bin/bash
# every group at once, each in a run of its own (raw/b3-GROUP) beside raw/bulk; no new call after STOP_AT. ./all.sh "04:00"; merge.py afterwards
cd "$(dirname "$0")"; export STOP_AT=$(date -d "$1" +%s)
for x in own:28 week:11 paper:8 foes:7 boss:7 home:5 out:4 after:4 lands:3; do g=${x%:*}; n=${x#*:}
EXTRA="--base bulk --lanes $n --effort medium --size 5" READ="--base bulk --lanes $(( n/2+2 ))" setsid nohup nice -n 10 ./run.sh b3-$g $g >/dev/null 2>&1 & sleep 1; done
