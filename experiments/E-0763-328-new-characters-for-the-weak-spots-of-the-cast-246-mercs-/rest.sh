#!/usr/bin/env bash
# E-0763: after the drafts: both cross reads, the personality test, whoever fails it anew, and the second reads. Usage: rest.sh
cd "$(dirname "$0")"; p="nice python3 -B new.py"; both(){ $p cross man $1 > raw/cross-man$1.log 2>&1 & $p cross woman $1 > raw/cross-woman$1.log 2>&1 & wait; grep -h "repeats:\|failed\|Error" raw/cross-man$1.log raw/cross-woman$1.log | cut -c1-120; echo "$(date +%H:%M) cross $1 done"; }
step(){ $p "$@" > "raw/$1-$n.log" 2>&1 || { echo "$1 $n FAILED"; tail -3 "raw/$1-$n.log"; exit 1; }; tail -2 "raw/$1-$n.log" | cut -c1-500; echo "$(date +%H:%M) $1 $n done"; }
[ -f raw/cross-man-lines.json ] && [ -f raw/cross-woman-lines.json ] || both; n=1; step grade; step weak; both 2; n=2; step grade; step weak; n=3; step grade; $p check
