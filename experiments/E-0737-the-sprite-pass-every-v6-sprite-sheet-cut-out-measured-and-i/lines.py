"""Long thin leftovers of the layout's lines in the cut: python3 -B lines.py [names]"""
from cutter import *
def one(u):
    r = []
    for n, x in load(u)[0].items():
        q = np.asarray(x['im']); L, m = nd.label(q[..., 3] > 20, np.ones((3, 3)))
        for k, s in enumerate(nd.find_objects(L), 1):
            h, w = s[0].stop - s[0].start, s[1].stop - s[1].start
            if max(h, w) > 60 and min(h, w) <= 8: r.append((n, w, h, q[..., :3][L == k].mean(0).round().astype(int).tolist()))
    return u, r
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    U = sys.argv[1:] or sorted(f[:-5] for f in os.listdir(C) if f.endswith('.json')); b = 0
    with ProcessPoolExecutor(3) as X:
        for u, r in X.map(one, U, chunksize=8):
            if r: b += 1; print(u, len(r), r[:2], flush=True)
    print(len(U), 'sheets,', b, 'with a line left')
