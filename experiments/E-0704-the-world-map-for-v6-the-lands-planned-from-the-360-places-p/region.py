"""region.py <kingdom> <name>: one kingdom's own picture (round 9): the plan raw/plan/<name>.png (1672 x 941) and the text prompts/<name>.txt. All its landmarks at their real places; the neighbours' ground runs on to the edges with nothing on it, so that pieces can be joined along the borders. Sprite style (styles.py)."""
import json, sys, numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as nd
from areas import *
from whole import GC, GROUND, TOWN
from styles import ST
KIN, NAMEP = sys.argv[1:3]; OW, OH = 1672, 941
w = json.load(open('raw/plan/world.json')); z = np.load('raw/plan/world.npz'); Hc, Wc = z['area'].shape; rng = np.random.default_rng(4)
# the words where looks.txt is not enough for a painter
WORD = {215: 'a whole stone castle turned upside down: its wide flat foundation is on top against the sky, its walls and windows hang below it, its cone tower roofs point DOWN and their tips stand on the grass', 285: 'one giant fallen trunk lying on its side, as long as a town, rows of lit windows, doors and stairs carved in its bark', 213: 'a silver lake with four white swans and a round marble dance floor on the water', 288: 'three white unicorns in flowers between huge oaks', 282: 'a huge open cave mouth in a black cliff, thin black towers and purple lamps inside', 281: 'a green valley inside a ring of small snowy peaks, slim white houses and waterfalls', 286: 'round wooden houses high in the trees, joined by rope bridges', 287: 'a palace grown out of living trees, its tall towers made of woven branches and leaves, the largest thing in the city'}
NEAR = dict(jarldom='snow and dark firs', frost='snowy peaks', dead='grey dead fields', throne='black volcanic rock', white='white chalk hills', empire='bamboo and rice fields', gears='green hills', lakes='green lake country', jarltown='snow and dark firs', gilded='black volcanic rock', imperial='rice fields')
OWNG = dict(elves='deep forest of giant leafy trees, their crowns packed close, small paths and glades between them', fairy='bright mossy wood with pale birches, red mushrooms and little clearings', meadows='soft meadows full of coloured flowers, reeds and small round lakes', dark='dark tangled forest of crooked black and purple trees, thorns and low mist')
GC['meadows'] = '#d3e27c'; GROUND = [('#d3e27c', 'pale yellow-green', '', '')] + GROUND   # apart from the mossy wood, close up
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)); idx = [i for i, l in enumerate(LANDS) if l['owner'] == KIN]; mine = np.isin(z['area'], idx)
ys, xs = np.nonzero(mine); x0, x1, y0, y1 = xs.min() / 4, xs.max() / 4, ys.min() / 4, ys.max() / 4; W = max(x1 - x0 + 2.4, (y1 - y0 + 2.4) * OW / OH); K = OW / W; H = OH / K
x0 = min(max((x0 + x1) / 2 - W / 2, 0), 160 - W); y0 = min(max((y0 + y1) / 2 - H / 2, 0), 90 - H); X = lambda x: (x - x0) * K; Y = lambda y: (y - y0) * K
def wob(s, a, seed): g = nd.zoom(nd.gaussian_filter(np.random.default_rng(seed).standard_normal((OH // 8 + 2, OW // 8 + 2)), s), 8, order=1)[:OH, :OW]; return g / g.std() * a
yy, xx = np.mgrid[0:OH, 0:OW]; sx = np.clip(((xx + wob(3, 6, 1) + wob(1, 2.5, 2)) / K + x0) * 4, 0, Wc - 1).astype(int); sy = np.clip(((yy + wob(3, 6, 3) + wob(1, 2.5, 4)) / K + y0) * 4, 0, Hc - 1).astype(int)
area = z['area'][sy, sx]; lakes = z['lakes'][sy, sx]; g = area >= 0; im = np.zeros((OH, OW, 3), 'uint8'); im[:] = rgb('#2c5a8c')
sm = lambda m: nd.gaussian_filter(m.astype(float), 2.2)
keys = [i for i in np.unique(area) if i >= 0]; full = np.array(keys)[np.stack([sm(area == i) for i in keys]).argmax(0)]; gs = sm(g | lakes) > .5
col = lambda i: rgb('#d9c9a4' if LANDS[i]['key'] in CITY and LANDS[i]['owner'] == KIN else GC.get(LANDS[i]['key']) or GC[dict(jarltown='jarldom', gilded='throne', imperial='empire', plague='dead', treecity='elves', nightcity='night', royal='kingdom', siege='war', hell='ash', canal='empire', bazaarcity='bazaar', masters='thralls', slimetown='marsh', harbourcity='isles')[LANDS[i]['key']]])
for i in keys: im[(full == i) & gs] = col(i)
im[sm(lakes) > .5] = rgb('#8cc6ee'); im[nd.binary_dilation(gs, iterations=2) & ~gs] = (30, 26, 24)
im = Image.fromarray(im); d = ImageDraw.Draw(im); F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s)
for r, q in [(r, .25) for r in w['streams']] + [(r, .5) for r in w['rivers']]: d.line([(X(x), Y(y)) for x, y in r], fill=rgb('#3d8fd0'), width=int(q * K), joint='curve')
P = [p for i in idx for p in LANDS[i]['places'] if p in FL.MARK]; at = {p: (X(w['spots'][str(p)][0]), Y(w['spots'][str(p)][1]), R[p] * K) for p in P}; free = lambda x, y, m: all(np.hypot(x - a, y - b) > r + m for a, b, r in at.values())
for r in w['ridges']:
    last = (-99, -99)
    for x, y in r:
        x, y = X(x), Y(y)
        if 0 <= x < OW and 0 <= y < OH and np.hypot(x - last[0], y - last[1]) > 40 and free(x, y, 14) and gs[int(y), int(x)]: d.polygon([(x, y - 34), (x - 26, y + 18), (x + 26, y + 18)], fill='#8d898c', outline='black'); last = (x, y)
city = []
for i in idx:
    k = LANDS[i]['key']
    if k not in CITY: continue
    ys, xs = np.nonzero(nd.binary_erosion(full == i, iterations=12)); done = []
    for q in rng.permutation(len(xs)):
        x, y = int(xs[q]), int(ys[q])
        if all(abs(x - a) > 24 or abs(y - b) > 22 for a, b in done) and free(x, y, 6): done.append((x, y))
    for x, y in sorted(done, key=lambda p: p[1]): d.rectangle([x - 9, y - 2, x + 9, y + 9], fill='#fff4d8', outline='black'); d.polygon([(x - 13, y), (x, y - 14), (x + 13, y)], fill='#5f8a3c', outline='black')
    city.append((k, xs.mean(), ys.min()))
for x, y, r in at.values(): d.ellipse([x - r, y - r, x + r, y + r], fill='#fff6d8', outline='black', width=4)
def put(x, y, t, s, fill):
    f = F(s); L = ['']
    for q in t.split():
        if L[-1] and len(L[-1] + q) > 9: L.append(q)
        else: L[-1] = (L[-1] + ' ' + q).strip()
    for i, q in enumerate(L): tw = d.textlength(q, font=f); d.text((min(max(x - tw / 2, 3), OW - tw - 3), y - (s + 2) * len(L) / 2 + i * (s + 2)), q, font=f, fill=fill, stroke_width=2, stroke_fill='white')
for p, (x, y, r) in at.items(): put(x, y, FL.MARK[p].upper(), 15, 'black')
for k, x, y in city: put(x, y - 16, TOWN[k][0].replace(' ', '\u00a0'), 20, '#a00000')
im.save(f'raw/plan/{NAMEP}.png')
low = lambda s: s[0].lower() + s[1:].rstrip('.')
near = sorted({LANDS[i]['key'] for i in keys} - {LANDS[i]['key'] for i in idx}); C = {c[0]: c[1] for c in GROUND}; cn = {k: C[GC[k]] for k in GC}
own = '\n'.join(f'- {cn[LANDS[i]["key"]][0].upper() + cn[LANDS[i]["key"]][1:]}: {OWNG[LANDS[i]["key"]]}.' for i in idx if LANDS[i]['key'] not in CITY)
BASE = dict(jarltown='jarldom', gilded='throne', imperial='empire', plague='dead', nightcity='night', royal='kingdom', siege='war', hell='ash', canal='empire', bazaarcity='bazaar', masters='thralls', slimetown='marsh', harbourcity='isles'); nb = {}; [nb.setdefault(NEAR[k], cn[BASE.get(k, k)]) for k in near]; o, st = ST['sprite']
rows = sorted(P, key=lambda p: (int(at[p][1] / OH * 3), at[p][0])); part = lambda p: ('top', 'middle', 'bottom')[min(2, int(at[p][1] / OH * 3))] + ' ' + ('left', 'centre', 'right')[min(2, int(at[p][0] / OW * 3))]
marks = '\n'.join(f'- {FL.MARK[p].upper()} ({part(p)}): {WORD.get(p) or low(LOOK[p])}.' for p in rows)
KT = dict(woods='the Elven Woods, a country of enchanted forests, flower meadows and small lakes on a northern sea')
open(f'prompts/{NAMEP}.txt', 'w').write(f"""RESULT
One region of a fantasy world map, seen close, {o}, 16:9 landscape, 1672 x 941 pixels, filling the picture edge to edge: {KT[KIN]}. It is one tile of the finished, beautiful map of a fantasy game: rich, full of small detail everywhere, every landmark known at first glance.

THE ATTACHED PICTURE: THE PLAN
Keep its coast, lands, lakes, rivers and rows of peaks in the same place, shape and size. Its flat colours say what the ground is:
{own}
- Dark blue: open sea with small waves. Light blue: lakes and rivers. Grey triangles: rows of mountains.
Along the edges of the picture lie parts of the neighbouring countries, plain ground only: {'; '.join(f'{c}, {t}' for t, c in nb.items())}.
Neighbouring lands flow into each other like real country, yet each is told apart at a glance by its colour and its trees.

THE CITY
{chr(10).join(f'The patch of small roofs named {TOWN[k][0]}: {TOWN[k][1]}. A whole city filling its patch, many houses packed close.' for k, _, _ in city)}

THE {len(P)} LANDMARKS
On the plan each is a cream disc with its name. Draw the landmark in place of its disc and at its disc's full size: one bold simple shape seen from the side, known by its outline alone, with its own ground round it.
{marks}

THE STYLE
{st}

THE GROUND BETWEEN
Every part is covered in small detail: single tree crowns, bushes, flowers, stones, paths, streams with little bridges. It stays smaller and quieter than the landmarks, and has no other buildings or creatures.

NOT IN THE PICTURE
Words, letters, numbers, labels, discs, border lines, grid, compass, scroll, frame, panels.
""")
t = open(f'prompts/{NAMEP}.txt').read(); print(t); print(len(t.split()), 'words; box', round(x0, 2), round(y0, 2), round(W, 2), round(H, 2), 'px a unit', round(K, 1), 'landmark widths', sorted({round(2 * r) for *_, r in at.values()}), near)
json.dump(dict(box=[x0, y0, W, H], at={p: [round(v) for v in a] for p, a in at.items()}), open(f'raw/plan/{NAMEP}.json', 'w'))
