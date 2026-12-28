#!/bin/bash
# the second round (points 3275, 3276): splashes, their reading, then ideas, lines and work pictures
cd "$(dirname "$0")"; export ROUND=${1:-mercs}; p=raw-$ROUND
[ -d $ROUND/rows ] || { nice python3 -B rows.py write > $p-rows.log 2>&1; nice python3 -B rowread.py > $p-rowread.log 2>&1; }
nice python3 -B art.py splash > $p-splash.log 2>&1; nice python3 -B art.py splashfix > $p-splashfix.log 2>&1
nice python3 -B art.py concept > $p-concept.log 2>&1; nice python3 -B art.py lines > $p-lines.log 2>&1; nice python3 -B work_big.py > $p-work.log 2>&1
tail -qn 1 $p-*.log
