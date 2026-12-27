"""python3 splitcheck.py <country picture> <layer picture> ...   how well a layer kept the whole picture's places: likeness where the layer is painted, and its shift and size, found on blocks"""
import sys, numpy as np; from PIL import Image; from scipy import ndimage as N
W = Image.open(sys.argv[1]).convert('RGB'); w, h = W.size; A = np.asarray(W.convert('L'), float); hp = lambda a: a-N.gaussian_filter(a, 10); G = hp(A)
for f in sys.argv[2:]:
    im = Image.open(f).convert('RGB'); s0 = im.size; im = im.resize((w, h), Image.LANCZOS); a = np.asarray(im, int); m = ~((a[..., 0] > 165) & (a[..., 2] > 165) & (a[..., 1] < 115)); g = hp(np.asarray(im.convert('L'), float)); R = []
    for y in range(30, h-90, 45):
        for x in range(30, w-110, 75):
            if m[y:y+60, x:x+80].mean() < .97: continue
            p = g[y:y+60, x:x+80]; p = (p-p.mean())/(p.std()+1e-6); y0, x0 = max(y-24, 0), max(x-24, 0); q = G[y0:y+84, x0:x+104]
            import numpy.fft as F; ones = np.ones_like(p); sh = q.shape; f2 = F.rfft2(q, sh); c = F.irfft2(f2*np.conj(F.rfft2(p, sh)), sh); sm = F.irfft2(f2*np.conj(F.rfft2(ones, sh)), sh); s2 = F.irfft2(F.rfft2(q*q, sh)*np.conj(F.rfft2(ones, sh)), sh); r = c/np.sqrt(np.maximum(s2-sm**2/p.size, 1)*p.size); r = r[:sh[0]-59, :sh[1]-79]; j = np.unravel_index(r.argmax(), r.shape); R.append((x+40, y+30, x0+j[1]-x, y0+j[0]-y, r[j]))
    R = np.array(R); k = R[R[:, 4] > .5] if len(R) else R; rows = np.nonzero(m.mean(1) > .02)[0]
    print(f.split('/')[-1], s0, f'painted {m.mean():.0%}, rows {rows[0]/h:.0%} to {rows[-1]/h:.0%}; blocks {len(R)}, found again {len(k)}', end='')
    if len(k) > 5: sx = np.polyfit(k[:, 0], k[:, 2], 1); sy = np.polyfit(k[:, 1], k[:, 3], 1); print(f'; shift x {np.median(k[:, 2]):.0f}, y {np.median(k[:, 3]):.0f} px, spread {np.percentile(np.abs(k[:, 2]-np.median(k[:, 2])), 90):.0f}/{np.percentile(np.abs(k[:, 3]-np.median(k[:, 3])), 90):.0f}, size x {1+sx[0]:.3f} y {1+sy[0]:.3f}, likeness {np.median(k[:, 4]):.2f}')
    else: print()
