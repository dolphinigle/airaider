# E-0384: cut one transparent 3x3 sheet (the API's background "transparent"; the model ignored the magenta key on three test sheets)
# into nine 256 px transparent PNGs, the same output as E-0212's cut.py (trim, centre on a square canvas with an 8% margin, 256 px).
# Gutters are found, not assumed (E-0379: they can sit off centre): within 90 px of each third line, the row or column with the least
# alpha. Prints any cut line that crosses opaque pixels (an icon crossing its cell line; its piece still goes whole to one cell).
#   python3 cut-alpha.py <sheet.png> <out dir> <name1,...,name9> [grid, default 3]   (E-0379's goods icons: grid 2)
import sys
import numpy as np
from PIL import Image
from scipy import ndimage

src, outdir, names = sys.argv[1], sys.argv[2], sys.argv[3].split(',')
N = int(sys.argv[4]) if len(sys.argv) > 4 else 3
im = Image.open(src).convert('RGBA'); a = np.asarray(im)
al = a[..., 3].astype(float); H, W = al.shape

def gutters(profile, n):
    cuts = [0]
    for k in range(1, N):
        c = round(k * n / N); lo, hi = c - 90, c + 90
        win = profile[lo:hi]
        best = np.flatnonzero(win == win.min())
        cuts.append(lo + int(best[len(best) // 2]))
    return cuts + [n]

xs, ys = gutters(al.sum(axis=0), W), gutters(al.sum(axis=1), H)
for k in range(1, N):
    if al[:, xs[k]].max() > 40: print(f'column cut {xs[k]} crosses opaque pixels ({int((al[:, xs[k]] > 40).sum())} px)')
    if al[ys[k], :].max() > 40: print(f'row cut {ys[k]} crosses opaque pixels ({int((al[ys[k], :] > 40).sum())} px)')
print('cuts x', xs, 'y', ys)
# Each connected piece of the whole sheet goes whole to the cell that holds its centre, so an icon poking across a cut line (a horn,
# a curl of smoke) keeps its tip instead of being clipped.
lab, n = ndimage.label(al > 8)
cents = ndimage.center_of_mass(np.ones_like(al), lab, range(1, n + 1))
sizes = ndimage.sum(np.ones_like(al), lab, range(1, n + 1))
cell_of = np.zeros(n + 1, int) - 1
for k, (cy, cx) in enumerate(cents):
    r = next(j for j in range(N) if cy < ys[j + 1]); c = next(j for j in range(N) if cx < xs[j + 1])
    cell_of[k + 1] = r * N + c
for i, name in enumerate(names):
    ids = [k for k in range(1, n + 1) if cell_of[k] == i]
    big = max((sizes[k - 1] for k in ids), default=0)
    keep = [k for k in ids if sizes[k - 1] >= 0.03 * big]            # cut.py's rule: islands under 3% of the largest go clear
    mask = np.isin(lab, keep)
    mask = ndimage.binary_dilation(mask, iterations=2) & (al > 0)    # the soft edge just outside the 8 threshold
    out = a.copy(); out[~mask, 3] = 0
    ic = Image.fromarray(out, 'RGBA')
    bbox = ic.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
    ic = ic.crop(bbox); s = int(max(ic.size) * 1.08)
    canvas = Image.new('RGBA', (s, s), (0, 0, 0, 0)); canvas.paste(ic, ((s - ic.size[0]) // 2, (s - ic.size[1]) // 2))
    canvas.resize((256, 256), Image.LANCZOS).save(f'{outdir}/{name}.png')
