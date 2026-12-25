#!/usr/bin/env bash
# Haiku on the redraws: three full looks each, then the neutral closer look on whatever any of them flags. redraw_check.sh ROUND ID ..
cd "$(dirname "$0")"; r=$1; shift; export PICS=redraw V=hands
for k in 1 2 3; do python3 deform.py $r-$k ${W:-10} 1 "$@" > raw/deform/$r-$k.log 2>&1 & done; wait
python3 deform_verify.py $r-v 24 $r-1 $r-2 $r-3
