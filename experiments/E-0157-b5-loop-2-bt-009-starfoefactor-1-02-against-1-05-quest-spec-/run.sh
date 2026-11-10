#!/bin/sh
# E-0157, serial: one heavy process at a time. AI off.
cd /home/irvan/airaider-night/v5
E=$(ls -d ../experiments/E-0157-*); D=$E/diag-bench.ts; R=$E/raw
for f in 1.05 1.02; do for p in quest spread; do
  DIAG_OUT=$R/$p-$f.json npx tsx $D --seeds 8 --from 1 --weeks 120 --profile $p --set quest.starFoeFactor=$f > $R/$p-$f.txt 2>&1
done; done
echo done > $R/done
