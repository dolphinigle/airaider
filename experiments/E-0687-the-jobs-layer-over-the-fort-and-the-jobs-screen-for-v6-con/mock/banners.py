"""The sixteen III banners the mock had wrong (empty teal squares), laid from the repaint page-jobs-1b into the accepted painting page-jobs-1, all else untouched -> raw/pics/page-jobs-1c.png. python3 mock/banners.py"""
import os, numpy as np; from PIL import Image, ImageFilter; from scipy import ndimage as nd
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); A = Image.open('raw/pics/page-jobs-1.png').convert('RGB'); R = Image.open('raw/pics/page-jobs-1b.png').convert('RGB').resize(A.size, Image.LANCZOS); a, r = (np.asarray(x).astype(int) for x in (A, R))
teal = (a[..., 0] < 100) & (a[..., 1] > 50) & (a[..., 1] < 170) & (a[..., 1] - a[..., 0] > 42) & (a[..., 1] - a[..., 2] < 60); L, n = nd.label(nd.binary_dilation(teal, iterations=2)); B = []
for s in nd.find_objects(L):
    h, w = s[0].stop - s[0].start, s[1].stop - s[1].start
    c = a[s[0].start + h // 3:s[0].stop - h // 3, s[1].start + w // 3:s[1].stop - w // 3]
    if 18 <= h <= 42 and 18 <= w <= 42 and c.mean() > 205 and (r[s][..., 2] - r[s][..., 0] > 40).mean() > .4: B.append((s[1].start, s[0].start, s[1].stop, s[0].stop))
print(len(B), B); m = Image.new('L', A.size, 0)
for b in B:
    p = 5; m.paste(255, (b[0] - p, b[1] - p, b[2] + p, b[3] + p)); q = r[b[1]:b[3], b[0]:b[2]]; print(b, 'blue share', round(float(((q[..., 2] - q[..., 0] > 40)).mean()), 2), end='; ')
d = abs(a - r).mean(2); mm = np.asarray(m) > 0; print('\nring difference', round(float(d[nd.binary_dilation(mm, iterations=3) & ~mm].mean()), 1), 'elsewhere', round(float(d[~mm].mean()), 1))
A.paste(R, (0, 0), m.filter(ImageFilter.GaussianBlur(1.5))); A.save('raw/pics/page-jobs-1c.png')
