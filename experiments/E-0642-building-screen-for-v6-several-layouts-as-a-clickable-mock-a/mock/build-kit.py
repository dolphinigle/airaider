# Cuts round 4b's sheets into one plot a good (kit/) and writes slots.js: KIT, SPRITES and, from the measured strips, SLOTS. Usage: build-kit.py [strips.json ...]
import json, os, sys
import numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); R = f'{H}/../raw/pics'; os.makedirs(f'{H}/kit', exist_ok=True); KIT = {}
AREA = {'farm': [195, 252, 1410, 890], 'smithy': [210, 252, 1400, 890]}
FILL = {'farm': [1, 1, 1, 1, 0, 0, 0, 0, 2, 2, 4, 3, 3, 5, 6, 7], 'smithy': [0, 0, 0, 0, 2, 2, 5, 5, 5, 3, 4, 1, 1, 6, 6, 7]}
for b in ('farm', 'smithy'):
    Image.open(f'{R}/kit-back-{b}.png').convert('RGB').resize((1600, 900), Image.LANCZOS).save(f'{H}/kit/back-{b}.jpg', quality=92)
    i = Image.open(f'{R}/kit-tiles-{b}.png'); a = np.asarray(i.getchannel('A')); hh, ww = a.shape; box = []
    for k in range(8):
        x0, y0 = k % 4 * ww // 4, k // 4 * hh // 2; q = a[y0:y0 + hh // 2, x0:x0 + ww // 4] > 60; ys, xs = np.where(q.any(1))[0], np.where(q.any(0))[0]; t, bt, l, r = ys[0], ys[-1] + 1, xs[0], xs[-1] + 1
        rows = [np.where(q[y])[0] for y in range(bt - 250, bt - 20)]; L, Rr = np.median([z[0] for z in rows]), np.median([z[-1] + 1 for z in rows])
        c = i.crop((x0 + l, y0 + t, x0 + r, y0 + bt))
        if b == 'farm':  # the grassy rim fades into the field
            m = np.asarray(c).copy(); hY, wX = m.shape[:2]; yy, xx = np.mgrid[:hY, :wX]; lo, ro = L - l, Rr - l; e = np.minimum(np.minimum(xx - lo, ro - xx), hY - yy) / 26; body = yy > hY - (Rr - L) + 28; m[..., 3] = (m[..., 3] * np.where(body, np.clip(e, 0, 1) ** 1.3, 1)).astype('uint8'); c = Image.fromarray(m)
        c.save(f'{H}/kit/{b}{k}.webp', quality=90); box.append({'W': int(r - l), 'w': int(Rr - L), 'x': int(L - l), 'b': int(bt - t)})
    if b == 'smithy' and os.path.exists(f'{R}/kit-steel.png'):  # steel drawn again, apart from iron
        i = Image.open(f'{R}/kit-steel.png'); q = np.asarray(i.getchannel('A')) > 60; ys, xs = np.where(q.any(1))[0], np.where(q.any(0))[0]; c = i.crop((xs[0], ys[0], xs[-1] + 1, ys[-1] + 1)); z = np.asarray(c.getchannel('A')) > 60; rows = [np.where(z[y])[0] for y in range(int(c.height * .55), int(c.height * .95))]; L, Rr = np.median([v[0] for v in rows]), np.median([v[-1] + 1 for v in rows]); f = 400 / c.width; c = c.resize((400, round(c.height * f)), Image.LANCZOS); c.save(f'{H}/kit/smithy1.webp', quality=90); box[1] = {'W': 400, 'w': round((Rr - L) * f), 'x': round(L * f), 'b': c.height}
    KIT[b] = {'area': AREA[b], 'fill': FILL[b], 'box': box}; print(b, box)
SL = {}
for f in sys.argv[1:]:
    for key, P in json.load(open(f)).items():
        w = sum(p[1] - p[0] for p in P) / 12; hs = min(P[4][4] - P[0][4], P[8][4] - P[4][4]); SL[key] = {'h': round(min(hs * .86, w * .72)), 'w': round(w * .96), 't': round(hs * .9), 'at': [[round((p[0] + p[1]) / 2), round(p[4] - (p[4] - p[3]) * .3)] for p in P]}
SP = {'farm': {'units': [f'f{i}' for i in range(6)], 'start': [0, 3, 5, 8]}, 'smithy': {'units': [f's{i}' for i in range(7)], 'start': [0, 3, 5, 8]}}
open(f'{H}/slots.js', 'w').write(f'const KIT = {json.dumps(KIT)};\nconst SPRITES = {json.dumps(SP)};\nconst SLOTS = {json.dumps(SL)};\n')
import base64
KP = {f'{d}/{f.rsplit(".", 1)[0]}': f'data:image/{"jpeg" if f.endswith("jpg") else "webp"};base64,' + base64.b64encode(open(f'{H}/{d}/{f}', 'rb').read()).decode() for d in ('kit', 'spr') for f in sorted(os.listdir(f'{H}/{d}'))}
open(f'{H}/kitpics.js', 'w').write('const KP = ' + json.dumps(KP) + ';\n')  # one file for the page
