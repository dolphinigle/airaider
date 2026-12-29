"""the page of the drawn enemies -> /mnt/work/airaider-splash/pages/enemy2/p (run keep.py first); ONLY=1: a small page in p10 with just the enemies of pilot-sheets"""
import json, os, sys
from PIL import Image
import webp_open   # a finished picture may be WebP only
H = os.path.dirname(os.path.abspath(__file__)); O = '/mnt/work/airaider-splash/pages/enemy2/p'; PIC = '/mnt/work/airaider-enemies-v6'; os.makedirs(O, exist_ok=True); R = json.load(open(H + '/../drawn.json'))
NEW, NP = H + '/../pilot-poses/table/', '/mnt/work/airaider-splash/pages/enemy2-poses/out'   # the pilot of table 2: a splash, no sheet yet
if os.path.exists(NEW + 'concept.json'):
    s = {x['id']: x for x in json.load(open(NEW + 'splash.json'))}
    for x in json.load(open(NEW + 'concept.json')):
        if x['id'] not in R and os.path.exists(f"{NP}/splash-{x['id']}.png"): R[x['id']] = {'round': 'pilot-poses', 'concept': x, 'splash': s[x['id']], 'sprite': {}, 'art': {}}
T3, TP = H + '/../pilot-sheets/table/art.json', '/mnt/work/airaider-splash/pages/enemy2-sheets/out'   # ten of them with their sheets (the pilot of table 3)
for x in json.load(open(T3)) if os.path.exists(T3) else []:
    if R[x['id']]['round'] == 'pilot-poses' and os.path.exists(f"{TP}/sheet-{x['id']}.png"): R[x['id']]['art'] = {k: v for k, v in x.items() if k != 'id'}
new = lambda i: R[i]['round'] == 'pilot-poses'
N = H + '/numbers.json'; num = json.load(open(N)) if os.path.exists(N) else {}   # a picture keeps its file number
for i in R: num.setdefault(i, next(k for k in range(999) if k not in num.values()))
json.dump(num, open(N, 'w'), indent=1); TY = [t['name'] for t in json.load(open(H + '/../../../docs/design/enemy-concepts-data.json'))['types']]
IDEAS = {f'{f[:-5]}-{r["id"]}': r for f in os.listdir(H + '/../sprite') for r in json.load(open(f'{H}/../sprite/{f}'))}; idea = lambda i: {k: v for k, v in IDEAS.get(i, {}).items() if k != 'id'}   # table 3, for a splash without a sheet
FIRST = ['Slimes', 'Constructs', 'Demons', 'Devils']; fa = lambda i: R[i]['concept']['faction']; order = sorted(R, key=lambda i: (not new(i), not (new(i) and R[i]['art']), FIRST.index(fa(i)) if fa(i) in FIRST else 99, TY.index(fa(i)), R[i]['round'] != 'pilot-four', num[i]))
if os.environ.get('ONLY'): order = [i for i in order if new(i) and R[i]['art']]; O += '10'; os.makedirs(O, exist_ok=True)
D = []; strip = Image.new('RGB', (160 * len(order), 160))
for p, i in enumerate(order):
    j = num[i]
    for k, q in (('splash', 's'), ('sheet', 'a')):
        if k == 'sheet' and not R[i]['art']: continue
        m = Image.open((f'{NP}/splash-{i}.png' if k == 'splash' else f'{TP}/sheet-{i}.png') if new(i) else f'{PIC}/{k}/{i}.png').convert('RGB'); m.save(f'{O}/{q}{j}.webp', quality=90, method=4)
        if k == 'splash': strip.paste(m.resize((160, 160)), (160 * p, 0))
    x = R[i]; D.append(x['concept'] | {k: x['splash'][k] for k in ('pose', 'place')} | {'n': j, 'p': p, 'idea': x['sprite'] or idea(i), 'art': x['art']})
strip.save(O + '/t.webp', quality=82)
sys.path.insert(0, H + '/..'); import faction as F, collections; G = []; tot = 0
for i, d in F.D.items():
    R = F.J(f'{F.HERE}/table/{i}.json'); tot += len(R); s = collections.Counter(x['sex'] for x in R); p = collections.Counter(x['people'] for x in R if x['people'])
    who = ', '.join(f"{s[k]} {w if s[k] != 1 else w1}" for k, w, w1 in (('man', 'men', 'man'), ('woman', 'women', 'woman'), ('monster', 'monsters', 'monster')) if s[k]); top = ', '.join(f'{k} {v}' for k, v in p.most_common(4)) if len(p) > 1 else ''
    G.append(dict(name=d['name'], who=who + ('. Most common: ' + top if top else ''), out=[[v[0], v[1]] for v in F.J(f'{F.HERE}/draft/{i}.json')['drop'].values()]))
js = lambda o: json.dumps(o, ensure_ascii=False).replace('</', '<\\/')
T = open(H + '/template.html').read()
if os.environ.get('ONLY'):
    a, b = T.index('<p>The concept table'), T.index('<nav id'); T = T[:a] + '<p>Ten enemies with the sprite ideas of table 3, each turned into an art prompt and drawn as a sheet of seven sprites. Under each sheet: the idea on the left, the prompt made from it on the right.</p>\n' + T[b:]
    a, b = T.index('<section class="band" id="factions"'), T.index('<script type="application/json" id="d"'); T = T[:a] + T[b:]; T = T.replace(next(l for l in T.split('\n') if l.startswith("document.getElementById('f')")), ''); T = T.replace('<title>Enemy concepts', '<title>Enemy sprite pilot').replace('<h1>Enemy concepts', '<h1>Enemy sprite pilot').replace('repeat(13,', 'repeat(10,').replace('repeat(8,', 'repeat(5,')
    a = T.index('content="The enemy concept') + 9; T = T[:a] + 'Ten drawn enemies of a fantasy mercenary game, each with a splash picture, a sheet of seven battle sprites, and the texts they were drawn from. Also: enemy sprite sheets, bestiary samples.' + T[T.index('">', a):]
open(O + '/index.html', 'w').write(T.replace('/*DATA*/', js(D)).replace('/*FACT*/', js(G)).replace('/*N*/', f'{tot:,}').replace('/*C*/', str(len(D)))); print(len(D), tot, sorted(os.listdir(O)))
