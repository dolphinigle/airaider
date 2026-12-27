#!/usr/bin/env bash
# The road piece behind the Gate, Taiga (point 3103): round9.sh <page folder of E-0674's pack4.py, with tall.py's rooms>
set -e; cd "$(dirname "$0")"; F=$1; L=../../docs/img/concept-art/hold/land/taiga.jpg
python3 road.py plan taiga "$F"; cp prompts/piece-taiga.txt prompts/piece-taiga-b.txt
for t in 1 3; do ./draw.sh gate-t$t 1774x887 raw/earth/gate-t$t.png; done
./draw.sh land-taiga 1672x941 raw/earth/land-taiga.png; ./draw.sh piece-taiga-b 1672x941 raw/earth/piece-taiga.png $L
python3 gate.py rooms "$F"; node gate.mjs "$F" raw/bare; node gate.mjs "$F" raw/bare tall
python3 gate.py put taiga piece-taiga-b; ./draw.sh piece-taiga-b-edge 1672x941 raw/earth/piece-taiga-b-edge.png; python3 gate.py put taiga piece-taiga-b
