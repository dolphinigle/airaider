#!/bin/sh
# E-0143 round 2, serial
cd /home/irvan/airaider-night/v5
E=../experiments/E-0143-b3-opening-probe-why-the-first-prestige-rung-comes-late-seed
npx tsx $E/sweep.ts 8 16 --set start.stock.wood=16,start.gold=100 > $E/raw/wood16-gold100.txt 2>&1
npx tsx $E/sweep.ts 8 16 --set start.stock.wood=14,start.gold=90,prestige.research.prestigeBase=3 > $E/raw/wood14-gold90-pb3.txt 2>&1
npx tsx $E/sweep.ts 8 16 --set start.stock.wood=14,start.gold=90,prestige.ladder.first=30 > $E/raw/wood14-gold90-first30.txt 2>&1
echo E0143R2DONE
