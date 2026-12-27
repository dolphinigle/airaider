"""E-0676: every curio's marks in one file for v6 -> points.json: {place: {curio: {"sheet": <sheet id>-<1|2>, "before": {ground, sources, hits}, "after": {ground, sources}}}}, a curio a line; fractions of the cut picture (raw/cuts/<sheet>a|b.png)"""
import json, os, points as P, set1 as S
O = {}; miss = []
for q in S.PK:
    for i, n in {**S.first(q), **S.rest(q)}.items():
        if '-r' in i: continue
        for k, m in enumerate(n.split(' + '), 1):
            c = f'{i}-{k}'; f = [f'raw/cuts/{c}{z}.points.json' for z in 'ab']
            if not all(map(os.path.exists, f)): miss.append(c); continue
            a, b = (json.load(open(x)) for x in f); O.setdefault(S.LOC[q], {})[m] = dict(sheet=c, before={t: a[t] for t in ('ground', 'sources', 'hits')}, after={t: b[t] for t in ('ground', 'sources')})
open('points.json', 'w').write('{\n' + ',\n'.join(f'{json.dumps(l)}: {{\n' + ',\n'.join(f'{json.dumps(m, ensure_ascii=False)}: {json.dumps(v, separators=(",", ":"))}' for m, v in C.items()) + '\n}' for l, C in O.items()) + '\n}\n'); json.load(open('points.json')); print(len(O), 'places', sum(map(len, O.values())), 'curios, missing', miss, os.path.getsize('points.json') >> 10, 'KB')
