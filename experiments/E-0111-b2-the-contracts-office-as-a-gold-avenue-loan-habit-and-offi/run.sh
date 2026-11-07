#!/bin/sh
# E-0111: serial runs from v5/, AI off, requests profile, seeds 1-4 x 120
set -e
cd /home/irvan/airaider-night/v5
D=../experiments/E-0107-b1-baseline-normal-player-seeds-1-to-8-x-120-weeks-and-seeds/diag-bench.ts
E=$(ls -d ../experiments/E-0111-*)
DIAG_OUT=$E/raw/A-habit-req-4x120.json npx tsx $D --seeds 4 --weeks 120 --profile requests > $E/raw/A-habit-req-4x120.txt 2>&1
DIAG_OUT=$E/raw/B-nums-req-4x120.json npx tsx $D --seeds 4 --weeks 120 --profile requests --set 'contracts.loanFeeMult=3,contracts.supplyWp=[8,20],contracts.kindWeights={"supply":2,"loan":2,"relic":0.5,"captive":1}' > $E/raw/B-nums-req-4x120.txt 2>&1
echo ALLDONE
