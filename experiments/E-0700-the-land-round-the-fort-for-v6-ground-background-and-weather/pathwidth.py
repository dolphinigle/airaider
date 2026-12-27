"""python3 pathwidth.py <picture> ...   the path's width in the whole picture, in the page's units (picture = 2332 wide); the Gate's opening is about 80, wanted 44 at its floor"""
import sys, numpy as np; from PIL import Image; from scipy import ndimage as N
for f in sys.argv[1:]:
    i = Image.open(f).convert('RGB'); w, h = i.size; s = 2332/w; q = np.asarray(i.convert('HSV'), int); m = (q[..., 0] > 10) & (q[..., 0] < 36) & (q[..., 2] > 120) & (q[..., 1] > 25); m = N.uniform_filter(m.astype(float), (4, 4)) > .5; g = N.gaussian_filter(((q[..., 0] > 38) & (q[..., 0] < 110) & (q[..., 1] > 70)).astype(float), (3, 8)) > .5; c = g[int(.7*h):, :]; e = np.median(np.where(c.all(0), 0, (~c).argmax(0))[np.r_[0:w]])
    print(f.split('/')[-1], i.size)
    for y in (.66, .69, .72, .75, .77, .79):
        l, n = N.label(m[int(y*h)]); r = [(a[0].start*s, a[0].stop*s) for a in N.find_objects(l) if (a[0].stop-a[0].start)*s > 5]; r = [x for x in r if 950 < sum(x)/2 < 1350]; print(f'  height {y:.0%}: path {r[-1][1]-r[0][0]:.0f} wide' if r else f'  height {y:.0%}: none', [(round(a), round(b)) for a, b in r])
