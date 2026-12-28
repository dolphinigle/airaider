#!/bin/bash
# after chain.sh: the readings of the poses
cd "$(dirname "$0")"; while pgrep -f "chain.sh" >/dev/null; do sleep 5; done
nice python3 -B poses.py write 6 > raw-poses2.log 2>&1
for r in 1 2; do nice python3 -B poses.py read $r > raw-pread$r.log 2>&1; nice python3 -B poses.py fix $r > raw-pfix$r.log 2>&1; done
nice python3 -B work_read.py count > raw-count.log 2>&1
tail -qn 1 raw-pread*.log raw-pfix*.log
