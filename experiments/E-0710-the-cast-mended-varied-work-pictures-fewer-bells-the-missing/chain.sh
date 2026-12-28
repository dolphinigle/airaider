#!/bin/bash
# after work_all.py write: the poses, then the readings of the work pictures (one step after the other)
cd "$(dirname "$0")"; while pgrep -f "work_all.py write" >/dev/null; do sleep 5; done
nice python3 -B work_all.py write 6 > raw-write2.log 2>&1
nice python3 -B work_read.py read 1 > raw-read1.log 2>&1 && nice python3 -B work_read.py fix 1 > raw-fix1.log 2>&1
nice python3 -B work_read.py read 2 > raw-read2.log 2>&1 && nice python3 -B work_read.py fix 2 > raw-fix2.log 2>&1
nice python3 -B poses.py write 6 > raw-poses.log 2>&1
tail -qn 2 raw-write2.log raw-read1.log raw-fix1.log raw-read2.log raw-fix2.log raw-poses.log
