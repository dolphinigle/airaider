#!/bin/bash
# the second round (points 3275, 3276): splashes, their reading, then ideas, lines and work pictures
cd "$(dirname "$0")"; export ROUND=mercs
nice python3 -B art.py splash > raw-m-splash.log 2>&1; nice python3 -B art.py splashfix > raw-m-splashfix.log 2>&1
nice python3 -B art.py concept > raw-m-concept.log 2>&1; nice python3 -B art.py lines > raw-m-lines.log 2>&1; nice python3 -B work_big.py > raw-m-work.log 2>&1
tail -qn 1 raw-m-*.log
