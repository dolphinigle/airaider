"""Cuts a storyboard sheet into its six frames: python3 mock/frames.py <id> <sheet.png> -> mock/play/i/an-<id>-<1..6>.webp. The dark gaps are looked for near where they should be."""
import sys, pathlib, numpy as np; from PIL import Image
H = pathlib.Path(__file__).resolve().parent; k, f = sys.argv[1:3]; im = Image.open(f).convert('RGB'); a = np.asarray(im).astype(int).sum(2) / 3; h, w = a.shape
def gap(ax, at, r):  # the run of evenly dark lines nearest to `at`
    L = a if ax else a.T; n = L.shape[1] if ax else L.shape[1]; v = (a.mean(0) + a.std(0)) if ax else (a.mean(1) + a.std(1)); lo, hi = max(0, at - r), min(len(v), at + r); m = v[lo:hi]; t = m.min() + 12; i = int(m.argmin()); s = e = i
    while s > 0 and m[s - 1] < t: s -= 1
    while e < len(m) - 1 and m[e + 1] < t: e += 1
    return lo + s, lo + e + 1, round(float(m.min()))
def edge(ax, end):  # an outer dark border, if there is one
    v = (a.mean(0) + a.std(0)) if ax else (a.mean(1) + a.std(1)); v = v[::-1] if end else v; n = 0
    while n < 30 and v[n] < 60: n += 1
    return len(v) - n if end else n
xs = [edge(1, 0), *gap(1, w // 3, 40)[:2], *gap(1, 2 * w // 3, 40)[:2], edge(1, 1)]; ys = [edge(0, 0), *gap(0, h // 2, 40)[:2], edge(0, 1)]
C = [(xs[2 * c] + 5, ys[2 * r] + 5, xs[2 * c + 1] - 5, ys[2 * r + 1] - 5) for r in range(2) for c in range(3)]; W, Hh = min(c[2] - c[0] for c in C), min(c[3] - c[1] for c in C)
for i, c in enumerate(C, 1): x, y = (c[0] + c[2] - W) // 2, (c[1] + c[3] - Hh) // 2; im.crop((x, y, x + W, y + Hh)).save(H / f'play/i/an-{k}-{i}.webp', quality=92)
print(k, (w, h), 'x', xs, 'y', ys, 'frame', (W, Hh))
