#!/bin/bash
# The comments on somebody retiring or coming back (group "retire", D-1103 point 4222): ./retire.sh TAG ["a;b": only these voices]   -> raw/TAG, log raw/TAG/run.log
# writes a whole voice in one call (Opus, medium, thinking), Opus low reads 180 lines a call, what fails is written again in one call a voice; three times. Resumes.
cd "$(dirname "$0")"; T=$1; V=(); [ -z "$2" ] || V=(--voices "$2"); mkdir -p raw/$T/read; O="--model claude-opus-5-6 --base final --group retire --cap 14 --effort medium --lanes 6"
W() { echo "== $(date +%T) write $*"; nice python3 -u write.py run $T $O "${V[@]}" "$@"; }
R() { echo "== $(date +%T) read"; nice python3 -u read.py pack $T --lanes 6 "${V[@]}"; python3 read.py drop $T "${V[@]}"; }
{ W; R; W --top; R; W --top; R; echo "== $(date +%T) done"; } >> raw/$T/run.log 2>&1
