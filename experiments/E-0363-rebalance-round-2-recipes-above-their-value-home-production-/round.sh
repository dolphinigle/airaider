#!/bin/bash
# E-0363: one tuning round, both playstyles, on a frozen copy of the code (so edits during the round do not leak in), one bench at a
# time under the heavy lock:  bash <E-0363>/round.sh <label> [k=v,...] [srcdir]
#   seeds 1-2 x 60 and seed 1 x 120, default then the thrall company (HABITS.thralls=many); srcdir defaults to the worktree's v5.
E=$(cd "$(dirname "$0")" && pwd); LK=/tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/heavy.lock
lab=$1; S=${2:-}; SRC=${3:-/home/irvan/airaider-rebal/v5}
SNAP=/tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/snap-$lab
rm -rf $SNAP; mkdir -p $SNAP/v5; rsync -a --exclude node_modules --exclude public --exclude saves $SRC/ $SNAP/v5/; ln -s /home/irvan/airaider/v5/node_modules $SNAP/v5/node_modules
cd $SNAP/v5
many="HABITS.thralls=many"; [ -n "$S" ] && many="$S,$many"
set -e
for run in "2 60" "1 120"; do flock $LK bash $E/r.sh $lab $run ${S:+--set $S}; done
for run in "2 60" "1 120"; do flock $LK bash $E/r.sh ${lab}many $run --set $many; done
echo round $lab done
