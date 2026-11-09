#!/bin/sh
# E-0114: serial runs from v5/, AI off, commit dcb2b487; control = E-0113 raw/normal-8x120 (same code, same seeds)
set -e
cd /home/irvan/airaider-night/v5
D=../experiments/E-0107-b1-baseline-normal-player-seeds-1-to-8-x-120-weeks-and-seeds/diag-bench.ts
E=$(ls -d ../experiments/E-0114-*)
DIAG_OUT=$E/raw/p2-s1.json npx tsx $D --from 1 --seeds 1 --weeks 120 --set roster.premiumPerTier=2 > $E/raw/p2-s1.txt 2>&1
DIAG_OUT=$E/raw/p2-s5to8.json npx tsx $D --from 5 --seeds 4 --weeks 120 --set roster.premiumPerTier=2 > $E/raw/p2-s5to8.txt 2>&1
echo ALLDONE
