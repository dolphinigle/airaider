#!/bin/bash
# E-0371: main's seed 3 x 240 beside the branch's (rungs and deaths at 240 weeks), after confirm.sh
SP=/tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad
D=/home/irvan/airaider-bal4/experiments/E-0371-balance-pass-2026-11-18-quests-rebalanced-for-battle-items-n/raw
cd /home/irvan/airaider-bal4/v5
until grep -q "ALL DONE" $D/confirm.log; do sleep 10; done
flock $SP/heavy.lock npm run -s cli -- bench --seeds 1 --from 3 --weeks 240 --baseline 22e464b8a --dump $D/c-240base.json > $D/c-240base.txt 2>&1; echo "c-240base done" >> $D/confirm.log
