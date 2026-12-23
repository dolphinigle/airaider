# Cuts round 4b's sheets into one plot a good (kit/) and writes slots.js: KIT, SPRITES and, from the measured strips, SLOTS. Usage: build-kit.py [strips.json ...]
import json, os, sys
import numpy as np
from scipy import ndimage
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); R = f'{H}/../raw/pics'; os.makedirs(f'{H}/kit', exist_ok=True); KIT = {}
PH = {'farm': .94, 'smithy': 1}  # a bed's height for its width
AREA = {'farm': [85, 222, 1515, 893], 'smithy': [85, 205, 1515, 893]}
FILL = {'farm': [1, 1, 1, 1, 0, 0, 0, 0, 2, 2, 4, 3, 3, 5, 6, 7], 'smithy': [0, 0, 0, 0, 2, 2, 5, 5, 5, 3, 4, 1, 1, 6, 6, 7]}
for b in ('farm', 'smithy'):
    Image.open(f'{R}/kit2-back-{b}.png').convert('RGB').resize((1600, 900), Image.LANCZOS).save(f'{H}/kit/back-{b}.jpg', quality=92)
    i = Image.open(f'{R}/kit2-tiles-{b}.png'); A = np.asarray(i.getchannel('A')); lab, _ = ndimage.label(A > 200); box = []; P = []
    for n, s in enumerate(ndimage.find_objects(lab)):  # each piece by its own outline; the haze between them goes
        if (lab[s] == n + 1).sum() > 8000: P.append((s[0].stop > A.shape[0] * .6, s[1].start, n + 1, s))
    assert len(P) == 8, len(P)
    for k, (_, _, n, s) in enumerate(sorted(P)):
        own = ndimage.binary_fill_holes(lab[s] == n); m = np.asarray(i)[s].copy(); h, w = own.shape
        c = m[..., :3].astype(int); pale = (c.min(2) > 200) & (c.max(2) - c.min(2) < 42); z = np.pad(~own, 1, constant_values=True) | np.pad(own & pale, 1); seen, _ = ndimage.label(z); own &= ~(seen == seen[0, 0])[1:-1, 1:-1]  # the white haze reachable from outside goes
        own = ndimage.binary_opening(own, iterations=2); q, _ = ndimage.label(own); own = q == np.argmax(np.bincount(q.ravel())[1:]) + 1; m[..., 3] = (ndimage.gaussian_filter(ndimage.binary_erosion(own).astype(float), .7) * 255).astype('uint8')
        side = min(w, h); rows = [np.where(own[y])[0] for y in range(h - int(side * .7), h - int(side * .08))]
        L, Rr = np.median([z[0] for z in rows]), np.median([z[-1] + 1 for z in rows]); Image.fromarray(m).save(f'{H}/kit/{b}{k}.webp', quality=92); box.append({'W': w, 'w': int(Rr - L), 'x': int(L), 'b': h})
    KIT[b] = {'area': AREA[b], 'fill': FILL[b], 'k': .95, 'ph': PH[b], 'man': [.44, .5], 'foot': [.085, .885], 'box': box}; print(b, box)
SL = {}
for f in sys.argv[1:]:
    for key, P in json.load(open(f)).items():
        w = sum(p[1] - p[0] for p in P) / 12; hs = min(P[4][4] - P[0][4], P[8][4] - P[4][4]); SL[key] = {'h': round(min(hs * .86, w * .72)), 'w': round(w * .96), 't': round(hs * .9), 'at': [[round((p[0] + p[1]) / 2), round(p[4] - (p[4] - p[3]) * .3)] for p in P]}
SP = {'farm': {'units': [f'f{i}' for i in range(6)], 'start': [0, 3, 5, 8]}, 'smithy': {'units': [f's{i}' for i in range(7)], 'start': [0, 3, 5, 8]}}
BOX = {}
for u in SP['farm']['units'] + SP['smithy']['units']:
    bs = [Image.open(f'{H}/spr/{u}-{x}.webp').convert('RGBA').getchannel('A').point(lambda v: 255 * (v > 40)).getbbox() for x in 'ab']; BOX[u] = [min(q[0] for q in bs), min(q[1] for q in bs), max(q[2] for q in bs), max(q[3] for q in bs)]
open(f'{H}/slots.js', 'w').write(f'const BOX = {json.dumps(BOX)};\nconst KIT = {json.dumps(KIT)};\nconst SPRITES = {json.dumps(SP)};\nconst SLOTS = {json.dumps(SL)};\n')
import base64
KP = {f'{d}/{f.rsplit(".", 1)[0]}': f'data:image/{"jpeg" if f.endswith("jpg") else "webp"};base64,' + base64.b64encode(open(f'{H}/{d}/{f}', 'rb').read()).decode() for d in ('kit', 'spr') for f in sorted(os.listdir(f'{H}/{d}'))}
open(f'{H}/kitpics.js', 'w').write('const KP = ' + json.dumps(KP) + ';\n')  # one file for the page
