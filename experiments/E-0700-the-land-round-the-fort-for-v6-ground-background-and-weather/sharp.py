"""python3 sharp.py <picture> ...   how sharp a full-size picture really is, by land: contrast of the finest detail (1 px) and of the next (2 to 4 px), at 3840 wide; a small picture blown up has little of the first"""
import sys, numpy as np; from PIL import Image; from scipy import ndimage as N
P = {'leaves': (.05, .30, .28, .48), 'meadow': (.2, .62, .45, .74), 'path': (.46, .68, .54, .78), 'earth': (.2, .82, .6, .95), 'mountains': (.3, .12, .6, .2), 'far forest': (.3, .2, .6, .3)}
for f in sys.argv[1:]:
    im = Image.open(f).convert('RGB'); s = im.size; im = im.resize((3840, 1600), Image.LANCZOS); a = np.asarray(im, float); L = a@[.3, .59, .11]; g = [L]+[N.gaussian_filter(L, k) for k in (.8, 2.2)]; mg = N.binary_dilation((a[..., 0] > 165) & (a[..., 2] > 165) & (a[..., 1] < 115), iterations=5); print(f.split('/')[-1], s)
    for n, (x0, y0, x1, y1) in P.items():
        b = np.s_[int(y0*1600):int(y1*1600), int(x0*3840):int(x1*3840)]; m = ~mg[b]
        if m.mean() > .3: print(f'   {n}: finest {(g[0]-g[1])[b][m].std():.1f}, next {(g[1]-g[2])[b][m].std():.1f}')
