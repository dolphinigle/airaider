# Cuts the look-* sheets (five figures each, the accepted cloak first), dyes the trim to 3 stars, and stands each trade's row in the foyer: raw/page/img/<trade>.webp; prints heights against the ruler
import os, sys, glob, json, numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); X = glob.glob(H + '/../E-0650-*')[0]; os.chdir(X)
g = {'__file__': X + '/covers3.py', '__name__': 'm'}; exec(open(X + '/covers3.py').read(), g); N = g['N']
os.makedirs(H + '/raw/page/img', exist_ok=True); bg = Image.open(X + '/mock/art/bg-t3.jpg').convert('RGBA')
for t in sys.argv[1:] or ['melee', 'magic', 'cooking', 'wolfkin', 'negotiation']:
    p = f'{H}/raw/pics/look-{t}.png'
    if not os.path.exists(p): print(t, 'missing'); continue
    a = np.asarray(Image.open(p).convert('RGB')); k = g['K'].key(a.copy()); k = np.asarray(k[0] if isinstance(k, tuple) else k).astype('uint8').copy()
    l, _ = N.label(k[..., 3] > 60); s = np.bincount(l.ravel()); s[0] = 0; b = N.find_objects(l); big = np.sort(s)[::-1][:7]
    if big[4] < 50000: # two figures touch: split the biggest piece at its emptiest column near the middle
        i = int(np.argmax(s)); c = (l == i).sum(0); x0, x1 = b[i - 1][1].start, b[i - 1][1].stop; q = (x1 - x0) // 3; x = x0 + q + int(np.argmin(c[x0 + q:x1 - q])); print(t, 'split at', x, 'rows', int(c[x])); k[:, x - 1:x + 1, 3] = 0; l, _ = N.label(k[..., 3] > 60); s = np.bincount(l.ravel()); s[0] = 0; b = N.find_objects(l)
    ids = sorted(np.argsort(s)[::-1][:5], key=lambda i: b[i - 1][1].start); ims = []
    for i in ids: m = k.copy(); m[l != i] = 0; im = Image.fromarray(m, 'RGBA'); im = im.crop(im.getbbox()); d = g['dye'](im.copy(), 3); y = int(im.height * .86); im.paste(d.crop((0, y, im.width, im.height)), (0, y)); ims.append(im) # only the hem: a blue mantle keeps its colour
    print(t, a.shape, 'pieces', big.tolist(), 'heights/ruler', [round(i.height / ims[0].height, 2) for i in ims], 'widths', [round(i.width / ims[0].height, 2) for i in ims])
    B = bg.resize((1672, 941)).copy(); h0 = 590
    for n, im in enumerate(ims):
        f = h0 / ims[0].height; im = im.resize((int(im.width * f), int(im.height * f)), Image.LANCZOS); B.alpha_composite(im, (190 + n * 323 - im.width // 2, 880 - im.height)); im.save(f'{H}/raw/page/img/{t}-{n}.webp', quality=90)
    B.convert('RGB').save(f'{H}/raw/page/img/{t}.webp', quality=88)
