"""python3 icewater.py <page folder> <finished water, e.g. TUwater> <season's whole.png> <season's water, e.g. TUSwater> [frozen]   the living water's mask for a season with ice: it keeps only what is still open, dark blue water in that season's picture; frozen = none at all (round 77)"""
import sys, numpy as np; from PIL import Image; from scipy import ndimage as N
O, A, wf, B = sys.argv[1:5]; M = np.asarray(Image.open(f'{O}/sky/tg-{A}.webp').convert('RGBA')).astype('float32'); h, w = M.shape[:2]
a = N.gaussian_filter(np.asarray(Image.open(wf).convert('RGB').resize((3840, 1600), Image.LANCZOS)).astype('float32')[:h], (2, 2, 0)); L = a.mean(-1); b = a[..., 2]-a[..., 0]
k = np.zeros((h, w)) if 'frozen' in sys.argv else N.gaussian_filter(N.binary_opening((L < 175) & (b > 85), iterations=2).astype('float32'), 2); m = M[..., 3] > 100
M[..., 3] *= k; Image.fromarray(M.clip(0, 255).astype('uint8')).save(f'{O}/sky/tg-{B}.webp', quality=90); print(B, 'open water left', f'{k[m].mean():.0%}')
