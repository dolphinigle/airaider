"""E-0564: how far each portrait fills its box, in code. python3 faces_fill.py raw/<set>..
Per face: width (widest solid row, % of the box), bottom (width of its last rows), height (% of the box), head room above it in px. The box is a quarter of the strip between the lines if drawn, else the strip's width."""
import glob, sys, numpy as np
from PIL import Image
from faces_check import runs
def look(f):
    a = np.asarray(Image.open(f).convert('RGB')).astype(int); H, W = a.shape[:2]; r, g, b = a[..., 0], a[..., 1], a[..., 2]
    cy = (g > 130) & (b > 150) & (g - r > 60) & (b - r > 60) & (abs(g - b) < 85); col = cy.mean(0); R = int(col[int(W * .6):int(W * .9)].argmax()) + int(W * .6)
    while R < W - 1 and col[R] > .3: R += 1
    R += 6; mg = (r > 150) & (b > 130) & (g < 110) & (abs(r - b) < 90); F = ~mg[:, R:] & ~cy[:, R:]; w = W - R; L = [x for x in runs(cy[:, R:].mean(1) > .6) if x[1] - x[0] < 20 and 10 < x[0] and x[1] < H - 10]
    if len(L) == 3: cells = list(zip([0] + [e + 6 for t, e in L], [t - 4 for t, e in L] + [H]))
    else: cells = [(int(H * k / 4), int(H * (k + 1) / 4)) for k in range(4)]; bands = [x for x in runs(F.mean(1) > .02) if x[1] - x[0] > 40]; cells = bands if len(bands) == 4 else cells
    out = []
    prev = 0
    for t, e in cells:
        c = F[t:e]; rows = np.flatnonzero(c.mean(1) > .02)
        if not len(rows): out.append(None); continue
        wd = c[rows[0]:rows[-1] + 1].mean(1); lft = np.flatnonzero(c.any(0)); out.append((round(wd.max() * 100), round(wd[-12:-2].mean() * 100), round((rows[-1] - rows[0] + 1) / (H / 4) * 100), int(t + rows[0] - prev), int(lft[0]), int(w - 1 - lft[-1]))); prev = t + rows[-1]
    return len(L), out
if __name__ == '__main__':
    for d in sys.argv[1:]:
        A = []
        for f in sorted(glob.glob(d + '/*.png')): n, o = look(f); A += [x for x in o if x]; print(f[4:], f'{n} lines', o)
        A = np.array(A); print(f'== {d}: {len(A)} faces, average width {A[:, 0].mean():.0f}% bottom {A[:, 1].mean():.0f}% height {A[:, 2].mean():.0f}% | smallest head room {A[:, 3].min()} px | side room left {A[:, 4].mean():.0f} right {A[:, 5].mean():.0f} px')
