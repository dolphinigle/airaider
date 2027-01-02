"""cut.py ID ...: raw/pics/<id>.png -> raw/cut/<id>-<n>.webp (upper row first, left to right; the order of prompts.py), and says what can be measured: how many pieces, one at the picture's edge, left-over pink,
two drawings of one thing that are not the same size. Kept as WebP 95 with exact transparency."""
import json, os, sys, numpy as np; from PIL import Image; from scipy import ndimage
import prompts
here = os.path.dirname(os.path.abspath(__file__)); R = {r['id']: r for r in json.load(open(here + '/places.json'))}
def cut(id):
    p = Image.open(f'{here}/raw/pics/{id}.png').convert('RGBA'); P = np.asarray(p); H, W = P.shape[:2]; a = P[..., 3] > 40; want = prompts.pieces(R[id]); out = []
    # what hangs together is one piece; a loose bit belongs to the nearest piece if it lies within 14 px of it
    m, n = ndimage.label(a, np.ones((3, 3))); area = np.bincount(m.ravel()); big = [i for i in range(1, n + 1) if area[i] > 9000]; lost = []; far, near = ndimage.distance_transform_edt(~np.isin(m, big), return_indices=True)
    for i, b in enumerate(ndimage.find_objects(m), 1):
        if i in big or area[i] < 12: continue
        on = m[b] == i; d = far[b][on]; k = d.argmin()
        if d[k] < 14: to = m[near[0][b][on][k], near[1][b][on][k]]; m[b][on] = to
        elif area[i] > 60: lost.append(int(area[i]))
    O = ndimage.find_objects(m); B = [(i, O[i - 1]) for i in big]
    # the rows by the widest empty band near the middle, not by the middle itself
    rows = a.any(1); gaps, n = ndimage.label(~rows); mid = H / 2
    G = [(s[0].stop - s[0].start, s[0]) for s in ndimage.find_objects(gaps) if .3 * H < (s[0].start + s[0].stop) / 2 < .75 * H]; line = (max(G, key=lambda g: g[0])[1].start + max(G, key=lambda g: g[0])[1].stop) / 2 if G else mid
    B.sort(key=lambda t: ((t[1][0].start + t[1][0].stop) / 2 > line, t[1][1].start)); up = sum((b[0].start + b[0].stop) / 2 <= line for _, b in B); bad = []
    if len(B) != len(want): bad.append(f'{len(B)} pieces, wanted {len(want)}')
    elif up != 3: bad.append(f'{up} in the upper row, wanted 3')
    if lost: bad.append(f'small loose bits {lost[:6]}')
    size = []
    for n, (i, b) in enumerate(B, 1):
        q = P[b].copy(); q[m[b] != i] = 0; im = Image.fromarray(q); im = im.crop(im.getchannel('A').getbbox()); im.save(f'{here}/raw/cut/{id}-{n}.webp', quality=95, method=6, exact=True, alpha_quality=100); size.append(im.size)
        if b[0].start <= 1 or b[1].start <= 1 or b[0].stop >= H - 1 or b[1].stop >= W - 1: bad.append(f'piece {n} at the edge of the sheet')
        c = np.asarray(im).astype(int); pink = ((c[..., 0] > 200) & (c[..., 2] > 200) & (c[..., 1] < 90) & (c[..., 3] > 60)).sum()
        if pink > 40: bad.append(f'piece {n}: {pink} pink pixels')
        if (c[..., 3] > 240).mean() < .25 * (c[..., 3] > 40).mean(): bad.append(f'piece {n} is see-through')
    k = R[id]['movement']['kind']
    if len(size) == len(want) == 6 and k in ('flap', 'open', 'bend', 'flag', 'fly', 'soar'):
        A, C = size[4], size[5]; r = C[1] / A[1] if k in ('flap', 'open', 'bend') else C[0] / A[0]
        if not .85 < r < 1.18: bad.append(f'its two drawings are {A} and {C}')
    print(id, W, H, ' '.join(f'{w}x{h}' for w, h in size), 'FAULT: ' + '; '.join(bad) if bad else 'ok', f"{sum(os.path.getsize(f'{here}/raw/cut/{id}-{n}.webp') for n in range(1, len(B) + 1)) // 1024} KB"); return not bad
if __name__ == '__main__': sys.exit(0 if all([cut(i) for i in sys.argv[1:]]) else 1)
