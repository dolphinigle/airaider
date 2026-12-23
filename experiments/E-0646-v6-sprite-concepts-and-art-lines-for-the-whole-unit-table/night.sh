# the whole chain, resumable; `touch STOP` ends a writing step cleanly
W=/mnt/work/airaider-splash/pages/pose6; export RUN=1
while pgrep -f "table.py concept 8" >/dev/null; do sleep 5; done
python3 -B table.py concept 8 > $W/n0.log 2>&1
for r in 1 2; do python3 -B check.py read 8 '' $r > $W/n-read$r.log 2>&1; python3 -B check.py fix 8 '' $r > $W/n-fix$r.log 2>&1; done
[ -e STOP ] || python3 -B table.py art 8 > $W/n-art.log 2>&1
python3 -B table.py merge > $W/n-merge.log 2>&1; echo DONE >> $W/n-merge.log
