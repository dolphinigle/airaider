#!/usr/bin/env bash
# Whole drafts of a country on Codex, side by side, then their numbers, the fort stood in and the Gate view: ./drafts.sh <attached picture> <id> ...
cd "$(dirname "$0")"; ref=$1; shift; for i in "$@"; do ./draw.sh $i 3840x1600 $ref & done; wait
for i in "$@"; do (f=raw/pics/$i.png; FIX=1 python3 standin.py $f raw/pics/si-$i.jpg; python3 pathwidth.py $f; python3 gatewhole.py $f raw/pics/gw-$i.jpg) & done; wait
