#!/bin/sh
# E-0146, serial
cd /home/irvan/airaider-night/v5
D=../experiments/E-0144-b3-opening-start-stock-wood-16-gold-100-at-120-weeks-and-bt-/diag-bench2.ts
R=../experiments/E-0146-b3-habit-a-death-aware-quest-chooser-deathcost-3-on-the-new-/raw
HABITS_SET='{"deathCost":3}' DIAG_OUT=$R/normal-d3.json npx tsx $D --seeds 8 --weeks 120 > $R/normal-d3.txt 2>&1
HABITS_SET='{"deathCost":3}' DIAG_OUT=$R/ignore-d3.json npx tsx $D --seeds 8 --weeks 120 --ignore > $R/ignore-d3.txt 2>&1
echo E0146DONE
