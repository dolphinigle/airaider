#!/bin/bash
# E-0355 round 1, second half: the round-1 habits (gold levels from idle gold only) with manpower 8 + 0.4 a rung on 6 x 120 and
# 3 x 240, and both playstyles (no thralls, mostly thralls) on 6 x 120. Run from v5/ under the heavy lock.
set -e
E=$(ls -d ../experiments/E-0355-*)
M="prestige.manpower.base=8,prestige.manpower.perRung=0.4"
bash $E/round.sh h2 b120 --set "$M"
bash $E/round.sh h2none b120 --set "$M,HABITS.thralls=none"
bash $E/round.sh h2many b120 --set "$M,HABITS.thralls=many"
bash $E/round.sh h2 b240 --set "$M"
echo round1b done
