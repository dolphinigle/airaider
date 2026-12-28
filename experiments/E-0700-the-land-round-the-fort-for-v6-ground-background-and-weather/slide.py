"""python3 slide.py <P> <horizon> <front row> <mask id> ...   which cut-outs that TOUCH in the painting slide apart when the camera goes 320 to the side (a mesa in two pieces, a bush leaving its cliff); units"""
import sys, numpy as np; from scipy import ndimage as N; a = sys.argv; P, h0, h1, ids = a[1], float(a[2]), float(a[3]), a[4:]
sys.argv = ['plane.py', '-']; from plane import masks, things, k
S = [(m, (s[0].start/k, s[0].stop/k, s[1].start/k, s[1].stop/k), np.percentile(np.where(m)[0], 99)/k) for m, s in things(masks(P, ids))]; f = lambda y: max(0, min(.62, .5*(y-h0)/(h1-h0))); R = []
for i, (m, b, y) in enumerate(S):
    d = N.binary_dilation(m, iterations=3)
    for j, (n, c, z) in enumerate(S):
        if j > i and b[0] < c[1]+4 and c[0] < b[1]+4 and b[2] < c[3]+4 and c[2] < b[3]+4:
            t = (d & n).sum()/3/k; g = abs(f(y)-f(z))*320
            if t > 15 and g > 8: R.append((round(g), round(t), [round(v) for v in b], [round(v) for v in c]))
for r in sorted(R, reverse=True)[:14]: print('slide', r[0], 'contact', r[1], '| top,foot,left,right', r[2], r[3])
print(P, len(R), 'pairs; big things:', [[round(v) for v in b]+[round(f(y)*320)] for m, b, y in S if (b[1]-b[0]) > 60 or b[3]-b[2] > 200])
