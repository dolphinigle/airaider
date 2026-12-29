"""A 3 x 3 sheet -> raw/page/img/<name>-<1..9>.webp.  python3 cut9.py nine"""
import sys, numpy as np; from PIL import Image; from scipy import ndimage as N
k = sys.argv[1]; im = Image.open(f'raw/pics/{k}.png').convert('RGBA'); a = np.asarray(im).copy(); al = a[..., 3]; S = im.width/3
for g, thr in ((4, 40), (2, 40), (1, 40), (0, 40), (0, 160)):
    q = al > thr; lab, n = N.label(N.binary_dilation(q, iterations=g) if g else q); sz = N.sum(q, lab, range(1, n+1))
    if (sz > 8000).sum() >= 9: break
i = N.distance_transform_edt(lab == 0, return_distances=False, return_indices=True); lab = np.where(al > 0, lab[i[0], i[1]], 0); c = N.center_of_mass(q, lab, range(1, n+1))
big = np.argsort(sz)[::-1][:9]; cell = {j: int(c[j][0]//S)*3+int(c[j][1]//S) for j in big}; assert sorted(cell.values()) == list(range(9)), cell; print(k, im.size, 'see-through', (al < 10).mean().round(2), 'pieces', n, 'margin', g)
for j in range(n):
    if j not in cell and sz[j] > 30: cell[j] = cell[min(big, key=lambda b: (c[b][0]-c[j][0])**2+(c[b][1]-c[j][1])**2)]
for t in range(9):
    b = a.copy(); b[~np.isin(lab, [j+1 for j, v in cell.items() if v == t]), 3] = 0; q = Image.fromarray(b); q = q.crop(q.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()); q.save(f'raw/page/img/{k}-{t+1}.webp', quality=95); print('  ', t+1, q.size)
