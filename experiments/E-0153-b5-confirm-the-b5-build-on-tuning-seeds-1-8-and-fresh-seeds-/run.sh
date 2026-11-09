#!/bin/sh
# E-0153 (B5 confirm), serial: one heavy process at a time. AI off (bench default).
cd /home/irvan/airaider-night/v5
E=$(ls -d ../experiments/E-0153-*); D=$E/diag-bench.ts; R=$E/raw
DIAG_OUT=$R/normal-1-8.json npx tsx $D --seeds 8 --from 1 --weeks 120 > $R/normal-1-8.txt 2>&1
DIAG_OUT=$R/normal-201-208.json npx tsx $D --seeds 8 --from 201 --weeks 120 > $R/normal-201-208.txt 2>&1
DIAG_OUT=$R/ignore-201-208.json npx tsx $D --seeds 8 --from 201 --weeks 120 --ignore > $R/ignore-201-208.txt 2>&1
DIAG_OUT=$R/requests-201-204.json npx tsx $D --seeds 4 --from 201 --weeks 120 --profile requests > $R/requests-201-204.txt 2>&1
echo E0153DONE > $R/done
