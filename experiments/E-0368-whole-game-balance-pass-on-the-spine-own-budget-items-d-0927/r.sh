#!/bin/bash
# E-0368: one bench run from a v5/ (a snapshot's), under the heavy lock (the caller holds it):
#   bash <E-0368>/r.sh <label> <seeds> <weeks> [--set k=v,...]   -> raw/<label>-<seeds>-<weeks>.{txt,json}
set -e
E=$(cd "$(dirname "$0")" && pwd); R=$E/raw; mkdir -p $R; L=$1; N=$2; W=$3; shift 3
BS=(); [ "$1" = "--set" ] && BS=(--set "$2")
npm run -s cli -- bench --seeds $N --weeks $W --jobs 3 "${BS[@]}" --dump $R/$L-$N-$W.json > $R/$L-$N-$W.txt
echo done $L $N x $W
