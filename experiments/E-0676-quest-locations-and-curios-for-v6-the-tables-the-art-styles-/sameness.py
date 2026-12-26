"""E-0676: sameness of the art concepts across ALL 360 places: near-twin rows (tf-idf cosine) and the extras that come back most."""
import json, re, math, collections, sys
T = json.load(open('raw/round3/tables.json')); import runpy
STOP = set('a an the of and with in on at to from its it is are his her he she they them their by for over under into out up down as one two three some few all no not that which while still now there this between behind beside before after through across along around against off onto big small long old high low wide great huge large grown man woman men women person'.split())
st = lambda w: re.sub(r'(ies)$', 'y', w) if w.endswith('ies') else w[:-1] if w.endswith('s') and not w.endswith('ss') and len(w) > 3 else w
tok = lambda t: [st(w) for w in re.findall(r"[a-z]+", t.lower()) if w not in STOP and len(w) > 2]
rows = dict(rooms=[], curios=[])
for d in T:
    A = runpy.run_path(f"art/{d['id']}.py")
    for n, v in A['R'].items(): rows['rooms'].append((d['id'], n, v if isinstance(v, str) else v[0]))
    for n, v in A['C'].items(): rows['curios'].append((d['id'], n, v[0]))
import os; M = {}
for kind, R in rows.items():
    K = [collections.Counter(tok(r[2])) for r in R]; df = collections.Counter(w for k in K for w in k); N = len(R)
    V = []
    for k in K:
        v = {w: c * math.log(N / df[w]) for w, c in k.items()}; n = math.sqrt(sum(x * x for x in v.values())) or 1; V.append({w: x / n for w, x in v.items()})
    inv = collections.defaultdict(list); P = []
    for i, v in enumerate(V):
        S = collections.Counter()
        for w, x in v.items():
            for j, y in inv[w]: S[j] += x * y
            inv[w].append((i, x))
        P += [(s, i, j) for j, s in S.items() if s > .42]
    P.sort(reverse=True); print(f'\n== {kind}: {N}; pairs over .42: {len(P)}, over .5: {sum(p[0]>.5 for p in P)}, over .6: {sum(p[0]>.6 for p in P)}; same place: {sum(R[i][0]==R[j][0] for _,i,j in P)}')
    json.dump([[round(s, 2), R[i], R[j]] for s, i, j in P], open(f'raw/logs/same-{kind}.json', 'w'), ensure_ascii=False)
    print('most common words, share of rows:', ', '.join(f'{w} {100*c/N:.1f}%' for w, c in df.most_common(45)))
    op = collections.Counter(' '.join(re.findall(r"[a-z']+", r[2].lower())[:3]) for r in R); print('openings:', op.most_common(10))
    for s, i, j in P[:22]: print(f'{s:.2f} {R[i][0]}|{R[i][1]}: {R[i][2][:170]}\n     {R[j][0]}|{R[j][1]}: {R[j][2][:170]}')
