#!/bin/sh
# E-0112: serial runs from v5/, AI off, spread profile, seeds 1-4 x 120
set -e
cd /home/irvan/airaider-night/v5
D=../experiments/E-0107-b1-baseline-normal-player-seeds-1-to-8-x-120-weeks-and-seeds/diag-bench.ts
E=$(ls -d ../experiments/E-0112-*)
COST='base.cost.tierStep=[[0,0],[3,150],[15,750],[48,2400]],base.cost.other=[[1,15],[1.5,60],[6,300],[18,900]],base.cost.slot=[[1,10],[1,40],[4,180],[9,450]],base.slotCopyStep=0.75'
DIAG_OUT=$E/raw/ctrl-4x120.json npx tsx $D --seeds 4 --weeks 120 > $E/raw/ctrl-4x120.txt 2>&1
DIAG_OUT=$E/raw/C1-cost-4x120.json npx tsx $D --seeds 4 --weeks 120 --set "$COST" > $E/raw/C1-cost-4x120.txt 2>&1
DIAG_OUT=$E/raw/C2-costpay-4x120.json npx tsx $D --seeds 4 --weeks 120 --set "$COST,quest.budgetPerLevel=0.08" > $E/raw/C2-costpay-4x120.txt 2>&1
echo ALLDONE
