#!/bin/sh
# E-0132/3/4 B1 rebaseline: every run serial (one heavy process at a time), from v5/, AI off (the bench is always offline)
set -e
cd /home/irvan/airaider-night/v5
X=../experiments
D=$X/E-0132-b1-rebaseline-d-0449-d-0474-normal-player-seeds-1-to-8-x-120/diag-bench.ts
DIAG_OUT=$X/E-0132-b1-rebaseline-d-0449-d-0474-normal-player-seeds-1-to-8-x-120/raw/normal-8x120.json npx tsx $D --seeds 8 --weeks 120 > $X/E-0132-b1-rebaseline-d-0449-d-0474-normal-player-seeds-1-to-8-x-120/raw/normal-8x120.txt 2>&1
DIAG_OUT=$X/E-0133-b1-rebaseline-the-player-who-ignores-pens-and-forge-seeds-1-/raw/ignore-8x120.json npx tsx $D --seeds 8 --weeks 120 --ignore > $X/E-0133-b1-rebaseline-the-player-who-ignores-pens-and-forge-seeds-1-/raw/ignore-8x120.txt 2>&1
for p in quest requests spread; do DIAG_OUT=$X/E-0134-b1-rebaseline-gold-avenue-profiles-quest-requests-and-spread/raw/$p-4x120.json npx tsx $D --seeds 4 --weeks 120 --profile $p > $X/E-0134-b1-rebaseline-gold-avenue-profiles-quest-requests-and-spread/raw/$p-4x120.txt 2>&1; done
DIAG_OUT=$X/E-0132-b1-rebaseline-d-0449-d-0474-normal-player-seeds-1-to-8-x-120/raw/normal-3x240.json npx tsx $D --seeds 3 --weeks 240 > $X/E-0132-b1-rebaseline-d-0449-d-0474-normal-player-seeds-1-to-8-x-120/raw/normal-3x240.txt 2>&1
echo ALLDONE
