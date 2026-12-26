"""Writes raw/kit/lips.json: where the inner upright of each roof's end brackets stands, in the piece's units from its first grid line (page4.html widens the roof until it stands on the outer wall's face). How far each roof's end bracket reaches over the outer wall under it, in page units (the wall's outer face is at -134 to -146 from its middle line): python3 overhang.py [t4 ...]"""
import json, sys, numpy as np; from PIL import Image
J = json.load(open('raw/kit/kit3.json'))
LIPS = {}
for t in sys.argv[1:] or ('t1', 't2', 't3', 't4', 't5', 't6'):
    o = []
    for k in sorted(J):
        if not k.startswith(t+'-') or not any(v in k for v in ('crown-', 'slope-')): continue
        w, h, ax, ay = J[k]; im = Image.open(f'raw/page/k/{k}.webp').convert('RGBA'); s = im.width/w; a = np.asarray(im)[..., 3] > 128; low = a[min(a.shape[0]-1, round((ay+100)*s)):].any(0); n = int(k.split('crown-' if 'crown-' in k else 'slope-')[1][0]); r = []; M = a.shape[1]//2   # the inner end of each end bracket, at its waist
        if 'crown-' in k: v = np.flatnonzero(low[:M]); r.append(round(v[-1]/s-ax) if len(v) else None)
        v = np.flatnonzero(low[M:]); r.append(round(ax+n*1600-(v[0]+M)/s) if len(v) else None); o.append((k[3:], *r))
    print(t, *o)
    LIPS |= {f'{t}-{k}': [None if len(q) < 2 or q[0] is None else q[0], None if q[-1] is None else int(k.split('-')[1][0])*1600-q[-1]] for k, *q in o}
json.dump(LIPS, open('raw/kit/lips.json', 'w'))
