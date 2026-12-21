# E-0606: grade a room picture toward the fort pictures' colour (the designer, pt 1877: rooms all "brown" and too "saturated").
# A partial grey-world white balance takes out the warm cast, then saturation is scaled to a target mean (the forts: 0.36-0.44).
# Usage: python3 grade.py IN OUT [balance 0-1, default 0.35] [target saturation, default 0.42]
import sys, numpy as np
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGB'); k = float(sys.argv[3]) if len(sys.argv) > 3 else 0.35
target = float(sys.argv[4]) if len(sys.argv) > 4 else 0.42
a = np.asarray(im).astype(np.float32) / 255
m = a.reshape(-1, 3).mean(0); a = np.clip(a * (m.mean() / m) ** k, 0, 1)
L = (a * [0.299, 0.587, 0.114]).sum(2, keepdims=True)
def sat(x):
  mx, mn = x.max(2), x.min(2); return np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0).mean()
lo, hi = 0.0, 1.0  # never adds saturation
for _ in range(25):
  f = (lo + hi) / 2; s = sat(np.clip(L + (a - L) * f, 0, 1))
  lo, hi = (f, hi) if s < target else (lo, f)
out = np.clip(L + (a - L) * f, 0, 1)
# Keep fire and lamp glow (Haiku: the grade dimmed them): bright, strongly coloured warm pixels keep the original.
o = np.asarray(im).astype(np.float32) / 255
mx, mn = o.max(2), o.min(2); sv = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
warm = (o[..., 0] >= o[..., 1]) & (o[..., 1] >= o[..., 2])
w = (np.clip((mx - 0.72) / 0.2, 0, 1) * np.clip((sv - 0.35) / 0.3, 0, 1) * warm)[..., None]
from PIL import ImageFilter
w = np.asarray(Image.fromarray((w[..., 0] * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(4))).astype(np.float32)[..., None] / 255
out = out * (1 - w) + o * w
Image.fromarray((out * 255).round().astype(np.uint8)).save(sys.argv[2])
print(f'{sys.argv[1]}: balance {k}, saturation x{f:.2f} -> {sat(out):.2f}')
