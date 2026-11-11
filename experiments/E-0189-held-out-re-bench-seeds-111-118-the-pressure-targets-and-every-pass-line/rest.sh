#!/bin/sh
# E-0189: the rest of run.sh after the quest profile (run.sh was stopped there to make room for the fix round; the 115-118 x 240
# normal run is dropped for time, the 240-week reads come from 111-114), then the fix round (fix.sh).
cd "$(dirname "$0")"
E=$(pwd)
V5=/home/irvan/airaider-pressure/v5
L=/tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/heavy.lock
b() { out=$1; shift; (cd "$V5" && flock $L npm run -s cli -- bench "$@" --dump $E/raw/$out.json > $E/raw/$out.txt 2>&1); echo "$out $(date +%T)" >> $E/raw/progress; }
b requests-s111-114x120 --seeds 4 --from 111 --weeks 120 --profile requests
b ignore-s111-114x120   --seeds 4 --from 111 --weeks 120 --ignore true
sh fix.sh
