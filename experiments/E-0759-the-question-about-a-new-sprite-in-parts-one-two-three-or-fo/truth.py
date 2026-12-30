"""Effects and hit spots against what the picture's text ordered (E-0738's table columns: "needs effects", "works on or strikes"): python3 -B truth.py"""
from measure import *
al = lambda v: v if isinstance(v, list) else [v] if v else []
def ans(u, k, a, n): return {c['cell']: c for c in json.load(open(f'{H}/raw/ans/{u}-{k}-{a}-{n}.json'))['answer']['cells']}
if __name__ != "__main__": whole = lambda: []
R = collections.defaultdict(lambda: collections.Counter()); X = []
for u in whole():
    T = fields(u)['cells']
    for k, g in enumerate(read.G):
        for n in (1, 2):
            for a in ASK:
                C = ans(u, k, a, n)
                for c in g:
                    t = T.get(c) or {}
                    if a in ('all', 'life'):
                        w = [str(x).lower() for x in al(t.get('effects')) if str(x).lower() not in ('', 'none', 'nothing')]; got = [str(e.get('kind')).lower() for e in C[c].get('effects') or []]
                        R[a]['ordered'] += len(w); R[a]['ordered and marked'] += sum(any(x.split(' (')[0] in q or q in x for q in got) for x in w); R[a]['marked'] += len(got); R[a]['marked, not ordered'] += sum(not any(x.split(' (')[0] in q or q in x for x in w) for q in got)
                        if a == 'life' and n == 1: X.append((u, c, w, got, [str(e.get('kind')) for e in ans(u, k, 'all', 1)[c].get('effects') or []]))
                    if a in ('all', 'bodyhands', 'hands') and k < 2:
                        s = bool(al(t.get('struck'))) and c in ('work', 'work-b'); q = C[c].get('contact'); q = isinstance(q, dict) and isinstance(q.get('at'), list)
                        R[a]['work pictures with something struck'] += s; R[a]['its spot marked'] += s and q; R[a]['spot marked elsewhere'] += (not s) and q
for a, r in R.items(): print(a, dict(r))
for x in X:
    if x[2] or x[3] or x[4]: print(*x)
