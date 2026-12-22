# E-0615 pt 2053: erase the season names over the calendar row. The whole label strip (rows y0..y1) is refilled as paper: column by
# column, a straight blend between the clean rows just above and below, with grain added back at the paper's own spread (taken from
# the clean rows). The thin vertical season rules (columns still dark in the clean rows just below the names) are kept, a 1 px margin
# around them blended.
import sys; import numpy as np; from PIL import Image
src, out, y0, y1 = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
a = np.asarray(Image.open(src).convert('RGB')).astype(float); H, W, _ = a.shape
paper = np.median(a[y0:y1+1].mean(2))
below = a[y1+3:y1+7].mean(2) < paper - 30
rule = below.mean(0) > 0.75
keep = rule | np.roll(rule, 1) | np.roll(rule, -1)
above_rows, below_rows = a[y0-4:y0-1], a[y1+2:y1+5]
top, bot = np.median(above_rows, 0), np.median(below_rows, 0)
clean = np.concatenate([above_rows, below_rows])[:, ~keep]; dev = clean - np.median(clean, 0)
grain = 1.4826 * np.median(np.abs(dev), axis=(0, 1))   # robust: stray ink in the clean rows does not inflate it
rng = np.random.default_rng(15)
n = y1 - y0 + 1
for i in range(n):
    t = (i + 1) / (n + 1)
    row = top * (1 - t) + bot * t + rng.normal(0, 1, (W, 1)) * grain.mean()   # one grey grain, no colour speckle
    a[y0 + i][~keep] = row[~keep]
Image.fromarray(a.round().clip(0, 255).astype('uint8')).save(out); print('ok', out, 'grain', grain.round(1))
