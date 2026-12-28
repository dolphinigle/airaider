"""python3 closepath.py <whole.png> <out.png> <magenta|orange>   the path where it runs down through the cut earth is emptied (from just under the front edge to the bottom), and the ground beside the path up to the lip's back edge, so the painter closes the earth and keeps the plants there low"""
import sys, numpy as np; from PIL import Image; from scipy import ndimage as N
f, o, c = sys.argv[1:4]; a = np.asarray(Image.open(f).convert('RGB')).copy(); H, W = a.shape[:2]; k = W/2332; X = np.arange(W)/k; Y = np.arange(H)[:, None]/k
w = N.gaussian_filter1d(np.random.default_rng(2).normal(size=W), 12)*30; m = (np.abs(X-1167) < 125) & (Y > 778+w)
a[np.broadcast_to(m, (H, W))] = {'magenta': (255, 0, 255), 'orange': (255, 120, 0)}[c]; Image.fromarray(a).save(o)
