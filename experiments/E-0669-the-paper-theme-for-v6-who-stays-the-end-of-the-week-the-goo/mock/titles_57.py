"""Week 57: the scribe's title and the accepted button set into the painted page, as mock/titles.py does for week 25. python3 mock/titles_57.py <picture> -> raw/pics/week-57-final.png"""
import sys, numpy as np
from PIL import Image
B = np.asarray(Image.open(f'raw/pics/{sys.argv[1]}.png').convert('RGB').resize((1672, 941), Image.LANCZOS)).astype(float); P = np.median(B[60:300, 1120:1130].reshape(-1, 3), 0); print('paper', P)
def bare(a, x0, y0, x1, y1): a[y0:y1, x0:x1] = P + np.random.RandomState(1).normal(0, 1.2, (y1 - y0, x1 - x0, 1))
def piece(f, w, h):
    i = Image.open(f'raw/pics/{f}.png').convert('RGB'); z = np.asarray(i).astype(int); m = z.min(2) < 225; r, c = np.where(m.sum(1) > 2)[0], np.where(m.sum(0) > 2)[0]; i = i.crop((c[0], r[0], c[-1] + 1, r[-1] + 1)); k = min(w / i.width, h / i.height); return i.resize((round(i.width * k), round(i.height * k)), Image.LANCZOS)
def lay(a, i, x, y): z = np.asarray(i).astype(float) / 255; z = np.where(z > .965, 1, z); a[y:y + i.height, x:x + i.width] *= z
for n, (x0, y0, x1, y1) in dict(title=(24, 16, 420, 86), button=(1382, 798, 1654, 926)).items():
    e = np.r_[B[y0, x0:x1], B[y1 - 1, x0:x1], B[y0:y1, x0], B[y0:y1, x1 - 1]]; print(n, 'ink on the edge of the place to clear', int((np.abs(e - P).max(1) > 40).sum()))
a = B.copy(); bare(a, 24, 16, 420, 86); bare(a, 1382, 798, 1654, 926); t = piece('title-57', 360, 72); lay(a, t, 34, 12 + (72 - t.height) // 2); b = piece('button-a', 254, 122); lay(a, b, 1518 - b.width // 2, 862 - b.height // 2); Image.fromarray(a.clip(0, 255).astype('u1')).save('raw/pics/week-57-final.png')
