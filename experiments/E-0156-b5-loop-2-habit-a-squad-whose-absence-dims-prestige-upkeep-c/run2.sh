#!/bin/sh
# E-0156 round 2 (dimLine 0.5: only a dim of half the in-use or more counts), serial. AI off.
cd /home/irvan/airaider-night/v5
E=$(ls -d ../experiments/E-0156-*); D=$E/diag-bench.ts; R=$E/raw
DIAG_OUT=$R/open-1-8-line.json npx tsx $D --seeds 8 --from 1 --weeks 12 > $R/open-1-8-line.txt 2>&1
DIAG_OUT=$R/open-201-240-line.json npx tsx $D --seeds 40 --from 201 --weeks 12 > $R/open-201-240-line.txt 2>&1
DIAG_OUT=$R/normal-1-8x120-line.json npx tsx $D --seeds 8 --from 1 --weeks 120 > $R/normal-1-8x120-line.txt 2>&1
echo done > $R/done2
