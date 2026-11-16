#!/bin/bash
# E-0355 round 2 (the last): round-1 habits plus the Forger at 92, masters sought at the Inn, boosts at 80 weeks' payback; numbers by
# --set: Materials 20, hard's enemy budget 2.8, gold levels x1.15 a level; manpower as landed (6 + 0.5; the soft cap is built elsewhere).
# All three shapes and both playstyles. Run from v5/ under the heavy lock.
set -e
E=$(ls -d ../experiments/E-0355-*)
N="quest.unknownKinds.material=20,quest.enemyBudget.hard=2.8,base.goldBranch.growth=1.15"
bash $E/round.sh n1 b120 --set "$N"
bash $E/round.sh n1 b60 --set "$N"
bash $E/round.sh n1none b120 --set "$N,HABITS.thralls=none"
bash $E/round.sh n1many b120 --set "$N,HABITS.thralls=many"
bash $E/round.sh n1 b240 --set "$N"
echo round2 done
