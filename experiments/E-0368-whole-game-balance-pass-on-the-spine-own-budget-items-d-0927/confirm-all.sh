#!/bin/bash
# E-0368: the confirm, one run at a time under the heavy lock: this branch's 6 x 120 and 1 x 240 for both companies, then main's
# thrall company 1 x 240 (main's other three runs are in raw/ already).   bash confirm-all.sh <commit>
E=$(cd "$(dirname "$0")" && pwd)
bash $E/confirm.sh fin4 $1
V=$(bash $E/snap.sh mainmany 31817ee21); cd $V
flock /tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/heavy.lock bash $E/r.sh mainmany 1 240 --set HABITS.thralls=many
echo confirm-all done
