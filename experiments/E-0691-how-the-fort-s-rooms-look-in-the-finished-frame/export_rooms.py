#!/usr/bin/env python3
"""The accepted rooms for the game: every room of tiers 1 to 4 at full size, its outdoors cut out, as WebP (quality 95, transparency exact), the front pieces, and where people and the decoration stand.
  python3 export_rooms.py [Building ..]   -> assets v6/fort/rooms/<building>-t<tier>[-below][-front].webp, rooms.json   (all, or only these buildings again)
What is cut: demo_row.py, opening(). After a run: exportcheck.py."""
import sys, os, json, pathlib; from concurrent.futures import ProcessPoolExecutor
import demo_row as M, one_room as O, from_row as F, numpy as np; from PIL import Image; from scipy import ndimage as N
A = pathlib.Path(os.path.realpath(O.H + '/../../../assets/v6/fort'))/'rooms'
LEFT = {'bathhouse-t4': None, 'laundry-t2': None, 'garden-t1': (560, 480, 1010, 620)}   # what the cutter leaves in small gaps: None = steam painted over the key colour, becomes half see-through steam; a box = shaded key colour behind the bench there, goes
def slivers(im, box):
    a = np.asarray(im).astype(float).copy(); r, g, b, al = (a[..., i] for i in range(4)); w = np.minimum(r, b)-g; ok = (al > 128) & (abs(r-b) < 60); m = ok & (w > 70)
    if box: y, x = np.mgrid[:a.shape[0], :a.shape[1]]; m &= (x >= box[0]) & (y >= box[1]) & (x < box[2]) & (y < box[3])
    else: m &= np.minimum(r, b) > 190   # pale: never a flower or a towel
    lab, n = N.label(m); m = N.binary_propagation((N.sum(m, lab, range(n+1)) >= 25)[lab] & (lab > 0), mask=ok & (w > 45 if box else (w > 12) & (np.minimum(r, b) > 190)))
    if box: q = N.binary_dilation(m, iterations=3); al[q] *= 1-np.clip((w[q]-10)/35, 0, 1); e = np.where(q, np.maximum(w, 0), 0); r -= e; b -= e
    else: t = np.clip(1-w[m]/250, .02, 1); al[m] = 255*t; a[m, :3] = np.clip((a[m, :3]-(1-t)[:, None]*[250, 3, 248])/t[:, None], 0, 255)
    print('slivers', int(m.sum()), 'px'); return Image.fromarray(a.clip(0, 255).astype('uint8'), 'RGBA')
def save(im, p):
    if im.mode == 'RGBA':   # under the see-through part lies the nearest solid colour, never magenta: nothing bleeds into the edge
        a = np.asarray(im).copy(); i = N.distance_transform_edt(a[..., 3] < 250, return_distances=False, return_indices=True); z = a[..., 3] == 0; a[z, :3] = a[i[0], i[1]][z, :3]; im = Image.fromarray(a, 'RGBA')
    im.save(p, 'WEBP', quality=95, method=4, alpha_quality=100, exact=True); b = Image.open(p); b.load(); assert b.size == im.size and b.mode == im.mode, p
    x, y = np.asarray(im).astype(float), np.asarray(b).astype(float); see = x[..., 3] > 0 if im.mode == 'RGBA' else np.ones(x.shape[:2], bool); assert im.mode == 'RGB' or (x[..., 3] == y[..., 3]).all(), p
    return round(10*np.log10(255**2/max(((x-y)[..., :3][see]**2).mean(), 1e-9)), 1), round(100*(M.magenta(b) & (np.asarray(b.convert('RGBA'))[..., 3] > 128)).mean(), 3)   # closeness in dB; magenta still seen, %
def one(q):
    b, t, below = q; r = F.row(b, t, below); s = F.slug(b, t, below); im = Image.open(f'{O.H}/raw/pics/solo-{s}.png').convert('RGB'); assert im.size == (1774, 887), s; cut = im; see = 0
    if M.opening(r, b, im):
        D = pathlib.Path(O.H)/'raw/open'; (D/'pics/rooms').mkdir(parents=True, exist_ok=True); im.save(D/f'pics/rooms/{s}.png'); M.P.RAW = D; M.P.GLASSLESS = (s,); cut, see, _ = M.P.cut(s); cut = slivers(cut, LEFT[s]) if s in LEFT else cut
    o = {'building': b, 'name': r['name'], 'tier': t, 'underground': bool(r['below'] or r['on'] == 'underground'), 'open': round(float(see), 3), 'people': r['people'], 'decoration': r['deco']}; c = save(cut, A/f'{s}.webp')
    if r['fk']: save(M.front('solo-'+s, im), A/f'{s}-front.webp'); o['front'] = f'{s}-front.webp'
    return s, o, c
if __name__ == '__main__':
    A.mkdir(parents=True, exist_ok=True); J = A/'rooms.json'; only = sys.argv[1:]; L = [(b, t, u) for u in (False, True) for b, t in F.W.rows(u) if int(t) < 5 and (not only or b in only)]; os.nice(15)
    with ProcessPoolExecutor(3) as p: R = list(p.map(one, L, chunksize=4))
    d = json.loads(J.read_text()) if only and J.exists() else {}; d.update({s: o for s, o, _ in R}); J.write_text('{\n'+',\n'.join(f'{json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k, v in sorted(d.items()))+'\n}\n')
    print('\nROOMS', len(R), 'cut', sum(o['open'] > 0 for _, o, _ in R), 'fronts', sum('front' in o for _, o, _ in R), 'least close', sorted((c[0], s) for s, _, c in R)[:4], '\nmagenta left', sorted(((c[1], s) for s, _, c in R if c[1] > .05), reverse=True)[:30])
