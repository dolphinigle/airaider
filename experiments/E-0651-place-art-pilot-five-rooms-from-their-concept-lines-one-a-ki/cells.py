"""Puts each prisoner's head in a gap between the bars.  python3 cells.py prison-T3 (after thin.py)"""
import sys, json, numpy as np, fit as F; from PIL import Image
P = F.P; r = 'rooms/'+sys.argv[1]; k = r+'-X'; a = np.asarray(Image.open(F.RAW/f'cut/{k}-front.png'))[..., 3] > 128; h, w = a.shape
x = np.nonzero(a[int(h*.28):int(h*.6)].mean(0) > .5)[0]; e = np.concatenate([[0], x, [w-1]]); gaps = [(e[i]+e[i+1])/2/w*100 for i in range(len(e)-1) if e[i+1]-e[i] > w*.045]
out = []; free = list(gaps)
for (u, n), want, y in zip(F.CAST[r], (9, 34, 68, 90), (80, 74, 80, 75)):
    b = P.frame(u, P.IDLE).getbbox(); s = P.size(k, y)*h/(b[3]-b[1]); f = P.frame(u, n); f = np.asarray(f.crop(f.getbbox()))[..., 3] > 128; top = f[:max(1, int(f.shape[0]*.4))]; off = (np.nonzero(top)[1].mean()-f.shape[1]/2)*s/w*100
    if want > 55: off = -off                    # place.py mirrors the ones on the right
    g = min(free, key=lambda v: abs(v-want)); free.remove(g); out.append(dict(x=round(float(g-off), 1), y=y, behind=True, why='head in a gap')); print(u, 'head at', round(float(g), 1), 'feet at', out[-1]['x'])
(F.RAW/f'places/{k}.json').write_text(json.dumps(dict(places=out), indent=1)); P.CAST[k] = F.CAST[r]; P.show(k)
