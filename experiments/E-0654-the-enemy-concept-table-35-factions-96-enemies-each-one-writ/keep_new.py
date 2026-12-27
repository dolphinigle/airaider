"""versions c and d that are drawn already keep their table row and pose: keep_new.py take ID...   remembers them; keep_new.py put   sets them back after the readers across the factions"""
import json, os, sys
H = os.path.dirname(os.path.abspath(__file__)); N = H + '/notes/painted-new.json'; J = lambda f: json.load(open(f)); K = J(N) if os.path.exists(N) else {}; FAC = sorted((f[:-5] for f in os.listdir(H + '/table')), key=len, reverse=True)
def save(o, f): json.dump(o, open(f, 'w'), indent=1, ensure_ascii=False)
if sys.argv[1] == 'take':
    for n in sys.argv[2:]: i = next(f for f in FAC if n.startswith(f + '-')); K[n] = {t: next(x for x in J(f'{H}/{t}/{i}.json') if x['id'] == n[len(i) + 1:]) for t in ('table', 'splash')}
    save(K, N); print(len(K), 'kept')
else:
    for n, r in K.items():
        i = next(f for f in FAC if n.startswith(f + '-'))
        for t, x in r.items():
            f = f'{H}/{t}/{i}.json'; R = J(f)
            if x not in R: print('set back', t, n); save([x if y['id'] == x['id'] else y for y in R], f)
