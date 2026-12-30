#!/bin/bash
# E-0553, D-1103 point 3995: writes, checks and mends the 17 tables of category events, four side by side; goes on after a stop (a finished step is skipped)
cd "$(dirname "$0")" && export EVD=table/run/ RUN=1 && mkdir -p raw/k
printf '%s\n' k01 k12 k09 k07 k13 k10 k08 k14 k15 k16 k17 k11 k04 k02 k05 k03 k06 | xargs -P 4 -I{} sh -c 'python3 category.py full {} >> raw/k/{}.log 2>&1; echo "$(date +%H:%M) {} exit $?" >> raw/k/all.log'
