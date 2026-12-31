#!/bin/bash
# points 4044, 4047: the gaps spell.py left in the two brainwashed voices, written, read, what failed written again, three times -> raw/b49; then left.py b49 GROUPS, final.py b49 --voices "..."
cd "$(dirname "$0")"; V="brainwashed;thrall: Brainwashed"; G=$(python3 -c "import lines as L; print(','.join(L.GROUPS))")
W() { nice python3 -u write.py run b49 --model opus --base bulk --fresh "$V" --cap 14 --effort medium --lanes 6 --abreast --top --group "$G" --voices "$V"; }
R() { nice python3 -u read.py read b49 --base bulk --lanes 6 --voices "$V"; python3 read.py drop b49; }
{ W; R; W; R; W; R; echo "done $(date +%T)"; } > raw/b49/run.log 2>&1
