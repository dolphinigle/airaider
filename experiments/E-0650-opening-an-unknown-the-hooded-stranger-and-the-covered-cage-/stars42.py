# Counts the gold stars under each name on the end screen (c42-end) and reads the card edges' colours. python3 stars42.py <pic.png ...>
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
for f in sys.argv[1:]:
    im = Image.open(f).convert('RGB').resize((2048, 1152)); a = np.asarray(im).astype(int); print(f)
    for i in range(5):
        x0 = round((800 + (i - 2) * 312 - 110) * 1.28); x1 = round((800 + (i - 2) * 312 + 80) * 1.28); r = a[690:745, x0:x1]
        g = (r[..., 0] > 200) & (r[..., 1] > 135) & (r[..., 2] < 120); lab, n = nd.label(nd.binary_opening(g, iterations=2)); B = sorted((s[1].start, s[1].stop - s[1].start, s[0].stop - s[0].start) for s in nd.find_objects(lab)); B = [b for b in B if b[1] > 9 and b[2] > 9]
        xe = round((800 + (i - 2) * 312 - 151) * 1.28); e = a[760:860, xe - 8:xe + 12].mean(0); k = e[np.argmax(e.max(1) - e.min(1))].astype(int)
        print(i, 'stars', len(B), [b[:2] for b in B], 'edge', tuple(k))
