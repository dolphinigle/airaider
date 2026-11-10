#!/bin/sh
# E-0159, serial: one heavy process at a time. AI off.
cd /home/irvan/airaider-night/v5
E=$(ls -d ../experiments/E-0159-*); D=$E/diag-bench.ts; R=$E/raw
DIAG_OUT=$R/normal-201-208.json npx tsx $D --seeds 8 --from 201 --weeks 120 > $R/normal-201-208.txt 2>&1
DIAG_OUT=$R/ignore-201-208.json npx tsx $D --seeds 8 --from 201 --weeks 120 --ignore > $R/ignore-201-208.txt 2>&1
DIAG_OUT=$R/quest-201-208.json npx tsx $D --seeds 8 --from 201 --weeks 120 --profile quest > $R/quest-201-208.txt 2>&1
echo done > $R/done
