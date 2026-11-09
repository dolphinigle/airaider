#!/bin/sh
# E-0137: after E-0136's queue
cd /home/irvan/airaider-night/v5
while pgrep -f "E-0136-b2-starred-quests-pay-for-their-risk-budgetperstar-drop-star/run.sh" >/dev/null; do sleep 10; done
D=../experiments/E-0135-b2-p1-drink-rationed-from-stock-like-food-habit-normal-8x120/diag-bench.ts
R=../experiments/E-0137-b2-boosts-as-an-investment-buy-a-boost-that-pays-back-within/raw
HABITS_SET='{"boostFreePayback":10}' DIAG_OUT=$R/n4-bfp10.json npx tsx $D --seeds 4 --weeks 120 > $R/n4-bfp10.txt 2>&1
echo E0137DONE
