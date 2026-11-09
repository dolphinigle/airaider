#!/bin/sh
# E-0113 final confirm: serial from v5/, AI off, commit f093391f (raw/pre-fix/: the same runs at dcb2b487, before D-0447)
set -e
cd /home/irvan/airaider-night/v5
D=../experiments/E-0107-b1-baseline-normal-player-seeds-1-to-8-x-120-weeks-and-seeds/diag-bench.ts
E=$(ls -d ../experiments/E-0113-*)
DIAG_OUT=$E/raw/normal-8x120.json npx tsx $D --seeds 8 --weeks 120 > $E/raw/normal-8x120.txt 2>&1
DIAG_OUT=$E/raw/ignore-8x120.json npx tsx $D --seeds 8 --weeks 120 --ignore > $E/raw/ignore-8x120.txt 2>&1
for p in quest requests; do DIAG_OUT=$E/raw/$p-4x120.json npx tsx $D --seeds 4 --weeks 120 --profile $p > $E/raw/$p-4x120.txt 2>&1; done
echo ALLDONE
