"""Two pictures of a cut sheet as one flipping picture, laid over each other where they fit best.  flip.pair(set folder, unit, 8, 9, out)"""
import numpy as np
from PIL import Image
def pair(W, u, i, j, out, ms=550):
    A, B = (Image.open(f'{W}/pub/s/{u}-{k}.webp').convert('RGBA') for k in (i, j)); h = max(A.height, B.height); w = A.width + B.width; f = lambda m: (np.asarray(m.resize((m.width // 4, m.height // 4)))[..., 3] > 60)
    a, b = f(A), f(B); hh = max(a.shape[0], b.shape[0]); low = hh // 2; best = (-1, 0)
    pa = np.zeros((hh, a.shape[1] + 2 * b.shape[1]), bool); pa[hh - a.shape[0]:, b.shape[1]:b.shape[1] + a.shape[1]] = a
    for x in range(0, a.shape[1] + b.shape[1]):
        pb = pa[hh - b.shape[0]:, x:x + b.shape[1]] & b; s = int(pb.sum()) + 2 * int(pb[-(b.shape[0] // 3):].sum()); best = max(best, (s, x))   # the feet and the workpiece count most
    dx = (best[1] - b.shape[1]) * 4; x0 = min(0, dx); W2 = max(A.width, dx + B.width) - x0; F = []
    for m, x in ((A, -x0), (B, dx - x0)): c = Image.new('RGBA', (W2, h), (0, 0, 0, 0)); c.paste(m, (x, h - m.height)); F.append(c)
    F[0].save(out, save_all=True, append_images=F[1:], duration=ms, loop=0, quality=82, disposal=2); return W2, h
