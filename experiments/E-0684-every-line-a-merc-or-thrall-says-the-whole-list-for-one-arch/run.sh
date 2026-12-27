#!/bin/bash
# ./run.sh TAG [groups]: writes (one spare a moment), Sonnet reads, what fails goes out, what is short is written again in one call a voice; three readings, then what still fails is listed (raw/TAG/left.txt). Resumes. Log: raw/TAG/run.log
# EXTRA="--base bulk --lanes 20 --effort low" for the writer, READ="--base bulk --lanes 8" for the reader. VOICES="a;b" SKILLS="a;b" for a part; the bulk: ./run.sh bulk prestige   (then own, "week,paper", out, lands, foes, boss, after, home)
cd "$(dirname "$0")"; T=$1; G=${2:-prestige,own,week,paper,out,lands,foes,boss,after,home}
O=(${EXTRA}); [ -z "$VOICES" ] || O+=(--voices "$VOICES"); [ -z "$SKILLS" ] || O+=(--skills "$SKILLS"); [ -f raw/$T/run.log ] && cat raw/$T/run.log >> raw/$T/runs.log
GG=$G; [[ ,$G, == *,lands,* ]] && GG=$G,orders,curio
W() { echo "== $(date +%T) write $*"; python3 -u write.py run $T --model opus --group $G "${O[@]}" "$@"; }
R() { echo "== $(date +%T) read $1"; python3 -u read.py read $T --group $GG $READ; python3 read.py drop $T | tee raw/$T/put; }
mkdir -p raw/$T; { W; R 1; W --top; R 2; W --top; R 3
echo "== $(date +%T) checks"; echo "== $(date +%T) done"; } > raw/$T/run.log 2>&1
