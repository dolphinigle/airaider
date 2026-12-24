# The four ideas for a second cover, each sheet in the hall: raw/pics/c20-row-*.png
import os, sys, numpy as np
from PIL import Image
from scipy import ndimage as N
from concurrent.futures import ProcessPoolExecutor as PP
g = {'__file__': os.path.abspath('covers3.py'), '__name__': 'm'}; exec(open('covers3.py').read(), g)
def go(k):
    a = np.asarray(Image.open(f'raw/pics/c20-{k}.png').convert('RGB')); K = g['K'].key(a.copy()); K = np.asarray(K[0] if isinstance(K, tuple) else K).astype('uint8').copy(); l, _ = N.label(N.binary_dilation(K[..., 3] > 60, iterations=5)); s = np.bincount(l.ravel()); s[0] = 0; bx = N.find_objects(l); ids = sorted(np.argsort(s)[::-1][:4], key=lambda i: bx[i - 1][1].start)
    if s[ids[-1]] < 40000: # the figures touch: cut the sheet into four at the narrowest columns
        m0 = K[..., 3] > 60; W = m0.shape[1]; cut = [0] + [int(W * q / 4 - 90 + np.argmin(m0[:, int(W * q / 4) - 90:int(W * q / 4) + 90].sum(0))) for q in (1, 2, 3)] + [W]; l = np.zeros(m0.shape, int); ids = [1, 2, 3, 4]; print('cut at', cut, [int(m0[:, c].sum()) for c in cut[1:4]])
        for q in ids: l[:, cut[q - 1]:cut[q]] = np.where(m0[:, cut[q - 1]:cut[q]], q, 0)
    B = Image.open('mock/art/bg-gate.jpg').convert('RGBA'); B = Image.blend(B, Image.new('RGBA', B.size, (0, 0, 0, 255)), .25); hs = []
    for i, x, c in zip(ids, (230, 610, 990, 1370), (4, 3, 2, 5)):
        m = K.copy(); m[l != i] = 0; im = Image.fromarray(m, 'RGBA'); im = im.crop(im.getbbox()); hs.append(im.size); im = g['dye'](im, c); q = min(600 / 810, 370 / im.width); im = im.resize((int(im.width * q), int(im.height * q)), Image.LANCZOS); B.alpha_composite(im, (max(0, x - im.width // 2), 835 - im.height))
    B.convert('RGB').save(f'raw/pics/c20-row-{k}.png'); return k, [int(x) for x in np.sort(s)[::-1][:6]], hs
if __name__ == '__main__':
    with PP(2) as ex: [print(x) for x in ex.map(go, sys.argv[1:] or ['umbrella', 'banner', 'swirl', 'pack'])]
