"""How far a painted strip moved against its plan: scale and shift.  python3 reg.py taiga far mid near ground"""
import sys, numpy as np, gate as K; from PIL import Image; from scipy import ndimage as N
from concurrent.futures import ProcessPoolExecutor as PX
def gr(a): a = N.gaussian_filter(a.mean(2), 1.2); return np.hypot(*np.gradient(a))
def reg(n, k, fn=None):
    P = np.asarray(Image.open(f'{K.H}/raw/earth/st-{n}-{k}.png').convert('RGB').resize((1086, 362), Image.LANCZOS), float); im = Image.open(fn or f'{K.H}/raw/pics/st-{n}-{k}.png').convert('RGB'); best = (-1,)
    gp = gr(P); ok = (np.abs(P-128).max(2) > 6) & ~((P[..., 0] > 200) & (P[..., 2] > 200) & (P[..., 1] < 90)); ok = N.binary_erosion(ok, iterations=4); gp = np.minimum(gp, 40)*ok
    for sx in np.arange(.86, 1.15, .02):
        for sy in np.arange(.86, 1.21, .02) if k in ('ground', 'far', 'mid', 'near') else (sx,):
            w, h = round(1086*sx), round(362*sy); A = np.asarray(im.resize((w, h), Image.BILINEAR), float); m = ~((A[..., 0] > 190) & (A[..., 2] > 190) & (A[..., 1] < 90)); m = N.binary_erosion(m, iterations=3); g = np.minimum(gr(A), 40); g = (g-g[m].mean())*m; F = (1086+256, 362+256); G = gp-gp[ok].mean()*ok
            c = np.fft.irfft2(np.fft.rfft2(G, F)*np.conj(np.fft.rfft2(g, F)), F); nrm = np.sqrt((g**2).sum()*(G**2).sum()); c /= nrm; y, x = np.unravel_index(c.argmax(), F); 
            if c[y, x] > best[0]: best = (round(float(c[y, x]), 3), round(float(sx), 2), round(float(sy), 2), int(x if x < F[1]/2 else x-F[1])*2, int(y if y < F[0]/2 else y-F[0])*2)
    return k, best
if __name__ == '__main__':
    with PX(3) as x: [print(k, 'likeness %s, scale %s x %s, shift %s, %s px' % b) for k, b in x.map(reg, [sys.argv[1]]*len(sys.argv[2:]), sys.argv[2:])]
