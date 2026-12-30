#!/usr/bin/env bash
# One quest room from start to end, any number at once: bash quest-all.sh ROOM..  (find, the room without cloth, the green picture, cut, look). Log raw/quest-all.log; skips what is there; stop: touch raw/STOP-quest
cd "$(dirname "$0")"; export SET=quest; rm -f raw/STOP-quest
one(){ r=$1; [ -e raw/STOP-quest ] && exit 0; [ -s raw/find/$r.json ] || SLOTS=1 python3 -B find.py $r > raw/cut/$r.find 2>&1; [ "$(cat raw/find/$r.json 2>/dev/null || echo '[]')" = "[]" ] && { echo "$r nothing big hangs"; exit 0; }
 (flock 9; python3 -B make.py $r > /dev/null; python3 -B mask.py $r) 9> raw/table.lock; node ../../tools/art-gate.mjs . $r > /dev/null || { echo "$r art gate"; exit 1; }; b=$(python3 -B -c "import rooms; print(rooms.base('$r'))")
 bash pic.sh $r "" "$b"; bash pic.sh $r-mask "" "$b"; python3 -B cut.py $r > raw/cut/$r.log 2>&1 || { echo "$r CUT FAILED"; exit 1; }; python3 -B look.py $r > raw/cut/$r.look 2>&1; echo "$r done: $(grep -c GOOD raw/cut/$r.look) good, $(grep -c SMALL raw/cut/$r.look) small, $(grep -c 'BAD' raw/cut/$r.look) bad"; }
export -f one; printf '%s\n' "$@" | xargs -P 4 -I{} bash -c 'one {}'; echo ALLDONE
