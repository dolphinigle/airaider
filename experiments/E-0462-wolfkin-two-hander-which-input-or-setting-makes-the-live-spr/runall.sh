#!/bin/bash
# E-0462: every cell of the factorial for sample $1, 4 calls at a time (a cell already drawn is skipped)
cd "$(dirname "$0")"
n=$1
for P in old live; do for T in mag tr; do for S in mag tr; do for B in tr op; do echo "$P $T $S $B"; done; done; done; done |
  xargs -P 4 -L 1 sh -c '../../v5/node_modules/.bin/tsx e0462.mts $0 $1 $2 $3 '"$n"' 2>&1'
