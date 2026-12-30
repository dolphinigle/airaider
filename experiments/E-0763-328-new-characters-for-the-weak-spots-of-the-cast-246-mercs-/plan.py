"""E-0763 step 1, code only: the 328 places (tools/look-likes/weak.py, worst groups first: 246 merc, 82 combat-thrall) and how many of each body every table should bring.
Bodies: the LOCKED shares (docs/design/body-shares.json) for each gender's new people as a whole, shared over the races by the lean each race's table has today (never E-0354 quotas-v4.json, which is older than the lock).
Slender men only elves and humans, elves most; no mature kin men. Clothing: the mix the finished cast has now. Writes places.json, bodies.json, clothing.json."""
import sys, glob, json, collections as C
import numpy as np
ROOT = '/mnt/work/airaider/5/'; E = glob.glob(ROOT + 'experiments/E-0564-*')[0]; F = glob.glob(ROOT + 'experiments/E-0707-*')[0]
RACES = 'northerner westerner easterner southerner elf orc wolfkin catkin dragonkin'.split(); KIN = ('wolfkin', 'catkin', 'dragonkin')
W = json.load(open(ROOT + 'docs/design/look-likes/weak.json'))['groups']
P = [dict(r, kind=k) for k, n in (('merc', 246), ('thrall', 82)) for r in [r for r in W if ('/thrall-' in r['group']) == (k == 'thrall')][:n]]
SH = {'man': dict(hunk=34.7, bara=31.3, musclegut=7.7, bear=7.7, lean=7.7, slender=4.8, mature=4.3, chubby=2.0), 'woman': dict(curvy=36.9, slender=27.2, voluptuous=22.9, toned=8.9, thick=1.3, plump=1.1, muscular=1.0, mature=.7)}
def rows(t): return [x for d in (E, F) for f in glob.glob(f'{d}/tables/{t}/rows/*.json') for x in json.load(open(f))]
def largest(v, n):
    v = np.array(v, float); v = v * n / v.sum(); o = np.floor(v).astype(int)
    for i in np.argsort(o - v)[:n - o.sum()]: o[i] += 1
    return o
def fit(n, col, M, ub=1):
    """whole numbers with these row totals and these column shares, as near the lean M (rows by columns) as both allow: Sinkhorn, then the rounding by a small integer program"""
    from scipy.optimize import milp, LinearConstraint, Bounds
    n = np.array(n); on = n > 0; col = largest(col, n.sum()); X = np.array(M, float); X = np.where(X.sum(1, keepdims=True) > 0, X / np.maximum(X.sum(1, keepdims=True), 1e-9), 0) * n[:, None]
    for _ in range(500): X *= np.divide(col, X.sum(0), out=np.zeros(len(col)), where=X.sum(0) > 0)[None]; X *= np.divide(n, X.sum(1), out=np.zeros(len(n)), where=on)[:, None]
    R, K = X.shape; f = np.floor(X + 1e-9); up = X - f; A = np.zeros((R + K, X.size))
    for i in range(R): A[i, i * K:(i + 1) * K] = 1
    for j in range(K): A[R + j, j::K] = 1
    rhs = np.r_[n - f.sum(1), col - f.sum(0)]; r = milp(-up.ravel(), constraints=LinearConstraint(A, rhs, rhs), integrality=np.ones(X.size), bounds=Bounds(0, ub * (X > 1e-9).ravel().astype(float))); assert r.success, r.message
    return (f + r.x.reshape(X.shape).round()).astype(int)
def table(g):
    B = list(SH[g]); n = [sum(p['group'].startswith(f'{r}-{g}/') for p in P) for r in RACES]; M = np.zeros((9, len(B)))
    for i, r in enumerate(RACES):
        c = C.Counter(x['body'] for x in rows(f'{r}-{g}')); M[i] = [c[b] + .5 for b in B]
        if g == 'man' and r in KIN + ('orc',): M[i, B.index('slender')] = 0
        if g == 'man' and r in KIN: M[i, B.index('mature')] = 0
    return B, n, fit(n, list(SH[g].values()), M)
def clothing(g, kind):
    """the clothing mix the finished cast has (approved, armour raised), for the new ones: {race: {family: number}}"""
    key = (lambda x: x['clothingFamily']) if kind == 'merc' else (lambda x: 'rags, ' + (x.get('ragsCut') or 'open') if x['clothesKind'] == 'rags' else 'worn-out, ' + x['clothingFamily'])
    H = [C.Counter(key(x) for x in rows(f'{r}-{g}') if x['kind'] == kind) for r in RACES]; K = sorted(set().union(*H)); n = [sum(p['group'].startswith(f'{r}-{g}/') and p['kind'] == kind for p in P) for r in RACES]
    T = fit(n, [sum(h[k] for h in H) for k in K], [[h[k] + .1 for k in K] for h in H], 2); return {r: {k: int(v) for k, v in zip(K, t) if v} for r, t in zip(RACES, T)}
if __name__ == '__main__':
    out = {}
    for g in SH:
        B, n, T = table(g); print(f'\n{g:11}', *(f'{b[:9]:>10}' for b in B), '     all')
        for r, m, t in zip(RACES, n, T): print(f'{r:11}', *(f'{x:10}' for x in t), f'{m:8}'); out[f'{r}-{g}'] = {b: int(x) for b, x in zip(B, t) if x}
        print(f'{"all":11}', *(f'{x:10}' for x in T.sum(0)), f'{sum(n):8}')
    json.dump({f'{r}-{g}': {k: clothing(g, k)[r] for k in ('merc', 'thrall')} for g in SH for r in RACES}, open('clothing.json', 'w'), indent=1)
    json.dump(P, open('places.json', 'w'), indent=0, ensure_ascii=False); json.dump(out, open('bodies.json', 'w'), indent=1)
