#!/bin/bash
# E-0362: the wider confirmation on a frozen copy of the code: 6 seeds x 120 and seed 1 x 240, default then the thrall company.
#   bash <E-0362>/confirm.sh <label> [srcdir]
E=$(cd "$(dirname "$0")" && pwd); LK=/tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/heavy.lock
lab=$1; SRC=${2:-/home/irvan/airaider-rebal/v5}
SNAP=/tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/snap-$lab
rm -rf $SNAP; mkdir -p $SNAP/v5; rsync -a --exclude node_modules --exclude public --exclude saves $SRC/ $SNAP/v5/; ln -s /home/irvan/airaider/v5/node_modules $SNAP/v5/node_modules
cd $SNAP/v5
set -e
flock $LK bash $E/r.sh $lab 6 120
flock $LK bash $E/r.sh ${lab}many 6 120 --set HABITS.thralls=many
#flock $LK bash $E/r.sh $lab 1 240
#flock $LK bash $E/r.sh ${lab}many 1 240 --set HABITS.thralls=many
echo confirm $lab done
