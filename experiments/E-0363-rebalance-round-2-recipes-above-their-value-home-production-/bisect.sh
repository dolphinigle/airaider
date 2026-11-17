#!/bin/bash
# E-0363: A/B switches on one frozen copy: seeds 1-2 x 60, default company, one run per switch set.
#   bash <E-0363>/bisect.sh <label> <set1> <set2> ...   (each set k=v,...; "-" for none) -> raw/<label>-<i>-2-60
E=$(cd "$(dirname "$0")" && pwd); LK=/tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/heavy.lock
lab=$1; shift
SNAP=/tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/snap-$lab
rm -rf $SNAP; mkdir -p $SNAP/v5; rsync -a --exclude node_modules --exclude public --exclude saves /home/irvan/airaider-rebal/v5/ $SNAP/v5/; ln -s /home/irvan/airaider/v5/node_modules $SNAP/v5/node_modules
cd $SNAP/v5; i=0
for S in "$@"; do i=$((i+1)); if [ "$S" = "-" ]; then flock $LK bash $E/r.sh $lab$i 2 60; else flock $LK bash $E/r.sh $lab$i 2 60 --set $S; fi; done
echo bisect $lab done
