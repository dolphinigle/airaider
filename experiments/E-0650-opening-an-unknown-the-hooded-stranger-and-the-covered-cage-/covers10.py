# Round 26: the captives' two variants (pt 2290), cut from c28-*: mock/art/f-cap-<open|short>-<person>.webp (trim in the person's star colour), f-capempty-<0..3>.webp, f-capfly-<open|short>-<person>.webp; mock/cap.json; rows raw/pics/c28-*-row.png
import os, json, numpy as np
from PIL import Image
from scipy import ndimage as N
from concurrent.futures import ProcessPoolExecutor as PP
g = {'__file__': os.path.abspath('covers3.py'), '__name__': 'm'}; exec(open('covers3.py').read(), g)
P = json.load(open('mock/people.json'))['captive']; KIND = {'melee': 0, 'magic': 1, 'cooking': 2, 'wolfkin': 3}; K4 = [KIND.get(u['f'], {'elf': 1, 'dragonkin': 3}.get(u['f'], 0 if u['n'] == 'Amara' else 2)) for u in P] # the narrow mage's cage only for the mage and a slim captive
def key(k):
    a = np.asarray(Image.open(f'raw/pics/{k}.png').convert('RGB')); K = g['K'].key(a.copy()); return np.asarray(K[0] if isinstance(K, tuple) else K).astype('uint8').copy()
def ruler(K): m = K[..., 3] > 60; r = np.where(m[:, :400].any(1))[0]; return int(r[-1] - r[0] + 1), int(r[-1])
def cages(k): # the four cages: cut at the emptiest columns between them
    K = key(k); m = K[..., 3] > 60; c = m.sum(0); e = [412]
    for q in (1, 2, 3): x = 424 + q * 313 - 12; w = c[x - 45:x + 45]; e.append(int(x - 45 + np.where(w == w.min())[0].mean()))
    e.append(1672); out = []
    for x0, x1 in zip(e, e[1:]):
        q = K.copy(); q[:, :x0] = 0; q[:, x1:] = 0; r, _ = N.label(q[..., 3] > 60); z = np.bincount(r.ravel()); z[0] = 0; q[~np.isin(r, np.where(z > 900)[0])] = 0; im = Image.fromarray(q, 'RGBA'); b = im.getbbox(); out.append((im.crop(b), b))
    return out, [int(c[x]) for x in e[1:4]]
def go(k):
    if k == 'empty':
        o, cut = cages('c28-empty')
        for i, (im, b) in enumerate(o): im.save(f'mock/art/f-capempty-{i}.webp', quality=92, method=5)
        return k, cut, [b for _, b in o], None
    if k == 'flying':
        K = key('c26-flying'); l, _ = N.label(N.binary_dilation(K[..., 3] > 60, iterations=2)); s = np.bincount(l.ravel()); s[0] = 0; b = N.find_objects(l); top = np.argsort(s)[::-1][:8]; rows = [[i for i in top if (b[i-1][0].start + b[i-1][0].stop < 941) == t] for t in (True, False)]
        for v, row in zip(('open', 'short'), rows):
            row = sorted(row, key=lambda i: b[i - 1][1].start); assert len(row) == 4
            for n, u in enumerate(P): m = K.copy(); m[l != row[K4[n]]] = 0; q = Image.fromarray(m, 'RGBA'); g['dye'](q.crop(q.getbbox()), u['c']).save(f'mock/art/f-capfly-{v}-{n}.webp', quality=90, method=5)
        return k, [len(r) for r in rows], None, None
    o, cut = cages('c28-' + k); h, foot = ruler(key('c28-' + k))
    for n, u in enumerate(P): g['dye'](o[K4[n]][0], u['c']).save(f'mock/art/f-cap-{k}-{n}.webp', quality=92, method=5)
    B = Image.open('mock/art/bg-pens.jpg').convert('RGBA'); B = Image.blend(B, Image.new('RGBA', B.size, (0, 0, 0, 255)), .25)
    for (im, _), c, x in zip(o, (4, 3, 2, 5), (215, 605, 995, 1385)): q = g['dye'](im, c); z = 700 / o[1][0].height; q = q.resize((int(q.width * z), int(q.height * z)), Image.LANCZOS); B.alpha_composite(q, (x - q.width // 2, 850 - q.height))
    B.convert('RGB').save(f'raw/pics/c28-{k}-row.png'); return k, cut, [b for _, b in o], h
if __name__ == '__main__':
    with PP(3) as ex: R = {r[0]: r for r in ex.map(go, ['open', 'short', 'empty', 'flying'])}
    for r in R.values(): print(*r)
    J = {'kind': K4, **{k: [round((b[3] - b[1]) / R[k if k != 'empty' else 'open'][3], 3) for b in R[k][2]] for k in ('open', 'short', 'empty')}}; json.dump(J, open('mock/cap.json', 'w')); print(J)
