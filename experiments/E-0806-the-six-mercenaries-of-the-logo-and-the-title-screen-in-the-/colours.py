"""The smallest change of shade that keeps a person's three colours 36 from every scheme of their table and 31 from the same job in the other races (unit-art.md section 2, rule 9). Writes pilot/lines.json."""
import sys, glob, json, importlib.util, random, re; X = lambda n: glob.glob(f'../E-0{n}-*')[0]
sys.argv = ['x', 'none', 'orc-man']; sp = importlib.util.spec_from_file_location('ut', X(564) + '/unit_table.py'); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); P = m.P
L = json.load(open('pilot/lines.json')); random.seed(1); hx = lambda c: '#%02x%02x%02x' % tuple(c)
for i, l in L.items():
    t, r = i.split('/'); pal = [[c.rsplit(' ', 1)[0].strip(), c.rsplit(' ', 1)[1]] for c in l['colours'].split(',')]; g = r.rsplit('-', 1)[0]; G = t.split('-')[1]
    A = [y['palette'] for f in glob.glob(f'{X(564)}/tables/{t}/rows/*.json') for y in json.load(open(f)) if y['kind'] == 'merc']; B = [y['palette'] for f in glob.glob(f'{X(564)}/tables/*-{G}/rows/{g}.json') for y in json.load(open(f))]
    A += [[[c.rsplit(' ', 1)[0], c.rsplit(' ', 1)[1]] for c in z['colours'].split(', ')] for j, z in L.items() if j != i and j.split('/')[0] == t]
    ok = lambda p: min(P.dist(p, a) for a in A) >= 36 and min(P.dist(p, b) for b in B) >= 31
    rgb = [[int(h[k:k + 2], 16) for k in (1, 3, 5)] for _, h in pal]; best = None
    for s in range(0, 46, 3):
        for _ in range(400 if s else 1):
            c = [[max(0, min(255, v + random.randint(-s, s))) for v in q] for q in rgb]; p = [[n, hx(q)] for (n, _), q in zip(pal, c)]
            if ok(p): best = p; break
        if best: break
    assert best, i; l['colours'] = ', '.join(f'{n} {h}' for n, h in best); print(i, s, l['colours'])
json.dump(L, open('pilot/lines.json', 'w'), indent=1, ensure_ascii=False)
