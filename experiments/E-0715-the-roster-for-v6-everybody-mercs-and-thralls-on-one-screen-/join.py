"""The accepted parts joined by code (repainting fixed one thing and lost another): rows from free-1b (traits in one column), the card's facts from free-1, the real splash whole at its true shape with the name on the mock's dark see-through band; strip colours and two of Thessa's trait pictures put right.
python3 join.py -> raw/pics/joined.png"""
import json, os; import numpy as np; from PIL import Image, ImageDraw, ImageFilter, ImageFont
os.chdir(os.path.dirname(os.path.abspath(__file__))); I = 'raw/page/i/'; O = lambda f: Image.open(f).convert('RGB'); P = lambda k: Image.open(f'{I}{k}.webp').convert('RGBA')
s = open('raw/page/data.js').read(); D = json.loads(s[s.index('{'):s.rindex('}') + 1]); T = max(D['U'], key=lambda u: u['lv']); one, rows = O('raw/pics/free-1.png'), O('raw/pics/free-1b.png')
im = rows.copy(); im.paste(one.crop((1132, 41, 1672, 941)), (1132, 41)); rng = np.random.default_rng(5)
def fit(k, w, h): m = P(k); m = m.crop(m.getbbox()); m.thumbnail((w, h), Image.LANCZOS); return m
def heal(b, k=0):   # a clean ground over b from the colours on its rim
    x0, y0, x1, y1 = b; a = np.asarray(im.crop((x0 - 2, y0 - 2, x1 + 2, y1 + 2))).astype(float); h, w = y1 - y0, x1 - x0
    lite = lambda v: np.where((v.mean(1) < np.median(v.mean(1)) - 14)[:, None], np.median(v, 0), v); sm = lambda v: np.stack([np.convolve(np.pad(v[:, i], 6, 'edge'), np.ones(13) / 13, 'valid') for i in range(3)], 1)
    t, u, l, r = (sm(lite(v)) for v in (a[:2].mean(0), a[-2:].mean(0), a[:, :2].mean(1), a[:, -2:].mean(1))); t, u, l, r = t[2:-2], u[2:-2], l[2:-2], r[2:-2]; y, x = np.mgrid[0:h, 0:w]; dt, du, dl, dr = (1 / (v + 1.)[..., None] for v in (y, h - 1 - y, x, w - 1 - x))
    c = (t[None] * dt + u[None] * du + l[:, None] * dl + r[:, None] * dr) / (dt + du + dl + dr) + rng.normal(0, 1.4, (h, w, 1)); im.paste(Image.fromarray(c.clip(0, 255).astype('uint8')), (x0, y0))
def ink(b, lim=9):   # takes only what is drawn in b away and leaves its paper: no rectangle to see
    A = np.asarray(im.crop(b)).astype(float); v = A.reshape(-1, 3); m = v.mean(1); c = np.median(v[m >= np.percentile(m, 65)], 0); k = np.clip((np.abs(A - c).max(2) - lim) / 8, 0, 1); k = np.asarray(Image.fromarray((k * 255).astype('uint8')).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1))).astype(float)[..., None] / 255
    im.paste(Image.fromarray((A * (1 - k) + (c + rng.normal(0, 1.2, k.shape)) * k).clip(0, 255).astype('uint8')), b[:2]); return Image.fromarray(k[..., 0].__mul__(255).astype('uint8')), Image.fromarray(A.astype('uint8'))
def put(k, b, w, h): ink(b); m = fit(k, w, h); im.paste(m, ((b[0] + b[2] - m.width) // 2, (b[1] + b[3] - m.height) // 2), m)
def star(q, cx, cy, r, e=1): q.polygon([(cx + np.sin(k * np.pi / 5) * (r if k % 2 == 0 else r * .45), cy - np.cos(k * np.pi / 5) * (r if k % 2 == 0 else r * .45)) for k in range(10)], '#f5b921', '#5e3503', e)
def F(n, w): f = ImageFont.truetype('raw/ref/mw.ttf', n); f.set_variation_by_axes([w]); return f
L = 4
# 1. the strips: row 2 blue -> green, row 8 the same chain, 9 and 10 the blue laurel of free-1c
hsv = lambda b: np.asarray(im.crop(b).convert('HSV')).astype(int); med = lambda a: [np.median(a[..., i][a[..., 1] > 90]) for i in range(3)]
G, b2 = med(hsv((17, 303, 47, 376))), (17, 218, 47, 295); a = hsv(b2); m0 = med(a); on = (np.abs(a[..., 0] - m0[0]) < 28) & (a[..., 1] > 45); a[..., 0] = np.where(on, G[0] + (a[..., 0] - m0[0]) // 3, a[..., 0])
for i in (1, 2): a[..., i] = np.where(on, a[..., i] * G[i] / m0[i], a[..., i])
z = Image.fromarray(a.clip(0, 255).astype('uint8'), 'HSV').convert('RGB'); im.paste(z, b2[:2]); im.paste(z.resize((30, 66), Image.LANCZOS), (17, 693))
c = O('raw/pics/free-1c.png')
for b in ((16, 766, 47, 837), (16, 844, 47, 917)): im.paste(c.crop(b), b[:2])
# 2. Wrathful and Natural weapons: the game's own pictures, in the row and on the card
for b, k in (((1014, 135, 1043, 164), 'tr-wrathful'), ((1015, 168, 1046, 202), 'tr-natural-weapons'), ((1453, 779, 1479, 806), 'tr-wrathful'), ((1382, 815, 1414, 839), 'tr-natural-weapons')): put(k, b, 27, 27)
# 3. the skill tiles: one line of stars each, under the number
ST = [((1163, 1239), (1203, 706, 1234, 722), (1172, 750, 1232, 764)), ((1243, 1311), (1281, 706, 1305, 722), (1266, 750, 1293, 764)), ((1315, 1378), (1351, 707, 1373, 723), (1334, 750, 1361, 764)), ((1382, 1443), (1416, 707, 1439, 723), (1402, 750, 1428, 764)), ((1446, 1511), (1482, 706, 1505, 723), (1466, 750, 1492, 764)), ((1514, 1580), (1554, 706, 1576, 723), (1537, 750, 1565, 764)), ((1583, 1646), (1614, 706, 1639, 723), (1603, 750, 1631, 764))]
for (x0, x1), b, u in ST:
    ink(b); ink(u); i = (x0 + 5, 697, b[0], 731); k, A = ink(i); q = np.asarray(k).max(0) > 90; xs = np.flatnonzero(q); w = (x0 + x1) // 2 - (i[0] + (xs[0] + xs[-1]) // 2); im.paste(A, (i[0] + w, i[1]), k)   # and the picture to the middle
o = Image.new('RGBA', (1672 * L, 20 * L)); q = ImageDraw.Draw(o)
for (x0, x1), z in zip([t[0] for t in ST], T['sk']):
    for i in range(int(z[1])): star(q, ((x0 + x1) / 2 + (i - (z[1] - 1) / 2) * 13) * L, 9 * L, 7 * L, 3)
o = o.resize((1672, 20), Image.LANCZOS); im.paste(o, (0, 748), o)
# 4. the card's upper part: clean paper and frame, a carved strip as wide as in the mock, the splash whole and 3:4
X0, Y0, X1, Y1 = 1145, 49, 1655, 642; g = one.crop((1230, 41, 1580, 49)).resize((527, 8), Image.LANCZOS); pc = np.median(np.asarray(one.crop((1660 - 60, 648, 1634, 690))).reshape(-1, 3), 0); print('paper', pc)
gr = np.asarray(O(I + 'ground.webp').resize((1672, 941), Image.LANCZOS).crop((X0, Y0, X1, 710))).astype(float); gr = Image.fromarray((gr - gr.mean((0, 1)) + pc).clip(0, 255).astype('uint8'))
im.paste(gr.crop((0, 0, X1 - X0, Y1 - Y0)), (X0, Y0))
F1 = np.asarray(one).astype(float); q = F1[648:686, 1631:1639].reshape(-1, 3); q = np.median(q[q.mean(1) > 215], 0); pp = np.repeat(q[None, None], 706 - Y1, 0)   # the facts' paper, and its two divider lines
for v in (644, 645, 688, 689): pp[v - Y1, 0] = np.median(F1[v, 1604:1628], 0)
for x0, x1, v0, v1, inner in ((1145, 1170, 642, 692, -1), (1145, 1161, 692, 706, -1), (1627, 1655, 642, 648, 1), (1633, 1655, 648, 692, 1), (1648, 1655, 692, 706, 1)):
    n = x1 - x0; c = np.repeat(pp[v0 - Y1:v1 - Y1], n, 1) + rng.normal(0, 1.3, (v1 - v0, n, 1)); k = np.clip((np.arange(n)[::inner] + 1) / 4, 0, 1)[None, :, None]; im.paste(Image.fromarray((c * k + np.asarray(im.crop((x0, v0, x1, v1))) * (1 - k)).clip(0, 255).astype('uint8')), (x0, v0))
for x0, x1 in ((1135, 1145), (1655, 1662)):
    e = one.crop((x0, 380, x1, 620))
    for y in range(41, 706, 240): im.paste(e.crop((0, 0, x1 - x0, min(240, 706 - y))), (x0, y))
im.paste(g, (1135, 41))
sw = 44; st = P('ws-merc-legendary').convert('RGB'); st = st.resize((sw, 148), Image.LANCZOS)
for i in range(4): im.paste((st if i % 2 == 0 else st.transpose(Image.FLIP_TOP_BOTTOM)).crop((0, 0, sw, min(148, Y1 - 5 - Y0 - i * 148))), (X0, Y0 + i * 148))
d = ImageDraw.Draw(im); d.rectangle((X0 + sw, Y0, X0 + sw + 1, Y1 - 6), '#3a270f')
H = 580; W = H * 3 // 4; x = X0 + sw + 2 + (X1 - X0 - sw - 2 - W) // 2; y0 = Y0 + 6
a = np.asarray(O(f"{I}s{T['i']}.webp").resize((W, H), Image.LANCZOS)).astype(float); h = 190; t = np.zeros(H); y = np.arange(h) / h; t[-h:] = np.interp(y, [0, .5, 1], [0, .70, .88]); a = a * (1 - t[:, None, None]) + np.array([27, 17, 11]) * t[:, None, None]; d.rectangle((x - 2, y0 - 2, x + W + 1, y0 + H + 1), '#3a270f'); im.paste(Image.fromarray(a.astype('uint8')), (x, y0))
o = Image.new('RGBA', (W * L, H * L)); q = ImageDraw.Draw(o); cr = '#fff6e0'; B0 = H - 116   # drawn at four times the size, then made small: smooth edges
q.ellipse((14 * L, (B0 + 24) * L, 76 * L, (B0 + 86) * L), '#1b110b', '#d9a441', 4 * L); q.text((45 * L, (B0 + 54) * L), str(T['lv']), cr, F(31 * L, 800), 'mm'); tx = 90; q.text((tx * L, (B0 + 24) * L), T['n'], cr, F(33 * L, 800), 'lm'); nx = tx * L + q.textlength(T['n'], F(33 * L, 800)) + 12 * L
for i in range(int(T['r'])): star(q, nx + (12 + i * 25) * L, (B0 + 23) * L, 12.5 * L, L)
def sign(k, px, cy, s=30): q.ellipse((px * L, (cy - s / 2) * L, (px + s) * L, (cy + s / 2) * L), '#fbf0d8', '#2f2015', L); m = P(k); m = m.crop(m.getbbox()); v = (s - 6) * L / max(m.size); m = m.resize((round(m.width * v), round(m.height * v)), Image.LANCZOS); o.alpha_composite(m, (int((px + s / 2) * L - m.width / 2), int(cy * L - m.height / 2)))
sign('ra-' + T['race'], tx, B0 + 58); sign('ra-' + T['g'], tx + 34, B0 + 58); q.text(((tx + 72) * L, (B0 + 58) * L), f"{T['race'].title()} {T['g']}", cr, F(20 * L, 700), 'lm')
sign('b-' + T['job'].lower().replace(' ', '-'), tx + 34, B0 + 92); q.text(((tx + 72) * L, (B0 + 92) * L), T['job'], cr, F(20 * L, 700), 'lm')
r = 21; cx, cy = W - r - 10, r + 10; q.ellipse(((cx - r) * L, (cy - r) * L, (cx + r) * L, (cy + r) * L), '#1b110bd9', '#d9b56a', 2 * L)
for s_ in (1, -1): q.line(((cx - 8) * L, (cy - 8 * s_) * L, (cx + 8) * L, (cy + 8 * s_) * L), '#f7e3b4', 3 * L)
o = o.resize((W, H), Image.LANCZOS); im.paste(o, (x, y0), o); im.save('raw/pics/joined.png'); print(im.size, 'splash', W, H)
