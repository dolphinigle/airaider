#!/usr/bin/env bash
# Cuts and looks at every drawn sheet from ic-101 on that has not been looked at, in batches, until draw-all.sh has ended: follow.sh -> raw/icons/cut.txt, look-rest.txt
cd "$(dirname "$0")"; touch raw/icons/cut.txt raw/icons/look-rest.txt
next() { python3 -c "
import json,os
D=json.load(open('raw/icons/look.json')); S=json.load(open('icons.json'))
print(*[k[3:] for k,s in S.items() if int(k[3:])>100 and os.path.exists(f'raw/pics/{k}.png') and not all(i in D and D[i][0]!='?' for i in s if i not in ('smithy-3-1','smithy-4-1','pasture-4-1'))][:12])"; }
while :; do B=$(next); if [[ -z $B ]]; then grep -q '^end' raw/icons/sub.log && break; sleep 20; continue; fi
  nice -n 10 python3 icons.py cut $B >> raw/icons/cut.txt; LANES=3 nice -n 10 python3 icons.py look $B >> raw/icons/look-rest.txt; [[ $B == "$LAST" ]] && sleep 45; LAST=$B; if grep -q '^end' raw/icons/sub.log; then ((++rounds > 60)) && break; fi; done
echo done
