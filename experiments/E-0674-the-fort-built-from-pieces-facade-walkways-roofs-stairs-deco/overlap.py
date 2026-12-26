"""Walls drawn over roofs, from overlap.mjs: python3 overlap.py <json>"""
import json, sys, numpy as np; from PIL import Image; from functools import lru_cache
Z = .25
@lru_cache(None)
def al(u, w, h, f): a = Image.open(f'raw/page/k/{u}.webp').convert('RGBA').getchannel('A').resize((max(1, round(w*Z)), max(1, round(h*Z)))); return np.asarray(a.transpose(0) if f else a) > 128
def put(o, B): 
    x0, y0, x1, y1 = B; m = np.zeros((round((y1-y0)*Z)+2, round((x1-x0)*Z)+2), bool); a = al(o['u'], round(o['w']), round(o['h']), o['flip']); X, Y = round((o['x']-x0)*Z), round((o['y']-y0)*Z); H, W = m.shape
    ys, xs = np.nonzero(a); ys, xs = ys+Y, xs+X; k = (ys >= 0) & (ys < H) & (xs >= 0) & (xs < W); wy, wx = ys/Z+y0, xs/Z+x0
    if o.get('clipY'): k &= wy >= o['clipY']
    if o.get('clipB'): k &= wy <= o['clipB']
    c = o.get('clip')
    if c: k &= (wx >= (c[0] if c[0] is not None else -1e9)) & (wx <= (c[1] if c[1] is not None else 1e9))
    m[ys[k], xs[k]] = 1; return m
for s in json.load(open(sys.argv[1])):
    I = s['items']; print('##', s['name'])
    for w in I:
        if w['l'] != 'facade' or 'edge-' not in w['u'] or 'edge-d' in w['u']: continue
        for r in I:
            if r['l'] != 'roof' or r['x'] > w['x']+w['w'] or r['x']+r['w'] < w['x'] or r['y'] > w['y']+w['h'] or r['y']+r['h'] < w['y']: continue
            B = (w['x'], w['y'], w['x']+w['w'], w['y']+w['h']); a = put(w, B) & put(r, B); n = a.sum()/Z/Z
            if n > 300: ys, xs = np.nonzero(a); print(f"  {'WALL over roof' if w['z'] > r['z'] else 'roof over wall'}  {w['u']} {'R' if w['flip'] else 'L'} f{w['lv']} x{round(w['x'])}  {r['u']} f{r['lv']}  area {round(n)}  y {round(ys.min()/Z+B[1]-(-w['lv']*784-720))}..{round(ys.max()/Z+B[1]-(-w['lv']*784-720))} from ceiling")
