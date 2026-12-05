"""E-0462 follow-up (models2): key the semi-opaque veil some 2.6 sheets return with background transparent (a pale cyan wash,
alpha ~10-230 over the whole backdrop instead of 0), so measure.py reads the figure, not the veil. First the alpha is scaled so the
sheet's figure peak (its 99.5th percentile) reads 253, as the clean sheets' (one 2.6 sheet draws its whole figure at ~246, under
measure.py's solid 250); then a hard key: every px with scaled alpha < T (default 240), or cyan-ish (a separator line: g, b > 150,
r < 150), that connects to the image border through such px gets alpha 0, the cyan lines themselves kept (lines.py finds the cells
by them); the rest keep their scaled alpha. Writes <sheet dir>/sheet-keyed.png and prints the veil's alpha and colour.
  python3 models2key.py raw/models2/<id>/sheet.png [T]"""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage
p = sys.argv[1]; T = int(sys.argv[2]) if len(sys.argv) > 2 else 240
a = np.asarray(Image.open(p).convert('RGBA')).astype(int); al = a[..., 3]; r, g, b = a[..., 0], a[..., 1], a[..., 2]
peak = float(np.percentile(al, 99.5)); al = np.clip(np.round(al * 253 / peak), 0, 255).astype(int)
cy = (g > 170) & (b > 170) & (r < 120) & (a[..., 3] > 128)  # lines.py's cyan line px
pas = (al < T) | cy
lab, n = ndimage.label(pas)
seed = np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]]); seed = seed[seed > 0]
bg = np.isin(lab, seed) & ~cy
veil = bg & ~cy & (al > 0)
info = {'file': p, 'T': T, 'alpha_peak_p99_5': round(peak, 1), 'bg_share': round(float(bg.mean()), 3), 'veil_alpha_p10_50_90': np.percentile(a[..., 3][bg], [10, 50, 90]).round().tolist(),
        'veil_rgb_median': np.median(a[veil][:, :3], 0).round().tolist() if veil.any() else None}
out = a.copy(); out[..., 3] = np.where(bg, 0, al)
Image.fromarray(out.astype(np.uint8), 'RGBA').save(os.path.join(os.path.dirname(p), 'sheet-keyed.png'))
print(json.dumps(info))
