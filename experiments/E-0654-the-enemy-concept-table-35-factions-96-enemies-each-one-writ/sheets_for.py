"""sprite sheets for named enemies whose splash is in enemy2-more/out: PILOT=pilot-more python3 -B sheets_for.py ID...   then PILOT=pilot-more twenty.py draw sheet N"""
import json, os, sys, twenty as T
E, J, H = T.E, T.E.J, T.HERE; assert E.HERE.endswith('pilot-more'), __doc__; FAC = sorted((f[:-5] for f in os.listdir(H + '/table')), key=len, reverse=True); C, S, A = [], [], []
for n in sys.argv[1:]:
    i = next(f for f in FAC if n.startswith(f + '-')); k = n[len(i) + 1:]; g = lambda t: next(x for x in J(f'{H}/{t}/{i}.json') if x['id'] == k); assert os.path.exists(f'{T.W}/out/splash-{n}.png'), n
    C.append(T.row(i, g('table'))); S.append({**g('splash'), 'id': n}); A.append({**g('art'), 'id': n})
for o, f in ((C, 'concept'), (S, 'splash'), (A, 'art')): json.dump(o, open(f'{E.HERE}/table/{f}.json', 'w'), indent=1, ensure_ascii=False)
E.sheets(); f = T.W + '/sheet.json'; json.dump({k: v for k, v in J(f).items() if k.startswith('sheet-')}, open(f, 'w'), indent=1); print(len(J(f)), 'sheets ready')
