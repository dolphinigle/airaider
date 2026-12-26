"""Does a drawn sheet touch its picture's edge, and does its foot sit where the plan's does?  python3 edgecheck.py <id> ...  (or none: every roof drawn)"""
import sys, os, glob, json, numpy as np; from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); T = json.load(open(H+'/raw/kit/crowns.json')); M = lambda a: (a[..., 0] > 150) & (a[..., 2] > 150) & (a[..., 1] < 130)
ids = sys.argv[1:] or [os.path.basename(f)[:-4] for f in sorted(glob.glob(H+'/raw/pics/*p.png')+glob.glob(H+'/raw/pics/*pw.png')) if os.path.basename(f)[:-4].rstrip('w')[:-1] in {g.get('sheet', i) for i, g in T.items()}]
for i in ids:
    b = i[:-1] if i[-1] == 'w' else i; b = b[:-1]; p = Image.open(f'{H}/raw/plan/{i}.png').convert('RGB'); im = Image.open(f'{H}/raw/pics/{i}.png').convert('RGB').resize(p.size); m = ~M(np.asarray(im).astype(int)); q = ~M(np.asarray(p).astype(int))
    e = {'top': m[:2].sum(), 'bottom': m[-2:].sum(), 'left': m[:, :2].sum(), 'right': m[:, -2:].sum()}; ov = (m & q).sum()/q.sum(); c = lambda a: (lambda k: (int(k[0]), int(k[-1])))(np.flatnonzero(a[int(a.shape[0]*.25):].any(0)))
    g = [g for k, g in T.items() if g.get('sheet', k) == b][0]; y = round((66+g['oy'])*g['z']); r = lambda a: (lambda k: (int(k[0]), int(k[-1])))(np.flatnonzero(a[y-4:y+4].mean(0) > .5)); print(f'{i:12} plan covered {ov:.2f}  foot line plan {r(q)} drawn {r(m)}', {k: int(v) for k, v in e.items() if v > 3} or '')
