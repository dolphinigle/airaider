"""one enemy of every faction and archetype that has no splash yet (point 2378), ranks, sexes and peoples spread evenly, the crocodiles in: PILOT=pilot-one python3 -B pick6.py, then twenty.py splashes, api.py all 12"""
import collections, json, os, random, twenty as T
E = T.E; J = E.J; DR = __import__('drawn').load(); r = random.Random(2378); C, S = [], []; os.makedirs(T.W + '/logs', exist_ok=True); AR = collections.Counter()
for t in E.DATA:
    i = t['id']; X = J(f'{T.HERE}/table/{i}.json'); s = {x['id']: x for x in J(f'{T.HERE}/splash/{i}.json')}; G = collections.defaultdict(list); N = [collections.Counter() for _ in range(3)]; share = collections.Counter(x['sex'] for x in X); done = {x['id'].rsplit('-', 2)[0] for x in X if f"{i}-{x['id']}" in DR}
    for x in X: G[x['id'].rsplit('-', 2)[0]].append(x)
    O = [a for a in G if a not in done]; r.shuffle(O); O.sort(key=lambda a: not any('true crocodile head' in x['look'] for x in G[a]))
    for a in O:
        c = [x for x in G[a] if 'true crocodile head' in x['look']] or G[a]
        x = min(c, key=lambda x: (4 * N[0][(q := x['id'].rsplit('-', 2)[1])] + 1.5 * AR[a, q] + 3 * N[1][x['sex']] * len(X) / share[x['sex']] / 3 + N[2][x['people'] or x['member']], r.random()))
        q = x['id'].rsplit('-', 2)[1]; N[0][q] += 1; AR[a, q] += 1; N[1][x['sex']] += 1; N[2][x['people'] or x['member']] += 1; k = T.row(i, x); C.append(k); S.append({**s[x['id']], 'id': k['id']})
json.dump(C, open(E.HERE + '/table/concept.json', 'w'), indent=1, ensure_ascii=False); json.dump(S, open(E.HERE + '/table/splash.json', 'w'), indent=1, ensure_ascii=False)
Z = collections.Counter; print(len(C), Z(x['rank'] for x in C), Z(x['sex'] for x in C), Z(x['id'][-1] for x in C), Z(x['body'] for x in C), sum('true crocodile head' in x['look'] for x in C), 'crocodiles', Z(x['rank'] for x in DR.values() for x in [x['concept']])); f = collections.defaultdict(Z); [f[x['faction']].update([x['rank'], x['sex']]) for x in C]; [print(k, dict(v)) for k, v in f.items()]
