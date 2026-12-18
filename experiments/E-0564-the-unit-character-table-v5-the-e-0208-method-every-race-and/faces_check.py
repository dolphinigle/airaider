"""E-0564: how cleanly the four faces can be cut, in code. python3 faces_check.py DIR.. (raw/<set>)  Gaps: four bands split by empty magenta rows. Lines: three cyan lines across the strip. Then per face: does it touch the separator, the image edge or the line above it."""
import glob, sys, numpy as np
from PIL import Image
def runs(m):
    e = np.diff(np.r_[False, m, False].astype(int)); return list(zip(np.flatnonzero(e == 1), np.flatnonzero(e == -1)))
def look(f):
    a = np.asarray(Image.open(f).convert('RGB')).astype(int); H, W = a.shape[:2]; r, g, b = a[..., 0], a[..., 1], a[..., 2]
    cy = (g > 130) & (b > 150) & (g - r > 60) & (b - r > 60) & (abs(g - b) < 85); col = cy.mean(0); s = int(col[int(W * .6):int(W * .9)].argmax()) + int(W * .6); R = s
    while R < W - 1 and col[R] > .3: R += 1
    R += 3; mg = (r > 150) & (b > 130) & (g < 110) & (abs(r - b) < 90); lines = [x for x in runs(cy[:, R:].mean(1) > .6) if x[1] - x[0] < 20 and x[0] > 10 and x[1] < H - 10]
    fg = ~mg[:, R:] & ~cy[:, R:]; fg[:, :2] = False
    for t, e in lines: fg[max(0, t - 2):e + 2] = False
    if len(lines) == 3: cells = list(zip([0] + [e + 2 for t, e in lines], [t - 2 for t, e in lines] + [H])); how = 'lines'
    else: cells = [x for x in runs(fg.mean(1) > .01) if x[1] - x[0] > 40]; how = 'gaps'
    out = []
    for t, e in cells:
        c = fg[t:e]; rows = np.flatnonzero(c.mean(1) > .01)
        if not len(rows): out.append('empty'); continue
        top = rows[0]; bad = []; h = rows[-1] - top + 1; up = c[top:top + int(h * .75)]  # the head and shoulders; the chest may be cut flat
        if how == 'lines' and top < 4: bad.append('head on the line')
        if t + top < 4: bad.append('head on the top edge')
        if up[:, 2:6].any(1).mean() > .08: bad.append('cut at the separator')
        if up[:, -3:].any(1).mean() > .08: bad.append('cut at the right edge')
        out.append(', '.join(bad) or 'clean')
    gaps = [b[0] - a[1] for a, b in zip(cells, cells[1:])] if how == 'gaps' else [x[1] - x[0] for x in lines]
    return how, len(cells), gaps, out, round(s / W * 100, 1)
if __name__ == '__main__':
    for d in sys.argv[1:]:
        n = k = 0
        for f in sorted(glob.glob(d + '/*.png')):
            how, c, gaps, out, s = look(f); n += 4; k += sum(x == 'clean' for x in out) if c == 4 else 0; print(f'{f.split("/", 1)[1]}: {c} faces by {how} {[int(x) for x in gaps]} sep {s}% |', ' | '.join(out))
        print(f'== {d}: {k} of {n} faces clean')
