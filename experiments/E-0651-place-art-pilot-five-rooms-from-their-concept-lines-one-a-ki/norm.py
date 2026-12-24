"""Brings a room to the game's scale: crops its three pictures alike until the guide's people stand at their own size and place.  python3 norm.py <slug-T#> ... -> raw/pics/rooms/<slug-T#>n-{W,WF,WB}.png"""
import sys, numpy as np, guide as G
from PIL import Image; from scipy import signal
from concurrent.futures import ProcessPoolExecutor
def find(r):  # least squares over the three: drawn = asked * k + shift
    w = Image.open(f'raw/pics/rooms/{r}-W.png').convert('RGB').resize((1672//G.Z, 941//G.Z), Image.LANCZOS); E = G.grad(w); g = G.stand(r, Image.new('RGBA', (1672, 941), (206, 206, 204, 255))).convert('RGB'); Q = G.people(r); best = (-9,)
    T = [g.crop((round((x-9)*16.72), round((y-s)*9.41), round((x+9)*16.72), round(y*9.41))) for _, x, y, s in Q]
    for k in np.arange(.66, 1.21, .02):
        cs = []
        for c in T:   # each person's match map, moved so that all three agree on one shift
            t = G.grad(c.resize((round(c.width*k/G.Z), round(c.height*k/G.Z)), Image.LANCZOS)); t0 = t-t.mean(); v = signal.fftconvolve(E*E, np.ones_like(t), 'valid')-signal.fftconvolve(E, np.ones_like(t), 'valid')**2/t.size
            cc = signal.fftconvolve(E, t0[::-1, ::-1], 'valid')/np.sqrt(np.maximum(v, 1)*(t0**2).sum()); i = np.unravel_index(cc.argmax(), cc.shape); cs.append((cc[i], (i[1]+t.shape[1]/2)/w.width*100, (i[0]+t.shape[0])/w.height*100))
        m = float(np.mean([c[0] for c in cs]))
        if m > best[0]: best = (m, k, cs)
    m, k, cs = best; dx = np.median([c[1]-x*k for c, (_, x, y, s) in zip(cs, Q)]); dy = np.median([c[2]-y*k for c, (_, x, y, s) in zip(cs, Q)]); return m, float(k), float(dx), float(dy)
def one(r):
    m, k, x0, y0 = find(r); a = (max(0, x0), max(0, y0), min(100, x0+100*k), min(100, y0+100*k)); im = {l: Image.open(f'raw/pics/rooms/{r}-{l}.png') for l in ('W', 'WF', 'WB')}
    for l, p in im.items(): W, H = p.size; p.resize((1672, 941), Image.LANCZOS, (a[0]*W/100, a[1]*H/100, a[2]*W/100, a[3]*H/100)).save(f'raw/pics/rooms/{r}n-{l}.png')
    return f'{r}: people drawn at {k:.0%} of the guide (match {m:.2f}); kept x {a[0]:.0f}-{a[2]:.0f}, y {a[1]:.0f}-{a[3]:.0f}, stretch off by {((a[2]-a[0])/(a[3]-a[1])-1):+.1%}'
if __name__ == '__main__':
    with ProcessPoolExecutor(3) as ex: print(*ex.map(one, sys.argv[1:]), sep='\n')
