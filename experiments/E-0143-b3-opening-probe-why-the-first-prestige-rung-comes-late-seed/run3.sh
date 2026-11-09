#!/bin/sh
# E-0143 round 3, serial
cd /home/irvan/airaider-night/v5
E=../experiments/E-0143-b3-opening-probe-why-the-first-prestige-rung-comes-late-seed
npx tsx $E/sweep.ts 8 16 --set start.stock.wood=16,start.gold=100,prestige.ladder.first=30 > $E/raw/wood16-gold100-first30.txt 2>&1
npx tsx $E/sweep.ts 8 16 --set start.stock.wood=16,start.gold=120 > $E/raw/wood16-gold120.txt 2>&1
echo E0143R3DONE
