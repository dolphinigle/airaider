"""every splash of whole factions (point 2347), the drawn ones left out: PILOT=pilot-splash python3 -B pick5.py ID..., then twenty.py splashes | draw splash 6"""
import json, os, sys, twenty as T
E = T.E; J = E.J; C, S = [], []; DR = __import__('drawn').load(); SEEN = set(DR) | {x['id'] for d in ('pilot-poses', 'pilot-three') for x in J(f'{T.HERE}/{d}/table/concept.json')}; os.makedirs(T.W + '/logs', exist_ok=True)
for i in sys.argv[1:]:
    s = {x['id']: x for x in J(f'{T.HERE}/splash/{i}.json')}; n = len(C)
    for x in J(f'{T.HERE}/table/{i}.json'):
        r = T.row(i, x)
        if r['id'] not in SEEN: C.append(r); S.append({**s[x['id']], 'id': r['id']})
    print(i, 'to draw', len(C) - n)
json.dump(C, open(E.HERE + '/table/concept.json', 'w'), indent=1, ensure_ascii=False); json.dump(S, open(E.HERE + '/table/splash.json', 'w'), indent=1, ensure_ascii=False)
