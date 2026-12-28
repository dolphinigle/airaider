"""the pilot of table 4 on three whole factions: four of each drawn, at random, every rank, none drawn before -> pilot-three/ (tables 1 to 4): PILOT=pilot-three python3 -B pick4.py, then twenty.py splashes | sheets | draw splash|sheet N"""
import json, random, sys, twenty as T
E = T.E; r = random.Random(2345); O = []; WANT = {'ensorcelled-thralls': ['man', 'man', 'woman', 'woman'], 'mermen': ['man', 'woman', 'monster', 'monster'], 'eldritch': ['monster'] * 4}; J = E.J; DR = __import__('drawn').load(); SEEN = set(DR) | {x['id'] for x in J(T.HERE + '/pilot-poses/table/concept.json')}
for i, sx in WANT.items():
    P = [T.row(i, x) for x in J(f'{T.HERE}/table/{i}.json') if f"{i}-{x['id']}" not in SEEN]
    while True:
        o = r.sample(P, 4)
        if sorted(x['sex'] for x in o) == sorted(sx) and len({x['rank'] for x in o}) == 3 and len({next(c for c, v in E.ARCH.items() if x['archetype'] in dict(v)) for x in o}) == 4: break
    O += [(i, x) for x in o]
K = lambda d, i, x: next({**y, 'id': x['id']} for y in J(f'{T.HERE}/{d}/{i}.json') if f"{i}-{y['id']}" == x['id'])
for k, v in (('concept', [x for _, x in O]), ('splash', [K('splash', *z) for z in O]), ('sprite', [K('sprite', *z) for z in O]), ('art', [K('art', *z) for z in O])): json.dump(v, open(f'{E.HERE}/table/{k}.json', 'w'), indent=1, ensure_ascii=False)
for _, x in O: print(x['id'], x['people'], x['sex'], '|', x['who'])
