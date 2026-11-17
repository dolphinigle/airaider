#!/bin/bash
# E-0365: a judging round: 6 seeds x 120, the default then the thrall company.   bash <E-0365>/six.sh <label> [commit|-] [k=v,...]
E=$(cd "$(dirname "$0")" && pwd); LK=/tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/heavy.lock
lab=$1; C=${2:-}; S=${3:-}; [ "$C" = "-" ] && C=
V=$(bash $E/snap.sh $lab $C); cd $V
many="HABITS.thralls=many"; [ -n "$S" ] && many="$S,$many"
set -e
flock $LK bash $E/r.sh $lab 6 120 ${S:+--set $S}
flock $LK bash $E/r.sh ${lab}many 6 120 --set $many
echo six $lab done
