# E-0615 pt 2053: centre the winter paper's masthead title in its taller band. The title's ink is lifted as a soft matte against the
# cream behind it (each column's background blended between the clean rows just above and below the title), the area is refilled as
# that background, and the ink is set back dy pixels lower. Usage: movetitle.py IN OUT x0 x1 y0 y1 dy
import sys; import numpy as np; from PIL import Image
src, out = sys.argv[1], sys.argv[2]; x0, x1, y0, y1, dy = map(int, sys.argv[3:8])
a = np.asarray(Image.open(src).convert('RGB')).astype(float)
reg = a[y0:y1, x0:x1].copy(); n = y1 - y0
top, bot = a[y0 - 3:y0].mean(0)[x0:x1], a[y1:y1 + 3].mean(0)[x0:x1]
t = ((np.arange(n) + 0.5) / n)[:, None, None]
bg = top[None] * (1 - t) + bot[None] * t
L, BL = reg.mean(2), bg.mean(2)
inkL = np.percentile(L, 2)
ink = np.median(reg[L <= np.percentile(L, 1)], 0)
# alpha = where the pixel sits on the line from its background to the ink; a pixel off that line (the mural's own colours) is not ink
d = bg - ink[None, None]; v = reg - ink[None, None]
alpha = 1 - np.clip((v * d).sum(2) / np.maximum((d * d).sum(2), 1), 0, 1)
off = np.linalg.norm(v - (1 - alpha)[..., None] * d, axis=2)
alpha[(off > 22) | (alpha < 0.1)] = 0
# feather for the background swap at the region's sides
w = np.ones(x1 - x0); f = 14; w[:f] = np.linspace(0, 1, f); w[-f:] = np.linspace(1, 0, f)
res = a.copy()
res[y0:y1, x0:x1] = reg * (1 - w[None, :, None]) + bg * w[None, :, None]
# the target area: its own background stays, the ink is laid over it
A = np.zeros(a.shape[:2]); A[y0 + dy:y1 + dy, x0:x1] = alpha * w[None, :]
res = res * (1 - A[..., None]) + ink[None, None, :] * A[..., None]
Image.fromarray(res.round().clip(0, 255).astype('uint8')).save(out); print('ok', out, 'ink', ink.round())
