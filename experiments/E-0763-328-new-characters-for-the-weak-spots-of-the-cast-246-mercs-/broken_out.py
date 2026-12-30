"""Everybody drawn as "Broken will" out of the cast (D-1103 point 4044, the designer: "just remove all the broken will images too"), the way of E-0710 late_out2.py. Runs once.
  python3 -B broken_out.py rows      36 finished thralls out of the tables (rows, splash lines, sprite lines; kept in broken-out.json), ADDED counts, and this experiment's three out of rows/, concepts/, tables/
  python3 -B broken_out.py files     their pictures out of the final splash folder to replaced/E-0763-out; only once folder 1's change to WebP (31 December, 05:00) is done"""
import json, glob, os, re, sys, collections; H = os.path.dirname(os.path.abspath(__file__)); X = lambda n: glob.glob(f'{H}/../E-0{n}-*')[0]; J = lambda f: json.load(open(f)); OUT = H + '/broken-out.json'
def put(f, q, raw): open(f, 'w').write(json.dumps(q, indent=1 if raw.startswith(('[\n ', '{\n ')) else 0 if '\n' in raw[:3] else None, ensure_ascii=False) + ('\n' if raw.endswith('\n') else ''))
def cut(F, k):
    for f in F:
        raw = open(f).read(); q = json.loads(raw)
        if isinstance(q, dict):
            if k in q: x = q.pop(k); put(f, q, raw); return x
        else:
            x = [y for y in q if y.get('id') == k]
            if x: assert len(x) == 1, (f, k); q.remove(x[0]); put(f, q, raw); return x[0]
    raise SystemExit(f'not found: {k} in {F[:2]}')
def combat(i):   # a combat thrall's lines: every file of E-0707 sprites/art, the later over the earlier, then mend.json
    x = {}
    for f in sorted(glob.glob(X(707) + '/sprites/art/*.json')) + [X(707) + '/sprites/mend.json']:
        if i in (J(f) if f.endswith('mend.json') else [y['id'] for y in J(f)]): x.update(cut([f], i))
    assert x.get('attack') or x.get('windup'), i; return x
def rows():
    assert not os.path.exists(OUT), 'done already'; K = {}; C = collections.Counter()
    for n in (564, 707):
        for f in sorted(glob.glob(X(n) + '/tables/*/rows/*.json')):
            t = f.split('/')[-3]
            for x in [x for x in J(f) if x.get('disposition') == 'Broken will']:
                i = x['id']; S = [f"{X(707)}/splash/tables/{t}.json"] if n == 707 else glob.glob(X(619) + '/batches/*.json') if t == 'wolfkin-man' else glob.glob(f'{X(620)}/{t}-thrall/batches/*.json')
                K[f'{t}/{i}'] = {'from': n, 'person': cut([f], i), 'splash': cut(S, i), 'sprites': cut([f'{X(646)}/table/{t}.json'], i) if n == 564 else combat(f'{t}/{i}')}
                if n == 564: C[t, x['group']] += 1
    for t in ('catkin-woman', 'dragonkin-woman', 'southerner-woman'):
        for i in [i for i, x in J(f'{H}/rows/{t}.json').items() if x.get('disposition') == 'Broken will']: K[f'{t}/{i}'] = {'from': 763, 'person': cut([f'{H}/rows/{t}.json'], i), 'splash': cut([f'{H}/concepts/{t}.json'], i), 'line': cut([f'{H}/tables/{t}.json'], i)}
    json.dump(K, open(OUT, 'w'), indent=1, ensure_ascii=False); f = X(564) + '/unit_table.py'; s = open(f).read(); m = re.search(r'^ADDED = (\{.*?\})', s, re.M); A = eval(m[1])
    for k, v in C.items(): A[k] = A.get(k, 0) - v
    A = {k: v for k, v in A.items() if v}; open(f, 'w').write(s[:m.start(1)] + repr(A) + s[m.end(1):]); print(len(K), 'out', C)
def files():
    assert os.path.exists('/mnt/work/airaider/airaider-data/splash-webp/exit'), 'the change to WebP is not done yet'
    V = '/mnt/work/airaider/airaider-splash-v6/'; raw = open(V + 'merged.json').read(); M = json.loads(raw); c = 0; K = J(OUT)
    for o in [o for o in K if K[o]['from'] != 763]:
        for d in ('pics', 'keyed', 'prompts'):
            for a in glob.glob(f'{V}{d}/{o}.*'): b = a.replace(V, V + 'replaced/E-0763-out/'); assert not os.path.exists(b), b; os.makedirs(os.path.dirname(b), exist_ok=True); os.rename(a, b); c += 1
        K[o]['merged'] = M.pop(o, None)
    put(V + 'merged.json', M, raw); json.dump(K, open(OUT, 'w'), indent=1, ensure_ascii=False); print(c, 'files moved')
if __name__ == '__main__': {'rows': rows, 'files': files}[sys.argv[1]]()
