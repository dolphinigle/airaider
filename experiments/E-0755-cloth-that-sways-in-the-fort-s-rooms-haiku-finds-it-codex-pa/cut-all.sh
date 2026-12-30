#!/usr/bin/env bash
# Cuts rooms whose pictures are drawn and lets Haiku see them move (cut.py, sway3.py), two at a time: SET=fort|quest bash cut-all.sh ROOM..
cd "$(dirname "$0")"; export SET=${SET:-fort}; printf '%s\n' "$@" | xargs -P 2 -I{} bash -c 'python3 -B cut.py {} > raw/cut/{}.log 2>&1 || { echo "CUT FAILED {}"; exit 0; }; python3 -B sway3.py {} 2>&1 | tail -n 1'; echo ALLDONE
