"""cut.py ID ...: raw/pics/<id>.png -> raw/cut/<id>-<n>.webp (upper row first, left to right; the order of prompts.py), and says what can be measured: how many pieces, one at the picture's edge, left-over pink,
two drawings of one thing that are not the same size. Kept as WebP 95 with exact transparency."""
import json, os, sys, numpy as np; from PIL import Image; from scipy import ndimage
import prompts
here = os.path.dirname(os.path.abspath(__file__)); R = {r['id']: r for r in json.load(open(here + '/places.json'))}
def cut(id):
    p = Image.open(f'{here}/raw/pics/{id}.png').convert('RGBA'); P = np.asarray(p); H, W = P.shape[:2]; a = P[..., 3] > 40; want = prompts.pieces(R[id]); note = []; turn = (json.load(open(here + '/fixes.json')).get(id) or {}).get('mirror', [])
    # what hangs together is one piece; a loose bit belongs to the nearest piece if it lies within 14 px of it
    m, n = ndimage.label(a, np.ones((3, 3))); area = np.bincount(m.ravel()); big = [i for i in range(1, n + 1) if area[i] > 9000]; lost = []; far, near = ndimage.distance_transform_edt(~np.isin(m, big), return_indices=True)
    for i, b in enumerate(ndimage.find_objects(m), 1):
        if i in big or area[i] < 12: continue
        on = m[b] == i; d = far[b][on]; k = d.argmin()
        if d[k] < 14: to = m[near[0][b][on][k], near[1][b][on][k]]; m[b][on] = to
        elif area[i] > 60: lost.append(int(area[i]))
    # a thing in thin parts (a skeleton, a mobile): loose bits that lie close together and weigh enough are a piece too
    small, k = ndimage.label(ndimage.binary_dilation(a & ~np.isin(m, big), iterations=14), np.ones((3, 3)))
    for j in range(1, k + 1):
        on = (small == j) & a & ~np.isin(m, big); s = int(on.sum())
        if s > 9000: m[on] = n + j; big.append(n + j)
    lost = [int(area[i]) for i in range(1, n + 1) if i not in big and area[i] > 60 and (m == i).any()]
    O = ndimage.find_objects(m); B = [(i, O[i - 1]) for i in big]
    # the rows by the widest empty band near the middle, not by the middle itself
    rows = a.any(1); gaps, n = ndimage.label(~rows); mid = H / 2
    G = [(s[0].stop - s[0].start, s[0]) for s in ndimage.find_objects(gaps) if .3 * H < (s[0].start + s[0].stop) / 2 < .75 * H]; line = (max(G, key=lambda g: g[0])[1].start + max(G, key=lambda g: g[0])[1].stop) / 2 if G else mid
    # two things that are one piece ("two stone lions"): in a row with too many, the neighbours nearest in place and height belong together
    side = lambda b: (b[0].start + b[0].stop) / 2 > line
    for low, need in ((False, 3), (True, len(want) - 3)):
        Rw = sorted((t for t in B if side(t[1]) == low), key=lambda t: t[1][1].start)
        while len(Rw) > need > 0 and len(B) > len(want):
            near = lambda j: Rw[j + 1][1][1].start - Rw[j][1][1].stop + .8 * abs((Rw[j + 1][1][0].stop - Rw[j + 1][1][0].start) - (Rw[j][1][0].stop - Rw[j][1][0].start))
            def alike(j):  # of two drawings of one thing, the join that makes them the same size
                x = [(u.start, v.stop) for (_, (_, u)), (_, (_, v)) in [(Rw[i], Rw[i + (i == j)]) for i in range(len(Rw)) if i != j + 1]]; return abs((x[-1][1] - x[-1][0]) - (x[-2][1] - x[-2][0]))
            j = min(range(len(Rw) - 1), key=alike if low and need == 3 and len(Rw) == 4 and R[id]['movement']['kind'] in ('flap', 'open', 'bend') else near); (p1, b1), (p2, b2) = Rw[j], Rw[j + 1]; m[m == p2] = p1; u = tuple(slice(min(x.start, y.start), max(x.stop, y.stop)) for x, y in zip(b1, b2)); B = [t for t in B if t[0] not in (p1, p2)] + [(p1, u)]; Rw[j:j + 2] = [(p1, u)]; note.append(f'two parts joined ({"lower" if low else "upper"} row {j + 1})')
    B.sort(key=lambda t: ((t[1][0].start + t[1][0].stop) / 2 > line, t[1][1].start)); up = sum((b[0].start + b[0].stop) / 2 <= line for _, b in B); bad = []
    if len(B) != len(want): bad.append(f'{len(B)} pieces, wanted {len(want)}')
    elif up != 3: bad.append(f'{up} in the upper row, wanted 3')
    if lost: bad.append(f'small loose bits {lost[:6]}')
    size = []
    for n, (i, b) in enumerate(B, 1):
        q = P[b].copy(); q[m[b] != i] = 0; im = Image.fromarray(q); im = im.crop(im.getchannel('A').getbbox()); im = im.transpose(Image.FLIP_LEFT_RIGHT) if n in turn else im; im.save(f'{here}/raw/cut/.{id}-{n}.webp', quality=95, method=4, exact=True, alpha_quality=100); os.replace(f'{here}/raw/cut/.{id}-{n}.webp', f'{here}/raw/cut/{id}-{n}.webp'); size.append(im.size)
        if max(a[0, b[1]].sum() if b[0].start == 0 else 0, a[-1, b[1]].sum() if b[0].stop == H else 0, a[b[0], 0].sum() if b[1].start == 0 else 0, a[b[0], -1].sum() if b[1].stop == W else 0) > 24:  # a tip that just touches it is whole
             bad.append(f'piece {n} at the edge of the sheet')
        c = np.asarray(im).astype(int); pink = ((c[..., 0] > 200) & (c[..., 2] > 200) & (c[..., 1] < 90) & (c[..., 3] > 60)).sum()
        if pink > 40: bad.append(f'piece {n}: {pink} pink pixels')
        if (c[..., 3] > 240).mean() < .25 * (c[..., 3] > 40).mean(): bad.append(f'piece {n} is see-through')
    k = R[id]['movement']['kind']
    if len(size) == len(want) == 6 and k in ('flap', 'open', 'bend', 'flag', 'fly', 'soar'):
        A, C = size[4], size[5]; r = C[1] / A[1] if k in ('flap', 'open', 'bend') else C[0] / A[0]
        if not (.76 if k in ('fly', 'soar') else .85) < r < (1.32 if k in ('fly', 'soar') else 1.7 if k == 'open' else 1.25): bad.append(f'its two drawings are {A} and {C}')
    print(id, W, H, ' '.join(f'{w}x{h}' for w, h in size), 'FAULT: ' + '; '.join(bad) if bad else 'ok', *(['(' + ', '.join(note) + ')'] if note else []), f"{sum(os.path.getsize(f'{here}/raw/cut/{id}-{n}.webp') for n in range(1, len(B) + 1)) // 1024} KB"); return not bad
if __name__ == '__main__': sys.exit(0 if all([cut(i) for i in sys.argv[1:]]) else 1)
