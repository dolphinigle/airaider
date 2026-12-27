"""The painter's plan of the WHOLE map (round 7) from raw/plan/: sheet.py -> plan-3.png, 1672 x 941. Land colours with natural edges, rivers, ridges, cities as grounds of small roofs, landmarks as named discs (round 2's way, 43 of 48 known). Round 2's: round2/sheet.py."""
import json, numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as nd
from whole import *
import sys
w = json.load(open('raw/plan/world.json')); z = np.load('raw/plan/world.npz'); OW, OH = 1672, 941; K = OW / 160; H, W = z['area'].shape
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)); rng = np.random.default_rng(3)
ROOF = dict(royal='#3f68b0', nightcity='#4a3a5c', plague='#7d7d74', jarltown='#5d7a3c', gilded='#e0a81c', hell='#c02418', canal='#a2502c', bazaarcity='#d9701c', masters='#c88ac8', slimetown='#5cb02c', siege='#d85a1c', imperial='#2c6e62', treecity='#d8e0b0', harbourcity='#3f9cc0')
def wob(s, a, seed): g = nd.zoom(nd.gaussian_filter(np.random.default_rng(seed).standard_normal((OH // 6 + 2, OW // 6 + 2)), s), 6, order=1)[:OH, :OW]; return g / g.std() * a
yy, xx = np.mgrid[0:OH, 0:OW]; sx = np.clip((xx + wob(2, 2, 1)) * W / OW, 0, W - 1).astype(int); sy = np.clip((yy + wob(2, 2, 2)) * H / OH, 0, H - 1).astype(int)
area = z['area'][sy, sx]; lakes = z['lakes'][sy, sx]; im = np.zeros((OH, OW, 3), 'uint8'); im[:] = rgb('#2c5a8c')
for i, l in enumerate(LANDS): im[area == i] = rgb('#d9c9a4' if l['key'] in CITY else GC[l['key']])
im[lakes] = rgb('#8cc6ee'); g = area >= 0; im[nd.binary_dilation(g, iterations=2) & ~g & ~lakes] = (30, 26, 24)
im = Image.fromarray(im); d = ImageDraw.Draw(im); F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s)
for r in w['streams']: d.line([(x * K, y * K) for x, y in r], fill=rgb('#3d8fd0'), width=3, joint='curve')
for r in w['rivers']: d.line([(x * K, y * K) for x, y in r], fill=rgb('#3d8fd0'), width=6, joint='curve')
at = {p: [v * K for v in w['spots'][str(p)]] for p in PICK}; free = lambda x, y, r: all(np.hypot(x - a, y - b) > r for a, b in at.values())
for r in w['ridges']:
    last = (-99, -99)
    for x, y in r:
        x, y = x * K, y * K
        if np.hypot(x - last[0], y - last[1]) > 17 and free(x, y, 34) and 0 <= y < OH and g[int(y), int(min(x, OW - 1))]: d.polygon([(x, y - 14), (x - 11, y + 8), (x + 11, y + 8)], fill='#8d898c', outline='black'); last = (x, y)
mid = {}
for i, l in enumerate(LANDS):
    if l['key'] not in CITY: continue
    ys, xs = np.nonzero(nd.binary_erosion(area == i, iterations=8)); mid[l['key']] = (xs.mean(), ys.mean()); c = rgb(ROOF[l['key']]); done = []
    for q in rng.permutation(len(xs)):
        x, y = xs[q], ys[q]
        if all(abs(x - a) > 12 or abs(y - b) > 11 for a, b in done) and free(x, y, 38): done.append((x, y))
    for x, y in sorted(done, key=lambda p: p[1]): x, y = int(x), int(y); d.rectangle([x - 5, y - 1, x + 5, y + 5], fill='#fff4d8', outline='black'); d.polygon([(x - 7, y), (x, y - 8), (x + 7, y)], fill=c, outline='black')
R0 = 30
for p, (x, y) in at.items(): d.ellipse([x - R0, y - R0, x + R0, y + R0], fill='#fff6d8', outline='black', width=3)
def put(x, y, t, s, fill, back='white'):
    f = F(s); ws = t.split(); L = [t]
    if len(ws) > 1 and len(t) > 9: m = min(range(1, len(ws)), key=lambda i: abs(len(' '.join(ws[:i])) - len(t) / 2)); L = [' '.join(ws[:m]), ' '.join(ws[m:])]
    for i, q in enumerate(L): tw = d.textlength(q, font=f); d.text((min(max(x - tw / 2, 3), OW - tw - 3), y - (s + 1) * len(L) / 2 + i * (s + 1)), q, font=f, fill=fill, stroke_width=2, stroke_fill=back)
for p, (x, y) in at.items(): put(x, y, PICK[p][0], 11, 'black')
for k, (x, y) in mid.items(): put(x, y, TOWN[k][0], 13, '#a00000')
im.save('raw/plan/plan-3.png')
A = [(PICK[p][0], *at[p]) for p in PICK] + [(TOWN[k][0], *v) for k, v in mid.items()]
print(len(PICK), 'landmarks', len(mid), 'cities; closer than 62 px:', [(a[0], b[0], round(float(np.hypot(a[1] - b[1], a[2] - b[2])))) for i, a in enumerate(A) for b in A[:i] if np.hypot(a[1] - b[1], a[2] - b[2]) < 62])
json.dump({k: [round(float(v) / K, 1) for v in m] for k, m in mid.items()}, open('raw/plan/mid.json', 'w'))
