#!/bin/sh
# E-0156, serial: one heavy process at a time. AI off.
cd /home/irvan/airaider-night/v5
E=$(ls -d ../experiments/E-0156-*); D=$E/diag-bench.ts; R=$E/raw
for arm in 0 0.5; do
  HABITS_SET="{\"awayDimCost\":$arm}" DIAG_OUT=$R/open-1-8-$arm.json npx tsx $D --seeds 8 --from 1 --weeks 12 > $R/open-1-8-$arm.txt 2>&1
  HABITS_SET="{\"awayDimCost\":$arm}" DIAG_OUT=$R/open-201-240-$arm.json npx tsx $D --seeds 40 --from 201 --weeks 12 > $R/open-201-240-$arm.txt 2>&1
done
echo done > $R/done
