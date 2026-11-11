#!/bin/sh
# E-0180: the tuning stage's bench (the pressure targets). One tag a run: `sh run.sh <tag> [v5 dir] [--set ...]`.
# Seeds 1-3 x 240 and 4-8 x 120 (the auto-player is deterministic, so seeds 1-3's first 120 weeks are the 8 x 120 run's), AI off
# (bench default), serial under the heavy-process lock. summarize.mjs reads raw/<tag>-*.json (the D-0524 dump fields).
cd "$(dirname "$0")"
E=$(pwd)
TAG=$1; V5=${2:-/home/irvan/airaider-pressure/v5}; SET=$3 # e.g. "--set morale.basketQ=0.2"
L=/tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/heavy.lock
mkdir -p raw
cd "$V5"
flock $L npm run -s cli -- bench --seeds 3 --from 1 --weeks 240 --dump $E/raw/$TAG-s1-3x240.json $SET > $E/raw/$TAG-s1-3x240.txt 2>&1
flock $L npm run -s cli -- bench --seeds 5 --from 4 --weeks 120 --dump $E/raw/$TAG-s4-8x120.json $SET > $E/raw/$TAG-s4-8x120.txt 2>&1
echo DONE > $E/raw/$TAG.done
