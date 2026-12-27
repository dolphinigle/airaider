"""pieces.py: places whose ground is in more than one piece, or whose shape on the page has more than one ring"""
import json, numpy as np
from scipy import ndimage as nd
D = json.load(open('raw/plan/demo.json'))['p']; z = np.load('raw/plan/map.npz'); ids = z['ids']; sea = z['sea']; n = 0
for i, s in enumerate(nd.find_objects(ids, 360)):
    if s is None: print('NO GROUND', i, D[i]['n']); continue
    g, k = nd.label(ids[s] == i + 1); c = np.bincount(g.ravel())[1:]; r = D[i]['p'].count('M')
    if r > 1 or (c > 20).sum() > 1:
        n += 1; o = sorted(c)[::-1][:4]; m = nd.center_of_mass(np.ones_like(g), g, range(1, k + 1)); print(i, D[i]['n'], D[i]['k'], 'rings', r, 'pieces', [(int(c[j]), round((m[j][1] + s[1].start) / 10, 1), round((m[j][0] + s[0].start) / 10, 1)) for j in np.argsort(-c)[:4] if c[j] > 20])
print(n, 'places in pieces')
