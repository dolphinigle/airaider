"""Places the four prisoners: each head where the bars cover the least of it, nobody over anybody.  python3 cells.py prison-T3n"""
import sys, json, itertools, numpy as np, fit as F; from PIL import Image
P = F.P; r = 'rooms/'+sys.argv[1]; k = r+'-X'; W, H = 1672, 941; front = np.asarray(P.lift(Image.open(next(q for q in (F.RAW/f'pics/{r}-FX.png', F.RAW/f'pics/{r}-WF.png') if q.exists()))).convert('RGBA').resize((W, H)))[..., 3] > 128
def pose(u, n, y, flip):   # the sprite as place.py will paste it
    b = P.frame(u, P.IDLE).getbbox(); s = P.size(k, y)*H/(b[3]-b[1]); f = P.frame(u, n); f = f.crop(f.getbbox()); f = f.resize((round(f.width*s), round(f.height*s))); a = np.asarray(f)[..., 3] > 128; return a[:, ::-1] if flip else a
best = None; cast = F.CAST[r]; Y = (80, 76, 80, 76)
for order in itertools.permutations(range(4)):
    curves = []
    for slot, i in enumerate(order):
        u, n = cast[i]; y = Y[slot]; c = {}
        for x in np.arange(6, 95, 1.):
            a = pose(u, n, y, x > 55) if x in (6, 56) else a; h, w = a.shape; x0, y0 = round(x/100*W-w/2), round(y/100*H-h); hd = a[:int(h*.42)]
            if x0 < 0 or x0+w > W: continue
            m = front[y0:y0+hd.shape[0], x0:x0+w]; col = np.nonzero(hd)[1]; mid = np.zeros_like(hd); cx = int(col.mean()); hw = int(.055*W); mid[:, max(0, cx-hw):cx+hw] = True; c[x] = ((m & hd & mid).sum()/(hd & mid).sum(), w/W*100)
        curves.append(c)
    # left to right, each at least 85% of the two half widths apart
    state = {x: (v, [x]) for x, (v, w) in curves[0].items()}
    for s in range(1, 4):
        new = {}
        for x, (v, w) in curves[s].items():
            o = [(sv+v, p+[x]) for px, (sv, p) in state.items() if x-px >= .85*(w+curves[s-1][px][1])/2]
            if o: new[x] = min(o)
        state = new
    if state:
        v, p = min(state.values())
        if best is None or v < best[0]: best = (v, p, order, [curves[s][p[s]][0] for s in range(4)])
if best is None: sys.exit('no room for four without overlap')
v, p, order, each = best; out = [None]*4
for s, i in enumerate(order): out[i] = dict(x=float(p[s]), y=Y[s], behind=True, why='least bar over the head'); print(cast[i][0], 'at', p[s], f'bars over the head {each[s]:.0%}')
(F.RAW/f'places/{k}.json').write_text(json.dumps(dict(places=out), indent=1)); P.CAST[k] = cast; P.show(k)
