#!/bin/sh
# E-0160 (B4 re-bench round 3, held-out seeds 101-108), serial: one heavy process at a time. HEAD 3739707e, AI off (bench default).
cd /home/irvan/airaider-night/v5
E=../experiments/E-0160-b4-independent-re-bench-round-3-on-held-out-seeds-101-108
D=$E/diag-bench.ts; R=$E/raw
DIAG_OUT=$R/normal-8x120.json npx tsx $D --seeds 8 --from 101 --weeks 120 > $R/normal-8x120.txt 2>&1
DIAG_OUT=$R/ignore-8x120.json npx tsx $D --seeds 8 --from 101 --weeks 120 --ignore > $R/ignore-8x120.txt 2>&1
DIAG_OUT=$R/normal-3x240.json npx tsx $D --seeds 3 --from 101 --weeks 240 > $R/normal-3x240.txt 2>&1
for p in quest requests spread; do DIAG_OUT=$R/$p-4x120.json npx tsx $D --seeds 4 --from 101 --weeks 120 --profile $p > $R/$p-4x120.txt 2>&1; done
echo E0160DONE > $R/done
