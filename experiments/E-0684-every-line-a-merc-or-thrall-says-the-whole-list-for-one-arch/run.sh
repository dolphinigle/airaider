#!/bin/bash
# ./run.sh TAG [model] [groups]: writes, reads cold, puts out what failed, writes and reads it again until nothing fails, then the code checks. Resumes. Log: raw/TAG/run.log
# the trial's voices and skills by default; the bulk: VOICES=all SKILLS=all ./run.sh bulk opus prestige   (one group after another)
cd "$(dirname "$0")"; T=$1; M=${2:-opus}; G=${3:-prestige,own,week,paper,out,lands,foes,boss,after,home}
V=${VOICES:-onee-san;outsider;brainwashed;empty one;ancient one;tsundere;coward;bard;thrall: Cheerful survivor;thrall: Oathbound;thrall: Broken will}; K=${SKILLS:-Cooking;Roguery;Intimidation;Melee: Unorthodox;Magic: Blood}
O=(); [ "$V" = all ] || O+=(--voices "$V"); [ "$K" = all ] || O+=(--skills "$K"); [ -f raw/$T/run.log ] && cat raw/$T/run.log >> raw/$T/runs.log
W() { python3 -u write.py run $T --model $M --group $G "${O[@]}"; }
mkdir -p raw/$T; { echo "== $(date +%T) write"; W
for i in 1 2 3 4 5 6 7 8; do echo "== $(date +%T) read $i"; python3 -u read.py read $T; N=$(python3 read.py drop $T); echo "$N"; [ "$N" = "0 put out" ] && break; echo "== $(date +%T) again $i"; W; done
echo "== $(date +%T) checks"; python3 checks.py $T "${O[@]}" --group $G,orders,curio; echo "== $(date +%T) done"; } > raw/$T/run.log 2>&1
