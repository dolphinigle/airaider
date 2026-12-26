"""Where the company's flag flies (FT-142): python3 flags.py -> raw/kit/flags.json {piece: [[x, y of the pole's tip, x of the pole], ...] or [[x0, x1, y of the rod]]}, in the piece's own units (kit3.json)."""
import json, numpy as np; from PIL import Image
K = json.load(open('raw/kit/kit3.json')); POLES = {'t1-crown-2b': 1, 't1-crown-5': 2, 't1-slope-3': 1, 't1-vale-2b': 1}; F = {}
for n, want in POLES.items():
    im = Image.open(f'raw/page/k/{n}.webp'); s = im.width/K[n][0]; a = np.asarray(im.convert('RGBA'))[..., 3] > 128; top = np.where(a.any(0), a.argmax(0), a.shape[0]); q = round(130*s); C = []
    for x in range(q, len(top)-q): h = min(top[x-q:x-q//2].min(), top[x+q//2:x+q].min())-top[x]; C.append((h if top[x] == top[x-q:x+q].min() else 0, x))
    P = []
    for h, x in sorted(C, reverse=True):
        if h/s > 90 and all(abs(x-b) > 200*s for _, b in P): P.append((h, x))
    P = P[:want]; F[n] = [[round(x/s, 1), round(top[x]/s, 1), round(h/s)] for h, x in sorted(P, key=lambda v: v[1])]; print(n, K[n], F[n], '' if len(P) == want else 'WANTED '+str(want))
json.dump(F, open('raw/kit/flags.json', 'w'))
F['t1-wall-u7'] = {'rod': [20, 256, 202]}   # read off the sheet by eye of the reader, about 5 either way: x from, x to, y
json.dump(F, open('raw/kit/flags.json', 'w'))
