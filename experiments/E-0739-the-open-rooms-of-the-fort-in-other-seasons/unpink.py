"""unpink.py [-do] file.webp ..: key colour left in hay and twigs beside the opening (within 8 pixels of it) takes the colour of straw: blue no higher than green. Without -do it only counts."""
import sys, numpy as np; from PIL import Image; from scipy import ndimage as N
for f in [a for a in sys.argv[1:] if a != '-do']:
    a = np.asarray(Image.open(f).convert('RGBA')).copy(); r, g, b = (a[..., i].astype(int) for i in range(3)); near = N.binary_dilation(a[..., 3] < 128, iterations=8) & (a[..., 3] > 0)
    warm = N.uniform_filter(((r > b+50) & (g > b+25)).astype(float), 25) > .35   # hay or straw all round it
    p = near & warm & (np.minimum(r, b) > g+10); print(f.split('/')[-1], int(p.sum()), 'specks of', int((near & (np.minimum(r, b) > g+10)).sum()))
    if '-do' in sys.argv and p.any(): a[..., 2] = np.where(p, (g*.6).astype(int), b); a[..., 0] = np.where(p, np.minimum(r, g*1.25).astype(int), r); Image.fromarray(a.astype('uint8'), 'RGBA').save(f, 'WEBP', quality=95, method=4, alpha_quality=100, exact=True)
