"""The wide room pictures -> raw/page/w/<style>-<room>.webp, windows and open sky cut out (E-0651's cutter, which takes only true magenta, so violet rooms stay whole).  python3 stylerooms.py; prints light, colour and brown share of each style"""
import os, sys, glob, pathlib, tempfile, numpy as np; from PIL import Image; from multiprocessing import Pool; import styles as T
H = T.H; O = H + '/raw/page/w'; os.makedirs(O, exist_ok=True); sys.path.insert(0, glob.glob(H + '/../E-0651-*')[0])
def one(j):
    import open as C; s, r = j; f = f'{H}/raw/pics/wide/{s}-{r}.png'; o = f'{O}/{s}-{r}.webp'
    if not os.path.exists(f): return None
    im = Image.open(f).convert('RGB').resize((1600, 800), Image.LANCZOS); see = left = 0
    if not r.endswith('-below'): t = pathlib.Path(tempfile.mkdtemp()); (t/'pics/rooms').mkdir(parents=True); im.save(t/f'pics/rooms/{r}.png'); C.RAW = t; im, see, left = C.cut(r)
    im.save(o, quality=90, method=4); a = np.asarray(im.convert('RGBA').resize((320, 160))).astype(float); h = np.asarray(im.convert('RGB').resize((320, 160)).convert('HSV')).astype(float); m = a[..., 3] > 200; g = a[..., :3].mean(-1); up = m.copy(); up[80:] = False
    return s, r, round(100*see), round(100*left, 2), np.median(g[up]) if up.any() else np.nan, g[m].std(), h[..., 1][m].mean(), 100*((h[..., 0] < 32) & (h[..., 1] > 60))[m].mean()
if __name__ == '__main__':
    with Pool(3) as p: R = [x for x in p.map(one, [(s, r) for s in T.ALL for r in T.ROOMS]) if x]
    for s in T.ALL:
        q = [x for x in R if x[0] == s]
        if q: print(f'{s:8} {len(q)} rooms, wall light {np.nanmean([x[4] for x in q]):.0f}, spread {np.mean([x[5] for x in q]):.0f}, colour {np.mean([x[6] for x in q]):.0f}, brown share {np.mean([x[7] for x in q]):.0f}%;', 'cut out', {x[1]: x[2] for x in q if x[2]}, 'magenta left', {x[1]: x[3] for x in q if x[3] > .02})
