#!/bin/bash
# E-0371: one quick bench of this tree (and, with "base", main's from the cache), inside the heavy lock. Usage: bench.sh <tag> [base] [extra bench args]
SP=/tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad
D=/home/irvan/airaider-bal4/experiments/E-0371-balance-pass-2026-11-18-quests-rebalanced-for-battle-items-n/raw
cd /home/irvan/airaider-bal4/v5
tag=$1; shift
if [ "$1" = base ]; then shift; flock $SP/heavy.lock npm run -s cli -- bench --quick --jobs 2 --baseline 22e464b8a --dump $D/base.json "$@" > $D/base.txt 2>&1; fi
flock $SP/heavy.lock npm run -s cli -- bench --quick --jobs 2 --dump $D/$tag.json "$@" > $D/$tag.txt 2>&1
echo "bench $tag done"
