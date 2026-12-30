#!/usr/bin/env bash
# The quest rooms of quest.json, like go.sh: bash go-quest.sh [ids ...]. Log raw/go-quest.log; goes on after a stop
cd "$(dirname "$0")"; export SET=quest; R=${*:-$(python3 -c "import json; print(' '.join(json.load(open('quest.json'))))")}
SLOTS=3 python3 -u -B find.py $R > raw/find-quest.log 2>&1 || exit 1
R=$(for r in $R; do [ -s raw/find/$r.json ] && [ "$(cat raw/find/$r.json)" != "[]" ] && echo $r; done)      # Haiku found nothing that hangs: left as it is
python3 -B make.py $R || exit 1
for n in $R; do node ../../tools/art-gate.mjs . $n || exit 1; python3 -B -c "import rooms; rooms.base('$n')"; done
printf '%s\n' $R | xargs -P 3 -I{} bash -c 'bash pic.sh {} "" raw/base/{}.png'
printf '%s\n' $R | xargs -P 2 -I{} bash -c 'python3 -B cut.py {} > raw/cut/{}.log 2>&1 || echo "CUT FAILED {}"'
printf '%s\n' $R | xargs -P 2 -I{} bash -c 'python3 -B look.py {} > raw/cut/{}.look 2>&1'
echo ALLDONE
