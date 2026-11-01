# E-0037: cut a six-figure hero sheet into splash + idle/walk/attack/hurt/celebrate (keyed PNGs), the 2x2 props sheet into four props.
#   python3 cut.py hero|hero4|pair|grid <sheet.png> <out-prefix>   |   python3 cut.py props <sheet.png> <out-prefix>
# Poses share one vertical window (top of the tallest to the lowest foot), so the UI scales them together on one baseline.
import sys
import numpy as np
from PIL import Image
from scipy import ndimage
POSES = ['splash', 'idle', 'walk', 'attack', 'hurt', 'celebrate']
SETS = {'hero': POSES, 'hero4': ['splash', 'idle', 'attack', 'hurt'], 'pair': ['walk', 'celebrate']}
def key(a):
    q = (a[..., :3] // 64).reshape(-1, 3); k = q[:, 0] * 16 + q[:, 1] * 4 + q[:, 2]
    bgc = np.median(a[..., :3].reshape(-1, 3)[k == np.bincount(k).argmax()], 0)
    d = np.sqrt(((a[..., :3] - bgc) ** 2).sum(-1))
    al = np.where(d < 60, 0, np.where(d < 120, (255 * (d - 60) / 60), 255)).astype(np.uint8)
    al[(a[..., 0] - a[..., 1] > 90) & (a[..., 2] - a[..., 1] > 90)] = 0   # magenta shadows the model paints under props
    # despill: pull magenta out of the fringe
    rgb = a[..., :3].copy(); fr = (al > 0) & (al < 255)
    rgb[..., 0] = np.where(fr, np.minimum(rgb[..., 0], rgb[..., 1] + 40), rgb[..., 0]); rgb[..., 2] = np.where(fr, np.minimum(rgb[..., 2], rgb[..., 1] + 40), rgb[..., 2])
    return np.dstack([rgb, al]).astype(np.uint8)
def save(rgba, m, box, out):
    y0, y1, x0, x1 = box; c = rgba[y0:y1, x0:x1].copy(); c[..., 3] = np.where(m[y0:y1, x0:x1], c[..., 3], 0)
    Image.fromarray(c).save(out)
kind, src, pre = sys.argv[1:4]
a = np.asarray(Image.open(src).convert('RGB')).astype(np.int32)
rgba = key(a); mask = rgba[..., 3] > 40
if kind == 'grid':   # splash in the left third; six poses in a 3x2 grid on the right (run 3)
    H, W = mask.shape; names = ['idle', 'walk', 'attack', 'hurt', 'celebrate', sys.argv[4] if len(sys.argv) > 4 else 'down']
    l, k = ndimage.label(mask, np.ones((3, 3))); cells = {n: np.zeros_like(mask) for n in ['splash'] + names}
    for j, sl in enumerate(ndimage.find_objects(l), 1):
        cy, cx = ndimage.center_of_mass(l == j)
        n = 'splash' if cx < W / 3 else names[int(cy // (H / 2)) * 3 + min(2, int((cx - W / 3) // (2 * W / 9)))]
        cells[n] |= l == j
    hs = []
    for n, m in cells.items():
        ys, xs = np.nonzero(m); box = (ys.min(), ys.max() + 1, xs.min(), xs.max() + 1)
        c = rgba[box[0]:box[1], box[2]:box[3]].copy(); c[..., 3] = np.where(m[box[0]:box[1], box[2]:box[3]], c[..., 3], 0); hs.append((n, c))
    top = max(c.shape[0] for n, c in hs if n != 'splash')
    for n, c in hs:   # poses share one canvas height, feet on the bottom edge, so the UI scales them together
        if n != 'splash': pad = np.zeros((top, c.shape[1], 4), np.uint8); pad[top - c.shape[0]:] = c; c = pad
        Image.fromarray(c).save(f'{pre}-{n}.png')
    print(pre, [(n, c.shape[1], c.shape[0]) for n, c in hs]); sys.exit()
if kind == 'props':
    H, W = mask.shape; names = ['chest', 'chest-open', 'trap', 'stone']
    for i, n in enumerate(names):
        y0, x0 = (i // 2) * H // 2 + 8, (i % 2) * W // 2 + 8; y1, x1 = y0 + H // 2 - 16, x0 + W // 2 - 16
        sub = np.zeros_like(mask); sub[y0:y1, x0:x1] = mask[y0:y1, x0:x1]
        l, k = ndimage.label(sub, np.ones((3, 3))); sz = ndimage.sum(sub, l, range(1, k + 1)); keep = np.isin(l, [j + 1 for j in range(k) if sz[j] > 200])
        ys, xs = np.nonzero(keep); save(rgba, keep, (ys.min(), ys.max() + 1, xs.min(), xs.max() + 1), f'{pre}-{n}.png')
    sys.exit()
l, k = ndimage.label(mask, np.ones((3, 3))); sz = ndimage.sum(mask, l, range(1, k + 1))
POSES = SETS[kind]; N = len(POSES)
big = sorted([j + 1 for j in np.argsort(sz)[::-1][:N]], key=lambda c: ndimage.center_of_mass(l == c)[1])
own = np.zeros_like(l)
dist = [ndimage.distance_transform_edt(l != c) for c in big]
near = np.argmin(np.stack(dist), 0)
for i, c in enumerate(big): own[(l > 0) & (near == i) & (np.stack(dist)[i] < 40)] = i + 1
boxes = []
for i in range(N):
    ys, xs = np.nonzero(own == i + 1); boxes.append((ys.min(), ys.max() + 1, xs.min(), xs.max() + 1))
rest = boxes if kind == 'pair' else boxes[1:]
top, bot = min(b[0] for b in rest), max(b[1] for b in rest)
for i, p in enumerate(POSES):
    y0, y1, x0, x1 = boxes[i]
    save(rgba, own == i + 1, (y0, y1, x0, x1) if (i == 0 and kind != 'pair') else (top, bot, x0, x1), f'{pre}-{p}.png')
print(pre, [(p, b[3] - b[2], b[1] - b[0]) for p, b in zip(POSES, boxes)])
