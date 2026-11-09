#!/bin/sh
# E-0143 opening sweep, serial (one heavy process)
cd /home/irvan/airaider-night/v5
E=../experiments/E-0143-b3-opening-probe-why-the-first-prestige-rung-comes-late-seed
npx tsx $E/sweep.ts 8 16 > $E/raw/base.txt 2>&1
npx tsx $E/sweep.ts 8 16 --set start.stock.wood=14 > $E/raw/wood14.txt 2>&1
npx tsx $E/sweep.ts 8 16 --set start.stock.wood=19 > $E/raw/wood19.txt 2>&1
npx tsx $E/sweep.ts 8 16 --set start.stock.wood=14,start.gold=90 > $E/raw/wood14-gold90.txt 2>&1
echo E0143DONE
