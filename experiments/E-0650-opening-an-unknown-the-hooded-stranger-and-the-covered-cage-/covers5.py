# Round 17: the covers drawn without a reference (c17-free-*), the cages' new cloths (c17-*-cage), what flies off. Scaled by the body: brow to hem is one height for all, headgear and tail come on top. Saves mock/art/f-*.webp, mock/fit.json, raw/pics/c17-row-*.png
import os, json, numpy as np
from PIL import Image
g = {'__file__': os.path.abspath('covers3.py'), '__name__': 'm'}; exec(open(os.path.dirname(os.path.abspath(__file__)) + '/covers3.py').read(), g); H = g['H']; O = H + '/mock/art/'; N = g['N']
S = {'a': dict(melee=4, athletics=2, magic=3, cooking=2), 'b': dict(survival=2, doctor=1, smithing=3, roguery=3), 'c': dict(wolfkin=5, elf=3, northern=2, dragonkin=3)}; FIT = {}
C = {'skill': dict(melee=3, athletics=2, magic=4, cooking=2), 'race': dict(wolfkin=3, elf=2, northern=3, dragonkin=2)}
def key(f):
    a = np.asarray(Image.open(f'{H}/raw/pics/{f}.png').convert('RGB')); k = g['K'].key(a.copy()); return np.asarray(k[0] if isinstance(k, tuple) else k).astype('uint8').copy()
def big(k, n, d=0):
    m = k[..., 3] > 60; l, _ = N.label(N.binary_dilation(m, iterations=d) if d else m); s = np.bincount(l.ravel()); s[0] = 0; print('  pieces', [int(x) for x in np.sort(s)[::-1][:n + 2]]); return l, list(np.argsort(s)[::-1][:n]), N.find_objects(l)
def take(k, l, i): m = k.copy(); m[l != i] = 0; im = Image.fromarray(m, 'RGBA'); return im.crop(im.getbbox())
for w, st in S.items():
    k = key('c17-free-' + w); l, ids, bx = big(k, 4); ids.sort(key=lambda i: bx[i - 1][1].start); hs = []; hems = []
    for i in ids: # the hem = the lowest wide row of the blue band
        b = bx[i - 1]; p = k[b].astype(int); t = (p[..., 2] > p[..., 0] * 1.35) & (p[..., 2] > p[..., 1] * 1.2) & (p[..., 3] > 0) & (p[..., 2] > 90) & (l[b] == i); r = np.nonzero(t.sum(1) > 12)[0]; hems.append(b[0].start + int(r[-1]) + 6); hs.append(hems[-1] - b[0].start)
    body = float(np.median(hs)); print(w, 'heights to the hem', hs, 'body', body)
    for (f, c), i, hem in zip(st.items(), ids, hems):
        b = bx[i - 1]; im = take(k, l, i); a = np.asarray(im)[..., 3] > 60; mid = np.nonzero(a[int((hem - b[0].start) * .3):int((hem - b[0].start) * .6)].any(0))[0]; hood = np.nonzero(a[:int((hem - b[0].start) * .2)].any(0))[0].mean()
        g['dye'](im, c).save(f'{O}f-cloak-{f}.webp', quality=92, method=5); FIT[f] = [round(im.height / body, 3), round(max(0, b[0].stop - hem - 4) / body, 3), round(float(im.width / 2 - hood) / body, 3) if f == 'dragonkin' else 0]
    k = key(f'c17-free-{w}-fly'); l, ids, bx = big(k, 4, 4); ids.sort(key=lambda i: bx[i - 1][1].start)
    for (f, c), i in zip(st.items(), ids): g['dye'](take(k, l, i), c).save(f'{O}f-fly-cloak-{f}.webp', quality=92, method=5)
WOLF = os.environ.get('WOLF', 'x'); p = f'c17-wolf-{WOLF}' # drawn alone: the wearer left, the empty cloak right; a little over the others' height for the ears
k = key(p); l, ids, bx = big(k, 2, 0); ids.sort(key=lambda i: bx[i - 1][1].start); im = take(k, l, ids[0]); print('wolf', im.size, 'waist/h %.2f' % ((np.asarray(im)[int(im.height * .65), :, 3] > 60).sum() / im.height)); g['dye'](im, 5).save(O + 'f-cloak-wolfkin.webp', quality=92, method=5); g['dye'](take(k, l, ids[1]), 5).save(O + 'f-fly-cloak-wolfkin.webp', quality=92, method=5); FIT['wolfkin'] = [1.04, 0, 0]
for w, st in C.items():
    for suf, part in (('', ''), ('-fly', 'fly-')):
        k = key(f'c17-{w}-cage{suf}'); l, ids, bx = big(k, 4, 4 if suf else 0); ids.sort(key=lambda i: bx[i - 1][1].start)
        for (f, c), i in zip(st.items(), ids): g['dye'](take(k, l, i), c).save(f'{O}f-{part}cage-{f}.webp', quality=92, method=5)
k = key('c17-loose'); l, ids, bx = big(k, 11, 5); mid = lambda i, ax: (bx[i - 1][ax].start + bx[i - 1][ax].stop) / 2; ids.sort(key=lambda i: (int(mid(i, 0) / k.shape[0] * 3), mid(i, 1)))
for f, i in zip([f for st in S.values() for f in st], ids): take(k, l, i).save(f'{O}f-loose-cloak-{f}.webp', quality=92, method=5)
json.dump(FIT, open(H + '/mock/fit.json', 'w')); print(FIT)
A = O
for w, names in S.items():
    B = Image.open(A + 'bg-gate.jpg').convert('RGBA'); B = Image.blend(B, Image.new('RGBA', B.size, (0, 0, 0, 255)), .25)
    for f, x in zip(names, (230, 590, 950, 1310) if w != 'c' else (190, 515, 850, 1175)):
        i = Image.open(A + f'f-cloak-{f}.webp').convert('RGBA'); t = FIT[f]; h = int(560 * t[0]); i = i.resize((int(i.width * h / i.height), h), Image.LANCZOS); p = int(x + 560 * t[2] - i.width / 2); B.alpha_composite(i, (max(0, p), int(830 + 560 * t[1] - h))); print(f, p, p + i.width, int(830 + 560 * t[1] - h))
    B.convert('RGB').save(f'{H}/raw/pics/c17-row-{w}.png')
for w, names in C.items():
    B = Image.open(A + 'bg-pens.jpg').convert('RGBA'); B = Image.blend(B, Image.new('RGBA', B.size, (0, 0, 0, 255)), .25)
    for f, x in zip(names, (260, 620, 980, 1340)): i = Image.open(A + f'f-cage-{f}.webp').convert('RGBA'); h = 640; i = i.resize((int(i.width * h / i.height), h), Image.LANCZOS); B.alpha_composite(i, (x - i.width // 2, 840 - h))
    B.convert('RGB').save(f'{H}/raw/pics/c17-row-{w}-cage.png')
W = Image.new('RGB', (1640, 900), (90, 140, 90))
for n, f in enumerate([f for st in S.values() for f in st][:11]): i = Image.open(f'{A}f-loose-cloak-{f}.webp').convert('RGBA'); i.thumbnail((380, 280)); W.paste(i, (20 + (n % 4) * 400, 10 + (n // 4) * 295), i)
W.save(H + '/raw/pics/c17-loose-check.png')
