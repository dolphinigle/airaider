"""Step 4. The two paintings, with and without the cloth, laid on each other: where they differ, the cloth was. Each piece gets its own pixels (by step 1's outlines and the drawn black lines between two pieces); what stands before it is the same in both and stays in front.
  python3 -B cut.py ROOM..  -> raw/cut/<room>.json for swayplay.js, raw/cut/<room>-{edge,plate}.png to look at"""
import sys, os, json, glob; H = os.path.dirname(os.path.abspath(__file__)); S7 = glob.glob(H + '/../E-0744-*')[0]; sys.path.insert(0, S7); sys.argv, A = sys.argv[:1], sys.argv[1:]
from sway import *; from swaytail import lines; from make import rows; import importlib.util as IU; _q = IU.spec_from_file_location('opn', glob.glob(S7 + '/../E-0651-*/open.py')[0]); OP = IU.module_from_spec(_q); _q.loader.exec_module(OP)      # cuts the magenta outdoors as in the accepted rooms
H = os.path.dirname(os.path.abspath(__file__)); import rooms as RM; W, HH = RM.W, RM.HH; os.makedirs(H + '/raw/cut', exist_ok=True)
WIND = json.load(open(H + '/wind.json')) if RM.SET == 'fort' else {k: v['wind'] for k, v in json.load(open(H + '/quest.json')).items()}      # how hard the draught blows in each room: 1 = the Laundry
def clean(p):
    """small specks of the key colour that the outdoors left in a finished picture, filled from around them"""
    q = p.astype(int); x = np.minimum(q[..., 0], q[..., 2]) - q[..., 1]; m = (x > 55) & (q[..., 2] > 135) & (abs(q[..., 0] - q[..., 2]) < 60) & (q[..., 3] > 20); lab, n = nd.label(nd.binary_dilation(m, iterations=1), np.ones((3, 3))); z = np.bincount(lab.ravel()); z[0] = 0; m = (z[lab] > 0) & (z[lab] < 700); m |= nd.binary_dilation(m, iterations=3) & (x > 25) & (q[..., 2] > 100)
    if not m.any(): return p
    i = nd.distance_transform_edt(m, return_distances=False, return_indices=True); o = p.copy(); o[m, :3] = p[i[0], i[1]][m, :3]; return o
def shift(a, b):
    """how far the second painting moved, in pixels (phase correlation of the edges)"""
    g = lambda x: (lambda l: np.hypot(nd.sobel(l, 0), nd.sobel(l, 1)))(nd.gaussian_filter(x.astype(np.float32).mean(2), 1)); f = np.fft.rfft2(g(a)) * np.conj(np.fft.rfft2(g(b))); c = np.fft.irfft2(f / (np.abs(f) + 1e-6), s=a.shape[:2]); y, x = np.unravel_index(c.argmax(), c.shape); return int(x - W if x > W / 2 else x), int(y - HH if y > HH / 2 else y)
def fill(m, most=2500):
    """small holes closed; the wall seen between two cloths stays open"""
    lab, n = nd.label(~m); z = np.bincount(lab.ravel()); z[0] = 0; return m | ((lab > 0) & (z[lab] < most))
def poly(p): im = Image.new('L', (W, HH), 0); ImageDraw.Draw(im).polygon([tuple(q) for q in p], fill=255); return np.asarray(im) > 0
def green(r, a):
    f = f'{H}/raw/pics/{r}-mask.png'
    if not os.path.exists(f): return None
    m = Image.open(f).convert('RGB'); m = np.asarray(m if m.size == (W, HH) else m.resize((W, HH), Image.LANCZOS)); mv = shift(a, m); m = np.roll(m, (mv[1], mv[0]), (0, 1)).astype(int); q = np.asarray(a).astype(int); lead = lambda p: p[..., 1] - np.maximum(p[..., 0], p[..., 2])
    g = (lead(m) > 60) & (m[..., 1] > 120) & (lead(m) - lead(q) > 40); lab, n = nd.label(g); z = np.bincount(lab.ravel()); z[0] = 0; g = z[lab] > 60; print('   green', mv, int(g.sum())); return g
def cut(r):
    game = Image.open(RM.path(r)).convert('RGBA'); a = np.asarray(Image.open(RM.base(r)).convert('RGB')); b = Image.open(f'{H}/raw/pics/{r}.png').convert('RGB'); b = np.asarray(b if b.size == (W, HH) else b.resize((W, HH), Image.LANCZOS)); assert a.shape == b.shape == (HH, W, 3), (a.shape, b.shape); mv = shift(a, b)
    if mv != (0, 0): b = np.roll(b, (mv[1], mv[0]), (0, 1))
    D = nd.gaussian_filter(np.abs(a.astype(np.float32) - b).sum(2), 1.2); R = rows(r); PO = [poly(o['outline']) for o in R]; un = np.any(PO, 0); away = nd.distance_transform_edt(~un); far = away > 40; low = float(np.clip(np.percentile(D[far], 96), 40, 95)); print(r, 'moved', mv, '| rest of the room changed by', round(float(D[far].mean() / 3), 1), 'of 255 | threshold', round(low))
    # the difference is the cloth with its black line and its shadow; low comes from the noise of this very pair. Further than 34 px from what Haiku drew only plain changes count
    A, B = (nd.gaussian_filter(x.astype(np.float32), (1.5, 1.5, 0)) for x in (a, b)); s = (A * B).sum(2) / np.maximum(1, (B * B).sum(2)); shade = (np.abs(A - s[..., None] * B).sum(2) < 34) & (s > .38) & (s < 1.03); shade = nd.binary_opening(shade, iterations=2)      # the same wall, only darker: a shadow, not cloth
    diff = ~shade & nd.binary_opening((D > low) & (away < 34) | (D > 2 * low) & (away < 90), iterations=1); lab, n = nd.label(diff); z = np.bincount(lab.ravel()); z[0] = 0; diff = fill(nd.binary_closing(np.pad(z[lab] > 60, 12, 'edge'), iterations=4)[12:-12, 12:-12])
    gap = nd.binary_closing(np.pad(diff, 40), iterations=16)[40:-40, 40:-40] & ~diff & nd.binary_dilation(np.any([p for o, p in zip(R, PO) if not o.get('rough')] or [np.zeros((HH, W), bool)], 0), iterations=3); diff |= nd.binary_opening(gap, iterations=1)      # a notch in the cloth where its colour is like the wall's: closed, but only inside what Haiku drew
    GR = green(r, a)
    if GR is not None:      # mask.py: the cloth painted flat green says where it is; Codex may leave the trim and fringe out, so the difference of the two paintings adds a thin rim, in smooth shapes only (28 px took wall in)
        C0 = fill(GR); rim = diff & (nd.distance_transform_edt(~C0) < 6); diff = nd.binary_opening(np.pad(C0 | rim, 9, 'edge'), iterations=5)[9:-9, 9:-9] | C0; lab, n = nd.label(diff); keep = np.unique(lab[C0]); diff = fill(np.isin(lab, keep[keep > 0]))
    # in the last 8 pixels the drawn black line decides: a shadow or a glow falls away
    d, _ = lines(Image.fromarray(np.dstack([a, np.full((HH, W), 255, np.uint8)]))); M = np.zeros((HH, W), np.int32); M[nd.binary_erosion(np.pad(diff, 9, 'edge'), iterations=8 if GR is None else 3)[9:-9, 9:-9]] = 1; M[~nd.binary_dilation(diff, iterations=2)] = 2; m = nd.watershed_ift((np.clip(d, 0, 1) * 200).astype(np.uint8), M, np.ones((3, 3))) == 1; m |= nd.binary_dilation(m) & (a.max(2) < 90)
    front = np.any([nd.binary_opening(p & ~diff & (nd.distance_transform_edt(p) > 5), iterations=3) for o, p in zip(R, PO) if not o.get('rough')] or [np.zeros((HH, W), bool)], 0) & (D < low * .7); front = front if GR is None else nd.binary_opening(C0 & ~GR, iterations=2); GA = np.asarray(game); sky = (GA[..., 3] < 128).sum() > 500; GA = clean(GA) if sky else GA; m &= ~nd.binary_dilation(GA[..., 3] < 200, iterations=1); lab, n = nd.label(nd.binary_opening(m, iterations=2), np.ones((3, 3)));      # no sky between two sheets
    still = json.load(open(f'{H}/raw/cut/{r}-still.json')) if os.path.exists(f'{H}/raw/cut/{r}-still.json') else []
    G, hole, g = [], np.zeros((HH, W), bool), a.copy(); yy, xx = np.mgrid[0:HH, 0:W]
    for k, s in enumerate(nd.find_objects(lab), 1):      # cloths that touch are one piece: a wave passes along the row, so nothing opens between two of them
        q = lab == k; own = [o for o, p in zip(R, PO) if (p & q).sum() > .25 * p.sum() or (p & q).sum() > .5 * q.sum()]
        if GR is not None and not own and q.sum() > 250: cy, cx = nd.center_of_mass(q); o = min(R, key=lambda o: np.hypot((o['box'][0] + o['box'][2]) / 2 - cx, (o['box'][1] + o['box'][3]) / 2 - cy)); own = [o] if np.hypot((o['box'][0] + o['box'][2]) / 2 - cx, (o['box'][1] + o['box'][3]) / 2 - cy) < 90 else []
        if q.sum() < (700 if GR is None else 250) or not own or any(o['n'] in still for o in own): continue      # still: what the look called BAD hangs as painted
        E = sorted((float(np.mean([e[0] for e in o['edge']])), float(np.mean([e[1] for e in o['edge']]))) for o in own); col = np.flatnonzero(q.any(0)); first = np.array([np.flatnonzero(q[:, x])[0] for x in col]); top = np.interp(np.arange(W), [e[0] for e in E], [e[1] for e in E]); top = np.minimum(top, np.interp(np.arange(W), col, np.maximum(nd.minimum_filter1d(first, 41), top[col] - 40)) + 6); top = nd.gaussian_filter1d(top, 12); dist = yy - top[None]
        ln = float(np.percentile(dist[q], 98)); w = np.clip(dist / max(ln, 1), 0, 1); wide = int(col[-1] - col[0]); ph = .75 * w + (xx - col[0]) / 420; pk = float(ph[q].max()); hole |= q; g[nd.binary_dilation(q, iterations=2) & ~q] = [(0, 255, 255), (0, 255, 64), (255, 255, 0)][k % 3]; G.append((own, q, w, ln, wide, ph / pk, pk)); print('  ', '+'.join(o['name'] for o in own), '|', int(q.sum()), 'px, long', round(ln), 'wide', wide)
    miss = [o['name'] for o, p in zip(R, PO) if (p & hole).sum() < .25 * p.sum()]; print('   left still:', miss)
    near = soft(nd.binary_dilation(hole, iterations=30), 9)[..., None]; plate = (a * (1 - near) + b * near).round().astype(np.uint8)
    if (GA[..., 3] < 128).sum() > 500:      # a room open to the sky: the new painting is cut like the old one was
        OP.RAW = __import__('pathlib').Path(H + '/raw/open'); (OP.RAW / 'pics/rooms').mkdir(parents=True, exist_ok=True); Image.fromarray(b).save(OP.RAW / f'pics/rooms/{r}.png'); OP.GLASSLESS = (r,); B4 = np.asarray(OP.cut(r)[0]).astype(float)
    else: B4 = np.dstack([b, np.full((HH, W), 255)]).astype(float)
    A4 = GA.astype(float); pa, pb = A4[..., 3:] / 255 * (1 - near), B4[..., 3:] / 255 * near; al = pa + pb; P2 = np.dstack([(A4[..., :3] * pa + B4[..., :3] * pb) / np.maximum(al, 1e-3), al * 255]).round().clip(0, 255).astype(np.uint8); P2 = clean(P2) if sky else P2
    if sky:      # a faint breath of the key colour in the new painting that the finished picture does not have
        ld = lambda z: np.minimum(z[..., 0], z[..., 2]).astype(int) - z[..., 1]; pk_ = nd.binary_dilation((ld(P2) > 18) & (ld(GA) <= 18) & (P2[..., 3] > 20), iterations=1)
        if pk_.any(): ii = nd.distance_transform_edt(pk_, return_distances=False, return_indices=True); P2[pk_, :3] = P2[ii[0], ii[1]][pk_, :3]
    Image.fromarray(g).save(f'{H}/raw/cut/{r}-edge.png'); Image.fromarray(plate).save(f'{H}/raw/cut/{r}-plate.png'); Image.fromarray(P2).save(f'{H}/raw/cut/{r}-bare.png')
    out = dict(room=r, size=[W, HH], still=url(GA, 88), plate=url(P2, 88), miss=miss, wind=WIND.get(r, 1), parts=[part(GA[..., :3], q, w, m=30, w2=ph, mode='wave', dir=[0, 1], A=round(min(8, max(2, ln * .02)), 1), k=round(pk, 2), sp=round(1.35 + (i * .37) % .5, 2), names=[o['name'] for o in own], ns=[o['n'] for o in own], z=1) for i, (own, q, w, ln, wide, ph, pk) in enumerate(G)])
    front &= nd.binary_dilation(hole, iterations=12) & (GA[..., 3] > 128)      # never a bit of the open sky, whose colour under the picture is the key's
    if front.sum() > 60: ys, xs = np.nonzero(front); bx = [max(0, int(xs.min()) - 6), max(0, int(ys.min()) - 6), min(W, int(xs.max()) + 7), min(HH, int(ys.max()) + 7)]; out['over'] = dict(box=bx, src=url(np.dstack([GA[..., :3], (soft(front, .7) * np.minimum(GA[..., 3], 255)).astype(np.uint8)])[bx[1]:bx[3], bx[0]:bx[2]], 90))
    json.dump(out, open(f"{H}/raw/{os.environ.get('OUTDIR', 'cut')}/{r}.json", 'w')); print('  ', os.path.getsize(f'{H}/raw/cut/{r}.json') // 1000, 'KB, in front', int(front.sum())); return out
if __name__ == '__main__': [cut(r) for r in A]
