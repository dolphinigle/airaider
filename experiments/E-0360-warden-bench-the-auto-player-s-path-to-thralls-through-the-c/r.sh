#!/bin/bash
# E-0360: one economy-level round. Run from v5/ under the heavy lock:
#   bash ../experiments/E-0360-*/r.sh <label> <seeds> <weeks> [from] [--set k=v,...]
# Default shape per item: r.sh L 2 60 and r.sh L 1 120 (seeds 1-2 x 60, seed 1 x 120); item 5: r.sh L 3 60 9 (seeds 9-11).
set -e
E=$(ls -d ../experiments/E-0360-*); R=$E/raw; mkdir -p $R; L=$1; N=$2; W=$3; shift 3
F=(); if [[ $1 =~ ^[0-9]+$ ]]; then F=(--from $1); shift; fi
BS=(); [ "$1" = "--set" ] && BS=(--set "$2")
npm run -s cli -- bench --seeds $N --weeks $W "${F[@]}" --jobs 2 "${BS[@]}" --dump $R/$L-$N-$W.json > $R/$L-$N-$W.txt
echo done $L $N x $W
