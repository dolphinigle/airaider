#!/bin/bash
# E-0371: the held-out 4 x 120 again with the death-aware choice (HABITS.deathCost 8), after final.sh
SP=/tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad
D=/home/irvan/airaider-bal4/experiments/E-0371-balance-pass-2026-11-18-quests-rebalanced-for-battle-items-n/raw
cd /home/irvan/airaider-bal4/v5
until grep -q "suite done" $D/confirm.log; do sleep 10; done
flock $SP/heavy.lock npm run -s cli -- bench --seeds 4 --from 3 --weeks 120 --jobs 2 --dump $D/c-dc.json > $D/c-dc.txt 2>&1; echo "c-dc done" >> $D/confirm.log
