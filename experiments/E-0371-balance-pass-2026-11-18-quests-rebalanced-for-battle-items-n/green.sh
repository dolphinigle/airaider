#!/bin/bash
# E-0371: the golden re-based (first difference week 1 on all six seeds: easy pay) and the full suite, inside the heavy lock
SP=/tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad
D=/home/irvan/airaider-bal4/experiments/E-0371-balance-pass-2026-11-18-quests-rebalanced-for-battle-items-n/raw
cd /home/irvan/airaider-bal4/v5
flock $SP/heavy.lock npx tsx test/wp-golden-gen.ts --write > $D/golden-write.txt 2>&1; echo "golden written" >> $D/confirm.log
flock $SP/heavy.lock npm test > $D/suite2.txt 2>&1; echo "suite2 done" >> $D/confirm.log
