"""Ground left standing inside the figures: flat areas of exactly the sheet's own ground colour that the cut kept: python3 -B gaps.py [names]"""
from cutter import *
def one(u):
    D = np.asarray(Image.open(PEOPLE[u.replace('--', '/', 1)]['sheet']).convert('RGB')).astype(np.float32); e = np.median(D[2:12].reshape(-1, 3), 0); K = e if np.abs(e - (255, 0, 255)).sum() < 90 else np.array((255, 0, 255)); r = []
    for n, x in load(u)[0].items():
        q = np.asarray(x['im']).astype(np.float32); m = (q[..., 3] > 128) & (np.sqrt(((q[..., :3] - K) ** 2).sum(2)) < 30); L, k = nd.label(m); z = np.bincount(L.ravel())[1:]
        r += [(n, int(v)) for v in z if v >= 25]
    return u, r
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    U = sys.argv[1:] or sorted(f[:-5] for f in os.listdir(C) if f.endswith('.json')); b = 0
    with ProcessPoolExecutor(3) as X:
        for u, r in X.map(one, U, chunksize=8):
            if r: b += 1; print(u, sorted(r, key=lambda t: -t[1])[:5], flush=True)
    print(len(U), 'sheets,', b, 'with ground left')
