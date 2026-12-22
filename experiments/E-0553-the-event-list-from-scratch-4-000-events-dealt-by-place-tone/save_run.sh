#!/usr/bin/env bash
# Commits the finished tables of the full writing (only their own files) and pushes over a merge commit, whatever else is uncommitted in this folder. save_run.sh SCRATCHDIR
set -e; cd "$(dirname "$0")"; D=table/run; T=$(ls $D/f??-events.jsonl $D/o??.jsonl 2>/dev/null | sed "s/.*run\///;s/-events.jsonl//;s/.jsonl//")
for t in $T; do git add $D/$t*.jsonl; done; git diff --cached --quiet -- $D || git commit -qm "exp: E-0553, the full writing: $(echo $T | wc -w) of 72 tables

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>" -- $D
cd ../..; git fetch -q; B=$(git merge-base HEAD origin/main); export GIT_INDEX_FILE=$1/mergeidx; rm -f $GIT_INDEX_FILE; git read-tree -i -m --aggressive $B HEAD origin/main
[ -z "$(git ls-files -u)" ] || { echo CONFLICT; exit 1; }; C=$(git commit-tree $(git write-tree) -p HEAD -p origin/main -m "Merge remote-tracking branch 'origin/main'"); git push -q origin $C:main && echo "pushed, $(echo $T | wc -w) tables"
