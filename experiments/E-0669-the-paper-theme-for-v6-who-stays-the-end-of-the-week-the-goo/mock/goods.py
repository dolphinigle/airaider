"""The full goods list on paper, and a small Prestige step on paper -> mock/play/{goods-data,goods-art,step-art}.js. v5's 122 goods by maker (E-0624 goods-v5.txt), who uses a good as a need (E-0667 items.json); the week's numbers are an example, made the same each time: change = made - used. Usage: goods.py"""
import base64, glob, io, json, os, random, re, numpy as np
from PIL import Image
from scipy import ndimage as nd
H = os.path.dirname(os.path.abspath(__file__)); X = os.path.dirname(os.path.dirname(H)); V = X + '/../v5/public/img/'; O = H + '/play/'; ART = {}
def put(k, im, q=86): b = io.BytesIO(); im.save(b, 'WEBP', quality=q, alpha_quality=85, method=4); ART[k] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
J = json.load(open(glob.glob(X + '/E-0667*/mock/items.json')[0])); use = {}
for k in ('needs', 'dreads'):
    for v in J[k].values():
        for i in v['items']:
            for g in i['goods']: use.setdefault(g.replace(' ', '-'), []).append(v['building'])
FILE = {'ore': 'iron-ore', 'buckles': 'belts-and-clasps', 'moonshine': 'spirits'}; R = random.Random(5); OUT = {'soap', 'beer'}; LOW = {'bread': 2, 'leather': 1, 'iron': 3, 'candles': 2}; G = []; slug = lambda s: s.strip().replace(' ', '-').replace("'", ''); LATE = {'Mage Tower', 'Scriptorium'}
for l in open(glob.glob(X + '/E-0624*/goods-v5.txt')[0]):
    if ':' not in l: continue
    b, gs = l.strip().split(':'); gs = [g.strip() for g in gs.split(',')]; L = []
    if b == 'Other': continue
    if b == 'Tailor': gs.append('winterwear')
    for n, g in enumerate(gs):
        s = slug(g); put('g-' + s, Image.open(f'{V}goods/{FILE.get(s, s)}.png').convert('RGBA').resize((104, 104), Image.LANCZOS)); lock = b in LATE or n >= max(2, round(len(gs) * .62)); us = sorted(set(use.get(FILE.get(s, s), []) + use.get(s, []))); made, used = 0, 0
        if not lock:
            made = R.choice([4, 6, 8, 9, 12, 14, 18, 24]); used = R.randint(max(1, made - 7), made + 3) if us or R.random() < .7 else 0; st = R.choice([7, 11, 16, 23, 31, 38, 46, 57, 64, 83, 112])
            if s in OUT: made, used, st = 3, 9, 0
            if s in LOW: made, used = 5, 5 + R.choice([6, 8]); st = (used - made) * LOW[s] - R.randint(0, 3)
            elif used > made and s not in OUT: st = max(st, (used - made) * 9)
        L.append(dict(id=s, n=g.capitalize(), lock=lock, **({} if lock else dict(st=st, made=made, used=used, by=us or ['Workshop']))))
    G.append(dict(b=b, late=b in LATE, L=L))
for b in {g['b'] for g in G} | {u for g in G for x in g['L'] if not x['lock'] for u in x['by']}:
    f = f"{V}buildings/{b.lower().replace(' ', '').replace(chr(39), '')}-t3.jpg"
    if os.path.exists(f): put('b-' + slug(b), Image.open(f).convert('RGB').resize((150, 150), Image.LANCZOS))
    else: print('no picture', b)
a = np.asarray(Image.open(H + '/../raw/pics/dr-goods.png').convert('L')).astype(float); s = np.clip((232 - a) / 190, 0, 1); L, m = nd.label(s > .25, np.ones((3, 3))); size = nd.sum(s > .25, L, range(1, m + 1)); Q = np.random.RandomState(7); own = np.r_[0, Q.randint(0, 3, m)]; N = np.stack([nd.gaussian_filter(Q.randn(*[-(-v // 8) for v in s.shape]), 7) for _ in range(3)]); N = np.kron((N / N.std((1, 2), keepdims=True)).argmax(0), np.ones((8, 8), int))[:s.shape[0], :s.shape[1]]; q = nd.distance_transform_edt(L == 0, return_distances=False, return_indices=True); L = L[q[0], q[1]]; w = np.where(np.r_[0, size][L] > 2500, N, own[L])
for c in range(3): i = Image.new('RGBA', (1100, 1100), 'black'); i.putalpha(Image.fromarray((s * (w == c) * 255).astype('u1')).resize((1100, 1100), Image.LANCZOS)); put(f'd{c + 1}', i, 60)
put('fort', Image.open(X + '/../docs/img/concept-art/screens/fort-1-busy.jpg').convert('RGB').resize((1920, 1080), Image.LANCZOS), 84)
open(O + 'goods-art.js', 'w').write('window.ART = ' + json.dumps(ART, indent=0) + ';\n'); open(O + 'goods-data.js', 'w').write('window.GOODS = ' + json.dumps(G, ensure_ascii=False) + ';\n'); print(sum(len(g['L']) for g in G), 'goods,', sum(x['lock'] for g in G for x in g['L']), 'locked', os.path.getsize(O + 'goods-art.js') // 1000, 'KB')
P = glob.glob(X + '/E-0662*/mock/play')[0] + '/'; st = {f: 'data:image/webp;base64,' + base64.b64encode(open(P + 'art/' + f, 'rb').read()).decode() for f in ('fort.webp', 'it-men.webp', 'box-2.webp', 'it-potion.webp')}
h = open(P + 'step.html').read(); u = open(P + 'ui.js').read(); c = open(P + 'ui.css').read()
for f, d in st.items(): h = h.replace(f'art/{f}', d); u = u.replace(f'art/{f}', d)
u = u.replace('src="art/${PIC(c)}.webp"', 'src="${PICS[PIC(c)]}"').replace("const $ = (q", "const PICS = " + json.dumps({k[:-5]: v for k, v in st.items() if k in ('box-2.webp', 'it-potion.webp')}) + ";\nconst $ = (q", 1)
h = h.replace('href="ui.css">', 'href="step-ui.css"><link rel="stylesheet" href="paper-step.css">').replace('src="ui.js"></script>', 'src="step-ui.js"></script>')
# a sheet for each of the 20 Prestige tiers (draw.py TIER; 10, 13 and 14 were the first three, b, a and c)
import sys; sys.path.insert(0, H + '/..'); sys.argv = ['x']; from draw import TIER; os.chdir(H)
L = open(P + 'ladder.js').read(); STEPS = json.loads(L[L.index('STEPS=') + 6:L.rindex(']') + 1]); SH = []; mp, tier, by = 5, 1, {}
for x in STEPS:
    tier = x['tier'] or tier; mp += x['mp']
    if not x['tier']: by.setdefault(tier, []).append((x['at'], mp, x['mp']))
for n, t in enumerate(TIER, 1):
    f = f'{H}/../raw/pics/dr-step-{t[1] if len(t) == 2 else f"{n:02}"}.png'; b = io.BytesIO(); Image.open(f).convert('RGB').resize((1040, 1040), Image.LANCZOS).save(b, 'WEBP', quality=84, method=5); at, m, d = next((q for q in by.get(n, []) if q[2]), None) or by.get(n, [(1000, 40, 0)])[0]; SH.append(dict(n=t[0], at=at, mp=m, d=d, src='data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()))
open(O + 'step-art.js', 'w').write('window.SHEETS = ' + json.dumps(SH, indent=0) + ';\n')
j = h.index('const L = {'); h = h[:j].replace('<script src="step-ui.js"></script>', '<script src="step-art.js"></script><script src="step-ui.js"></script>') + open(H + '/step-main.js').read() + '</script></body></html>'
open(O + 'step.html', 'w').write(h); open(O + 'step-ui.js', 'w').write(u); open(O + 'step-ui.css', 'w').write(c); print([(x['n'], x['at'], x['mp']) for x in SH], os.path.getsize(O + 'step-art.js') // 1000, 'KB')
