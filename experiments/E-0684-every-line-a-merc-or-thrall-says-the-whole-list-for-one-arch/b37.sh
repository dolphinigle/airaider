#!/bin/bash
# B37 (v6-todo): the four dispositions of points 3813, 3817: writes, reads, puts out what failed, writes what is short, three times: ./b37.sh [GROUPS]   -> raw/b37, log raw/b37/run.log; then left.py, final.py   (thinking on, medium, 5 skills a call; the old Enduring doesn't count)
cd "$(dirname "$0")"; V="thrall: Protector;thrall: Snitch;thrall: Enduring;thrall: Still in charge"; G=${1:-prestige,own,week,paper,out,lands,foes,boss,after,home}
W() { python3 -u write.py run b37 --model opus --base bulk --fresh "thrall: Enduring" --cap 14 --effort medium --size 5 --lanes 10 --abreast --group "$G" --voices "$V" "$@"; }
R() { python3 -u read.py read b37 --base bulk --lanes 6 --voices "$V"; python3 read.py drop b37; }
{ W; R; W --top; R; W --top; R; echo "done $(date +%T)"; } > raw/b37/run.log 2>&1
