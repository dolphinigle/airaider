"""The lake's near shore belongs to the near land (round 15): python3 shore.py <page folder>.  The grass under the lake, painted in the middle layer, moves into the near land at its place; the middle layer's lake is open down to nothing, and the game's water lies behind."""
import sys, numpy as np, strips as S; from PIL import Image; from scipy import ndimage as N
O = sys.argv[1]+'/sky/'; Z = S.Z; r = lambda y: round((y-S.Y0)*Z)
def once(n):   # always from the untouched cut
    import os, shutil; k = f'raw/strips/{n}-uncut.webp'; os.path.exists(k) or shutil.copy(O+f'tg-{n}.webp', k); return np.asarray(Image.open(k).convert('RGBA'), float)
F, M = once('front'), once('mid'); a = M[..., 3]; lake = a < 128; lake[:r(290)] = False; lake[r(478):] = False; l, n = N.label(lake); z = N.sum(lake, l, range(1, n+1)); lake = np.isin(l, 1+np.nonzero(z > 400)[0])
has = lake.any(0); last = np.where(has, 724-1-lake[::-1].argmax(0), 0); xs = np.arange(2172); line = np.interp(xs, xs[has], last[has]+1); line = N.median_filter(line, 5); print('lake from', round(xs[has][0]/Z+S.X0), 'to', round(xs[has][-1]/Z+S.X0), 'its near shore at', (np.percentile(line, [2, 50, 98])/Z+S.Y0).round())
Y = np.arange(724)[:, None]; under = Y >= line-1; w = N.gaussian_filter1d(np.random.default_rng(7).normal(size=2172), 6); under = np.where(has, under, Y >= line+w/np.abs(w).max()*5)
B = np.zeros_like(F); B[:724] = M; B[:724, :, 3] = a*under; af, ab = F[..., 3:]/255, B[..., 3:]/255; al = af+ab*(1-af); rgb = (F[..., :3]*af+B[..., :3]*ab*(1-af))/np.maximum(al, 1e-6); out = np.dstack([rgb, al[..., 0]*255])
in_ = np.zeros(2172, bool); in_[xs[has][0]:xs[has][-1]+1] = True; M2 = M.copy(); M2[..., 3] = np.where(under & in_, 0, a)
Image.fromarray(out.clip(0, 255).astype('uint8')).save(O+'tg-front.webp', quality=93, method=4); Image.fromarray(M2.clip(0, 255).astype('uint8')).save(O+'tg-midb.webp', quality=92, method=4)
o = out[..., 3] > 128; print('near land open below the shore: %.2f%%' % ((~o[r(480):]).mean()*100))
