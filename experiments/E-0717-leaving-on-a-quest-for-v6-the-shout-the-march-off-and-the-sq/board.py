"""The third picture: the accepted quest board (2048 x 1152) with the real world map in its panel, the squad on the route, SENT on the notice. python3 board.py -> raw/pics/board.png
Boxes measured on screens/quest-1-selection.jpg; walkers and fort from raw/pics/walkers.png, the stamp from raw/pics/stamp.png, the "Call Back" button from raw/pics/map-1.png."""
import json, os, sys; import numpy as np; from scipy import ndimage; from PIL import Image, ImageDraw, ImageFilter, ImageChops
os.chdir(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, '../../v5/server/unitart'); from magenta_key import key_sheet
R = '../../docs/'; o = Image.open(R + 'img/concept-art/screens/quest-1-selection.jpg').convert('RGB'); B = o.copy(); P = {p['short']: p['point'] for p in json.load(open(R + 'design/world-map.json'))['places']}
# the other notices and the side notes step back
for x0, y0, x1, y1 in [(8, 80, 416, 645), (424, 80, 822, 645), (6, 660, 416, 1062), (424, 660, 822, 1062), (828, 676, 1244, 1064), (6, 1070, 624, 1152)]:
    c = B.crop((x0, y0, x1, y1)); g = c.convert('L').convert('RGB'); c = Image.blend(Image.blend(c, g, .25), Image.new('RGB', c.size, '#6b5540'), .2)
    m = Image.new('L', c.size, 0); ImageDraw.Draw(m).rectangle((5, 5, c.width - 6, c.height - 6), fill=255); B.paste(c, (x0, y0), m.filter(ImageFilter.GaussianBlur(4)))
# the land
W, H = 718, 424; X, Y, w = 75, 100, 420; S = W / w; at = lambda n: (1304 + (P[n][0] - X) * S, 693 + (P[n][1] - Y) * S)
land = Image.open(R + 'img/concept-art/world/world-map-full.webp').convert('RGB').crop([round(v * 2.5) for v in (X, Y, X + w, Y + H / S)]).resize((W, H), Image.LANCZOS)
poly = [(1320, 693), (2009, 693), (2014, 696), (2018, 699), (2021, 704), (2021, 1105), (2019, 1109), (2015, 1113), (2013, 1116), (1314, 1116), (1311, 1112), (1307, 1109), (1304, 1105), (1304, 702), (1308, 701), (1309, 699), (1311, 696), (1314, 694)]
land = Image.blend(Image.blend(land, land.convert('L').convert('RGB'), .28), Image.new('RGB', land.size, '#2c2a24'), .3)   # quieter than the squad on it
m = Image.new('L', B.size, 0); ImageDraw.Draw(m).polygon(poly, fill=255); L = B.copy(); L.paste(land, (1304, 693))
sh = Image.new('L', B.size, 0); ImageDraw.Draw(sh).polygon(poly, fill=255); sh = ImageChops.invert(sh).filter(ImageFilter.GaussianBlur(7)).point(lambda v: min(150, int(v * 1.1))); L.paste('#1c120a', (0, 0), sh); B.paste(L, (0, 0), m)
k = 4; ov = Image.new('RGBA', (W * k, H * k)); d = ImageDraw.Draw(ov); gl = Image.new('RGBA', ov.size); gd = ImageDraw.Draw(gl); q = lambda p: ((p[0] - 1304) * k, (p[1] - 693) * k)
T = [((1317, 708, 1449, 788), 'wolf den', '#52C52C'), ((1318, 801, 1448, 880), 'Bark longhouses', '#0880E0'), ((1316, 895, 1453, 975), 'river banks', '#F88A1C'), ((1316, 996, 1455, 1084), 'ancestor mound', '#EC4438'), ((1874, 706, 2010, 787), 'winter dens', '#FF9E10'), ((1884, 847, 2013, 926), 'Asylum with tentacles', '#7C30D8'), ((1866, 977, 2016, 1065), 'blood cellars', '#DC4840')]
home, goal = at('forest camp'), at('winter dens')
for b, n, c in T:
    p = at(n); a = (b[2] - 3 if b[0] < 1600 else b[0] + 3, (b[1] + b[3]) / 2); dim = n != 'winter dens'; r = 10
    gd.line([q(a), q(p)], fill=c, width=9 * k); d.line([q(a), q(p)], fill='#fff3d6' if not dim else '#e8dcc0', width=3 * k); u, v = q(p)
    gd.ellipse((u - 14 * k, v - 14 * k, u + 14 * k, v + 14 * k), fill=c); d.ellipse((u - r * k, v - r * k, u + r * k, v + r * k), fill='#fff6df'); d.ellipse((u - 7 * k, v - 7 * k, u + 7 * k, v + 7 * k), fill=c)
N = 13
for i in range(1, N): u, v = q((home[0] + (goal[0] - home[0]) * i / N, home[1] + (goal[1] - home[1]) * i / N)); d.ellipse((u - 6.5 * k, v - 6.5 * k, u + 6.5 * k, v + 6.5 * k), fill='#4a2408'); gd.ellipse((u - 9 * k, v - 9 * k, u + 9 * k, v + 9 * k), fill='#FF9A10'); d.ellipse((u - 5 * k, v - 5 * k, u + 5 * k, v + 5 * k), fill='#FFE68A')
gl = gl.filter(ImageFilter.GaussianBlur(3 * k)); gl.alpha_composite(ov); gl = gl.resize((W, H), Image.LANCZOS); B.paste(gl, (1304, 693), gl)
# the picture tags, back from the accepted board
for b, *_ in T: e = [b[0] - 1, b[1] - 1, b[2] + 1, b[3] + 1]; t = Image.new('L', ((e[2] - e[0]) * 4, (e[3] - e[1]) * 4), 0); ImageDraw.Draw(t).rounded_rectangle((4, 4, t.width - 5, t.height - 5), 64, fill=255); B.paste(o.crop(e), e[:2], t.resize((e[2] - e[0], e[3] - e[1]), Image.LANCZOS))
# fort and walkers
a = key_sheet(np.array(Image.open('raw/pics/walkers.png').convert('RGB')))[0]; lb, n = ndimage.label(ndimage.binary_dilation(a[..., 3] > 30, iterations=6)); bx = sorted([s for s in ndimage.find_objects(lb) if (s[0].stop - s[0].start) > 200], key=lambda s: s[1].start); print(len(bx), 'figures')
F = [Image.fromarray(a[s]).crop(Image.fromarray(a[s]).getbbox()) for s in bx]
def put(im, x, y, h):   # feet at x, y
    im = im.resize((round(im.width * h / im.height), h), Image.LANCZOS); sd = Image.new('RGBA', B.size); ImageDraw.Draw(sd).ellipse((x - im.width * .32, y - 6, x + im.width * .32, y + 5), fill=(20, 12, 6, 190)); sd = sd.filter(ImageFilter.GaussianBlur(2)); B.paste(sd, (0, 0), sd); B.paste(im, (round(x - im.width / 2), round(y - im.height)), im)
put(F[3], home[0], home[1] + 26, 78)
for im, t in ((F[2], .80), (F[1], .565), (F[0], .33)): put(im, home[0] + (goal[0] - home[0]) * t, home[1] + (goal[1] - home[1]) * t + 6, 64)
# the notice: Call Back and SENT
z = 2048 / 1672; bt = Image.open('raw/pics/map-1.png').convert('RGB').resize((2048, 1152), Image.LANCZOS); e = (884, 612, 1182, 668); B.paste(bt.crop(e), e[:2])
def stamp(im, x, y, wd):
    s = Image.open('raw/pics/stamp.png').convert('RGB'); g = np.array(s.convert('L')); ys, xs = np.where(g < 150); s = s.crop((xs.min() - 4, ys.min() - 4, xs.max() + 5, ys.max() + 5)); s = s.resize((wd, round(s.height * wd / s.width)), Image.LANCZOS)
    c = np.array(s.convert('RGB')).astype(float); al = np.clip((255 - c[..., 1:].mean(-1)) / 190, 0, 1); nz = np.clip(.72 + .5 * ndimage.gaussian_filter(np.random.default_rng(3).normal(size=al.shape), 3.2) / .09 * .3, .45, 1); ink = Image.new('RGBA', s.size, '#b01a12'); ink.putalpha(Image.fromarray((al * nz * 240).astype('uint8')))
    hl = Image.new('RGBA', s.size, '#fff0dc'); hl.putalpha(Image.fromarray((al * 160).astype('uint8')).filter(ImageFilter.GaussianBlur(3))); im.paste(hl, (x, y), hl); im.paste(ink, (x, y), ink); return s.size
if __name__ == '__main__':
    print('stamp', stamp(B, 905, 262, 200)); B.save('raw/pics/board.png'); m2 = 'raw/pics/march-2.png'
    if os.path.exists(m2): M = Image.open(m2).convert('RGB'); print('stamp', stamp(M, 84, 430, 220), M.size); M.save('raw/pics/march.png')
