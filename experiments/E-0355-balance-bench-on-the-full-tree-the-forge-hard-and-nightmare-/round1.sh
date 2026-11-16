#!/bin/bash
# E-0355 round 1: the habits (Torture Chamber, masters, the Forge's research, the forge's aim, gold levels, the nightmare's last week)
# with the manpower limit as landed and two bases, on 12 x 60. Run from v5/ under the heavy lock: bash ../experiments/E-0355-*/round1.sh
set -e
E=$(ls -d ../experiments/E-0355-*)
bash $E/round.sh h1 b60
bash $E/round.sh h1m8 b60 --set "prestige.manpower.base=8,prestige.manpower.perRung=0.42"
bash $E/round.sh h1m9 b60 --set "prestige.manpower.base=9,prestige.manpower.perRung=0.375"
echo round1 done
