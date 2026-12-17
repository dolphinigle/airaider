# E-0553 (D-1103 point 1688): every telling set in a building its trigger does not name moves to a place any company has
# (the fort's own rooms, the start buildings, around the fort, the town and road), keeping an event's four places apart in material.
# python3 fix_places.py -> the deals files rewritten in place; raw/moved.json lists the tellings that moved. Seeded.
import json, random, collections, os
from check import allowed, P, here, START
R = random.Random(1688); FILES = ('deals.jsonl', 'deals-old.jsonl', 'deals-hall.jsonl', 'deals-gifts.jsonl')
X = {f: [json.loads(l) for l in open(f'{here}/{f}')] for f in FILES}
used = collections.Counter(t['place'] for xs in X.values() for x in xs for t in x['tellings']); moved = []
SHARED = [p for p in P.values() if p['where'] in ('around', 'town') or (p['where'] == 'fort' and allowed(p['id'], ''))]
for f, xs in X.items():
    for x in xs:
        for k, t in enumerate(x['tellings']):
            own = [p for p in P.values() if p['where'] == 'fort' and p['group'] not in START and p['group'] in str(x.get('trigger')).replace('\u2019', "'")]
            near = own and P[t['place']]['where'] in ('fort', 'around')  # point 1690: a job's or a building's event stays at or near its building
            if allowed(t['place'], x.get('trigger')) and (not own or near): continue
            no = {y['place'] for y in x['tellings']}; mats = {P[y['place']]['material'] for y in x['tellings'] if y['place'] in P}
            pool = [p for p in own + SHARED if p['where'] in ('fort', 'around')] if own else SHARED
            xs_ = [p for p in pool if p['id'] not in no and p['material'] not in mats] or [p for p in pool if p['id'] not in no]
            m = min(used[p['id']] for p in xs_); p = R.choice([p for p in xs_ if used[p['id']] <= m + 1])
            used[t['place']] -= 1; used[p['id']] += 1; moved.append([x['id'], k + 1, t['place'], p['id']]); t['place'] = p['id']
    open(f'{here}/{f}', 'w').write(''.join(json.dumps(x, ensure_ascii=False) + '\n' for x in xs))
old = json.load(open(here + '/raw/moved.json')) if os.path.exists(here + '/raw/moved.json') else []; json.dump(old + moved, open(here + '/raw/moved.json', 'w'))
n = sum(len(x['tellings']) for xs in X.values() for x in xs); print(len(moved), 'of', n, 'tellings moved;', len(SHARED), 'shared places')
c = collections.Counter(t['place'] for xs in X.values() for x in xs for t in x['tellings']); print('most used', c.most_common(5)); print('where', collections.Counter(P[p]['where'] for p in c.elements()))
