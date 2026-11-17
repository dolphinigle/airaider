#!/bin/bash
# E-0365: freeze a copy of v5 to bench, so edits during a run do not leak in.
#   bash <E-0365>/snap.sh <label> [commit]   no commit: the worktree's v5 as it stands; prints the snapshot's v5 dir
S=/tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/snap-$1; WT=/home/irvan/airaider-bal3
rm -rf $S; mkdir -p $S
if [ -n "$2" ]; then (cd $WT && git archive $2 v5 | tar -x -C $S); else mkdir -p $S/v5; rsync -a --exclude node_modules --exclude public --exclude saves $WT/v5/ $S/v5/; fi
rm -rf $S/v5/node_modules; ln -s /home/irvan/airaider/v5/node_modules $S/v5/node_modules
echo $S/v5
