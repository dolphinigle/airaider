"""What the reader failed, by reason and by voice: python3 fails.py TAG GROUP [--voices "a;b"] [--show N SEED]"""
import json, sys, collections, random
import lines as L
from write import RAW, A, opt, slug
d = RAW / A[1] / 'read'; G = A[2]; V = opt('--voices'); V = V.split(';') if V else L.SPEAK; c = collections.Counter(); ex = collections.defaultdict(list); pv = {}; n = 0; sx = collections.Counter()
for v in V:
    p = d / f'{slug(v)}.jsonl'; R = [r for r in map(json.loads, p.read_text().splitlines()) if r['k'].startswith(G + '/')] if p.exists() else []
    if not R: continue
    b = [r for r in R if r['fault']]; n += len(R); pv[v] = (len(b) / len(R), len(b), len(R), collections.Counter(r['fault'] for r in b).most_common(3))
    for r in b: c[r['fault']] += 1; sx[r['fault'], L.sex(r['k'])] += 1; ex[r['fault']].append(f"{v} | {L.sex(r['k'])} | {r['t']} | {r['why']}")
print(f"{n} read, {sum(c.values())} failed ({sum(c.values()) / n:.1%}):", ', '.join(f'{f} {m} ({m / n:.1%}; men {sx[f, "man"]}, women {sx[f, "woman"]})' for f, m in c.most_common()))
for v, (x, b, m, w) in sorted(pv.items(), key=lambda q: -q[1][0])[:10]: print(f'  {v}: {x:.1%} ({b} of {m}) ' + ', '.join(f'{f} {k}' for f, k in w))
if '--show' in A:
    i = A.index('--show'); random.seed(int(A[i + 2]))
    for f in ex: print('##', f, *random.sample(ex[f], min(int(A[i + 1]), len(ex[f]))), sep='\n   ')
