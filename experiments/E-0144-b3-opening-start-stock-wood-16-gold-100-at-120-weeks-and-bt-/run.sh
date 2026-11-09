#!/bin/sh
# E-0144, serial (one heavy process)
cd /home/irvan/airaider-night/v5
D=../experiments/E-0135-b2-p1-drink-rationed-from-stock-like-food-habit-normal-8x120/diag-bench.ts
R=../experiments/E-0144-b3-opening-start-stock-wood-16-gold-100-at-120-weeks-and-bt-/raw
O="start.stock.wood=16,start.gold=100,prestige.ladder.first=30"
DIAG_OUT=$R/normal-O.json npx tsx $D --seeds 8 --weeks 120 --set $O > $R/normal-O.txt 2>&1
DIAG_OUT=$R/ignore-O.json npx tsx $D --seeds 8 --weeks 120 --ignore --set $O > $R/ignore-O.txt 2>&1
DIAG_OUT=$R/normal-O-pens1.json npx tsx $D --seeds 8 --weeks 120 --set "$O,base.buildTier.Captive Quarters=1,base.buildTier.Captives' Yard=1" > $R/normal-O-pens1.txt 2>&1
echo E0144DONE
