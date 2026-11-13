# E-0211 height check: python3 measure-heights.py <sheet.png> [...]
# Finds the drawn box lines (cyan), then in each box the figure's top and bottom (pixels that are neither magenta nor cyan) and prints
# the figure height as a share of its box height. The standing boxes (idle A/B, serious, hurt, victory, walk A/B) are the ones to compare
# with the asked height; leisure/rest/work/wind-up/attack depend on the pose.
import sys, numpy as np
from PIL import Image
NAMES = [['idleA', 'idleB', 'leisure', 'restA', 'restB'], ['serious', 'hurt', 'victory', 'workA', 'workB'], ['walkA', 'walkB', 'windup', 'attack']]
STAND = {'idleA', 'idleB', 'serious', 'victory', 'walkA', 'walkB'}
def runs(mask):
    xs = np.where(mask)[0]; g = []
    for x in xs:
        if g and x - g[-1][-1] <= 3: g[-1].append(x)
        else: g.append([x])
    return [(gp[0], gp[-1]) for gp in g]
for f in sys.argv[1:]:
    a = np.asarray(Image.open(f).convert('RGB')).astype(int); H, W = a.shape[:2]
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    cyan = (b > 150) & (g > 100) & (b - r > 50); mag = (r > 170) & (b > 170) & (g < 110)
    hl = runs(cyan.mean(1) > 0.5)
    out = []; stand = []
    for k in range(len(hl) - 1):
        y0, y1 = hl[k][1] + 1, hl[k + 1][0]
        if y1 - y0 < 100: continue
        vl = runs(cyan[y0 + 20:y1 - 20].mean(0) > 0.5)
        row = len({o[0] for o in out})
        for c in range(len(vl) - 1):
            x0, x1 = vl[c][1] + 1, vl[c + 1][0]
            if x1 - x0 < 60: continue
            yel = (r > 200) & (g > 80) & (b < 140)
            fg = ~(mag | cyan | yel)[y0 + 3:y1 - 3, x0 + 3:x1 - 3]
            ys = np.where(fg.mean(1) > 0.01)[0]
            # drop thin isolated bands (a drawn guide line above the head): runs of <= 6 rows with a gap of >= 3 rows below them
            if len(ys):
                grp = [[ys[0]]]
                for y in ys[1:]:
                    (grp[-1].append(y) if y - grp[-1][-1] <= 2 else grp.append([y]))
                while len(grp) > 1 and len(grp[0]) <= 6: grp.pop(0)
                ys = np.array([y for gg in grp for y in gg])
            name = NAMES[row][len([o for o in out if o[0] == row])] if row < 3 and len([o for o in out if o[0] == row]) < len(NAMES[row]) else f'r{row}c{c}'
            h = (ys[-1] - ys[0]) / (y1 - y0) if len(ys) else 0
            out.append((row, name, h, y1 - y0))
            if name in STAND: stand.append(h)
    print(f.split('/')[-1], ' '.join(f'{n}:{h:.0%}' for _, n, h, _ in out))
    if stand: print(f'  standing boxes: mean {np.mean(stand):.0%}, min {min(stand):.0%}, max {max(stand):.0%}')
