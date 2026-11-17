#!/bin/bash
# E-0368: the confirm bench: 6 seeds x 120 and seed 1 x 240, the default then the thrall company (HABITS.thralls=many), one run at a
# time under the heavy lock.   bash <E-0368>/confirm.sh <label> [commit] [k=v,...]   (no commit: the worktree as it stands)
E=$(cd "$(dirname "$0")" && pwd); LK=/tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/heavy.lock
lab=$1; C=${2:-}; S=${3:-}; [ "$C" = "-" ] && C=
V=$(bash $E/snap.sh $lab $C); cd $V
many="HABITS.thralls=many"; [ -n "$S" ] && many="$S,$many"
set -e
flock $LK bash $E/r.sh $lab 6 120 ${S:+--set $S}
flock $LK bash $E/r.sh ${lab}many 6 120 --set $many
flock $LK bash $E/r.sh $lab 1 240 ${S:+--set $S}
flock $LK bash $E/r.sh ${lab}many 1 240 --set $many
echo confirm $lab done
