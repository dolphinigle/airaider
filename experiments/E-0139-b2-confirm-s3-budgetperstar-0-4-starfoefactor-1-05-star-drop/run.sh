#!/bin/sh
cd /home/irvan/airaider-night/v5
D=../experiments/E-0132-b1-rebaseline-d-0449-d-0474-normal-player-seeds-1-to-8-x-120/diag-bench.ts
R=../experiments/E-0139-b2-confirm-s3-budgetperstar-0-4-starfoefactor-1-05-star-drop/raw
S="quest.budgetPerStar=0.4,quest.starFoeFactor=1.05,quest.dropHalfStar.perStar=0.3,quest.dropHalfStar.second=0.15,quest.warRoomStarPerTier=0.2"
DIAG_OUT=$R/normal-8x120.json npx tsx $D --seeds 8 --weeks 120 --set $S > $R/normal-8x120.txt 2>&1
DIAG_OUT=$R/quest-4x120.json npx tsx $D --seeds 4 --weeks 120 --profile quest --set $S > $R/quest-4x120.txt 2>&1
DIAG_OUT=$R/requests-4x120.json npx tsx $D --seeds 4 --weeks 120 --profile requests --set $S > $R/requests-4x120.txt 2>&1
DIAG_OUT=$R/ignore-8x120.json npx tsx $D --seeds 8 --weeks 120 --ignore --set $S > $R/ignore-8x120.txt 2>&1
echo E0139DONE
