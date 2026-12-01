"""E-0425 step 1, the code check: every cut quest room (1824 x 1024, the stage's walking line FOOT = 0.865 of the height) measured
under the walking line, never viewed. Writes one row a room with the bands' numbers.
  python3 -I measure.py <locations root> <out.json>
Bands: A = just above the line (0.80-0.865 of the height), B = under it (0.865-1.0).
  clear   B's transparent share (sky showing under the feet: a drop)
  water   B's blue-water share minus A's (water nearer the viewer than the floor)
  dark    B's near-black share minus A's (a pit or a void)
  ledge   the longest horizontal edge inside B (a ledge, cliff lip or wall top under the feet), share of the width
  shift   the colour distance between A and B (the floor changes material below the line)"""
import json, os, sys, glob
import numpy as np
from PIL import Image
from concurrent.futures import ProcessPoolExecutor

H, W = 1024, 1824
FOOT = 0.865


def one(p):
    im = Image.open(p).convert('RGBA')
    a = np.asarray(im.resize((456, 256), Image.BILINEAR)).astype(np.float32)
    rgb, al = a[..., :3], a[..., 3]
    y0, yf = int(256 * 0.80), int(256 * FOOT)
    A, B = slice(y0, yf), slice(yf, 256)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    mx, mn = rgb.max(-1), rgb.min(-1)
    sat = (mx - mn) / np.maximum(mx, 1)
    lum = 0.299 * r + 0.587 * g + 0.114 * b
    opaque = al > 128
    water = (b > r + 18) & (b >= g - 10) & (sat > 0.22) & opaque
    dark = (lum < 38) & opaque
    share = lambda m, s: float(m[s].mean())
    # horizontal edges: the vertical luminance gradient; a column counts if any of three adjacent rows is strong (a tilted line)
    L = np.where(opaque, lum, 255.0)
    gy = np.abs(L[2:] - L[:-2]) > 28  # row i is image row i+1
    rows = gy[yf + 1:252]
    ledge = float((rows[:-2] | rows[1:-1] | rows[2:]).mean(1).max()) if len(rows) >= 3 else 0.0
    ma = rgb[A][opaque[A]].mean(0) if opaque[A].any() else np.zeros(3)
    mb = rgb[B][opaque[B]].mean(0) if opaque[B].any() else np.zeros(3)
    return dict(path=p, clear=round(1 - share(opaque, B), 4), water=round(share(water, B) - share(water, A), 4),
                waterB=round(share(water, B), 4), dark=round(share(dark, B) - share(dark, A), 4), darkB=round(share(dark, B), 4),
                ledge=round(ledge, 4), shift=round(float(np.linalg.norm(ma - mb)), 1))


if __name__ == '__main__':
    root, out = sys.argv[1], sys.argv[2]
    paths = sorted(glob.glob(os.path.join(root, '*/*/cut/room-*.png')))
    with ProcessPoolExecutor(3) as ex: rows = list(ex.map(one, paths, chunksize=16))
    for r in rows: r['id'] = os.path.relpath(r.pop('path'), root).replace('/cut/', '/').removesuffix('.png')
    json.dump(rows, open(out, 'w'), indent=0)
    print(len(rows), 'rooms')
