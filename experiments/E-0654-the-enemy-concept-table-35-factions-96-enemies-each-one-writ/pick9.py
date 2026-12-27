"""some of the new normals (versions c and d, D-1103 point 2900) made ready to draw, by chance: PILOT=pilot-more python3 -B pick9.py N SEED FACTION...   (ONLY=monster: that sex only; KEEP=ID,ID: these first)   then art-table.json's pilot, then PILOT=pilot-more twenty.py draw splash K"""
import json, os, random, sys, twenty as T
E, J, H = T.E, T.E.J, T.HERE; assert E.HERE.endswith('pilot-more'), __doc__; N, r, F = int(sys.argv[1]), random.Random(sys.argv[2]), sys.argv[3:]; C, S, seen = [], [], []; PAINTED = J(H + '/notes/painted-new.json')
P = [(i, x) for i in F for x in J(f'{H}/table/{i}.json') if x['id'][-9:] in ('-normal-c', '-normal-d')]; r.shuffle(P); KEEP = os.environ.get('KEEP', '').split(','); P = [p for p in P if f"{p[0]}-{p[1]['id']}" in KEEP] + [p for p in P if p[1]['sex'] == os.environ.get('ONLY', p[1]['sex'])]; per = -(-N // len(F)); k = {i: 0 for i in F}
for i, x in P:
    role = x['id'].rsplit('-', 2)[0]
    if len(C) == N or k[i] == per or [role in y for y in seen].count(True) >= (2 if N > 16 else 1) or f"{i}-{x['id']}" in PAINTED: continue
    k[i] += 1; seen.append({role}); n = f"{i}-{x['id']}"; C.append(T.row(i, x)); S.append({**next(s for s in J(f'{H}/splash/{i}.json') if s['id'] == x['id']), 'id': n})
for o, f in ((C, 'concept'), (S, 'splash')): json.dump(o, open(f'{E.HERE}/table/{f}.json', 'w'), indent=1, ensure_ascii=False)
E.splashes(); D = json.load(open(H + '/art-table.json'))
if not D.get('approved'): D['pilot'] = {'ids': [x['id'] for x in C] + ['elven-woods-sniper-normal-a'], 'point': 2903, 'words': 'i want to check them with a quick pilot first'}; json.dump(D, open(H + '/art-table.json', 'w'), indent=1)
for x, s in zip(C, S): print('\n' + x['id'], '|', x['who'], '|', s['pose'], '@', s['place'])
