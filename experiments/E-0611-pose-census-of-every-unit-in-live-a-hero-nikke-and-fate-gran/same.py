"""E-0611: Live A Hero skins with the same silhouette as a picture of the same unit already in the list (a recolour) -> raw/same.json {skin id: base id}. Same = the outlines overlap 97% or more."""
import json, re, os, collections, numpy as np
from PIL import Image
L = [x for x in json.load(open('raw/list.json')) if x['game'] == 'Live A Hero' and os.path.exists(f'raw/img/{x["id"]}.jpg')]
def sil(i):
    a = np.asarray(Image.open(f'raw/img/{i}.jpg').convert('RGB').resize((96, 160))).astype(int); return (abs(a - 128).max(2) > 12)
g = collections.defaultdict(list); out = {}; hist = []
for x in sorted(L, key=lambda x: ('_skin' in x['art'], x['art'])): g[x['unit'].split('-')[-1] if 'unreleased' in x['unit'] else x['page']].append(x)
for u, v in g.items():
    S = []
    for x in v:
        m = sil(x['id']); best = max(((m & s).sum() / max(1, (m | s).sum()), i) for i, s in S) if S else (0, '')
        if '_skin' in x['art']: hist.append(best[0])
        if '_skin' in x['art'] and best[0] >= .97: out[x['id']] = best[1]
        else: S.append((x['id'], m))
json.dump(out, open('raw/same.json', 'w'), indent=0); print('skins', len(hist), 'same as a base', len(out), 'overlap spread', np.histogram(hist, bins=[0, .5, .6, .7, .8, .9, .95, .97, 1.01]))
