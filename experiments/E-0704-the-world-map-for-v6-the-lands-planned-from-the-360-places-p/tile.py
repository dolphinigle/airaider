"""tile.py <kingdom> <name> <blank map>: one kingdom's own picture, second way (round 13, point 3155): the plan says what stands where, the blank world map (blank.py) only where the regions lie. A great city's ground is grown until it holds ALL its places, and the landmarks round it make room. From region.py."""
import json, sys, numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as nd
from areas import *
from whole import TOWN
from styles import ST
KIN, NAMEP = sys.argv[1:3]; WHOLE = sys.argv[3] if len(sys.argv) > 3 else None   # the whole map's painting this region is taken from: its crop is the second picture
OW, OH = 1672, 941
w = json.load(open('raw/plan/world.json')); z = np.load('raw/plan/world.npz'); Hc, Wc = z['area'].shape; rng = np.random.default_rng(4)
from kin import G, BASE, KT, WORD
from sheet_roof import ROOF
GC = {k: v[0] for k, v in G.items()}
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)); idx = [i for i, l in enumerate(LANDS) if l['owner'] == KIN]; mine = np.isin(z['area'], idx)
q = json.load(open('raw/plan/design.json'))['kings'][KIN]['b']; ys, xs = np.nonzero(mine); x0, x1, y0, y1 = min(q[0], xs.min() / 4), max(q[2], xs.max() / 4), min(q[1], ys.min() / 4), max(q[3], ys.max() / 4); W = max(x1 - x0 + 2.4, (y1 - y0 + 2.4) * OW / OH); K = OW / W; H = OH / K
x0 = min(max((x0 + x1) / 2 - W / 2, 0), 160 - W); y0 = min(max((y0 + y1) / 2 - H / 2, 0), 90 - H); X = lambda x: (x - x0) * K; Y = lambda y: (y - y0) * K
for p, q in {'kingdom': [(114, 35)], 'empire': [(275, 276)]}.get(KIN, []): w['spots'][str(p)], w['spots'][str(q)] = w['spots'][str(q)], w['spots'][str(p)]   # changed places: the burning books beside the burning quarter
# the masters' city is the slavers' capital, and the boat town the floating half of the island city (point 3160): the market and the prison are seen too; spots in px of this picture
if KIN == 'isles':
    INCITY[167] = 'masters'; FL.MARK.update({166: 'Slave market', 167: 'Prison castle'})
    for p, x, y, c in ((166, 622, 362, 1.95), (167, 452, 345, 1.95), (326, 728, 800, 2.5)): w['spots'][str(p)] = [x / K + x0, y / K + y0]; R[p] = c
    ROOF['masters'] = '#4a2a5e'; TOWN['masters'] = ("SLAVERS' CITY", "the grim rich capital of the slave trade: black stone houses with steep dark violet roofs and barred windows, gold trim, high black walls with watchtowers, chains hung between the towers")
def wob(s, a, seed): g = nd.zoom(nd.gaussian_filter(np.random.default_rng(seed).standard_normal((OH // 8 + 2, OW // 8 + 2)), s), 8, order=1)[:OH, :OW]; return g / g.std() * a
yy, xx = np.mgrid[0:OH, 0:OW]; sx = np.clip(((xx + wob(3, 6, 1) + wob(1, 2.5, 2)) / K + x0) * 4, 0, Wc - 1).astype(int); sy = np.clip(((yy + wob(3, 6, 3) + wob(1, 2.5, 4)) / K + y0) * 4, 0, Hc - 1).astype(int)
area = z['area'][sy, sx]; lakes = z['lakes'][sy, sx]; g = area >= 0; im = np.zeros((OH, OW, 3), 'uint8'); im[:] = rgb('#2c5a8c'); REACH = dict(royal=112); MERGE = dict(siege='royal', canal='imperial'); ORIG = dict(INCITY); INCITY = {p: MERGE.get(k, k) for p, k in INCITY.items()} | {p: 'royal' for p in (118, 117, 114, 35, 115)} | {67: 'nightcity', 358: 'plague', 155: 'plague', 308: 'jarltown', 47: 'hell', 258: 'bazaarcity', 79: 'masters'}   # the asylum (the designer), the five others Claude's; in the kingdom the white cathedral, the three under it down to the river, and the burned college too (point 3157); the besieged city is the burning part of the royal one (point 3157)
sm = lambda m: nd.gaussian_filter(m.astype(float), 2.2)
keys = [i for i in np.unique(area) if i >= 0]; full = np.array(keys)[np.stack([sm(area == i) for i in keys]).argmax(0)]; gs = sm(g | lakes) > .5
col = lambda i: rgb('#d9c9a4' if LANDS[i]['key'] in CITY and LANDS[i]['owner'] == KIN else GC[BASE.get(LANDS[i]['key'], LANDS[i]['key'])])
P = [p for i in idx for p in LANDS[i]['places'] if p in FL.MARK] + [p for p, o in SEA_OWNER.items() if o == KIN]; at = {p: (X(w['spots'][str(p)][0]), Y(w['spots'][str(p)][1]), R[p] * K) for p in P}; free = lambda x, y, m: all(np.hypot(x - a, y - b) > r + m for a, b, r in at.values())
# every city: a round ground reaching REACH px past each of its places, on its own kingdom's land; its neighbours' landmarks step aside to the nearest free ground
yy, xx = np.mgrid[0:OH, 0:OW]; kinland = np.isin(full, idx) & gs & ~(sm(lakes) > .5); full0 = full.copy(); coast = nd.distance_transform_edt(kinland); land = {p: i for i in idx for p in LANDS[i]['places']}; at0 = dict(at)
Q = 4; kl4 = kinland[::Q, ::Q]; y4, x4 = np.mgrid[0:OH:Q, 0:OW:Q]
def ground(k, reach, others):   # searched on a quarter-size copy
    m = np.zeros(kl4.shape, bool)
    for p in [p for p, q in INCITY.items() if q == k and p != 326]: a, b = w['spots'][str(p)]; m |= np.hypot(x4 - X(a), y4 - Y(b)) < reach * .8
    if k == 'imperial':   # two old cities joined: the ground runs on between their places
        c = [(X(a), Y(b)) for a, b in (w['spots'][str(p)] for p, q in INCITY.items() if q == k)]
        for i, (a, b) in enumerate(c):
            for e, f in c[:i]:
                if np.hypot(a - e, b - f) < 330:
                    for t in (.25, .5, .75): m |= np.hypot(x4 - a - t * (e - a), y4 - b - t * (f - b)) < reach * .7
    m = nd.gaussian_filter(m.astype(float), 22 / Q) > .42; m = np.pad(m, 24); m = nd.distance_transform_edt(~m) < 80 / Q; m = nd.distance_transform_edt(m) > 80 / Q; m = m[24:-24, 24:-24] & kl4
    for q in others: m &= ~nd.binary_dilation(q, iterations=10)
    return nd.binary_opening(m, iterations=2)
big = lambda m: (nd.gaussian_filter(np.kron(m, np.ones((Q, Q)))[:OH, :OW].astype(float), 4) > .5) & kinland
WANT = {2: 85, 3: 105, 4: 135, 5: 155}   # k px a city should cover, by its number of places; six and more: 185
def lay(share, say=False):
    cm = {}; at = dict(at0)
    for k in sorted({LANDS[i]['key'] for i in idx} & CITY - set(MERGE), key=lambda k: -sum(q == k for q in INCITY.values())):
        n = sum(q == k for q in INCITY.values())
        for reach in ([112] if k in REACH else range(80, 230, 10)):
            m = ground(k, reach, cm.values())
            if m.sum() * Q * Q >= WANT.get(n, 185) * 1000 * share: break
        cm[k] = m
    cm = {k: big(m) for k, m in cm.items()}; allc = np.zeros((OH, OW), bool); [allc.__ior__(m) for m in cm.values()]; far = nd.distance_transform_edt(~allc); worst = 0
    for p, t in at.items():
        if INCITY.get(p): at[p] = (t[0], t[1], max(t[2], 44))
    for p in sorted((p for p in at if p in land and p not in INCITY), key=lambda p: far[int(np.clip(at[p][1], 0, OH - 1)), int(np.clip(at[p][0], 0, OW - 1))]):
        x, y, r = at[p]
        if far[int(y), int(x)] >= r + 5: continue
        ok = (far > r + 6) & (coast > r * .8) & (xx > r) & (xx < OW - r) & (yy > r) & (yy < OH - r)
        for q, (a, b, s) in at.items():
            if q != p and q not in INCITY: ok &= np.hypot(xx - a, yy - b) > r + s + 3
        c = np.hypot(xx - x, yy - y) + 60 * (full0 != land[p]); c[~ok] = 1e9; j = np.unravel_index(c.argmin(), c.shape); worst = max(worst, c.min())
        if say: print('moved', FL.MARK[p], round(x), round(y), '->', j[1], j[0], 'cost', round(c.min()))
        at[p] = (float(j[1]), float(j[0]), r)
    return cm, at, worst
for share in (1, .85, .7, .55, .4):
    cmask, at_, worst = lay(share)
    if worst < 260: break
else: share = .7
cmask, at_, worst = lay(share, True); print('share', share, 'worst', round(worst)); at.clear(); at.update(at_)
assert worst < 1e9
for p, k in INCITY.items():
    if k in cmask and p in at and not cmask[k][int(at[p][1]), int(at[p][0])]: print('NOT ON ITS CITY', k, FL.MARK[p])
for k, m in cmask.items():
    for a in [k] + [q for q in MERGE if MERGE[q] == k]: i = [l['key'] for l in LANDS].index(a); full[full == i] = [l['key'] for l in LANDS].index(BASE[a])
    i = [l['key'] for l in LANDS].index(k); full[full == i] = [l['key'] for l in LANDS].index(BASE[k]); full[m] = i; print('ground', k, m.sum() // 1000, 'k px', [int(v) for v in (np.nonzero(m)[1].min(), np.nonzero(m)[0].min(), np.nonzero(m)[1].max(), np.nonzero(m)[0].max())])
for i in keys: im[(full == i) & gs] = col(i)
im[sm(lakes) > .5] = rgb('#8cc6ee'); im[nd.binary_dilation(gs, iterations=2) & ~gs] = (30, 26, 24)
for m in cmask.values(): im[nd.binary_dilation(m, iterations=3) & ~nd.binary_erosion(m, iterations=3)] = (90, 40, 30)
im = Image.fromarray(im); d = ImageDraw.Draw(im); F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s)
import relief; im = Image.fromarray(relief.lay(np.array(im), x0, y0, K)); d = ImageDraw.Draw(im)   # the mountains, a shaded terrain model
for r, q in [(r, .25) for r in w['streams']] + [(r, .5) for r in w['rivers']]: d.line([(X(x), Y(y)) for x, y in r], fill=rgb('#3d8fd0'), width=int(q * K), joint='curve')
city = []
for i in idx:
    k = LANDS[i]['key']
    if k not in cmask: continue
    ys, xs = np.nonzero(nd.binary_erosion(cmask[k], iterations=14)); done = []
    for q in rng.permutation(len(xs)):
        x, y = int(xs[q]), int(ys[q])
        if all(abs(x - a) > 24 or abs(y - b) > 22 for a, b in done) and free(x, y, 6): done.append((x, y))
    for x, y in sorted(done, key=lambda p: p[1]): d.rectangle([x - 9, y - 2, x + 9, y + 9], fill='#fff4d8', outline='black'); d.polygon([(x - 13, y), (x, y - 14), (x + 13, y)], fill=ROOF['siege'] if k == 'royal' and any(np.hypot(x - X(w['spots'][str(p)][0]), y - Y(w['spots'][str(p)][1])) < 105 for p in (182, 185, 186)) else ROOF[k] if k == 'royal' else ROOF[ORIG[min((p for p in ORIG if INCITY[p] == k), key=lambda p: np.hypot(x - X(w['spots'][str(p)][0]), y - Y(w['spots'][str(p)][1])))]], outline='black')
    city.append((k, xs.mean(), ys.min()))
for x, y, r in at.values(): d.ellipse([x - r, y - r, x + r, y + r], fill='#fff6d8', outline='black', width=4)
def put(x, y, t, s, fill):
    f = F(s); L = ['']
    for q in t.split():
        if L[-1] and len(L[-1] + q) > 9: L.append(q)
        else: L[-1] = (L[-1] + ' ' + q).strip()
    for i, q in enumerate(L): tw = d.textlength(q, font=f); d.text((min(max(x - tw / 2, 3), OW - tw - 3), y - (s + 2) * len(L) / 2 + i * (s + 2)), q, font=f, fill=fill, stroke_width=2, stroke_fill='white')
for p, (x, y, r) in at.items(): put(x, y, FL.MARK[p].upper(), 15, '#a00000' if INCITY.get(p) else 'black')
for k_, p, dy, t in (('royal', 186, 20, 'BURNING QUARTER'), ('imperial', 277, -68, 'UPPER CITY'), ('imperial', 253, 66, 'LOWER CITY')):
    if k_ in cmask: put(X(w['spots'][str(p)][0]), Y(w['spots'][str(p)][1]) + dy, t, 15, '#a00000')
for k, x, y in city: put(x, y - 16, TOWN[k][0].replace(' ', '\u00a0'), 20, '#a00000')
im.save(f'raw/plan/{NAMEP}.png')
low = lambda s: s[0].lower() + s[1:].rstrip('.')
near = sorted({LANDS[i]['key'] for i in keys} - {LANDS[i]['key'] for i in idx}); cap = lambda t: t[0].upper() + t[1:]; own = '\n'.join(f'- {cap(G[LANDS[i]["key"]][1])}: {G[LANDS[i]["key"]][2]}.' for i in idx if LANDS[i]['key'] not in CITY)
nb = {}; [nb.setdefault(BASE.get(k, k), G[BASE.get(k, k)]) for k in near if BASE.get(k, k) not in [LANDS[i]['key'] for i in idx]]; o, st = ST['sprite']
rows = sorted(P, key=lambda p: (int(at[p][1] / OH * 3), at[p][0])); part = lambda p: ('top', 'middle', 'bottom')[min(2, int(at[p][1] / OH * 3))] + ' ' + ('left', 'centre', 'right')[min(2, int(at[p][0] / OW * 3))]
marks = '\n'.join(f'- {FL.MARK[p].upper()} ({part(p)}): {WORD.get(p) or low(LOOK[p])}.' for p in rows)
c = Image.open(f'raw/pics/{WHOLE}.png').convert('RGB'); f = c.width / 160; c.crop((round(x0 * f), round(y0 * f), round((x0 + W) * f), round((y0 + H) * f))).resize((OW, OH), Image.LANCZOS).save(f'raw/plan/{NAMEP}-from.png')
own = '\n'.join(f'- {cap(G[LANDS[i]["key"]][1])}: {G[LANDS[i]["key"]][2]}.' for i in idx if LANDS[i]['key'] not in CITY)
line = lambda p: f'- {FL.MARK[p].upper()} ({part(p)}): {WORD.get(p) or low(LOOK[p])}.'; out = [p for p in rows if not INCITY.get(p)]
def sights(k): return '\n'.join(f'  - {FL.MARK[p].upper()}: {WORD.get(p) or low(LOOK[p])}.' for p in rows if INCITY.get(p) == k)
MORE = dict(royal='a sea of blue rooftops with narrow lanes and small squares between them. It is at war: the whole lower right part (red roofs on the plan, BURNING QUARTER) is under siege, its roofs in flames with smoke over them, barricades and cannons in its streets, while the rest of the city still stands bright and whole' + '. One wall runs round it, its lower part along the river, with a bridge gate',
 nightcity='a sea of steep dark roofs, narrow crooked lanes, lit windows, mist and bare trees', plague='street after street of empty grey houses, all shutters closed, no light anywhere, one high grey wall round houses and tombs alike; its upper quarter is a city of the dead, street after street of grey stone tombs', jarltown='the houses climb from the water up a snowy slope, wooden piers in front',
 gilded='rows upon rows of small houses, every one with a golden roof, on terraces of black rock', hell='rows upon rows of small black and red houses with iron spikes and glowing windows between the stairs', canal='row upon row of tall narrow houses, a net of canals with boats and arched bridges instead of streets', bazaarcity='flat-roofed sandstone houses, stairs and shaded lanes, stalls in every street, palms',
 masters='iron cages on wheels standing in the lanes, barred pens and counting houses at every corner, violet banners, one paved road coming up from the slave ships\' quay', slimetown='crooked old brick houses, bright green, pink and blue slime dripping from roofs and running in the gutters', imperial='it is one city in two parts, joined by wide stairs and red gates. The UPPER CITY, on the left and higher up: green tiled houses in square blocks round the palace, pink cherry trees in blossom everywhere, small gardens. The LOWER CITY, on the right by the coast (red-brown roofs on the plan): row upon row of tall narrow brick-red houses, a net of dark canals with boats and little arched bridges instead of streets, a busy port at the water. Between them lies the old quarter with its broken pagodas', treecity='no wall anywhere, the houses interwoven with the giant trees and thinning out into the forest, bridges, stairs and lanterns from crown to crown, more houses among the roots', harbourcity='white houses climbing from the water up to the palace, blue domes, stairs, quays and ships all round. The city goes on over the water: on its left side a floating half, moored straight to the island\'s quays')
WORD.update({326: 'the floating half of the island city: hundreds of boats and rafts roped together into streets, huts and colourful sails on them, wide wooden gangways running from it onto the island\'s quays with no open water between', 166: 'a wide paved square with a high round auction stage in its middle, rows of barred iron pens on every side, tall violet banners', 167: 'a grey prison castle with high bare walls and barred windows, a yard full of iron posts', 77: 'a grand dark mansion with tall mirror windows, a purple carpet running down its steps', 257: 'a stern courthouse of black stone at the top of broad steps, heavy chains hung between its pillars', 275: 'an old quarter of mossy brown brick pagodas of many storeys, some with their tops broken off, trees growing out of them, low houses crowding round their feet', 118: 'a huge plain white cathedral with tall clear windows, on a square of its own, houses round the square', 117: 'a dark brick fort whose walls form a big plus sign seen from above, a smoking chimney at each end, houses close round it', 114: 'a wide city square at the edge of the burning quarter with a burning mountain of books in its middle, tall white banners round it, a wooden chapel on wheels beside it', 35: 'a big white domed temple half built, covered in wooden scaffolding with a crane', 115: 'a great college of burned black towers with broken roofs, coloured sparks of magic flying out of them', 185: 'the outer city wall at the burning quarter, wooden siege towers and ladders standing against it from outside, a broken gate', 331: 'on a small green hill of its own inside the wall, one tall slim round tower twice as high as the houses, no door, one lit window near its pointed top, thick red roses climbing up its whole height', 335: 'one long row of very tall pale stone arches striding high over the roofs, clearly in ruins, with gaps where arches have fallen and jagged broken ends, small cottages under those that stand'})
towns = '\n'.join(f'- {TOWN[k][0]}: {TOWN[k][1]}; {MORE[k]}. Inside it, among the houses:\n{sights(k)}' for k, _, _ in city)
one = len(city) == 1
open(f'prompts/{NAMEP}.txt', 'w').write(f"""RESULT
One region of a fantasy world map, seen close, {o}, 16:9 landscape, 1672 x 941 pixels, filling the picture edge to edge: {KT[KIN]}. It is one tile of the finished, beautiful map of a fantasy game: rich, full of small detail everywhere, every landmark known at first glance.

FIRST PICTURE: THE PLAN, what stands where
The brown-ringed ground{' with little roofs is the great city' if len(city) == 1 else 's with little roofs are the great cities'}, the cream discs are the landmarks. Put each where the plan has it.

SECOND PICTURE: THE EMPTY LAND, where the regions lie
The same country before anybody built there, cut from the map of the whole world and enlarged, so it is coarse. Take from it the coast, the rivers, the lakes, the mountain ranges and where each kind of ground begins and ends, with their colours, so that this tile fits its neighbours. It fixes only these. You are free in everything else: paint it all anew, crisp and with many times more detail, and design each city and landmark as beautifully as you can.

THE GROUND, by its flat colour on the plan
{own}
- Dark blue: open sea with small waves. Light blue: lakes and rivers. Grey shaded relief: mountains, great joined massifs with a few giants among many lower shoulders, every mountain of another width, height and outline.
Along the edges lie parts of the neighbouring countries, plain wild ground only: {'; '.join(f'{v[1]}, {v[3]}' for v in nb.values())}.
Neighbouring lands flow into each other like real country, yet each is told apart at a glance by its colour and its trees.

{'THE GREAT CITY' if one else f'THE {len(city)} GREAT CITIES'}
{'It is by far the largest thing' if one else 'They are the largest things'} in the country. {'It' if one else 'Each'} fills its whole brown-ringed ground from edge to edge, with {'three hundred' if KIN == 'kingdom' else 'two hundred' if one else 'a hundred and fifty'} tiny houses and more packed wall to wall. Its own sights (red names) stand INSIDE the city, each in place of its disc and at its disc's full size, with houses packed round them, and rise above the roofs.
{towns}

THE {len(out)} LANDMARKS IN THE OPEN COUNTRY
Draw each in place of its disc and at its disc's full size: one bold simple shape seen from the side, known by its outline alone, with its own open ground round it.
{chr(10).join(line(p) for p in out)}

THE STYLE
{st}

THE GROUND BETWEEN
Every part, the neighbours' ground too, is covered in small detail: single trees and bushes, stones, plants, paths, streams with little bridges. It stays smaller and quieter than the landmarks, and has no other buildings or creatures.

NOT IN THE PICTURE
Words, letters, numbers, labels, discs, rings, border lines, grid, compass, scroll, frame, panels.
""")
t = open(f'prompts/{NAMEP}.txt').read(); print(t); print(len(t.split()), 'words')
json.dump(dict(box=[x0, y0, W, H], at={p: [round(v) for v in a] for p, a in at.items()}, city={k: [int(v) for v in (np.nonzero(m)[1].min(), np.nonzero(m)[0].min(), np.nonzero(m)[1].max(), np.nonzero(m)[0].max())] for k, m in cmask.items()}), open(f'raw/plan/{NAMEP}.json', 'w'))
