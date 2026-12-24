# Round 27: the tied captives and what flies: mock/art/f-tied-<person>.webp, f-tiedfly-<person>.webp, f-bond-<kind>.webp, f-capburst-<kind>.webp, cuff.webp; mock/tied.json (heights in standing bodies); raw/pics/c29-tied-row.png
import os, json, numpy as np
from PIL import Image
from scipy import ndimage as N
from concurrent.futures import ProcessPoolExecutor as PP
g = {'__file__': os.path.abspath('covers3.py'), '__name__': 'm'}; exec(open('covers3.py').read(), g)
P = json.load(open('mock/people.json'))['captive']; K4 = json.load(open('mock/cap.json'))['kind']
def key(k):
    a = np.asarray(Image.open(f'raw/pics/{k}.png').convert('RGB')); K = g['K'].key(a.copy()); return np.asarray(K[0] if isinstance(K, tuple) else K).astype('uint8').copy()
def cut(m): im = Image.fromarray(m, 'RGBA'); return im.crop(im.getbbox())
def blobs(K, n, it=2):
    l, _ = N.label(N.binary_dilation(K[..., 3] > 60, iterations=it)); s = np.bincount(l.ravel()); s[0] = 0; b = N.find_objects(l); return l, sorted(np.argsort(s)[::-1][:n], key=lambda i: b[i - 1][1].start), b
def go(k):
    if k == 'tied':
        K = key('c29-tied'); l, ids, b = blobs(K, 5); im = []
        for i in ids: m = K.copy(); m[l != i] = 0; im.append(cut(m))
        full = im[0].height; im = im[1:]
        for n, u in enumerate(P): g['dye'](im[K4[n]], u['c']).save(f'mock/art/f-tied-{n}.webp', quality=92, method=5)
        B = Image.open('mock/art/bg-pens.jpg').convert('RGBA'); B = Image.blend(B, Image.new('RGBA', B.size, (0, 0, 0, 255)), .25)
        for q, c, x in zip(im, (4, 3, 2, 5), (230, 610, 990, 1370)): q = g['dye'](q, c); z = 620 / full; q = q.resize((int(q.width * z), int(q.height * z)), Image.LANCZOS); B.alpha_composite(q, (x - q.width // 2, 835 - q.height))
        B.convert('RGB').save('raw/pics/c29-tied-row.png'); return k, [round(q.height / full, 3) for q in im]
    if k == 'burst': # four rings of loose pieces: quarters of the sheet at the emptiest columns
        K = key('c29-burst'); c = (K[..., 3] > 60).sum(0); W = K.shape[1]; e = [0] + [int(W * q / 4 - 60 + np.argmin(c[int(W * q / 4) - 60:int(W * q / 4) + 60])) for q in (1, 2, 3)] + [W]
        for i, (a, z) in enumerate(zip(e, e[1:])): m = K.copy(); m[:, :a] = 0; m[:, z:] = 0; q = cut(m); q.save(f'mock/art/f-capburst-{i}.webp', quality=90, method=5)
        return k, [int(c[x]) for x in e[1:4]]
    if k == 'cuff':
        K = key('c29-cuff'); K[:, K.shape[1] // 2:] = 0; q = cut(K); a = np.asarray(q)[..., 3] > 128; w = a.sum(1); q.save('mock/art/cuff.webp', quality=95, method=6); return k, [q.size, [int(x) for x in w[::max(1, len(w) // 16)]]]
    K = key('c29-tiedfly'); l, _ = N.label(N.binary_dilation(K[..., 3] > 60, iterations=2)); s = np.bincount(l.ravel()); s[0] = 0; b = N.find_objects(l); half = K.shape[0] / 2; up = [i for i in np.argsort(s)[::-1] if s[i] > 20000 and (b[i-1][0].start + b[i-1][0].stop) / 2 < half][:4]; up = sorted(up, key=lambda i: b[i - 1][1].start); assert len(up) == 4
    for n, u in enumerate(P): m = K.copy(); m[l != up[K4[n]]] = 0; g['dye'](cut(m), u['c']).save(f'mock/art/f-tiedfly-{n}.webp', quality=90, method=5)
    low = max(b[i - 1][0].stop for i in up); R = K.copy(); R[np.isin(l, up)] = 0; R[:int(half * .8)] = 0; c = (R[..., 3] > 60).sum(0); W = K.shape[1]; e = [0] + [int(W * q / 4 - 60 + np.argmin(c[int(W * q / 4) - 60:int(W * q / 4) + 60])) for q in (1, 2, 3)] + [W]
    for i, (a, z) in enumerate(zip(e, e[1:])): m = R.copy(); m[:, :a] = 0; m[:, z:] = 0; cut(m).save(f'mock/art/f-bond-{i}.webp', quality=90, method=5)
    return k, [int(c[x]) for x in e[1:4]]
if __name__ == '__main__':
    with PP(3) as ex: R = dict(ex.map(go, ['tied', 'burst', 'cuff', 'fly']))
    print(R); json.dump(R['tied'], open('mock/tied.json', 'w'))
