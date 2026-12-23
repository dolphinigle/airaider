"""The first pictures (D-1103 point 2072): one story of every event, picked at random once, in random order -> table/art/first.json. Never run it again once drawing has begun."""
import collections, json, os, random
import art_table as T
out = T.T + 'first.json'; assert not os.path.exists(out), 'already picked'
R = random.Random(2072); L = []
for f in ('four', 'one', 'fame'):
    for e in T.load(T.F + f + '.jsonl'):
        C = e.get('cards') or [e]; i = R.randrange(len(C)); L.append(dict(id=f"{e['id']}-{i + 1}", v=C[i].get('v')))
R.shuffle(L); json.dump(L, open(out, 'w')); print(len(L), collections.Counter(x['v'] for x in L))
