#!/bin/sh
# E-0107/8/9 B1 baseline: every run serial (one heavy process at a time), from v5/, AI off
set -e
cd /home/irvan/airaider-night/v5
D=../experiments/E-0107-b1-baseline-normal-player-seeds-1-to-8-x-120-weeks-and-seeds/diag-bench.ts
DIAG_OUT=../experiments/E-0107-b1-baseline-normal-player-seeds-1-to-8-x-120-weeks-and-seeds/raw/normal-8x120.json npx tsx $D --seeds 8 --weeks 120 > ../experiments/E-0107-b1-baseline-normal-player-seeds-1-to-8-x-120-weeks-and-seeds/raw/normal-8x120.txt 2>&1
DIAG_OUT=../experiments/E-0108-b1-baseline-the-player-who-ignores-pens-and-forge-seeds-1-to/raw/ignore-8x120.json npx tsx $D --seeds 8 --weeks 120 --ignore > ../experiments/E-0108-b1-baseline-the-player-who-ignores-pens-and-forge-seeds-1-to/raw/ignore-8x120.txt 2>&1
for p in quest requests spread; do DIAG_OUT=../experiments/E-0109-b1-baseline-gold-avenue-profiles-quest-requests-and-spread-s/raw/$p-4x120.json npx tsx $D --seeds 4 --weeks 120 --profile $p > ../experiments/E-0109-b1-baseline-gold-avenue-profiles-quest-requests-and-spread-s/raw/$p-4x120.txt 2>&1; done
DIAG_OUT=../experiments/E-0107-b1-baseline-normal-player-seeds-1-to-8-x-120-weeks-and-seeds/raw/normal-3x240.json npx tsx $D --seeds 3 --weeks 240 > ../experiments/E-0107-b1-baseline-normal-player-seeds-1-to-8-x-120-weeks-and-seeds/raw/normal-3x240.txt 2>&1
echo ALLDONE
