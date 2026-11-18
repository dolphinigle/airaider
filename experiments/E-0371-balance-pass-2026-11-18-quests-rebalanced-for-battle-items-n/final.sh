#!/bin/bash
# E-0371: after the confirm: the calibration on held-out states (seeds 3-4), the golden's first differences, the full suite; each inside the heavy lock
SP=/tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad
D=/home/irvan/airaider-bal4/experiments/E-0371-balance-pass-2026-11-18-quests-rebalanced-for-battle-items-n
cd /home/irvan/airaider-bal4/v5
until grep -q "c-240base done" $D/raw/confirm.log; do sleep 10; done
L="flock $SP/heavy.lock"
$L npx tsx $D/calib.ts $SP/bal4/ho/s?-w*.json --boards 6 --matched 2>&1 | grep -v "^s[34]-" > $D/raw/calib-ho.txt; echo "calib done" >> $D/raw/confirm.log
$L npx tsx $D/golden-first.ts > $D/raw/golden-first.txt 2>&1; echo "golden-first done" >> $D/raw/confirm.log
$L npm test > $D/raw/suite.txt 2>&1; echo "suite done" >> $D/raw/confirm.log
