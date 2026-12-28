#!/usr/bin/env bash
# jobs2/rounds.sh FROM TO: search every skill, merge, check against the whole cast, again and again; stops by itself when a round leaves nothing standard or classic that nobody has
cd "$(dirname "$0")/.."
for n in $(seq $1 $2); do
  for t in 1 2; do nice xargs -a raw/skills.txt -P 5 -I{} python3 -B jobs2/storm.py $n {} >> raw/storm$n.log 2>&1; done
  [ -f raw/storm/$n.json ] || python3 -B jobs2/merge.py $n
  for t in 1 2; do seq 0 11 | nice xargs -P 4 -I{} python3 -B jobs2/check.py $n {} >> raw/storm$n.log 2>&1; done
  k=$(python3 - $n <<'P'
import json,sys,glob
n=sys.argv[1]; L=json.load(open(f'raw/storm/{n}.json')); has={}
for f in glob.glob(f'raw/check/{n}/*.json'):
    for j,v in json.load(open(f)).items(): has.setdefault(j,[]).extend(v)
new=[x for x in L if not has.get(x['job'])]; print(sum(x['weight']!='rare' for x in new)); print(len(L),'finds,',len(new),'nobody has,',sum(x['weight']!='rare' for x in new),'of them standard or classic',file=sys.stderr)
P
); echo "round $n: $k new"; [ "$k" = 0 ] && break
done; echo END
