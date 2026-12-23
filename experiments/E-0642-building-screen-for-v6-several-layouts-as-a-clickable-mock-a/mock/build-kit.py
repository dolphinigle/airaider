# Cuts round 4b's sheets into one plot a good (kit/) and writes slots.js: KIT, SPRITES and, from the measured strips, SLOTS. Usage: build-kit.py [strips.json ...]
import json, os, sys
import numpy as np
from scipy import ndimage
from PIL import Image, ImageFilter
H = os.path.dirname(os.path.abspath(__file__)); R = f'{H}/../raw/pics'; os.makedirs(f'{H}/kit', exist_ok=True); KIT = {}
PH = {'farm': 1, 'smithy': 1}  # a bed's height for its width
AREA = {'farm': [85, 222, 1515, 893], 'smithy': [85, 205, 1515, 893]}
FILL = {'farm': [1, 1, 1, 1, 0, 0, 0, 0, 2, 2, 4, 3, 3, 5, 6, 7], 'smithy': [0, 0, 0, 0, 2, 2, 5, 5, 5, 3, 4, 1, 1, 6, 6, 7]}
def pieces(i, n, haze):
    """The n separate pieces of a transparent picture, in reading order, each cut by its own outline."""
    m = np.asarray(i.convert('RGBA')); A = m[..., 3]; lab, _ = ndimage.label(ndimage.binary_dilation(A > 200, iterations=6 if n > 1 else 1)); P = []
    big = sorted(((lab == q + 1)[s].sum(), q + 1, s) for q, s in enumerate(ndimage.find_objects(lab)))[-n:]
    for _, q, s in big:
        c = m[s].copy(); own = (lab[s] == q) & (c[..., 3] > 200); own = ndimage.binary_fill_holes(own) if n == 1 else own; rgb = c[..., :3].astype(int); pale = (rgb.min(2) > 200) & (rgb.max(2) - rgb.min(2) < 42)
        if haze: seen, _ = ndimage.label(np.pad(~own, 1, constant_values=True) | np.pad(own & pale, 1)); own &= ~(seen == seen[0, 0])[1:-1, 1:-1]
        own = ndimage.binary_opening(own, iterations=1); c[..., 3] = (ndimage.gaussian_filter(own.astype(float), .8) * 255 * own).astype('uint8'); ys, xs = np.where(own); P.append((s[0].start, s[1].start, c[ys.min():ys.max() + 1, xs.min():xs.max() + 1]))
    if n > 1: P.sort(key=lambda p: (round(p[0] / (m.shape[0] / 4)), p[1]))
    return [Image.fromarray(p[2]) for p in P]
def save(im, path):  # full size, and one shrunk well and sharpened for many small beds (the browser shrinks badly)
    im.save(f'{path}.webp', quality=92); s = im.resize((round(im.width * .46), round(im.height * .46)), Image.LANCZOS); r = s.convert('RGB').filter(ImageFilter.UnsharpMask(1.1, 40, 2)); r.putalpha(s.getchannel('A')); r.save(f'{path}-s.webp', quality=92)
BEDPX, FRONTPX = 620, 420  # a bed is at most 330 px on the 1600 px screen, a front piece 160: near twice that, for big screens
for b in ('farm', 'smithy'):
    Image.open(f'{R}/kit3-back-{b}.png').convert('RGB').resize((1920, 1080), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6, 45, 2)).save(f'{H}/kit/back-{b}.jpg', quality=93); box, front = [], []
    for k in range(8):
        c = pieces(Image.open(f'{R}/kit3-{b}{k}.png'), 1, b == 'farm')[0]; own = np.asarray(c.getchannel('A')) > 128; h, w = own.shape; side = min(w, h); rows = [np.where(own[y])[0] for y in range(h - int(side * .7), h - int(side * .08))]
        L, Rr = np.median([z[0] for z in rows]), np.median([z[-1] + 1 for z in rows]); f = BEDPX / (Rr - L); c = c.resize((round(w * f), round(h * f)), Image.LANCZOS); save(c, f'{H}/kit/{b}{k}'); box.append({'W': c.width, 'w': BEDPX, 'x': round(L * f), 'b': c.height})
    for k, c in enumerate(pieces(Image.open(f'{R}/kit3-front-{b}.png'), 8, b == 'farm')): c = c.resize((FRONTPX, round(c.height * FRONTPX / c.width)), Image.LANCZOS); save(c, f'{H}/kit/{b}-front{k}'); front.append({'w': c.width, 'h': c.height})
    KIT[b] = {'area': AREA[b], 'fill': FILL[b], 'k': .97, 'ph': PH[b], 'man': [.44, .5], 'foot': [.085, .86], 'fx': .075, 'fw': .46, 'fh': .115, 'box': box, 'front': front}; print(b, box, front)
SL = {}
for f in sys.argv[1:]:
    for key, P in json.load(open(f)).items():
        w = sum(p[1] - p[0] for p in P) / 12; hs = min(P[4][4] - P[0][4], P[8][4] - P[4][4]); SL[key] = {'h': round(min(hs * .86, w * .72)), 'w': round(w * .96), 't': round(hs * .9), 'at': [[round((p[0] + p[1]) / 2), round(p[4] - (p[4] - p[3]) * .3)] for p in P]}
SP = {'farm': {'units': [f'f{i}' for i in range(6)], 'start': [0, 3, 5, 8]}, 'smithy': {'units': [f's{i}' for i in range(7)], 'start': [0, 3, 5, 8]}}
for f in os.listdir(f'{H}/spr'):
    if f.endswith('.webp') and not f.endswith('-s.webp'): save(Image.open(f'{H}/spr/{f}').convert('RGBA'), f'{H}/spr/{f[:-5]}')
BOX = {}
for u in SP['farm']['units'] + SP['smithy']['units']:
    bs = [Image.open(f'{H}/spr/{u}-{x}.webp').convert('RGBA').getchannel('A').point(lambda v: 255 * (v > 40)).getbbox() for x in 'ab']; BOX[u] = [min(q[0] for q in bs), min(q[1] for q in bs), max(q[2] for q in bs), max(q[3] for q in bs)]
open(f'{H}/slots.js', 'w').write(f'const BOX = {json.dumps(BOX)};\nconst KIT = {json.dumps(KIT)};\nconst SPRITES = {json.dumps(SP)};\nconst SLOTS = {json.dumps(SL)};\n')
import base64
KP = {f'{d}/{f.rsplit(".", 1)[0]}': f'data:image/{"jpeg" if f.endswith("jpg") else "webp"};base64,' + base64.b64encode(open(f'{H}/{d}/{f}', 'rb').read()).decode() for d in ('kit', 'spr') for f in sorted(os.listdir(f'{H}/{d}'))}
open(f'{H}/kitpics.js', 'w').write('const KP = ' + json.dumps(KP) + ';\n')  # one file for the page
