"""python3 cutst.py [way ..]: cuts every st-<way>-<sheet>.png into its four relics by its own alpha -> raw/style/<way>-<n>.png (n 0-11, cropped); prints what touches the edge or has parts apart"""
import glob, os, sys, numpy as np
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
from scipy import ndimage as N
def cut(f):
    w, k = f.split('st-')[-1][:-4].split('-'); im = Image.open(f).convert('RGBA'); a = np.asarray(im).copy(); al = a[..., 3]; h, W = al.shape; out = [f'{w}-{k} clear {(al < 8).mean():.2f} edge {int((np.r_[al[0], al[-1], al[:, 0], al[:, -1]] > 60).sum())}']
    l, n = N.label(N.binary_dilation(al > 40, iterations=3)); s = np.bincount(l.ravel()); c = N.center_of_mass(np.ones_like(l), l, range(1, n + 1)); q = [[], [], [], []]
    for j in range(1, n + 1):
        if s[j] > 150: q[int(c[j - 1][0] > h / 2) * 2 + int(c[j - 1][1] > W / 2)].append(j)
    for i, js in enumerate(q):
        m = a.copy(); m[~np.isin(l, js)] = 0; r = Image.fromarray(m, 'RGBA'); r = r.crop(r.getbbox()); r.save(f'raw/style/{w}-{(int(k) - 1) * 4 + i}.png'); out.append(f'  {(int(k) - 1) * 4 + i} {r.size} parts {len(js)}')
    return '\n'.join(out)
if __name__ == '__main__':
    with ProcessPoolExecutor(3) as ex: print('\n'.join(ex.map(cut, sorted(f for f in glob.glob('raw/pics/st-*-[123].png') if not sys.argv[1:] or f.split('st-')[-1].split('-')[0] in sys.argv[1:]))))
