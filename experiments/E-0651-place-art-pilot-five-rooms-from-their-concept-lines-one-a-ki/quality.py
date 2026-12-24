"""Sharpness (mean edge strength of the finest detail) and how much front there is.  python3 quality.py <folder or .> <suffix> <slug-T#> ..."""
import sys, numpy as np; from PIL import Image; from scipy import ndimage as N
from concurrent.futures import ThreadPoolExecutor
d, suf = sys.argv[1:3]
def one(r):
    p = f'raw/pics/rooms/{d}/{r}{"" if suf == "-" else suf}-'; w = np.asarray(Image.open(p+'WB.png').convert('L').resize((1672, 941), Image.LANCZOS)).astype(float); s = np.abs(w-N.gaussian_filter(w, 1.2)).mean()
    a = np.asarray(Image.open(p+'WF.png').convert('RGBA').resize((836, 470)))[..., 3] > 128; return f'{r}: sharpness {s:.2f}, front covers {a.mean():.0%} (top quarter {a[:118].mean():.0%}, bottom half {a[235:].mean():.0%})'
with ThreadPoolExecutor(3) as ex: print(*ex.map(one, sys.argv[3:]), sep='\n')
