"""Round 6: do the two lifted layers still line up with the whole picture? Then people go between them.
  python3 fit.py [room ...]  -> shift and difference of each layer against W; raw/shown/<room>-X.jpg (with people), raw/cut/<room>-X-front.png"""
import sys, json, pathlib, numpy as np
from PIL import Image; from scipy import ndimage as N; from concurrent.futures import ThreadPoolExecutor
import layers as L, place as P, land
H = pathlib.Path(__file__).resolve().parent; RAW = H/'raw'; sys.path.insert(0, str(H.parents[1]/'v5/server/unitart')); import magenta_key as K
COOK = ['southerner-woman--cooking-4', 'orc-man--cooking-5', 'easterner-man--cooking-5']
CAST = {  # the short prompts' rooms (room.py)
 'rooms/garden-T4': [('elf-woman--elemental-4', P.LEISURE), ('northerner-man--fae-1', P.LEISURE), ('catkin-woman--alchemy-1', P.IDLE)],
 'rooms/library-T4': [('northerner-man--fae-1', P.LEISURE), ('elf-woman--elemental-4', P.LEISURE), ('catkin-woman--alchemy-1', P.IDLE)],
 'rooms/kitchen-T2': [(u, w) for u, w in zip(COOK, (P.WORK_A, P.WORK_B, P.WORK_A))],
 'rooms/apothecary-T2': [('catkin-woman--alchemy-1', P.WORK_A), ('elf-woman--elemental-4', P.IDLE), ('northerner-man--fae-1', P.IDLE)],
 'rooms/laundry-T2': [('catkin-woman--alchemy-1', P.IDLE), ('northerner-man--fae-1', P.LEISURE), ('elf-woman--elemental-4', P.LEISURE)],
 'rooms/dormitory-T2': [('northerner-man--fae-1', P.REST), ('catkin-woman--alchemy-1', P.LEISURE), ('orc-man--polearm-1', P.REST), ('elf-woman--elemental-4', P.LEISURE)],
 'rooms/prison-T3': [('dragonkin-man--thrall-cooking-2', P.REST), ('orc-woman--thrall-cooking-5', P.REST), ('southerner-woman--thrall-cooking-5', P.REST), ('easterner-man--thrall-cooking-1', P.REST)],
 'rooms/prison-one-cell-T3': [('dragonkin-man--thrall-cooking-2', P.REST), ('orc-woman--thrall-cooking-5', P.REST), ('southerner-woman--thrall-cooking-5', P.REST), ('easterner-man--thrall-cooking-1', P.REST)]}
CAST.update({k+s: v for k, v in list(CAST.items()) if k.startswith('rooms/') for s in 'ns'})
HINT = {'rooms/prison-T3': ' The iron bars are drawn in front of the people: the first four places are one inside each of the four cells, behind its bars, on the cell floor.', 'rooms/dormitory-T2': ' The first four places are one near each of the four beds.'}
def grad(a): g = N.gaussian_filter(a@[.299, .587, .114], 1.2); return np.hypot(N.sobel(g, 0), N.sobel(g, 1))
def shift(a, b, m):  # best whole-pixel move of b onto a, by edges inside mask m; and how well they match there (1 = the same)
    best = (-9, 0, 0); ga, gb = grad(a), grad(b); y, x = np.nonzero(m); k = slice(None, None, max(1, len(y)//60000)); y, x = y[k], x[k]; h, w = m.shape; va = ga[y, x]
    for r, c0, st in ((24, (0, 0), 4), (4, None, 1)):
        cy, cx = c0 or best[1:]
        for dy in range(cy-r, cy+r+1, st):
            for dx in range(cx-r, cx+r+1, st):
                v = gb[np.clip(y+dy, 0, h-1), np.clip(x+dx, 0, w-1)]; c = np.corrcoef(va, v)[0, 1]
                if c > best[0]: best = (float(c), dy, dx)
    return best
def prep(r):
    w = Image.open(RAW/f'pics/{r}-W.png').convert('RGB'); S = w.size; A = np.asarray(w).astype(float)
    f = P.lift(Image.open(RAW/f'pics/{r}-WF.png')); s0 = f.size; f = f.resize(S, Image.LANCZOS); q = np.asarray(f); b = Image.open(RAW/f'pics/{r}-WB.png').convert('RGBA').resize(S, Image.LANCZOS); solid = N.binary_erosion(np.asarray(b)[..., 3] > 247, iterations=5); b = b.convert('RGB'); B = np.asarray(b).astype(float)
    # a piece the background still shows was never at the front (the Library's wall banners, pt 2267): drop it
    lab, n = N.label(q[..., 3] > 40, np.ones((3, 3))); D = np.abs(A-B).mean(-1); q = q.copy()
    for i, sl in enumerate(N.find_objects(lab), 1):
        c = lab[sl] == i
        if c.sum() > 1500:
            v = float(D[sl][N.binary_erosion(c, iterations=2)].mean()); drop = v < 36
            print(f'   piece at x {sl[1].start*100//S[0]}-{sl[1].stop*100//S[0]} y {sl[0].start*100//S[1]}-{sl[0].stop*100//S[1]}: differs from the background by {v:.0f}'+(', still there: dropped' if drop else ''))
            if drop: q[sl][..., 3][c] = 0
    m = q[..., 3] > 128; inn = N.binary_erosion(m, iterations=6); out = ~N.binary_dilation(m, iterations=40) & solid
    cf, dy, dx = shift(A, q[..., :3].astype(float), inn); cb, by, bx = shift(A, B, out)
    print(f'{r}: sizes {S} {s0}; front covers {m.mean():.0%}, moved ({dx},{dy}) px, match {cf:.2f}; background moved ({bx},{by}) px, match {cb:.2f}, colour difference {np.abs(A-B)[out].mean():.1f} of 255', flush=True)
    lab, n = N.label(m, np.ones((3, 3)))
    for s in N.find_objects(lab):
        if (s[0].stop-s[0].start)*(s[1].stop-s[1].start) > 4000: print('   piece x', *(round(v/S[0]*100) for v in (s[1].start, s[1].stop)), ' y', *(round(v/S[1]*100) for v in (s[0].start, s[0].stop)))
    Q = Image.fromarray(q, 'RGBA'); k = r+'-X'; (RAW/f'cut/{k}').parent.mkdir(parents=True, exist_ok=True); (RAW/f'shown/{k}').parent.mkdir(exist_ok=True); (RAW/f'places/{k}').parent.mkdir(exist_ok=True); Q.save(RAW/f'cut/{k}-front.png'); Q.save(RAW/f'pics/{k}-front.png'); w.save(RAW/f'pics/{k}.png'); P.CAST[k] = P.CAST.get(r) or CAST[r]; P.HINT[k] = P.HINT.get(r) or HINT.get(r, ''); return k, b
if __name__ == '__main__':
    with ThreadPoolExecutor(2) as ex: got = list(ex.map(prep, sys.argv[1:] or L.R))
    with ThreadPoolExecutor(4) as ex: pl = dict(ex.map(P.haiku, [k for k, _ in got]))   # places are read off the whole picture
    for k, b in got:
        for p in pl[k]['places']: print(k, p['x'], p['y'], p['behind'], p['why'])
        (land.behind(pathlib.Path(k).name[:-2]+'-WB', 'plains', 2, 1, None, 700) if k.startswith('rooms/') else b).resize(Image.open(RAW/f'pics/{k}.png').size, Image.LANCZOS).save(RAW/f'pics/{k}.png'); P.show(k)
