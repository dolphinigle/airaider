#!/bin/sh
cd /home/irvan/airaider-night/v5
while pgrep -f "E-0137-b2-boosts-as-an-investment-buy-a-boost-that-pays-back-within/run.sh" >/dev/null; do sleep 10; done
D=../experiments/E-0132-b1-rebaseline-d-0449-d-0474-normal-player-seeds-1-to-8-x-120/diag-bench.ts
R=../experiments/E-0138-b2-a-star-s-risk-starfoefactor-1-05-with-budgetperstar-0-3-a/raw
S="quest.starFoeFactor=1.05,quest.budgetPerStar=0.3,quest.dropHalfStar.perStar=0.3,quest.dropHalfStar.second=0.15,quest.warRoomStarPerTier=0.2"
DIAG_OUT=$R/quest-S2.json npx tsx $D --seeds 4 --weeks 120 --profile quest --set $S > $R/quest-S2.txt 2>&1
DIAG_OUT=$R/spread-S2.json npx tsx $D --seeds 4 --weeks 120 --profile spread --set $S > $R/spread-S2.txt 2>&1
echo E0138DONE
