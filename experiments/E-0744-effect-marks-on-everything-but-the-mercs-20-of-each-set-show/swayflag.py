"""The flag of "Terrace of broken weapons" (q320-r8), cut out and filled behind"""
from sway import *
F = glob.glob(H + '/../E-0676-*/raw/pics/q320-r8.webp')[0]; im = np.asarray(Image.open(F).convert('RGB')); f = im.astype(np.float32); HH, WW = im.shape[:2]
# where each cloth is, roughly (generous), the line it is held at, and which way it streams; its own edge comes from the colour: cloth is darker than sky and haze
C = [dict(n='big', out=[(186, 62), (215, 62), (270, 120), (345, 165), (430, 145), (495, 180), (450, 205), (520, 250), (630, 290), (600, 305), (580, 355), (500, 330), (440, 315), (365, 372), (290, 345), (215, 292), (112, 292), (140, 215), (170, 140)], pole=[(186, 62), (108, 292)], L=430, dir=(.92, .39), A=13, k=2.1, sp=2.3),
     dict(n='rag1', out=[(196, 52), (260, 62), (320, 88), (362, 142), (330, 132), (250, 108), (198, 78)], pole=[(196, 50), (190, 80)], L=165, dir=(.9, .43), A=11, k=1.7, sp=3.1),
     dict(n='mid', out=[(828, 366), (900, 372), (950, 398), (1010, 430), (1100, 462), (1090, 480), (1020, 480), (1016, 500), (940, 470), (880, 484), (858, 470), (868, 428), (838, 384)], pole=[(832, 366), (836, 386)], L=260, dir=(.93, .36), A=9, k=2, sp=2.7),
     dict(n='rag2', out=[(1562, 300), (1562, 325), (1500, 358), (1462, 382), (1438, 434), (1422, 402), (1450, 355), (1510, 318)], pole=[(1564, 296), (1556, 326)], L=140, dir=(-.86, .5), A=9, k=1.6, sp=2.9),
     dict(n='cross', out=[(1584, 234), (1671, 234), (1671, 372), (1630, 366), (1600, 366), (1574, 360), (1578, 300)], pole=[(1586, 234), (1576, 360)], L=110, dir=(1, .05), A=5, k=1.3, sp=2.2)]
lum = f @ (.5, .25, .25); parts = []; hole = np.zeros((HH, WW), bool); dbg = im.copy()
for c in C:
    pm = Image.new('L', (WW, HH), 0); ImageDraw.Draw(pm).polygon(c['out'], fill=255); poly = np.asarray(pm) > 0; bb = nd.find_objects(poly.astype(int))[0]
    far = nd.binary_dilation(poly, iterations=14) & ~nd.binary_dilation(poly, iterations=3); bg = grow(im, ~nd.binary_dilation(poly, iterations=2) & ~(lum < 62), poly)      # what the place would look like without the cloth
    d = bg @ np.array((.5, .25, .25), np.float32) - lum; core = poly & (d > 26); core = nd.binary_opening(core, iterations=1) | (core & nd.binary_dilation(nd.binary_erosion(core, iterations=2), iterations=6)); L, n = nd.label(core, np.ones((3, 3))); z = np.bincount(L.ravel()); z[0] = 0; m = L == z.argmax(); m = nd.binary_closing(m, iterations=2) | m; gap = nd.binary_fill_holes(m) & ~m; g, n = nd.label(gap); s = np.bincount(g.ravel()); m |= gap & (s[g] < 260)      # gold thread is bright: small holes belong to the cloth, real tears stay open
    a, b = map(np.array, c['pole']); u = np.array(c['dir'], float); yy, xx = np.mgrid[0:HH, 0:WW]; e = (b - a) / np.hypot(*(b - a)); nrm = np.array((-e[1], e[0])); nrm = nrm * np.sign(nrm @ u); dist = (xx - a[0]) * nrm[0] + (yy - a[1]) * nrm[1]; w = np.clip(dist / c['L'], 0, 1)
    parts.append((c, m, w)); hole |= m; dbg[nd.binary_dilation(m) & ~m] = (0, 255, 255); print(c['n'], int(m.sum()), 'px of', int(poly.sum()))
need = nd.binary_dilation(hole, iterations=3); plate = im.copy(); q = grow(im, ~nd.binary_dilation(hole, iterations=4), need); a3 = soft(need, 1.5)[..., None]; plate = (im * (1 - a3) + q * a3).round().astype(np.uint8)
Image.fromarray(plate).save(Q + 'flag-plate.png'); Image.fromarray(dbg).save(Q + 'flag-cut.png')
json.dump(dict(size=[WW, HH], still=url(im, 88), plate=url(plate, 88), parts=[part(im, m, w, m=34, mode='wave', dir=c['dir'], A=c['A'], k=c['k'], sp=c['sp'], name=c['n'], z=1, curve=[[(c['pole'][0][i] + c['pole'][1][i]) / 2 + c['dir'][i] * c['L'] * k for i in (0, 1)] for k in (0, .5, 1)]) for c, m, w in parts]), open(Q + 'flag.json', 'w')); print(os.path.getsize(Q + 'flag.json') // 1000, 'KB')
