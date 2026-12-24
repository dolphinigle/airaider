# Round 16: cuts the c16 sheets, dyes the trims, saves mock/art/f-cloak-*, f-fly-cloak-*, f-loose-cloak-* and mock/fit.json: [height of the picture / body height, how far it hangs under the feet], so ears and a tail never shrink the person
import os, json, numpy as np
from PIL import Image
g = {'__file__': os.path.abspath('covers3.py'), '__name__': 'm'}; exec(open(os.path.dirname(os.path.abspath(__file__)) + '/covers3.py').read(), g); H = g['H']; O = H + '/mock/art/'; N = g['N']
S = {'a': dict(melee=4, athletics=2, magic=3, cooking=2), 'b': dict(survival=2, doctor=1, smithing=3, roguery=3), 'c': dict(wolfkin=5, elf=3, northern=2, dragonkin=3)}; FIT = {}
BODY = {'a': None, 'b': None, 'c': 'northern'} # whose height is the body's (None: the middle one); the rest of c has ears or a tail
for k, st in S.items():
    a = np.asarray(Image.open(f'{H}/raw/pics/c16-{k}.png').convert('RGB')); K = g['K'].key(a.copy()); K = np.asarray(K[0] if isinstance(K, tuple) else K)[..., 3] > 60; l, _ = N.label(K); s = np.bincount(l.ravel()); s[0] = 0; big = np.argsort(s)[::-1][:4]; bx = N.find_objects(l); B = sorted((bx[i - 1] for i in big), key=lambda b: b[1].start)
    ims = g['cut'](f'c16-{k}', 4); hs = [b[0].stop - b[0].start for b in B]; body = hs[list(st).index(BODY[k])] if BODY[k] else sorted(hs)[1]; foot = B[list(st).index(BODY[k])][0].stop if BODY[k] else int(np.median([b[0].stop for b in B]))
    for (f, c), im, b in zip(st.items(), ims, B): g['dye'](im, c).save(f'{O}f-cloak-{f}.webp', quality=92, method=5); FIT[f] = [round((b[0].stop - b[0].start) / body, 3), round((b[0].stop - foot) / body, 3)]
    if os.path.exists(f'{H}/raw/pics/c16-{k}-fly.png'):
        for (f, c), im in zip(st.items(), g['cut'](f'c16-{k}-fly', 4)): g['dye'](im, c).save(f'{O}f-fly-cloak-{f}.webp', quality=92, method=5)
F = [f for st in S.values() for f in st][:11]; p = f'{H}/raw/pics/c16-loose.png'
if os.path.exists(p): # three rows: every big piece with its neighbours, by row and place
    a = np.asarray(Image.open(p).convert('RGB')); K = g['K'].key(a.copy()); K = np.asarray(K[0] if isinstance(K, tuple) else K).astype('uint8').copy(); l, _ = N.label(N.binary_dilation(K[..., 3] > 60, iterations=5)); s = np.bincount(l.ravel()); s[0] = 0; big = [i for i in np.argsort(s)[::-1][:12]]; print('loose', [int(s[i]) for i in np.argsort(s)[::-1][:14]]); bx = N.find_objects(l); mid = lambda i, ax: (bx[i - 1][ax].start + bx[i - 1][ax].stop) / 2; big.sort(key=lambda i: (int(mid(i, 0) / K.shape[0] * 3), mid(i, 1)))
    for f, i in zip(F, big): m = K.copy(); m[l != i] = 0; im = Image.fromarray(m, 'RGBA'); im.crop(im.getbbox()).save(f'{O}f-loose-cloak-{f}.webp', quality=92, method=5)
p = f'{H}/raw/pics/c16-dragonkin.png'
if os.path.exists(p): # drawn alone: the wearer left, the flying cloak right
    a = np.asarray(Image.open(p).convert('RGB')); K = g['K'].key(a.copy()); K = np.asarray(K[0] if isinstance(K, tuple) else K).astype('uint8').copy(); l, _ = N.label(K[..., 3] > 60); s = np.bincount(l.ravel()); s[0] = 0; two = sorted(np.argsort(s)[::-1][:2], key=lambda i: N.find_objects(l)[i - 1][1].start); print('dragonkin', [int(x) for x in np.sort(s)[::-1][:4]])
    for i, n in zip(two, ('f-cloak-dragonkin', 'f-fly-cloak-dragonkin')):
        m = K.copy(); m[l != i] = 0; im = Image.fromarray(m, 'RGBA'); im = im.crop(im.getbbox()); b = np.asarray(im).astype(int); g['dye'](im, 3).save(f'{O}{n}.webp', quality=92, method=5)
        if n == 'f-cloak-dragonkin': t = (b[..., 2] > b[..., 0] * 1.35) & (b[..., 2] > b[..., 1] * 1.2) & (b[..., 3] > 0) & (b[..., 2] > 90); hem = int(np.nonzero(t.sum(1) > 12)[0][-1]) + 6; top = np.nonzero((b[:int(hem * .15), :, 3] > 60).any(0))[0]; w = int((b[int(hem * .6), :, 3] > 60).sum()); FIT['dragonkin'] = [round(im.height / hem, 3), round((im.height - hem) / hem, 3), round((im.width / 2 - top.mean()) / hem, 3)]; print('hem', hem, 'size', im.size, 'mid/h %.2f' % (w / hem))
json.dump(FIT, open(H + '/mock/fit.json', 'w')); print(FIT)
