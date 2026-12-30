"""Step 4. The two paintings, with and without the cloth, laid on each other: where they differ, the cloth was. Each piece gets its own pixels (by step 1's outlines and the drawn black lines between two pieces); what stands before it is the same in both and stays in front.
  python3 -B cut.py ROOM..  -> raw/cut/<room>.json for swayplay.js, raw/cut/<room>-{edge,plate}.png to look at"""
import sys, os, json, glob; H = os.path.dirname(os.path.abspath(__file__)); S7 = glob.glob(H + '/../E-0744-*')[0]; sys.path.insert(0, S7); sys.argv, A = sys.argv[:1], sys.argv[1:]
from sway import *; from swaytail import lines; from make import rows
W, HH = 1774, 887; F9 = glob.glob(H + '/../E-0691-*/raw/final')[0]; H = os.path.dirname(os.path.abspath(__file__)); os.makedirs(H + '/raw/cut', exist_ok=True)
def shift(a, b):
    """how far the second painting moved, in pixels (phase correlation of the edges)"""
    g = lambda x: (lambda l: np.hypot(nd.sobel(l, 0), nd.sobel(l, 1)))(nd.gaussian_filter(x.astype(np.float32).mean(2), 1)); f = np.fft.rfft2(g(a)) * np.conj(np.fft.rfft2(g(b))); c = np.fft.irfft2(f / (np.abs(f) + 1e-6), s=a.shape[:2]); y, x = np.unravel_index(c.argmax(), c.shape); return int(x - W if x > W / 2 else x), int(y - HH if y > HH / 2 else y)
def fill(m, most=2500):
    """small holes closed; the wall seen between two cloths stays open"""
    lab, n = nd.label(~m); z = np.bincount(lab.ravel()); z[0] = 0; return m | ((lab > 0) & (z[lab] < most))
def poly(p): im = Image.new('L', (W, HH), 0); ImageDraw.Draw(im).polygon([tuple(q) for q in p], fill=255); return np.asarray(im) > 0
def cut(r):
    game = Image.open(f'{H}/../../v6/fort/rooms/{r}.webp').convert('RGBA'); a = np.asarray(Image.open(f'{F9}/{r}.png').convert('RGB')); b = np.asarray(Image.open(f'{H}/raw/pics/{r}.png').convert('RGB')); assert a.shape == b.shape == (HH, W, 3), (a.shape, b.shape); mv = shift(a, b)
    if mv != (0, 0): b = np.roll(b, (mv[1], mv[0]), (0, 1))
    D = nd.gaussian_filter(np.abs(a.astype(np.float32) - b).sum(2), 1.2); R = rows(r); PO = [poly(o['outline']) for o in R]; un = np.any(PO, 0); away = nd.distance_transform_edt(~un); far = away > 40; low = float(np.clip(np.percentile(D[far], 96), 40, 95)); print(r, 'moved', mv, '| rest of the room changed by', round(float(D[far].mean() / 3), 1), 'of 255 | threshold', round(low))
    # the difference is the cloth with its black line and its shadow; low comes from the noise of this very pair. Further than 34 px from what Haiku drew only plain changes count
    A, B = (nd.gaussian_filter(x.astype(np.float32), (1.5, 1.5, 0)) for x in (a, b)); s = (A * B).sum(2) / np.maximum(1, (B * B).sum(2)); shade = (np.abs(A - s[..., None] * B).sum(2) < 34) & (s > .38) & (s < 1.03); shade = nd.binary_opening(shade, iterations=2)      # the same wall, only darker: a shadow, not cloth
    diff = ~shade & nd.binary_opening((D > low) & (away < 34) | (D > 2 * low) & (away < 90), iterations=1); lab, n = nd.label(diff); z = np.bincount(lab.ravel()); z[0] = 0; diff = fill(nd.binary_closing(np.pad(z[lab] > 60, 12, 'edge'), iterations=4)[12:-12, 12:-12])
    # in the last 8 pixels the drawn black line decides: a shadow or a glow falls away
    d, _ = lines(Image.fromarray(np.dstack([a, np.full((HH, W), 255, np.uint8)]))); M = np.zeros((HH, W), np.int32); M[nd.binary_erosion(np.pad(diff, 9, 'edge'), iterations=8)[9:-9, 9:-9]] = 1; M[~nd.binary_dilation(diff, iterations=2)] = 2; m = nd.watershed_ift((np.clip(d, 0, 1) * 200).astype(np.uint8), M, np.ones((3, 3))) == 1; m |= nd.binary_dilation(m) & (a.max(2) < 90)
    front = np.any([nd.binary_opening(p & ~diff & (nd.distance_transform_edt(p) > 5), iterations=3) for p in PO], 0) & (D < low * .7); lab, n = nd.label(nd.binary_opening(m, iterations=2), np.ones((3, 3))); G, hole, g = [], np.zeros((HH, W), bool), a.copy(); yy, xx = np.mgrid[0:HH, 0:W]
    for k, s in enumerate(nd.find_objects(lab), 1):      # cloths that touch are one piece: a wave passes along the row, so nothing opens between two of them
        q = lab == k; own = [o for o, p in zip(R, PO) if (p & q).sum() > .25 * p.sum() or (p & q).sum() > .5 * q.sum()]
        if q.sum() < 700 or not own: continue
        E = sorted((float(np.mean([e[0] for e in o['edge']])), float(np.mean([e[1] for e in o['edge']]))) for o in own); col = np.flatnonzero(q.any(0)); first = np.array([np.flatnonzero(q[:, x])[0] for x in col]); top = np.interp(np.arange(W), [e[0] for e in E], [e[1] for e in E]); top = np.minimum(top, np.interp(np.arange(W), col, np.maximum(nd.minimum_filter1d(first, 41), top[col] - 40)) + 6); top = nd.gaussian_filter1d(top, 12); dist = yy - top[None]
        ln = float(np.percentile(dist[q], 98)); w = np.clip(dist / max(ln, 1), 0, 1); wide = int(col[-1] - col[0]); ph = .75 * w + (xx - col[0]) / 420; pk = float(ph[q].max()); hole |= q; g[nd.binary_dilation(q, iterations=2) & ~q] = [(0, 255, 255), (0, 255, 64), (255, 255, 0)][k % 3]; G.append((own, q, w, ln, wide, ph / pk, pk)); print('  ', '+'.join(o['name'] for o in own), '|', int(q.sum()), 'px, long', round(ln), 'wide', wide)
    miss = [o['name'] for o, p in zip(R, PO) if (p & hole).sum() < .25 * p.sum()]; print('   left still:', miss)
    near = soft(nd.binary_dilation(hole, iterations=30), 9)[..., None]; plate = (a * (1 - near) + b * near).round().astype(np.uint8); al = np.asarray(game)[..., 3]; P2 = np.dstack([plate, np.where(nd.binary_dilation(hole, iterations=4), np.where(np.abs(plate.astype(int) - (255, 0, 255)).sum(2) < 90, 0, 255), al)]).astype(np.uint8)
    Image.fromarray(g).save(f'{H}/raw/cut/{r}-edge.png'); Image.fromarray(plate).save(f'{H}/raw/cut/{r}-plate.png')
    out = dict(room=r, size=[W, HH], still=url(np.asarray(game), 88), plate=url(P2, 88), miss=miss, parts=[part(a, q, w, m=30, w2=ph, mode='wave', dir=[0, 1], A=round(min(8, max(2, ln * .02)), 1), k=round(pk, 2), sp=round(1.35 + (i * .37) % .5, 2), names=[o['name'] for o in own], z=1) for i, (own, q, w, ln, wide, ph, pk) in enumerate(G)])
    front &= nd.binary_dilation(hole, iterations=12)
    if front.sum() > 60: ys, xs = np.nonzero(front); bx = [max(0, int(xs.min()) - 6), max(0, int(ys.min()) - 6), min(W, int(xs.max()) + 7), min(HH, int(ys.max()) + 7)]; out['over'] = dict(box=bx, src=url(np.dstack([a, (soft(front, .7) * 255).astype(np.uint8)])[bx[1]:bx[3], bx[0]:bx[2]], 90))
    json.dump(out, open(f'{H}/raw/cut/{r}.json', 'w')); print('  ', os.path.getsize(f'{H}/raw/cut/{r}.json') // 1000, 'KB, in front', int(front.sum())); return out
if __name__ == '__main__': [cut(r) for r in A]
