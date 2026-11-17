#!/bin/bash
# E-0363: one bench run. Run from a v5/ (the worktree's, or a snapshot's) under the heavy lock:
#   bash <E-0363>/r.sh <label> <seeds> <weeks> [from] [--set k=v,...]   (raw in <E-0363>/raw)
set -e
E=$(cd "$(dirname "$0")" && pwd); R=$E/raw; mkdir -p $R; L=$1; N=$2; W=$3; shift 3
F=(); if [[ $1 =~ ^[0-9]+$ ]]; then F=(--from $1); shift; fi
BS=(); [ "$1" = "--set" ] && BS=(--set "$2")
npm run -s cli -- bench --seeds $N --weeks $W "${F[@]}" --jobs 2 "${BS[@]}" --dump $R/$L-$N-$W.json > $R/$L-$N-$W.txt
echo done $L $N x $W
