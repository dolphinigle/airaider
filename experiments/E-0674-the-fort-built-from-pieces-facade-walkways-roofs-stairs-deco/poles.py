"""Everything thin that stands alone at the top of a roof, to find a flagpole's place: python3 poles.py t5-crown-4 ... -> x, y of the tip, free height, width halfway"""
import json, sys, numpy as np; from PIL import Image
K = json.load(open('raw/kit/kit3.json'))
for n in sys.argv[1:]:
    im = Image.open(f'raw/page/k/{n}.webp'); s = im.width/K[n][0]; a = np.asarray(im.convert('RGBA'))[..., 3] > 128; top = np.where(a.any(0), a.argmax(0), a.shape[0]); q = round(130*s); P = []
    for x in range(q, len(top)-q):
        h = min(top[x-q:x-q//2].min(), top[x+q//2:x+q].min())-top[x]
        if top[x] == top[x-q:x+q].min() and h/s > 60 and (not P or x/s-P[-1][0] > 60): y = round(top[x]+h*.6); P.append((round(x/s), round(top[x]/s), round(h/s), int(a[y, max(0, round(x-60*s)):round(x+60*s)].sum()/s)))
    print(n, K[n], P)
