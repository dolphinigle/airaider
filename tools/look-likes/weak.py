"""Where a new character helps most: for every group the personality whose picture would lift the most badly placed ones.
  python3 -B tools/look-likes/weak.py [--n 40]   -> docs/design/look-likes/weak.json, a summary on the screen
How: S[x][y] = the mean grade of y on all pictures that are x to the life (grade 4). A new picture drawn as x is taken to suit y that well.
Gain = the grade points everybody in the group wins; a disposition counts as often as its archetypes come."""
import collections, json, sys
import numpy as np, likes as L
G, GR = L.groups(), L.load('grades')
AR = {a['name']: a for a in L.ARCH}; picked = {d['name'] for d in L.DISP if d['onlyWhenPicked']}


def matrix(ks, names):
    at = {n: i for i, n in enumerate(names)}; s = np.zeros((len(names),) * 2); c = np.zeros((len(names),) * 2)
    for k in ks:
        g = GR[k]['grades']; m = np.full((len(names), len(G[k])), np.nan)
        for n, v in g.items():
            if n in at: m[at[n]] = [int(z) for z in v]
        for p in range(m.shape[1]):
            four = np.where(m[:, p] == 4)[0]; ok = ~np.isnan(m[:, p])
            s[np.ix_(four, ok)] += m[ok, p]; c[np.ix_(four, ok)] += 1
    return np.divide(s, c, out=np.zeros_like(s), where=c > 0), c.diagonal()


out, info = [], {}
for thrall in (False, True):
    for gender in ('man', 'woman'):
        ks = [k for k in G if ('/thrall-' in k) == thrall and k.split('/')[0].endswith('-' + gender)]
        ks = [k for k in ks if k.split('/')[0].split('-')[1] == gender]
        names = sorted({n for k in ks for n in L.names(k)} - picked); S, seen = matrix(ks, names); info[thrall, gender] = (names, S, seen)
        w = np.ones(len(names))
        if thrall: o = collections.Counter(a['disposition'] for a in L.ARCH if a['gender'] in ('any', gender)); w = np.array([o[n] for n in names], float)
        w /= w.sum()
        for k in ks:
            here = [n for n in L.names(k) if n not in picked]; ix = [names.index(n) for n in here]
            best = np.array([max(map(int, GR[k]['grades'][n])) for n in here], float); W = w[ix] / w[ix].sum()
            gain = (np.maximum(S[:, ix] - best, 0) * W).sum(1); gain[seen < 5] = 0
            for j, n in enumerate(names):
                if n not in here: gain[j] = 0
            out.append(dict(group=k, looks=len(G[k]), before=float((W * (best <= 1)).sum()), _=(thrall, gender, names, ix, W, best, gain, S)))
hard = {}  # how often a personality finds nobody better than a stretch in its group
for t in (False, True):
    c = collections.defaultdict(list)
    for r in out:
        if r['_'][0] == t:
            for a, b in zip(r['_'][3], r['_'][5]): c[r['_'][2][a]].append(b <= 1)
    hard[t] = {n: float(np.mean(v)) for n, v in c.items()}
# varied: among the types that help nearly as much as the best one (80%), the one asked for least so far, then the hardest to place
out.sort(key=lambda r: -r['before']); used = collections.Counter(); near = collections.Counter()
for r in out:
    thrall, gender, names, ix, W, best, gain, S = r.pop('_'); tb, job = r['group'].split('/')
    C = [j for j in range(len(names)) if gain[j] >= .8 * gain.max()]
    x = min(C, key=lambda j: (used[thrall, names[j]] + 4 * near[tb, names[j]] + 2 * near[job, names[j]], -hard[thrall][names[j]], -gain[j])); n = names[x]
    used[thrall, n] += 1; near[tb, n] += 1; near[job, n] += 1; after = np.maximum(best, S[x, ix])
    helps = sorted((a for a, i in enumerate(ix) if after[a] - best[a] >= 1), key=lambda a: -S[x, ix[a]])
    r.update(add=n, or_=[names[j] for j in np.argsort(-gain)[:4] if j != x][:3], gain=round(float(gain[x]), 3), after=float((W * (after < 1.5)).sum()), helps=[names[ix[a]] for a in helps])
for r in out: r['before'], r['after'] = round(r['before'], 3), round(r['after'], 3)
out.sort(key=lambda r: -r['before'])
json.dump({'hard': {('thrall' if t else 'merc'): v for t, v in hard.items()}, 'groups': out}, open(L.OUT + '/weak.json', 'w'), ensure_ascii=False, indent=0)
if __name__ == '__main__':
    n = int(sys.argv[sys.argv.index('--n') + 1]) if '--n' in sys.argv else 25
    for t in ('merc', 'thrall'):
        R = [r for r in out if ('/thrall-' in r['group']) == (t == 'thrall')]
        print(f"\n== {t}: {len(R)} groups; badly placed now {100 * np.mean([r['before'] for r in R]):.0f}%; asked for:", collections.Counter(r['add'] for r in R).most_common(60))
        print('groups with so many badly placed', {f'{a}%+': sum(r['before'] >= a / 100 for r in R) for a in (30, 40, 50, 60, 70, 80)}); print('hardest to place', [(a, round(100 * b)) for a, b in sorted(hard[t == 'thrall'].items(), key=lambda z: -z[1])[:16]])
        for m in (25, 50, 100, 200, 400, 810): print(m, 'new ->', round(100 * np.mean([r['after'] if a < m else r['before'] for a, r in enumerate(R)]), 1), '% badly placed; in those groups', round(100 * np.mean([r['before'] for r in R[:m]])), '->', round(100 * np.mean([r['after'] for r in R[:m]])))
        q = np.cumsum([r['gain'] for r in R]) / sum(r['gain'] for r in R); print('share of all the gain by the first', {a: round(float(q[a - 1]), 2) for a in (25, 50, 100, 200, 400, len(R))})
        for r in R[:n]: print(f"{r['gain']:.2f} {100 * r['before']:.0f}->{100 * r['after']:.0f}% {r['group']} ({r['looks']}) + {r['add']} (or {', '.join(r['or_'])}) -> {', '.join(r['helps'][:14])}")
