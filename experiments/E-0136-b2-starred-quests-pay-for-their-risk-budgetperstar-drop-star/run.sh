#!/bin/sh
# E-0136: serial, after E-0135's bench (one heavy process at a time), from v5/, AI off
cd /home/irvan/airaider-night/v5
D=../experiments/E-0132-b1-rebaseline-d-0449-d-0474-normal-player-seeds-1-to-8-x-120/diag-bench.ts
R=../experiments/E-0136-b2-starred-quests-pay-for-their-risk-budgetperstar-drop-star/raw
while pgrep -f "diag-bench.ts --seeds 8 --weeks 120" >/dev/null; do sleep 10; done
S="quest.budgetPerStar=0.4,quest.dropHalfStar.perStar=0.25,quest.dropHalfStar.second=0.1,quest.warRoomStarPerTier=0.2"
DIAG_OUT=$R/quest-base.json npx tsx $D --seeds 4 --weeks 120 --profile quest > $R/quest-base.txt 2>&1
DIAG_OUT=$R/quest-S.json npx tsx $D --seeds 4 --weeks 120 --profile quest --set $S > $R/quest-S.txt 2>&1
DIAG_OUT=$R/spread-S.json npx tsx $D --seeds 4 --weeks 120 --profile spread --set $S > $R/spread-S.txt 2>&1
echo E0136DONE
