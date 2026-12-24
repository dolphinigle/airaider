"""the pilot of table 2: twenty enemies at random, twenty types, every rank and class, none drawn before -> pilot-poses/ (splash only): PILOT=pilot-poses python3 -B pick2.py"""
import json, random, twenty as T, splashes as S
E = T.E; r = random.Random(2316); P = []; CL = {a: c for c, v in E.ARCH.items() for a, _ in v}
for i in S.ALL:
    L = {x['id']: x for x in S.J(f'{S.HERE}/splash/{i}.json')}; P += [(T.row(i, x), L[x['id']]) for x in S.table(i) if x['id'] not in S.DR[i]]
while True:
    r.shuffle(P); o, f, a = [], set(), set()
    for x, s in P:
        if len(o) < 20 and x['faction'] not in f and x['archetype'] not in a: o.append((x, s)); f.add(x['faction']); a.add(x['archetype'])
    c = E.collections.Counter(x['rank'] for x, _ in o)
    if len(o) == 20 and min(c['normal'], c['elite'], c['boss']) >= 6: break
json.dump([x for x, _ in o], open(E.HERE + '/table/concept.json', 'w'), indent=1, ensure_ascii=False); json.dump([dict(s, id=x['id']) for x, s in o], open(E.HERE + '/table/splash.json', 'w'), indent=1, ensure_ascii=False)
for x, s in o: print('*', x['id'], x['people'], x['sex'], '|', x['who'], '|', s['pose'], '|', s['place'])
