# Splits a three-pose sheet (D-0210) into three sprites by outline.
# python3 split.py <sheet.png> <out-prefix>   → <out-prefix>-idle.png, -attack.png, -hurt.png (left to right), prints their sizes
# 1. key out the background: the flat color read off the border (asked for magenta; models drift), plus any transparency;
# 2. find the thin light vertical panel dividers and paint them out (a limb crossing a divider is bridged, not cut);
# 3. connected parts: the 3 biggest are the figures (a merged pair is split at its thinnest column);
# 4. smaller parts (sparks, streaks, a stray foot) join the figure with the nearest outline; strays far from all are dropped;
# 5. each figure is cut out with only its own pixels, so a neighbour's weapon never leaks in.
# All three keep the sheet's pixel scale, so the GUI scales a unit's poses together.
import sys, json
import numpy as np
from PIL import Image
from scipy import ndimage

src, prefix = sys.argv[1], sys.argv[2]
a = np.asarray(Image.open(src).convert('RGBA')).astype(np.int32)
H, W = a.shape[:2]

# 2a. dividers: columns that are light (min channel > 180) on most rows, away from the edges
light = (a[..., :3].min(-1) > 180)
cols = np.nonzero(light.mean(0) > 0.8)[0]
divs = []
if len(cols):
    for run in np.split(cols, np.nonzero(np.diff(cols) > 2)[0] + 1):
        if W * 0.15 < run.mean() < W * 0.85 and len(run) < 20: divs.append((int(run.min()) - 2, int(run.max()) + 3))
# 2b. paint each divider out with the pixels just beside it (left half from the left, right half from the right)
for x0, x1 in divs:
    mid = (x0 + x1) // 2
    a[:, x0:mid] = a[:, x0 - 1:x0]
    a[:, mid:x1] = a[:, x1:x1 + 1]

# 1. background
border = np.concatenate([a[:6, :, :3].reshape(-1, 3), a[-6:, :, :3].reshape(-1, 3), a[:, :6, :3].reshape(-1, 3), a[:, -6:, :3].reshape(-1, 3)])
bgc = np.median(border, 0)
dist = np.sqrt(((a[..., :3] - bgc) ** 2).sum(-1))
bg = (dist < 55) | (a[..., 3] < 20)
alpha = np.where(bg, 0, 255)
fr = (~bg) & (dist < 110)                      # fringe: fade it
alpha = np.where(fr, (255 * np.clip((dist - 55) / 55, 0, 1)).astype(np.int32), alpha)
rgba = np.dstack([a[..., :3], alpha]).astype(np.uint8)

# 3. figures
mask = alpha > 40
lab, n = ndimage.label(mask, structure=np.ones((3, 3)))
sizes = ndimage.sum(mask, lab, range(1, n + 1))
big = [int(c) + 1 for c in np.argsort(sizes)[::-1] if sizes[c] > 0.04 * mask.sum()]
groups = [[c] for c in big[:3]]
while len(groups) < 3:                         # touching figures: split the widest blob at its thinnest column
    gi = max(range(len(groups)), key=lambda i: np.ptp(np.nonzero(np.isin(lab, groups[i]))[1]))
    sel = np.isin(lab, groups[gi]); xs = np.nonzero(sel)[1]
    x0, x1 = xs.min(), xs.max(); prof = sel[:, x0:x1 + 1].sum(0)
    lo, hi = int(len(prof) * 0.25), int(len(prof) * 0.75)
    cut = x0 + lo + int(np.argmin(prof[lo:hi]))
    new = lab.max() + 1
    lab = np.where(sel & (np.arange(W)[None, :] >= cut), new, lab)
    groups.append([new])
# 4. the rest joins the nearest figure outline (within 30 px), else it is dropped
dmaps = [ndimage.distance_transform_edt(~np.isin(lab, g)) for g in groups]
for c in range(1, lab.max() + 1):
    if any(c in g for g in groups): continue
    sel = lab == c
    if not sel.any(): continue
    d = [float(dm[sel].min()) for dm in dmaps]
    if min(d) <= 30: groups[int(np.argmin(d))].append(c)
groups.sort(key=lambda g: np.nonzero(np.isin(lab, g))[1].mean())

# 5. cut out
meta = {}
for name, g in zip(['idle', 'attack', 'hurt'], groups):
    sel = ndimage.binary_dilation(np.isin(lab, g), iterations=2) & (alpha > 0)
    out = rgba.copy(); out[..., 3] = np.where(sel, out[..., 3], 0)
    ys, xs = np.nonzero(out[..., 3] > 0)
    crop = out[max(0, ys.min() - 8):ys.max() + 1, max(0, xs.min() - 8):xs.max() + 9]
    Image.fromarray(crop).save(f'{prefix}-{name}.png')
    meta[name] = {'w': int(crop.shape[1]), 'h': int(crop.shape[0])}
print(json.dumps(meta))
