"""the pilot page of table 4, whole factions -> /mnt/work/airaider-splash/pages/enemy2-three/p: four drawn enemies each, then all 96 texts"""
import json, os, sys
from PIL import Image
import webp_open   # a finished picture may be WebP only
H = os.path.dirname(os.path.abspath(__file__)); W = '/mnt/work/airaider-splash/pages/enemy2-three'; O = W + '/p'; os.makedirs(O, exist_ok=True); J = lambda f: json.load(open(f'{H}/../{f}')); T = ['devils', 'ensorcelled-thralls', 'eldritch', 'mermen']; D = []
OUT = [f'/mnt/work/airaider-splash/pages/enemy2{r}/out' for r in ('-three', '-splash', '-sheets', '-poses', '-four', '-again', '-kinds', '-types', '-dead', '')]; KEEP = '/mnt/work/airaider-enemies-v6/splash'
def splash(k): return next((f for f in [f'{KEEP}/{k}.png', f'{KEEP}/{k}.webp'] + [f'{o}/splash-{k}.png' for o in OUT] if os.path.exists(f)), None)
def pic(i, n, k):
    f = splash(k); o = f'{O}/{i}-{n:02}.webp'
    if f and not (os.path.exists(o) and os.path.getmtime(o) > os.path.getmtime(f)): Image.open(f).convert('RGB').save(o, quality=82, method=4)
    return n if f else -1
C = {x['id']: x for x in J('pilot-three/table/concept.json')}; ART = {x['id']: x for x in J('pilot-three/table/art.json')}; SP = {x['id']: x for x in J('pilot-three/table/splash.json')}
for i in T:
    c = J(f'table/{i}.json'); y = {x['id']: x for x in J(f'sprite/{i}.json')}; a = {x['id']: x for x in J(f'art/{i}.json')}; s = {k: sum(x['sex'] == k for x in c) for k in ('man', 'woman', 'monster')}; dr = []
    for x in c:
        k = f"{i}-{x['id']}"
        if k in C and os.path.exists(f'{W}/out/sheet-{k}.png'):
            for q in ('splash', 'sheet'): Image.open(f'{W}/out/{q}-{k}.png').convert('RGB').save(f'{O}/{q}-{k}.webp', quality=90, method=4)
            dr.append({'k': k, 'id': x['id'], 'who': x['who'], 'pose': SP[k]['pose'], 'kind': ', '.join(filter(None, [x['people'], x['sex']])), 'idea': y[x['id']], 'art': ART[k]})
    D.append({'id': i, 'name': next(z['name'] for z in json.load(open(H + '/../../../docs/design/enemy-concepts-data.json'))['types'] if z['id'] == i), 'n': s, 'drawn': dr, 'rows': [{'s': pic(i, n, f"{i}-{x['id']}") if i != 'mermen' else -1, 'id': x['id'], 'who': x['who'], 'idea': y[x['id']], 'art': a[x['id']]} for n, x in enumerate(c)]})
open(O + '/index.html', 'w').write(open(H + '/three.html').read().replace('/*DATA*/', json.dumps(D, ensure_ascii=False).replace('</', '<\\/'))); print([len(x['drawn']) for x in D], sum(os.path.getsize(f'{O}/{f}') for f in os.listdir(O)) >> 20, 'MB'); print('without a splash', [x['id'] for d in D for x in d['rows'] if x['s'] < 0])
