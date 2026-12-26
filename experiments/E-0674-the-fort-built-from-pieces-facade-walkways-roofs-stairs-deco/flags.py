"""Where the company's flag flies (FT-143): python3 flags.py -> raw/kit/flags.json {piece: [[x, y of the pole's tip, x of the pole], ...] or [[x0, x1, y of the rod]]}, in the piece's own units (kit3.json)."""
import json, numpy as np; from PIL import Image
K = json.load(open('raw/kit/kit3.json')); POLES = {'t1-crown-2b': 1, 't1-crown-5': 2, 't1-slope-3': 1, 't1-vale-2b': 1, 't2-crown-3': 2, 't2-crown-5': 4, 't2-vale-3b': 1, 't3-crown-1': 1, 't3-crown-2b': 1, 't3-crown-4': [513, 3257], 't3-crown-5': 1, 't3-slope-2': 2, 't3-slope-4b': 1, 't4-crown-1': 1, 't4-crown-2b': 2, 't4-crown-3': [2481], 't4-crown-4': 1, 't4-crown-5': 1, 't4-vale-2b': 1, 't5-crown-4': [1942, 4512], 't5-crown-5': [2118, 5722], 't6-crown-3b': [4090], 't6-crown-5b': [2552, 5299]}; F = {}
POLES |= {n+'w': k for n, k in POLES.items() if n+'w' in K and n[:2] in ('t1', 't2', 't3', 't4')}   # a tier joins once its new winter is drawn
for n, want in POLES.items():
    im = Image.open(f'raw/page/k/{n}.webp'); s = im.width/K[n][0]; a = np.asarray(im.convert('RGBA'))[..., 3] > 128; top = np.where(a.any(0), a.argmax(0), a.shape[0]); q = round(130*s); C = []
    for x in range(q, len(top)-q): h = min(top[x-q:x-q//2].min(), top[x+q//2:x+q].min())-top[x]; C.append((h if top[x] == top[x-q:x+q].min() else 0, x))
    P = []
    for h, x in sorted(C, reverse=True):
        if h/s > 90 and all(abs(x-b) > 200*s for _, b in P): P.append((h, x))
    if isinstance(want, list): P = [min(P, key=lambda v: abs(v[1]/s-w)) for w in want]; P = [p for p, w in zip(P, want) if abs(p[1]/s-w) < 150]; want = len(want)   # the poles among other spires, by their place
    P = P[:want]; F[n] = [[round(x/s, 1), round(top[x]/s, 1), round(h/s)] for h, x in sorted(P, key=lambda v: v[1])]; print(n, K[n], F[n], '' if len(P) == want else 'WANTED '+str(want))
json.dump(F, open('raw/kit/flags.json', 'w'))
for n, want in POLES.items():   # a snowy twin whose poles hide among the snow: from its summer picture, which stands in the same place
    if n[-1] == 'w' and len(F[n]) < (want if isinstance(want, int) else len(want)): m = n[:-1]; F[n] = [[round(x-K[m][2]+K[n][2], 1), round(y-K[m][3]+K[n][3]-14), h] for x, y, h in F[m]]; print(n, 'from', m, F[n])
F['t1-wall-u7'] = {'rod': [20, 256, 202]}; F['t2-wall-u7'] = {'rod': [30, 246, 292]}; F['t3-wall-u7'] = {'rod': [30, 246, 302]}; F['t4-wall-u7'] = {'rod': [21, 250, 329]}; F['t5-wall-u7'] = {'rod': [44, 264, 338]}; F['t6-wall-u7'] = {'rod': [42, 264, 343]}   # read off the sheet by eye of the reader, about 5 either way: x from, x to, y
json.dump(F, open('raw/kit/flags.json', 'w'))
