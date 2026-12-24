"""the pilot's page -> /mnt/work/airaider-splash/pages/enemy2/p"""
import json, os, sys
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); W = '/mnt/work/airaider-splash/pages/enemy2'; O = W + '/p'; os.makedirs(O, exist_ok=True); T = lambda k: {x['id']: x for p in ('pilot', 'pilot-dead') for x in json.load(open(f'{H}/../{p}/table/{k}.json'))}; K, L, I, A = map(T, ('concept', 'splash', 'sprite', 'art')); D = []
order = sorted(K, key=lambda i: (['normal', 'elite', 'boss'].index(K[i]['rank']), list(K).index(i)))
old = [x['id'] for x in json.load(open(f'{H}/../pilot/table/concept.json'))]; dead = [x['id'] for x in json.load(open(f'{H}/../pilot-dead/table/concept.json'))]; order = [i for i in order if i in old] + [i for i in dead if i not in old]
strip = Image.new('RGB', (160 * len(order), 160)); Q = {'splash': 's', 'sheet': 'a'}
for j, i in enumerate(order):
    for k, q in Q.items():
        s = f"{W}{'-dead' if i in dead else ''}/out/{k}-{i}.png"
        if os.path.exists(s):
            m = Image.open(s).convert('RGB'); m.save(f'{O}/{q}{j}.webp', quality=90, method=4)
            if k == 'splash': strip.paste(m.resize((160, 160)), (160 * j, 0))
    b = i in old and i in dead
    if b: Image.open(f'{W}/out/splash-{i}.png').convert('RGB').save(f'{O}/o{j}.webp', quality=90, method=4)
    D.append(K[i] | {k: L[i][k] for k in ('pose', 'place')} | {'n': j, 'dead': i in dead, 'before': b, 'idea': I[i], 'art': A[i]})
D.sort(key=lambda x: dead.index(x['id']) if x['dead'] else 99); strip.save(O + '/t.webp', quality=82)
sys.path.insert(0, H + '/..'); import faction as F, collections; G = []; tot = 0
for i, d in F.D.items():
    R = F.J(f'{F.HERE}/table/{i}.json'); tot += len(R); s = collections.Counter(x['sex'] for x in R); p = collections.Counter(x['people'] for x in R if x['people'])
    who = ', '.join(f"{s[k]} {w if s[k] != 1 else w1}" for k, w, w1 in (('man', 'men', 'man'), ('woman', 'women', 'woman'), ('monster', 'monsters', 'monster')) if s[k]); top = ', '.join(f'{k} {v}' for k, v in p.most_common(4)) if len(p) > 1 else ''
    G.append(dict(name=d['name'], who=who + ('. Most common: ' + top if top else ''), out=[[v[0], v[1]] for v in F.J(f'{F.HERE}/draft/{i}.json')['drop'].values()]))
js = lambda o: json.dumps(o, ensure_ascii=False).replace('</', '<\\/')
open(O + '/index.html', 'w').write(open(H + '/template.html').read().replace('/*DATA*/', js(D)).replace('/*FACT*/', js(G)).replace('/*N*/', f'{tot:,}')); print(len(D), tot, sorted(os.listdir(O)))
