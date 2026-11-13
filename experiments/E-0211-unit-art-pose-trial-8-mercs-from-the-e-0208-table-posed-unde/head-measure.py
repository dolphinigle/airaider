# E-0211 stand-in head measure: python3 head-measure.py <png> [--figures]  (sheet: per box; --figures: per figure in a loose image)
# Head = top of the brown hair to the tunic collar (first row with a band of the grey tunic), the calibration unit for the stand-in library
# (designer: "you want to calibrate it properly since this will be the 'template' so it has to be absolutely corect").
import sys, numpy as np
from PIL import Image
def runs(m, gap=3):
    xs = np.where(m)[0]; g = []
    for x in xs:
        if g and x - g[-1][-1] <= gap: g[-1].append(x)
        else: g.append([x])
    return [(q[0], q[-1]) for q in g]
def head(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    hair = (r > 70) & (r < 175) & (g > 40) & (g < 125) & (b < 95) & (r - b > 45) & (r > g)
    tunic = (r > 120) & (r < 200) & (abs(r - g) < 18) & (r - b > 6) & (r - b < 40)
    hr = np.where(hair.sum(1) >= 3)[0]
    if not len(hr): return None
    top = hr[0]; rows = np.where(tunic.sum(1) >= 8)[0]; rows = rows[rows > top + 10]
    return (top, rows[0]) if len(rows) else None
def boxes(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; cy = (b > 150) & (g > 100) & (b - r > 50); out = []
    hl = runs(cy.mean(1) > 0.5)
    for k in range(len(hl) - 1):
        y0, y1 = hl[k][1] + 1, hl[k + 1][0]
        if y1 - y0 < 100: continue
        vl = runs(cy[y0 + 20:y1 - 20].mean(0) > 0.5)
        out += [(vl[c][1] + 1, y0, vl[c + 1][0], y1) for c in range(len(vl) - 1) if vl[c + 1][0] - vl[c][1] > 60]
    return out
if __name__ == '__main__':
    a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int)
    if '--figures' in sys.argv:
        key = (a[..., 0] > 170) & (a[..., 2] > 170) & (a[..., 1] < 110)
        for c0, c1 in [c for c in runs((~key).sum(0) > 2, 6) if c[1] - c[0] > 30]:
            print(c0, c1, head(a[:, c0:c1 + 1]))
    else:
        for i, (x0, y0, x1, y1) in enumerate(boxes(a)):
            h = head(a[y0:y1, x0:x1]); print(i, y1 - y0, h, (h[1] - h[0]) if h else None)
