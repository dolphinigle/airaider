"""A sheet of four side by side -> raw/page/img/<style>-<1..4>.webp, each cropped to its own shape.  python3 cut.py a b ..."""
import sys, numpy as np; from PIL import Image; from scipy import ndimage as N
K = 4 if sys.argv[1][0] in "abcde" and len(sys.argv[1]) == 1 else 5
for k in sys.argv[1:]:
    im = Image.open(f'raw/pics/{"style-" if K == 4 else ""}{k}.png').convert('RGBA'); a = np.asarray(im).copy(); al = a[..., 3]
    for g, thr in ((6, 40), (3, 40), (1, 40), (0, 40), (0, 160)):   # things close together: less and less margin until four big pieces stand apart
        q = al > thr; lab, n = N.label(N.binary_dilation(q, iterations=g) if g else q); sz = N.sum(q, lab, range(1, n+1))
        if (sz > 25000).sum() >= K: break
    if g < 6: i = N.distance_transform_edt(lab == 0, return_distances=False, return_indices=True); lab = np.where(al > 0, lab[i[0], i[1]], 0)   # the soft edge goes with its piece
    W = im.width
    print(k, im.size, 'see-through', round((al < 10).mean(), 2), 'pieces', n, [int(s) for s in sorted(sz, reverse=True)[:6]])
    cx = N.center_of_mass(al > 40, lab, range(1, n+1)); big = sorted(np.argsort(sz)[::-1][:K], key=lambda i: cx[i][1]); own = {i: j for j, i in enumerate(big)}
    for j in range(K):   # a loose bit goes with the nearest big piece
        m = np.isin(lab, [i+1 for i in range(n) if sz[i] > 60 and own.get(i, min(range(K), key=lambda q: abs(cx[big[q]][1]-cx[i][1]))) == j]); b = a.copy(); b[~m, 3] = 0; q = Image.fromarray(b); q = q.crop(q.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()); q.save(f'raw/page/img/{k}-{j+1}.webp', quality=95); print('  ', j+1, q.size)
