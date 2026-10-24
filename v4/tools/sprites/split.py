# Splits a three-pose sheet (D-0210) into three sprites by outline.
# python3 split.py <sheet.png> <out-prefix> [--give x0,y0,x1,y1=pose ...]   → <out-prefix>-idle.png, -attack.png, -hurt.png (left to right), prints their sizes
# 1. key out the background: the sheet's most common color (asked for magenta; models drift), plus any transparency;
# 2. find thin light straight lines (panel dividers, frames) and paint them out (a limb crossing one is bridged, not cut);
# 3. framed sheets: each of 3 background patches is a panel; else connected parts: the 3 biggest are the figures (a merged pair is split at its thinnest column);
# 4. smaller parts (sparks, streaks, a stray foot) join the figure with the nearest outline; strays far from all are dropped;
# 5. each figure is cut out with only its own pixels, so a neighbour's weapon never leaks in.
# All three keep the sheet's pixel scale, so the GUI scales a unit's poses together.
import sys, json
import numpy as np
from PIL import Image
from scipy import ndimage

src, prefix = sys.argv[1], sys.argv[2]
# manual fixes after an eye check: --give x0,y0,x1,y1=pose (sheet pixels; pose idle|attack|hurt): figure pixels in that box belong to that pose
gives = [(tuple(map(int, g.split('=')[0].split(','))), g.split('=')[1]) for g in sys.argv[3:] if '=' in g]
a = np.asarray(Image.open(src).convert('RGBA')).astype(np.int32)
H, W = a.shape[:2]

# 2a. lines: thin light (white or pale pink) straight lines across most of the sheet: panel dividers, and frames some sheets draw
r0, g0, b0 = a[..., 0], a[..., 1], a[..., 2]
light = (r0 > 200) & (b0 > 190) & (g0 > 140)
def runs(idx):
    return np.split(idx, np.nonzero(np.diff(idx) > 2)[0] + 1) if len(idx) else []
vlines = [(int(r.min()) - 2, int(r.max()) + 3) for r in runs(np.nonzero(light.mean(0) > 0.45)[0]) if len(r) < 20]
hlines = [(int(r.min()) - 2, int(r.max()) + 3) for r in runs(np.nonzero(light.mean(1) > 0.45)[0]) if len(r) < 20]
# 2b. paint each line out with the pixels just beside it (each half from its own side), so a limb crossing it stays whole
for x0, x1 in vlines:
    x0, x1 = max(1, x0), min(W - 1, x1); mid = (x0 + x1) // 2
    a[:, x0:mid] = a[:, x0 - 1:x0]; a[:, mid:x1] = a[:, x1:x1 + 1]
for y0, y1 in hlines:
    y0, y1 = max(1, y0), min(H - 1, y1); mid = (y0 + y1) // 2
    a[y0:mid] = a[y0 - 1:y0]; a[mid:y1] = a[y1:y1 + 1]

# 1. background
# the background is the most common color of the sheet (asked for magenta; models drift, and some draw a frame,
# so the border is not reliable)
q = (a[..., :3] // 64).reshape(-1, 3); keys = q[:, 0] * 16 + q[:, 1] * 4 + q[:, 2]   # coarse bins: a noisy flat color stays one bin
mode = np.bincount(keys).argmax(); sel = keys == mode
bgc = np.median(a[..., :3].reshape(-1, 3)[sel], 0)
dist = np.sqrt(((a[..., :3] - bgc) ** 2).sum(-1))
bg = (dist < 55) | (a[..., 3] < 20)
alpha = np.where(bg, 0, 255)
fr = (~bg) & (dist < 110)                      # fringe: fade it
alpha = np.where(fr, (255 * np.clip((dist - 55) / 55, 0, 1)).astype(np.int32), alpha)
rgba = np.dstack([a[..., :3], alpha]).astype(np.uint8)

# 3. figures
mask = alpha > 40
# framed sheets: if the background falls into 3 big separate patches, those are the panels; each figure is the
# non-background inside its patch's box (the frame lies outside the boxes)
blab, bn = ndimage.label(bg)
bsz = ndimage.sum(bg, blab, range(1, bn + 1))
panels = sorted([ndimage.find_objects(blab)[i] for i in range(bn) if bsz[i] > 0.08 * H * W], key=lambda sl: sl[1].start)
if len(panels) == 3:
    lab = np.zeros((H, W), np.int32)
    for i, sl in enumerate(panels):
        inner = np.zeros((H, W), bool); inner[sl] = True
        sub = mask & inner
        l, n = ndimage.label(sub, structure=np.ones((3, 3)))
        if not n: continue
        sz = ndimage.sum(sub, l, range(1, n + 1)); main = int(np.argmax(sz)) + 1
        dm = ndimage.distance_transform_edt(l != main)
        keep = [c for c in range(1, n + 1) if c == main or dm[l == c].min() <= 30]
        lab[np.isin(l, keep)] = i + 1
    mask = lab > 0
if len(panels) != 3:
    lab, n = ndimage.label(mask, structure=np.ones((3, 3)))
sizes = ndimage.sum(mask, lab, range(1, lab.max() + 1))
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
for (x0, y0, x1, y1), pose in gives:
    box = np.zeros((H, W), bool); box[y0:y1, x0:x1] = True; box &= mask
    new = lab.max() + 1; lab[box] = new
    for g in groups:
        if new in g: g.remove(new)
    groups[['idle', 'attack', 'hurt'].index(pose)].append(new)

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
