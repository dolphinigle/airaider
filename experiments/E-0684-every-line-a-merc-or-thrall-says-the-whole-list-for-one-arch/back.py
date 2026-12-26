"""Free filling of gaps: lines refused only because eight voices shared the idea come back where a moment is short. python3 back.py TAG [cap]"""
import sys, collections; tag = sys.argv[1]; cap = int(sys.argv[2]) if len(sys.argv) > 2 else 14
import write as W, lines as L
r = W.Run(tag); K = {v: L.keys(v) for v in L.SPEAK}
def short():
    g = collections.Counter()
    for v in K:
        c = collections.Counter(x['k'] for x in r.rows[v])
        for k in K[v]: g[k.split('/')[0]] += max(0, L.wants(k) - c[k])
    return sum(g.values()), dict(g)
print('short', short()); r.back(K, cap); print('short', short())
