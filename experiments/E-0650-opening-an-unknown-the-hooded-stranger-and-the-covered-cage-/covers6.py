# Round 18: the covers drawn with the sample supplied (c17-a, b, c, dragonkin; the wolfkin and the cook from c18-two), the cages' new cloths (c17-*-cage), what flies off. Scaled by the body: brow to hem is one height for all, headgear and tail come on top. Saves mock/art/f-*.webp, mock/fit.json, raw/pics/c17-row-*.png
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
def pink(im): # the harp's strings keep a little of the magenta: make them pale grey
    a = np.asarray(im).astype(int).copy(); m = (a[..., 0] > a[..., 1] * 1.35) & (a[..., 2] > a[..., 1] * 1.35) & (abs(a[..., 0] - a[..., 2]) < 70) & (a[..., 3] > 0); v = a[..., :3].max(-1)[m]; a[m, :3] = np.stack([v * .86, v * .84, v * .78], 1).astype(int); return Image.fromarray(a.astype('uint8'), 'RGBA')
def hem_of(p, on): # the lowest wide row of the blue band
    p = p.astype(int); t = (p[..., 2] > p[..., 0] * 1.35) & (p[..., 2] > p[..., 1] * 1.2) & (p[..., 3] > 0) & (p[..., 2] > 90) & on; return int(np.nonzero(t.sum(1) > 12)[0][-1]) + 6
def sheet(f, names, n, fly=None): # names: {flair: star}, None = skip that place
    k = key(f); l, ids, bx = big(k, n); ids.sort(key=lambda i: bx[i - 1][1].start); hems = [hem_of(k[bx[i - 1]], l[bx[i - 1]] == i) for i in ids]; waist = [float((l[bx[i - 1]] == i)[int(h * .65)].sum()) for i, h in zip(ids, hems)]; body = 805 if n > 3 else 850 # the sheets of two and three came out a tenth broader; print(f, 'to the hem', hems, 'waist', waist)
    for (f0, c), i, hem in zip(names, ids, hems):
        if not f0: continue
        im = take(k, l, i); a = np.asarray(im)[..., 3] > 60; hood = np.nonzero(a[:int(hem * .2)].any(0))[0].mean(); im = pink(im) if f0 == 'elf' else im
        g['dye'](im, c).save(f'{O}f-cloak-{f0}.webp', quality=92, method=5); FIT[f0] = [round(im.height / body, 3), round(max(0, im.height - hem - 4) / body, 3), round(float(im.width / 2 - hood) / body, 3) if f0 == 'dragonkin' else 0]
    if fly:
        k = key(fly); l, ids, bx = big(k, n, 4); ids.sort(key=lambda i: bx[i - 1][1].start)
        for (f0, c), i in zip(names, ids):
            if f0: g['dye'](take(k, l, i), c).save(f'{O}f-fly-cloak-{f0}.webp', quality=92, method=5)
sheet('c17-a', [('melee', 4), ('athletics', 2), ('magic', 3), (None, 0)], 4, 'c17-a-fly')
sheet('c17-b', [('survival', 2), ('doctor', 1), ('smithing', 3), ('roguery', 3)], 4, 'c17-b-fly')
sheet('c17-c', [(None, 0), ('elf', 3), ('northern', 2)], 3, 'c17-c-fly')
sheet('c18-two', [('wolfkin', 5), ('cooking', 2)], 2, 'c18-two-fly')
k = key('c17-dragonkin'); l, ids, bx = big(k, 2); ids.sort(key=lambda i: bx[i - 1][1].start); im = take(k, l, ids[0]); a = np.asarray(im); hem = hem_of(a, a[..., 3] > 60); hood = np.nonzero((a[:int(hem * .2), :, 3] > 60).any(0))[0].mean(); g['dye'](im, 3).save(O + 'f-cloak-dragonkin.webp', quality=92, method=5); g['dye'](take(k, l, ids[1]), 3).save(O + 'f-fly-cloak-dragonkin.webp', quality=92, method=5); FIT['dragonkin'] = [round(im.height / hem, 3), round((im.height - hem) / hem, 3), round(float(im.width / 2 - hood) / hem, 3)]
for w, st in C.items():
    for suf, part in (('', ''), ('-fly', 'fly-')):
        k = key(f'c17-{w}-cage{suf}'); l, ids, bx = big(k, 4, 4 if suf else 0); ids.sort(key=lambda i: bx[i - 1][1].start)
        for (f, c), i in zip(st.items(), ids): g['dye'](take(k, l, i), c).save(f'{O}f-{part}cage-{f}.webp', quality=92, method=5)
k = key('c16-loose'); l, ids, bx = big(k, 12, 5); mid = lambda i, ax: (bx[i - 1][ax].start + bx[i - 1][ax].stop) / 2; ids.sort(key=lambda i: (int(mid(i, 0) / k.shape[0] * 3), mid(i, 1)))
for f, i in zip([f for st in S.values() for f in st], ids): f != 'dragonkin' and pink(take(k, l, i)).save(f'{O}f-loose-cloak-{f}.webp', quality=92, method=5)
json.dump(FIT, open(H + '/mock/fit.json', 'w')); print(FIT)
