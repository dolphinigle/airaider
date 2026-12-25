# Slips in the c3 pictures mended: Magic's and Spirit's filter icons in the relic picture (taken from the person picture), and the half stars drawn full on the big card
from PIL import Image
import numpy as np
op = lambda k: np.asarray(Image.open(f'raw/pics/{k}.png').convert('RGB')).copy()
def half(a, x, y, w, h):
    X = slice(x + w // 2 + 1, x + w + 2); s = a[y - 2:y + h + 2, X].astype(float); r, b = s[..., 0], s[..., 2]; m = np.clip((r - b - 25) / 60, 0, 1)[..., None] * np.clip((s.sum(2) - 200) / 120, 0, 1)[..., None]
    a[y - 2:y + h + 2, X] = (s * (1 - m) + np.array([92, 68, 42]) * m).clip(0, 255)
R, P = op('c3-relic-a'), op('c3-person-a')
# round buttons: the rims' gold, by the best shift between the two pictures over the sword and bow buttons
g = lambda a: a.astype(float).sum(2); y0, y1, x0, x1 = 80, 134, 1255, 1355
A = g(R)[y0:y1, x0:x1]; best = max((np.corrcoef(A.ravel(), g(P)[y0 + dy:y1 + dy, x0 + dx:x1 + dx].ravel())[0, 1], dx, dy) for dx in range(-8, 9) for dy in range(-6, 7)); print('shift', best)
if __name__ == '__main__':
    c, dx, dy = best; yy, xx = np.mgrid[y0:y1, 1380:1500]; S = P[y0 + dy:y1 + dy, 1380 + dx:1500 + dx].astype(float)
    for cx in (1414, 1465): m = np.clip(25 - np.hypot(xx - cx, yy - 103), 0, 1)[..., None]; R[y0:y1, 1380:1500] = R[y0:y1, 1380:1500] * (1 - m) + S * m
    half(R, 900, 609, 11, 11); half(P, 896, 546, 11, 10); half(P, 898, 602, 10, 11)
    Image.fromarray(R).save('raw/pics/c3-relic-c.png'); Image.fromarray(P).save('raw/pics/c3-person-c.png')
