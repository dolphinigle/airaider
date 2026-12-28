#!/usr/bin/env python3
"""python3 exportcheck.py   every land and season put together at rest from assets v6/land and lands.json alone: holes under the skyline, and the difference from the finished painting where there is one"""
import json, os, numpy as np; from PIL import Image; from scipy import ndimage as N; from concurrent.futures import ProcessPoolExecutor as T
A = '/mnt/work/airaider/assets/v6/land/'; J = json.load(open(A+'lands.json')); W = 1166; q = W/2332
def one(a):
    l, s = a; o = J['lands'][l]; f = o['seasons'][s]; B = Image.new('RGBA', (W, 486)); op = lambda n: Image.open(A+n).convert('RGBA')
    def lay(n): i = op(n); i = i.resize((W, round(i.height*W/i.width)), Image.LANCZOS); B.alpha_composite(i.crop((0, 0, W, min(486, i.height))))
    if o['kind'] == 'one ground':
        lay(f['ground']); S = op(f['cutouts']); C = o['cutouts']; C = C if isinstance(C, list) else C[s]
        for x, y, w, h, X, Y, *_ in C:
            p = S.crop((x, y, x+w, y+h)); k = W/3840; p = p.resize((max(1, round(w*k)), max(1, round(h*k))), Image.LANCZOS); px, py = round(X*q), round(Y*q)
            if px < 0 or py < 0: p = p.crop((max(0, -px), max(0, -py), p.width, p.height)); px, py = max(0, px), max(0, py)
            B.alpha_composite(p, (px, py))
    else: [lay(f[r]) for r in ('far', 'middle', 'close') if r in f]
    lay(f['front']); a = np.asarray(B)[..., 3]; top = (a > 200).argmax(0); hole = ((np.arange(486)[:, None] > top+3) & (a < 200)).mean(); r = f'{l} {s}: holes {hole:.2%}'
    n = {'waterside': 'coast', 'taiga': 'taigau'}.get(l, l); w = [p for p in (f'raw/pics/fin-{n}-{s}-whole.png',) if os.path.exists(p)]
    if w: P = np.asarray(Image.open(w[0]).convert('RGB').resize((W, 486), Image.LANCZOS), int); m = a > 250; g = lambda z: N.gaussian_filter(np.where(m[..., None], z, 0).astype(float), (9, 9, 0))/np.maximum(N.gaussian_filter(m.astype(float), 9), .01)[..., None]; d = np.abs(g(np.asarray(B)[..., :3])-g(P)).mean(2); r += f', off the painting by {d[m].mean():.1f}, worst place {np.percentile(d[m], 99.5):.0f}'
    return r
with T(3) as e: print('\n'.join(e.map(one, [(l, s) for l in J['lands'] for s in J['lands'][l]['seasons']])))
print({l: ('snow' if o['snow_falls_in_winter'] else 'no snow') + (', winter roofs' if o['winter_roofs'] else '') for l, o in J['lands'].items()})
