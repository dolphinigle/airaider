"""Pink or purple left on a finished picture (it may be background seen through glass): python3 purple.py <ids>  -> share in 1000 of the drawn pixels, and where"""
import sys, numpy as np, pieces3 as Q; from scipy import ndimage as N
for i in sys.argv[1:]:
    a = np.asarray(Q.load(i)).astype(int); s = a[..., 3] > 250; s = N.binary_erosion(s, iterations=4); r, g, b = a[..., 0], a[..., 1], a[..., 2]; m = s & (r > g+45) & (b > g+45) & (r > 80); lab, n = N.label(m); o = sorted(((int((lab[q] == k).sum()), q[1].start*100//a.shape[1], q[0].start*100//a.shape[0]) for k, q in enumerate(N.find_objects(lab), 1)), reverse=True)[:3]
    print(i, round(1000*m.sum()/s.sum(), 2), o)
