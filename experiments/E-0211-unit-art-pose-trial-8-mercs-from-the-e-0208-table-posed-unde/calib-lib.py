import sys, json, os, numpy as np
from PIL import Image, ImageDraw
here = os.path.dirname(os.path.abspath(__file__)) if "__file__" in dir() else here
def runs(m):
    xs = np.where(m)[0]; g = []
    for x in xs:
        if g and x - g[-1][-1] <= 3: g[-1].append(x)
        else: g.append([x])
    return [(q[0], q[-1]) for q in g]
def boxes(img):
    a = np.asarray(img.convert('RGB')).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    cy = (b > 150) & (g > 100) & (b - r > 50); hl = runs(cy.mean(1) > 0.5); out = []
    for k in range(len(hl) - 1):
        y0, y1 = hl[k][1] + 1, hl[k + 1][0]
        if y1 - y0 < 100: continue
        vl = runs(cy[y0 + 20:y1 - 20].mean(0) > 0.5)
        out += [(vl[c][1] + 1, y0, vl[c + 1][0], y1) for c in range(len(vl) - 1) if vl[c + 1][0] - vl[c][1] > 60]
    return out
def figs(name):
    img = Image.open(os.path.join(here, 'raw', 'lib', f'sheet-{name}.png')).convert('RGBA'); res = []
    for (x0, y0, x1, y1) in boxes(img):
        c = img.crop((x0 + 3, y0 + 3, x1 - 3, y1 - 3)); a = np.asarray(c).astype(int)
        bg = ((a[..., 0] > 170) & (a[..., 2] > 170) & (a[..., 1] < 110)) | ((a[..., 2] > 150) & (a[..., 1] > 100) & (a[..., 2] - a[..., 0] > 50))
        m = np.asarray(c).copy(); m[..., 3] = np.where(bg, 0, 255); ys, xs = np.where(~bg)
        res.append((Image.fromarray(m).crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)), y1 - y0))
    assert len(res) == 14, f'{name}: {len(res)} boxes'
    return res
A, B = figs('A'), figs('B')
# walk frames from the dedicated walk pair (raw/lib/walk-2.png, picked by eye: a natural stride, the passing foot at mid-shin), scaled so
# the passing frame stands at the full height (its pseudo box height makes unit / bh = cm * ppc / passing height)
wimg = Image.open(os.path.join(here, 'raw', 'lib', 'walk-2.png')).convert('RGBA'); wa = np.asarray(wimg).astype(int)
wkey = (wa[..., 0] > 170) & (wa[..., 2] > 170) & (wa[..., 1] < 110); wcols = runs((~wkey).sum(0) > 2)
wcols = [c for c in wcols if c[1] - c[0] > 30]; assert len(wcols) == 2, wcols
wm = np.asarray(wimg).copy(); wm[..., 3] = np.where(wkey, 0, 255); wcut = Image.fromarray(wm); WALK = []
for c0, c1 in wcols:
    ys = np.where((~wkey[:, c0:c1 + 1]).any(1))[0]; WALK.append(wcut.crop((c0, ys.min(), c1 + 1, ys.max() + 1)))
wbh = WALK[1].height * A[0][1] / A[0][0].height

# per-figure size corrections, set by eye on calib-strip.png so every head matches idle A's (E-0211 calibration)
CAL = json.load(open(os.path.join(here, 'calib.json'))) if os.path.exists(os.path.join(here, 'calib.json')) else {}
HEAD_TOP_FRAC, HEAD_CHIN_FRAC = 0.0, 0.30
