"""E-0429 fix: cut the separate splash and faces (split.mjs) by shape, with the edge check, into raw/cut/ (the old cuts kept in raw/cut-v1/).
Splash: the alpha bounding box. Faces: connected shapes (alpha > 40, closed a little) each go to the quadrant holding most of their mass;
each quadrant's shapes are cropped together, centred on a square, 256 px.
Check (no re-rolls): a figure fails when more than 3 px of alpha > 40 lie on the outer 2 px of the image on any side; a face may touch only
the bottom of the image (its chest). Writes looks/<tag>.json "split_check" and prints pass/fail.
  python3 cut2.py <tag ...>"""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(HERE, 'raw', 'art2'); OUT = os.path.join(HERE, 'raw', 'cut')
FACES = ['face', 'face-happy', 'face-serious', 'face-shocked']  # top left, top right, bottom left, bottom right

def edges(m):
    return {'top': int(m[:2].sum()), 'bottom': int(m[-2:].sum()), 'left': int(m[:, :2].sum()), 'right': int(m[:, -2:].sum())}

def one(tag):
    res = {}
    im = np.asarray(Image.open(os.path.join(SRC, f'{tag}-splash.png')).convert('RGBA')); a = im[..., 3] > 40
    e = edges(a); res['splash'] = {'edges_px': e, 'pass': all(v <= 3 for v in e.values()), 'transparent': round(float((im[..., 3] < 10).mean()), 2)}
    ys, xs = np.where(a); p = 8
    crop = im[max(0, ys.min() - p):ys.max() + p + 1, max(0, xs.min() - p):xs.max() + p + 1]
    Image.fromarray(crop, 'RGBA').save(os.path.join(OUT, f'{tag}-splash.webp'), 'WEBP', quality=90, method=4)
    res['splash']['size'] = [int(crop.shape[1]), int(crop.shape[0])]
    fm = np.asarray(Image.open(os.path.join(SRC, f'{tag}-faces.png')).convert('RGBA')); fa = fm[..., 3] > 40; H, W = fa.shape
    lab, n = ndimage.label(ndimage.binary_closing(fa, iterations=2))
    # two portraits stacked in one column can join through a hairline (the upper chest meeting the lower head at the middle): a shape
    # that spans the middle and is at most 12 drawn px wide on some row of the middle band is split there; a wider join stays merged and fails
    splits = []
    for i in range(1, n + 1):
        sl = ndimage.find_objects(lab)[i - 1]
        if sl is None or sl[0].start > 0.4 * H or sl[0].stop < 0.6 * H: continue
        w = ((lab == i) & fa).sum(1); band = range(int(0.4 * H), int(0.6 * H)); y = min(band, key=lambda r: w[r])
        if w[y] <= 12:
            lab[y:][lab[y:] == i] = n + 1 + len(splits); lab[y] = np.where(lab[y] == n + 1 + len(splits), 0, lab[y]); splits.append(int(y))
    n += len(splits)
    # the closing erodes the image border (border value 0), so drawn pixels there have no shape: each takes its nearest shape's label,
    # or the edge check would never see a face touching the image edge
    miss = fa & (lab == 0)
    if miss.any():
        _, (iy, ix) = ndimage.distance_transform_edt(lab == 0, return_indices=True); lab = np.where(miss, lab[iy, ix], lab)
    quad = np.zeros_like(lab)
    for i in range(1, n + 1):
        yy, xx = np.where(lab == i); q = int(yy.mean() >= H / 2) * 2 + int(xx.mean() >= W / 2)  # the quadrant holding its mass centre
        quad[lab == i] = q + 1
    res['faces'] = {'_split_rows': splits} if splits else {}
    for q, name in enumerate(FACES):
        m = (quad == q + 1) & fa
        if m.sum() < 500: res['faces'][name] = {'pass': False, 'why': 'no face found in its quadrant'}; continue
        e = edges(m); ok = e['top'] <= 3 and e['left'] <= 3 and e['right'] <= 3
        yy, xx = np.where(m); y0, y1, x0, x1 = yy.min(), yy.max() + 1, xx.min(), xx.max() + 1
        # how much of the shape crosses into another quadrant (a merged pair)
        cross = float(((yy >= H / 2) != (q >= 2)).mean() + ((xx >= W / 2) != (q % 2 == 1)).mean())
        side = max(y1 - y0, x1 - x0) + 12; cy, cx = (y0 + y1) // 2, (x0 + x1) // 2
        sq = np.zeros((side, side, 4), np.uint8); src = fm.copy(); src[..., 3] = np.where(m | ((quad == q + 1) & (fm[..., 3] > 0)), fm[..., 3], 0)
        sy, sx = cy - side // 2, cx - side // 2
        ys0, xs0 = max(0, sy), max(0, sx); ys1, xs1 = min(H, sy + side), min(W, sx + side)
        sq[ys0 - sy:ys1 - sy, xs0 - sx:xs1 - sx] = src[ys0:ys1, xs0:xs1]
        Image.fromarray(sq, 'RGBA').resize((256, 256), Image.LANCZOS).save(os.path.join(OUT, f'{tag}-{name}.webp'), 'WEBP', quality=90, method=4)
        res['faces'][name] = {'edges_px': e, 'pass': ok and cross < 0.05, 'crosses_quadrant': round(cross, 3), 'box': [int(x0), int(y0), int(x1), int(y1)]}
    res['pass'] = res['splash']['pass'] and all(f['pass'] for k, f in res['faces'].items() if not k.startswith('_'))
    lp = os.path.join(HERE, 'looks', tag + '.json'); L = json.load(open(lp)); L['split_check'] = res; json.dump(L, open(lp, 'w'), indent=1)
    print(tag, 'PASS' if res['pass'] else 'FAIL', 'splash', res['splash']['edges_px'], {k: (v['pass'], v.get('edges_px'), v.get('crosses_quadrant')) if isinstance(v, dict) else v for k, v in res['faces'].items()})
    return res['pass']

if __name__ == '__main__':
    ok = [one(t) for t in sys.argv[1:]]
    sys.exit(0 if all(ok) else 1)
