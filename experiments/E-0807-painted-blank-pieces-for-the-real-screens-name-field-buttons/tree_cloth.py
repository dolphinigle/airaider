"""tree_cloth.py <flag.webp> <flag-cloth.png> <folder>: the white cloth of the building tree's flag as a picture of its own, for the game to print the company's design on
-> <folder>/cloth.webp, flag-cloth.json (in shares of flag.webp: where the cloth lies; in shares of cloth.webp: its upper and lower edge, 56 columns from the pole to its end)"""
import json, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

COLUMNS, ROUND = 56, 6
flag, mask, folder = np.asarray(Image.open(sys.argv[1]).convert('RGBA')).astype(float), np.asarray(Image.open(sys.argv[2])) > 128, sys.argv[3]
high, wide = mask.shape
xs = np.where(mask.any(0))[0]
edges = np.array([[np.where(mask[:, x])[0].min(), np.where(mask[:, x])[0].max() + 1] for x in xs], float)
edges = nd.gaussian_filter1d(nd.median_filter(edges, (31, 1)), 12, axis=0, mode='nearest')
left, right, top, bottom = xs.min(), xs.max() + 1, int(edges.min()) - ROUND, int(edges.max()) + ROUND

white = np.percentile(flag[mask][:, :3], 80, axis=0)
cloth = np.dstack([np.minimum(flag[..., :3] / white, 1) * 255, nd.gaussian_filter(mask.astype(float), .8) * flag[..., 3]])
Image.fromarray(cloth[top:bottom, left:right].round().astype('u1')).save(f'{folder}/cloth.webp', quality=95, exact=True)
at = np.linspace(0, len(xs) - 1, COLUMNS).round().astype(int)
json.dump({'lies': [round(float(v), 4) for v in (left / wide, top / high, (right - left) / wide, (bottom - top) / high)], 'high': round((bottom - top) / (right - left), 4),
           'edges': [[round(float((y - top) / (bottom - top)), 4) for y in edges[i]] for i in at]}, open(f'{folder}/flag-cloth.json', 'w'))
