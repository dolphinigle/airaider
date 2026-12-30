"""One prompt against the same words in two and in three: python3 -B measure.py -> raw/measure.json and a table.
Every read is judged against what the OTHER reads of all ways agree on (the middle of the others), and against its own second read."""
from run import *; import numpy as np, collections
M = H + '/raw/merged'; os.makedirs(M, exist_ok=True); WAY = {'one': ['all'], 'two': ['bodyhands', 'life'], 'three': ['body', 'hands', 'life']}
def merge(u, k, w, n):
    R = [json.load(open(f'{H}/raw/ans/{u}-{k}-{a}-{n}.json')) for a in WAY[w]]; out = dict(R[0]); top = {}; C = {}
    for r in R:
        assert r['at'] == R[0]['at']
        for q, v in r['answer'].items():
            if q != 'cells': top[q] = v
        for c in r['answer']['cells']: C.setdefault(c.get('cell'), {}).update(c)
    out['answer'] = {'cells': list(C.values()), **top}; out['meta'] = dict(usd=sum(r['meta']['usd'] or 0 for r in R), s=max(r['meta']['s'] for r in R), out=sum(r['meta']['out'] for r in R)); json.dump(out, open(f'{M}/{u}-{k}-{w}{n}.json', 'w')); return out['meta']
def whole(): return [u for u in U if all(os.path.exists(f'{H}/raw/ans/{u}-{k}-{a}-{n}.json') for k in range(3) for a in ASK for n in (1, 2))]
if __name__ == '__main__':
    read.RAW = M; P = whole(); print(len(P), 'people'); D = {}; meta = collections.defaultdict(list); S = {w: collections.defaultdict(list) for w in WAY}
    for u in P:
        fr = load(u)[0]
        for w in WAY:
            for n in (1, 2): meta[w] += [merge(u, k, w, n) for k in range(3)]; D[u, w, n] = json.loads(json.dumps(read.build(u, f'-{w}{n}', fr), default=float))
    K = [(w, n) for w in WAY for n in (1, 2)]; far = lambda a, b, h: float(np.hypot(a[0] - b[0], a[1] - b[1])) / h
    it = lambda f, s: next((i for i in f['items'] if i['slot'] == s and i.get('shape') in F.END), None); end = lambda i: i and i.get(F.END[i['shape']])
    for u in P:
        fr = load(u)[0]
        for c in NM:
            fs = {q: D[(u, *q)]['frames'].get(c) for q in K}
            if not all(fs.values()): continue
            h = max(fr[c]['im'].size); W = [w for w, _ in K]
            def place(kind, get):
                V = {q: get(f) for q, f in fs.items()}
                for q in K:
                    o = [V[z] for z in K if z[0] != q[0] and V[z]]      # the four reads of the other two ways
                    if len(o) >= 3:
                        S[q[0]][kind + ' found'].append(bool(V[q]))
                        if V[q]: S[q[0]][kind + ' off'].append(far(V[q], np.median(o, axis=0), h))
                    elif len(o) <= 1 and V[q]: S[q[0]][kind + ' alone'].append(1)
                for w in WAY:
                    a, b = V[w, 1], V[w, 2]
                    if a and b: S[w][kind + ' twice'].append(far(a, b, h))
                    if a or b: S[w][kind + ' in both'].append(bool(a and b))
            for p in ('crown', 'head', 'mouth', 'neck', 'chest', 'waist', 'shoulderL', 'shoulderR', 'footL', 'footR'): place('body', lambda f: f['points'].get(p))
            for p in ('handL', 'handR'): place('hands', lambda f: f['points'].get(p))
            for s in ('main', 'off'): place('held end', lambda f: end(it(f, s)))
            place('contact', lambda f: (f.get('contact') or {}).get('at'))
            ks = {q: {e['kind'] for e in f['effects']} for q, f in fs.items()}
            for q in K:
                o = collections.Counter(k for z in K if z[0] != q[0] for k in ks[z])
                S[q[0]]['effects found'] += [k in ks[q] for k, v in o.items() if v >= 3]; S[q[0]]['effects alone'] += [1 for k in ks[q] if o[k] == 0]
            for w in WAY:
                a, b = ks[w, 1], ks[w, 2]; S[w]['effects in both'] += [k in a and k in b for k in a | b]
    R = {}
    for w in WAY:
        r = R[w] = {k: dict(n=len(v), mean=round(float(np.mean(v)), 3), **({'median': round(float(np.median(v)), 3), 'over a tenth': round(float(np.mean(np.array(v) > .1)), 3)} if k.endswith(('off', 'twice')) else {})) for k, v in sorted(S[w].items())}
        m = meta[w]; r['cost'] = dict(calls=len(m) * len(WAY[w]), usd_person=round(sum(x['usd'] for x in m) / len(P) / 2, 4), seconds=round(float(np.median([x['s'] for x in m])), 1), out=round(sum(x['out'] for x in m) / len(P) / 2))
    json.dump(R, open(H + '/raw/measure.json', 'w'), indent=1)
    for k in R['one']: print(k.ljust(18), ' | '.join(json.dumps(R[w].get(k)) for w in WAY))
