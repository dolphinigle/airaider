"""python3 pieces.py <P> <first mask id> <P whole> <second mask id> <out.npy>   the first mask's pieces (cut apart well, but ending at the front hill) grow into the second mask (read from the land painted whole), each pixel to its nearest piece; what only the second has is new"""
import sys, numpy as np; from scipy import ndimage as N; a = sys.argv[1:]; sys.argv = ['plane.py', '-']; from plane import masks, things, h, w
A, B = np.zeros((h, w), int), np.zeros((h, w), int)
for i, (m, s) in enumerate(things(masks(a[0], [a[1]]))): A[m] = i+1
for i, (m, s) in enumerate(things(masks(a[2], [a[3]]))): B[m] = i+1
n = A.max(); near, ix = N.distance_transform_edt(A == 0, return_indices=True); C = A.copy(); new = 0
for j in range(1, B.max()+1):
    m = B == j
    if (m & (A > 0)).sum() > .04*m.sum(): g = m & (A == 0); C[g] = A[ix[0][g], ix[1][g]]
    else: new += 1; C[m & (A == 0)] = n+new
np.save(a[4], C); print('pieces', n, '+', new)
