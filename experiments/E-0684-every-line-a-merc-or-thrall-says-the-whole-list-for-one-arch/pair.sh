#!/bin/bash
# A small group written later, his and hers in one call (L.PAIR: retire, road, year): ./pair.sh GROUP TAG ["a;b": only these voices]   -> raw/TAG, log raw/TAG/run.log
# writes a whole voice in one call (Opus, medium, thinking), a cold reader reads 180 lines a call (READER="claude-sonnet-5-6", the default; retire was read by claude-opus-5-6), what fails is written again in one call a voice; three times. Resumes. CAP: how many voices may share an idea (14), LANES: calls at once (6).
cd "$(dirname "$0")"; G=$1; T=$2; V=(); [ -z "$3" ] || V=(--voices "$3"); mkdir -p raw/$T/read; L=${LANES:-6}; O="--model claude-opus-5-6 --base final --group $G --cap ${CAP:-14} --effort medium --lanes $L"
W() { echo "== $(date +%T) write $*"; nice -n 19 python3 -u write.py run $T $O "${V[@]}" "$@"; }
R() { echo "== $(date +%T) read"; nice -n 19 python3 -u read.py pack $T --lanes $L --model ${READER:-claude-sonnet-5-6} "${V[@]}"; python3 read.py drop $T "${V[@]}"; }
{ W; R; W --top; R; W --top; R; echo "== $(date +%T) done"; } >> raw/$T/run.log 2>&1
