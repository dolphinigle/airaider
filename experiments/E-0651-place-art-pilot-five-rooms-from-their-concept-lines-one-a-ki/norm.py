"""Brings a room to the game's scale: crops its three pictures alike until the guide's people stand at their own size and place.  python3 norm.py <slug-T#> ... -> raw/pics/rooms/<slug-T#>n-{W,WF,WB}.png"""
import sys, numpy as np, guide as G
from PIL import Image; from scipy import signal, ndimage
from concurrent.futures import ProcessPoolExecutor
def find(r):  # drawn = asked * k + shift, one k and one shift for the three together, so bars or a table over one of them do not mislead it
    w = Image.open(f'raw/pics/rooms/{r}-W.png').convert('RGB').resize((1672//G.Z, 941//G.Z), Image.LANCZOS); E = G.grad(w); g = G.stand(r, Image.new('RGBA', (1672, 941), (206, 206, 204, 255))).convert('RGB'); Q = G.people(r); best = (-9,); hh, ww = E.shape
    box = [((x-9)*16.72, (y-s)*9.41, (x+9)*16.72, y*9.41) for _, x, y, s in Q]
    for k in np.arange(.54, 1.21, .02):
        X0, X1, Y0, Y1 = -12, ww-int(ww*k)+12, -12, hh-int(hh*k)+12     # the shift, in small pixels
        if X1 <= X0 or Y1 <= Y0: X0, X1, Y0, Y1 = min(X0, X1), max(X0, X1)+1, min(Y0, Y1), max(Y0, Y1)+1
        tot = np.zeros((Y1-Y0, X1-X0))
        for b in box:
            c = g.crop(tuple(map(round, b))); t = G.grad(c.resize((round(c.width*k/G.Z), round(c.height*k/G.Z)), Image.LANCZOS)); t0 = t-t.mean(); o = np.ones_like(t); v = signal.fftconvolve(E*E, o, 'valid')-signal.fftconvolve(E, o, 'valid')**2/t.size
            cc = signal.fftconvolve(E, t0[::-1, ::-1], 'valid')/np.sqrt(np.maximum(v, 1)*(t0**2).sum()); cc = ndimage.maximum_filter(cc, (35, 61))   # each may stand a little off, up to 5% of the picture
            ys = np.arange(Y0, Y1)+round(b[1]*k/G.Z); xs = np.arange(X0, X1)+round(b[0]*k/G.Z)
            ok = ((ys >= 0) & (ys < cc.shape[0]))[:, None] & ((xs >= 0) & (xs < cc.shape[1]))[None]; tot += np.where(ok, cc[np.clip(ys, 0, cc.shape[0]-1)][:, np.clip(xs, 0, cc.shape[1]-1)], -.2)/3
        i = np.unravel_index(tot.argmax(), tot.shape)
        if tot[i] > best[0]: best = (float(tot[i]), float(k), (X0+i[1])/ww*100, (Y0+i[0])/hh*100)
    return best
def one(r):
    m, k, x0, y0 = find(r); a = (max(0, x0), max(0, y0), min(100, x0+100*k), min(100, y0+100*k)); im = {l: Image.open(f'raw/pics/rooms/{r}-{l}.png') for l in ('W', 'WF', 'WB')}
    for l, p in im.items(): W, H = p.size; p.resize((1672, 941), Image.LANCZOS, (a[0]*W/100, a[1]*H/100, a[2]*W/100, a[3]*H/100)).save(f'raw/pics/rooms/{r}n-{l}.png')
    return f'{r}: people drawn at {k:.0%} of the guide (match {m:.2f}); kept x {a[0]:.0f}-{a[2]:.0f}, y {a[1]:.0f}-{a[3]:.0f}, stretch off by {((a[2]-a[0])/(a[3]-a[1])-1):+.1%}'
if __name__ == '__main__':
    with ProcessPoolExecutor(3) as ex: print(*ex.map(one, sys.argv[1:]), sep='\n')
