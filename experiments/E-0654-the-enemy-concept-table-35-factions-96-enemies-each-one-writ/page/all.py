"""the page of point 2378's splashes, one of each faction and archetype -> pages/enemy2-one/p: a sheet of 4 across a faction (one file each, cut up by CSS) and a sample of 24"""
import json, os, random
from concurrent.futures import ProcessPoolExecutor as PP
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); W = '/mnt/work/airaider-splash/pages/enemy2-one'; O = W + '/p'; os.makedirs(O, exist_ok=True)
C = json.load(open(H + '/../pilot-one/table/concept.json')); S = {x['id']: x for x in json.load(open(H + '/../pilot-one/table/splash.json'))}; G = {}
slug = lambda s: s.lower().replace(' ', '-'); f = lambda x: f"{W}/out/splash-{x['id']}.png"; Z = {'normal': 0, 'elite': 1, 'boss': 2}
for x in sorted(C, key=lambda x: (x['faction'], x['archetype'])):
    if os.path.exists(f(x)): G.setdefault(x['faction'], []).append(x)
def sheet(a):
    n, X, c, s = a; o = f'{O}/{n}.webp'
    if os.path.exists(o) and n != 'sample' and all(os.path.getmtime(f(x)) < os.path.getmtime(o) for x in X): return
    m = Image.new('RGB', (c * s, -(-len(X) // c) * s))
    for i, x in enumerate(X): m.paste(Image.open(f(x)).convert('RGB').resize((s, s), Image.LANCZOS), (i % c * s, i // c * s))
    m.save(o, quality=84, method=4)
if __name__ == '__main__':
    r = random.Random(7); P = [x for v in G.values() for x in r.sample(v, 1)]; r.shuffle(P); P = P[:24]; J = [('sample', P, 6, 640)] + [(slug(k), v, 4, 1024) for k, v in G.items()]
    with PP(3) as e: list(e.map(sheet, J))
    row = lambda x: {'n': x['archetype'] + ', ' + x['rank'], 'who': x['who'], 'p': S[x['id']]['pose'], 'at': S[x['id']]['place'], 'id': x['id']}
    D = [{'id': n, 'name': 'Sample' if n == 'sample' else X[0]['faction'], 'c': c, 'r': -(-len(X) // c), 'rows': [{**row(x), **({'f': x['faction']} if n == 'sample' else {})} for x in X]} for n, X, c, s in J]
    A = [x for v in G.values() for x in v if os.path.exists(f"{W}/out/sheet-{x['id']}.png")]   # the sprite sheets, a file each
    for x in A:
        a, o = f"{W}/out/sheet-{x['id']}.png", f"{O}/sheet-{x['id']}.webp"
        if not os.path.exists(o) or os.path.getmtime(o) < os.path.getmtime(a): Image.open(a).convert('RGB').save(o, quality=92, method=4)
    if A: D.insert(0, {'id': 'sheets', 'name': 'Sprite sheets', 'sheets': 1, 'c': 1, 'r': 1, 'rows': [{**row(x), 'f': x['faction']} for x in A]})
    open(O + '/index.html', 'w').write(open(H + '/all.html').read().replace('/*DATA*/', json.dumps(D, ensure_ascii=False).replace('</', '<\\/')).replace('/*N*/', str(sum(map(len, G.values()))))); print(sum(map(len, G.values())), 'pictures,', len(G), 'factions,', sum(os.path.getsize(f'{O}/{x}') for x in os.listdir(O)) >> 20, 'MB')
