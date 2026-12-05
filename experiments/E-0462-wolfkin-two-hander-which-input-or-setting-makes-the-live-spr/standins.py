"""E-0462 follow-up: t-v76's 14 stand-ins, one per cell (cells from t-v76's cyan lines, cut.py T_ROWS/T_COLS), in the prompt's cell order.
standins() -> [(name, (y0, y1, x0, x1) cell box, (t, b, l, r) stand-in alpha box)] at half size (640x504)."""
import numpy as np
from PIL import Image
NAMES = ['idle', 'idle-b', 'leisure', 'rest', 'rest-b', 'serious', 'hurt', 'celebrate', 'work', 'work-b', 'walk', 'walk-b', 'windup', 'attack']
ROWS = [(0, 166), (169, 335), (338, 504)]
COLS = [[(0, 125), (128, 254), (257, 382), (385, 511), (514, 640)]] * 2 + [[(0, 125), (128, 254), (257, 382), (385, 640)]]
T76 = '/home/irvan/airaider/4/v5/server/unitart/t-v76.png'


def cyan_mask(a):
    r, g, b, al = (a[..., i].astype(int) for i in range(4))
    return (g > 170) & (b > 170) & (r < 120) & (al > 128)


def standins(a=None):
    a = np.asarray(Image.open(T76).convert('RGBA')) if a is None else a
    fig = (a[..., 3] >= 128) & ~cyan_mask(a)
    out, i = [], 0
    for (y0, y1), cols in zip(ROWS, COLS):
        for x0, x1 in cols:
            m = fig[y0:y1, x0:x1]
            ys = np.where(m.sum(1) >= 1)[0]; xs = np.where(m.sum(0) >= 1)[0]
            out.append((NAMES[i], (y0, y1, x0, x1), (y0 + ys[0], y0 + ys[-1] + 1, x0 + xs[0], x0 + xs[-1] + 1))); i += 1
    return out


if __name__ == '__main__':
    for s in standins(): print(s)
