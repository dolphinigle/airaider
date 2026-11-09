#!/bin/sh
# E-0143 round 4: the chosen opening on seeds 9-40 x 12 (robustness; not the held-out 101-108), serial
cd /home/irvan/airaider-night/v5
E=../experiments/E-0143-b3-opening-probe-why-the-first-prestige-rung-comes-late-seed
FROM=9 npx tsx $E/sweep.ts 32 12 > $E/raw/s9-40-base.txt 2>&1
FROM=9 npx tsx $E/sweep.ts 32 12 --set start.stock.wood=16,start.gold=100 > $E/raw/s9-40-wood16-gold100.txt 2>&1
echo E0143R4DONE
