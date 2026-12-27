"""flow.py [map picture]: is there water all along every border river? Prints the stretches (map units) without it, and stretches where a second river runs beside it within 4 units."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
import importlib.util
s = importlib.util.spec_from_file_location('tr', 'trace.py'); tr = importlib.util.module_from_spec(s); s.loader.exec_module(tr); import warp
for f in sys.argv[1:] or ['raw/pics/world-3.png']:
    a = np.array(Image.open(f).convert('RGB').resize((1600, 900), Image.LANCZOS)).astype(int); w = tr.water(a) > .5; near = nd.maximum_filter(w, 9); print(f)
    for t, M in warp.LINE.items():
        P = np.stack([np.interp(np.linspace(0, len(M) - 1, 1200), np.arange(len(M)), M[:, i]) for i in (0, 1)], 1); on = near[(P[:, 1] * 10).astype(int).clip(0, 899), (P[:, 0] * 10).astype(int).clip(0, 1599)]; g, n = nd.label(~on); L = np.hypot(*np.diff(P, axis=0).T).sum() / 1200
        print(' ', t, f'water {on.mean():.2f}', [(P[o[0].start].round(1).tolist(), P[o[0].stop - 1].round(1).tolist()) for o in nd.find_objects(g) if (o[0].stop - o[0].start) * L > .8])
