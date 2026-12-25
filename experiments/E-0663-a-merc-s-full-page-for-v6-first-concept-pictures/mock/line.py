"""After line.cjs: how much of the paper's edge is paint at the line (824-850), how much of the text's first 60 px (912-972) and next 60, and the ink's worst contrast over that paint (5th percentile of 24 px patches)"""
import numpy as np
from PIL import Image
from scipy import ndimage as nd
f = lambda v: np.where(v <= .03928, v / 12.92, ((v + .055) / 1.055) ** 2.4); ink = np.array([0x2f, 0x20, 0x15]) / 255; Y = lambda c: f(c) @ np.array([.2126, .7152, .0722]); yi = Y(ink)
for q, n in enumerate(('merc', 'thrall', 'captive')):
    O = []
    for k in range(8):
        a = np.asarray(Image.open(f'raw/look/ln-{q * 8 + k}.png').convert('RGB')) / 255.; paper = np.median(a[:, 215:235], axis=(0, 1)); p = np.abs(a - paper).max(2) > .16; y = Y(np.stack([nd.uniform_filter(a[..., c], 12) for c in range(3)], -1)); O.append([p[:, 26:52].mean(), nd.uniform_filter1d(p[:, 26:52].mean(1), 40).min(), p[:, 112:172].mean(), p[:, 172:232].mean(), np.percentile((y[34:940, 112:172] + .05) / (yi + .05), 3)])
    O = np.array(O); print(n, 'covered at the line', O[:, 0].round(2), 'worst 40 rows', O[:, 1].min().round(2), '| text first 60 px', O[:, 2].round(2), 'next 60', O[:, 3].mean().round(2), '| ink contrast there', O[:, 4].round(1))
