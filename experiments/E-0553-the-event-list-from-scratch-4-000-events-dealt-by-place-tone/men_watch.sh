#!/usr/bin/env bash
# While men_draw.py runs: Haiku looks at 25 of every 150 new pictures, by chance (look.py: a child, limbs, the story). Log raw/$SET/look.log
cd "$(dirname "$0")"; k=${1:-4700}; export SET=${SET:-men}
while pgrep -f "[m]en_draw.py" > /dev/null; do
  L=$(python3 - <<'P'
import json, os, random
D = json.load(open('table/art/drawn.json')); t = os.environ['SET']; f = f'raw/{t}/looked.json'; S = json.load(open(f)) if os.path.exists(f) else []
N = [i for i, v in D.items() if v == t and i not in set(S)]
if len(N) >= 150: json.dump(S + N, open(f, 'w')); print(*random.sample(N, 25))
P
)
  if [ -n "$L" ]; then k=$((k + 1)); echo "== $(date '+%d %H:%M') $k" >> raw/$SET/look.log; nice python3 look.py $k 25 $L >> raw/$SET/look.log 2>&1; else sleep 60; fi
done
