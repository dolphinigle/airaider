# E-0605 tiered walkways: every edit came back ~20% softer in the sky and land (edge energy, code), so keep the accepted final's pixels
# everywhere except where the edit really changed something (the walkways, rails and stairs).
# Usage: python3 merge-tiered.py ID [EDIT]  -> raw/pics/tiered-merged/<ID>.png and a mask preview raw/crops/tiered/mask-<ID>.png
# Mask: per-pixel change (max channel) blurred, over a threshold, closed and grown a few pixels, feathered.
import sys, os
import numpy as np
from PIL import Image, ImageFilter
i = sys.argv[1]; e = sys.argv[2] if len(sys.argv) > 2 else i
src = 'final-v1' if i[0] == 'M' else 'final'
b = Image.open(f'raw/pics/tiered/{e}.png').convert('RGB'); a = Image.open(f'raw/pics/{src}/{i}.png').convert('RGB')
A = np.asarray(a).astype(np.int16); B = np.asarray(b).astype(np.int16)
d = np.abs(A - B).max(axis=2).astype(np.uint8)
d = np.asarray(Image.fromarray(d).filter(ImageFilter.GaussianBlur(3)))
m = Image.fromarray(((d > int(os.environ.get('T', 38))) * 255).astype(np.uint8))
m = m.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(3))
M = np.asarray(m).astype(np.float32)[..., None] / 255
out = (A * (1 - M) + B * M).round().clip(0, 255).astype(np.uint8)
os.makedirs('raw/pics/tiered-merged', exist_ok=True)
Image.fromarray(out).save(f'raw/pics/tiered-merged/{i}.png')
m.save(f'raw/crops/tiered/mask-{i}.png')
H, W = d.shape
top = M[: int(H * .3)].mean(); all_ = M.mean()
print(i, e, 'mask %.0f%% of frame, top 30%% band %.0f%%' % (all_ * 100, top * 100))
