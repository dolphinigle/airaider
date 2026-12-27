"""fit.py <painting>: the share of the plan's land and sea that the painting keeps (blue = water), corners left out."""
import sys, numpy as np
from PIL import Image
z = np.load('raw/plan/world.npz'); a = np.array(Image.open(sys.argv[1]).convert('RGB').resize((640, 360), Image.BOX)).astype(int)
from scipy import ndimage as nd
a = nd.uniform_filter(a.astype(float), (5, 5, 1)); blue = (a[..., 2] > a[..., 0] + 14) & (a[..., 2] >= a[..., 1] - 4); sea = z['sea']; ok = z['edge'] == 0
print('land kept land', round((~blue & ~sea & ok).sum() / (~sea & ok).sum(), 3), 'sea kept sea', round((blue & sea & ok).sum() / (sea & ok).sum(), 3))
best = max(((( np.roll(blue, (dy, dx), (0, 1)) == sea) & ok).mean() / ok.mean(), dx, dy) for dx in range(-12, 13, 3) for dy in range(-12, 13, 3)); print('best shift (plan px of 640)', best)
