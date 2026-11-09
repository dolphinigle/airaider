#!/bin/sh
# E-0145, serial (one heavy process)
cd /home/irvan/airaider-night/v5
D=../experiments/E-0144-b3-opening-start-stock-wood-16-gold-100-at-120-weeks-and-bt-/diag-bench2.ts
R=../experiments/E-0145-b3-habit-idle-gold-buys-output-boosts-for-the-goods-a-goods-/raw
O="start.stock.wood=16,start.gold=100,prestige.ladder.first=30"
HABITS_SET='{"boostWallWeeks":120}' DIAG_OUT=$R/normal-O-wall.json npx tsx $D --seeds 8 --weeks 120 --set $O > $R/normal-O-wall.txt 2>&1
HABITS_SET='{"boostWallWeeks":120}' DIAG_OUT=$R/ignore-O-wall.json npx tsx $D --seeds 8 --weeks 120 --ignore --set $O > $R/ignore-O-wall.txt 2>&1
echo E0145DONE
