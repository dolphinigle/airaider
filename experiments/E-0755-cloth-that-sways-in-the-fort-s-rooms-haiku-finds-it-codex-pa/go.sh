#!/usr/bin/env bash
# Everything for the rooms of todo.txt: find, prompts, Codex, cut, look. Goes on after a stop. Log raw/go.log
cd "$(dirname "$0")"; R=$(cat todo.txt)
SLOTS=2 python3 -u -B find.py $R > raw/find.log 2>&1 || exit 1
python3 -B make.py $R || exit 1
bash draw.sh $R
printf '%s\n' $R | xargs -P 2 -I{} bash -c 'python3 -B cut.py {} > raw/cut/{}.log 2>&1 || echo "CUT FAILED {}"'
printf '%s\n' $R | xargs -P 2 -I{} bash -c 'python3 -B look.py {} > raw/cut/{}.look 2>&1'
echo ALLDONE
