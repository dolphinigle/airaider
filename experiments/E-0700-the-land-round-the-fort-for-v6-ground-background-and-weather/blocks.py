"""Shift of a painted strip against its plan, block by block (units of the 2172 px strip): python3 blocks.py taiga near ..."""
import sys, numpy as np, gate as K; from PIL import Image; from scipy import ndimage as N
def g(p): a = np.asarray(p, float); return a.mean(2), a
def blocks(n, k, s=130, r=26):
    A, a3 = g(Image.open(f'{K.H}/raw/earth/st-{n}-{k}.png').convert('RGB')); B, b3 = g(Image.open(f'{K.H}/raw/pics/st-{n}-{k}.png').convert('RGB').resize((2172, 724))); mag = lambda q: (np.minimum(q[..., 0], q[..., 2])-q[..., 1] > 120); bad = (np.abs(a3-128).max(2) < 6) | mag(a3) | mag(b3); out = []
    for y in range(r, 724-s-r, 90):
        for x in range(r, 2172-s-r, 90):
            if bad[y:y+s, x:x+s].mean() > .25: continue
            t = A[y:y+s, x:x+s]; t = t-t.mean(); w = B[y-r:y+s+r, x-r:x+s+r]; F = (s+2*r, s+2*r); c = np.fft.irfft2(np.fft.rfft2(w-w.mean(), F)*np.conj(np.fft.rfft2(t, F)), F)[:2*r+1, :2*r+1]; m = N.uniform_filter((w-w.mean())**2, s)[s//2:s//2+2*r+1, s//2:s//2+2*r+1]*s*s; c = c/np.sqrt(np.maximum(m, 1)*(t**2).sum()+1); j, i = np.unravel_index(c.argmax(), c.shape); out.append((x, y, i-r, j-r, round(float(c.max()), 2)))
    return out
if __name__ == '__main__':
    for k in sys.argv[2:]: o = [q for q in blocks(sys.argv[1], k)]; h = [q for q in o if q[4] > .5]; print(k, len(o), 'blocks, sure', len(h), 'middle shift', [float(np.median([q[i] for q in h])) for i in (2, 3)] if h else '', 'spread', [float(np.percentile([q[i] for q in h], 90)-np.percentile([q[i] for q in h], 10)) for i in (2, 3)] if h else '', 'likeness', round(float(np.median([q[4] for q in o])), 2))
