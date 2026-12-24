"""E-0658: a few sheets read a second time, and how far the two reads lie apart (sheet pixels; also as a share of the figure's height).
  python3 -B again.py sheets.."""
import sys; from fxlib import *; import read as R
from concurrent.futures import ThreadPoolExecutor
def one(u): fr = R.load(u)[0]; [R.ask(u, k, fr, '@2') for k in range(3)]; return u, R.build(u), R.build(u, '@2')
E = {}; Hs = []; hid = {}; it = [0, 0, 0]
with ThreadPoolExecutor(3) as X:
    for u, A, B in X.map(one, sys.argv[1:]):
        Hs.append((u, A['px_per_cm'], B['px_per_cm'], round(100 * (B['px_per_cm'] / A['px_per_cm'] - 1), 1)))
        for n in NM:
            a, b = A['frames'].get(n), B['frames'].get(n)
            if not a or not b: continue
            h = a['box'][3] - a['box'][1]
            for s in (('handF', 'handB'), ('shoulderF', 'shoulderB')):      # the two of a pair in either order
                p, q = [a['points'].get(k) for k in s], [b['points'].get(k) for k in s]
                if all(p) and all(q) and np.hypot(p[0][0] - q[0][0], p[0][1] - q[0][1]) + np.hypot(p[1][0] - q[1][0], p[1][1] - q[1][1]) > 1.5 * (np.hypot(p[0][0] - q[1][0], p[0][1] - q[1][1]) + np.hypot(p[1][0] - q[0][0], p[1][1] - q[0][1])): hid['swapped ' + s[0][:-1]] = hid.get('swapped ' + s[0][:-1], 0) + 1; b['points'][s[0]], b['points'][s[1]] = q[1], q[0]
            for k in set(a['points']) | set(b['points']):
                if k in a['points'] and k in b['points']: E.setdefault(k, []).append((float(np.hypot(*(np.subtract(a['points'][k], b['points'][k])))) / h, u, n))
                else: hid[k] = hid.get(k, 0) + 1
            for i in a['items']:
                j = next((j for j in b['items'] if j['shape'] == i['shape']), None); e = R.F.END[i['shape']]; it[0] += 1; it[1] += j is not None
                if j and e in i and e in j: E.setdefault('item end', []).append((float(np.hypot(*np.subtract(i[e], j[e]))) / h, u, n))
print('height', Hs); print('one read only', hid, '| items', it[0], 'same shape in both', it[1]); Z = [x[0] for v in E.values() for x in v]; print('all: median', f'{np.median(Z):.1%}', 'p90', f'{np.percentile(Z, 90):.1%}', 'of the figure; on 430 px:', round(430 * np.median(Z), 1), round(430 * np.percentile(Z, 90), 1))
for k, v in sorted(E.items()): z = [x[0] for x in v]; print(f'  {k:10} n={len(z):3} median {np.median(z):.1%} p90 {np.percentile(z, 90):.1%}', [(x[1], x[2], round(x[0], 2)) for x in sorted(v, reverse=True)[:2]])
C = {}; [C.setdefault(x[2], []).append(x[0]) for v in E.values() for x in v]; print({n: f'{np.median(C[n]):.1%}' for n in NM if n in C})
