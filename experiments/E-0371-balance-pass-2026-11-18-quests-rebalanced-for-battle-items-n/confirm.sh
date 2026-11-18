#!/bin/bash
# E-0371 confirm: held-out seeds 3-6 x 120 (this tree and main 22e464b8a), seed 3 x 240, the requests profile, the pre-Inventory seed 1 x 120
# (11126e2b4, for the seed-1 rungs question) and calibration states for seeds 3-4; serial, each inside the heavy lock
SP=/tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad
D=/home/irvan/airaider-bal4/experiments/E-0371-balance-pass-2026-11-18-quests-rebalanced-for-battle-items-n/raw
cd /home/irvan/airaider-bal4/v5
L="flock $SP/heavy.lock"
$L npm run -s cli -- bench --seeds 4 --from 3 --weeks 120 --jobs 2 --dump $D/c-new.json > $D/c-new.txt 2>&1; echo "c-new done"
$L npm run -s cli -- bench --seeds 4 --from 3 --weeks 120 --jobs 2 --baseline 22e464b8a --dump $D/c-base.json > $D/c-base.txt 2>&1; echo "c-base done"
$L npm run -s cli -- bench --seeds 1 --from 3 --weeks 240 --dump $D/c-240.json > $D/c-240.txt 2>&1; echo "c-240 done"
$L npm run -s cli -- bench --seeds 2 --from 3 --weeks 120 --jobs 2 --profile requests --dump $D/c-req.json > $D/c-req.txt 2>&1; echo "c-req done"
$L npm run -s cli -- bench --seeds 1 --from 1 --weeks 120 --baseline 11126e2b4 --dump $D/preinv.json > $D/preinv.txt 2>&1; echo "preinv done"
$L $SP/mkstates.sh $SP/bal4/ho 3 4 > /dev/null 2>&1; echo "states done"
echo ALL DONE
