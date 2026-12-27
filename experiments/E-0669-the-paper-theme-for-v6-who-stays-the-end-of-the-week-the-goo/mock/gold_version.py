# Separate sheets, last round: week-clean-2 without the workshop and dormitory murals, their cards back in the middle, the drinkers toned to the approved sepia, a background woodcut (woodcuts.md) behind the gold -> raw/pics/week-clean-3.png
import numpy as np
from PIL import Image
from scipy import ndimage as nd
a = np.asarray(Image.open('raw/pics/week-clean-2.png').convert('RGB')).astype(float); src = a.copy(); rn = np.random.RandomState(3)
def fill(box, clean): # the sheet's own paper: the light around the hole, smoothed over it, with the grain of a clean piece
    x0, y0, x1, y1 = box; w = src[y0:y1, x0:x1]; tone = np.percentile(w.reshape(-1, 3), 80, 0); ok = (np.abs(w - tone).max(2) < 9).astype(float); low = np.stack([nd.gaussian_filter(w[..., c] * ok, 30) / np.maximum(nd.gaussian_filter(ok, 30), 1e-3) for c in range(3)], 2)
    cx0, cy0, cx1, cy1 = clean; g = src[cy0:cy1, cx0:cx1]; g = g - nd.gaussian_filter(g, (6, 6, 0)); g = np.pad(g, ((0, max(0, y1 - y0 - g.shape[0])), (0, max(0, x1 - x0 - g.shape[1])), (0, 0)), mode='reflect')[:y1 - y0, :x1 - x0]
    m = np.zeros((y1 - y0, x1 - x0)); m[3:-3, 3:-3] = 1; m = nd.gaussian_filter(m, 1.5)[..., None]; a[y0:y1, x0:x1] = a[y0:y1, x0:x1] * (1 - m) + (low + g).clip(0, 255) * m
def paste(box, dx): x0, y0, x1, y1 = box; m = np.zeros((y1 - y0, x1 - x0)); m[2:-2, 2:-2] = 1; m = nd.gaussian_filter(m, 1)[..., None]; a[y0:y1, x0 + dx:x1 + dx] = a[y0:y1, x0 + dx:x1 + dx] * (1 - m) + src[y0:y1, x0:x1] * m
CL = (800, 335, 1080, 392)
fill((452, 416, 1104, 588), CL); paste((462, 418, 724, 585), 183)
fill((562, 599, 1104, 700), CL); fill((779, 690, 1104, 788), CL); paste((566, 599, 760, 700), 160)
s = a[812:916, 60:390]; q = np.percentile(s.reshape(-1, 3), 85, 0); ink = q * np.array([.735, .61, .5]); m = (q - s).max(2) > 40; k = (q - ink) / (q - s[m].mean(0)); w = np.clip(((q - s).max(2) - 10) / 20, 0, 1)[..., None]; a[812:916, 60:390] = s * (1 - w) + (q - (q - s) * k) * w
# gold: three muted inks, 27%, only on the bare paper, so bars, icons and numbers stay clean
d = np.asarray(Image.open('raw/pics/bg-gold.png').convert('L')).astype(float); X0, Y0, X1, Y1 = 28, 84, 424, 398; W = X1 - X0; H = round(W * d.shape[0] / d.shape[1]); d = np.asarray(Image.fromarray(d.astype('u1')).resize((W, H), Image.LANCZOS)).astype(float); y0 = max(Y0, Y1 - H); d = d[H - (Y1 - y0):]
n = np.stack([nd.gaussian_filter(rn.randn(*d.shape), 26) for _ in range(3)]); n /= n.std((1, 2), keepdims=True); C = np.array(((122, 74, 30), (150, 98, 26), (104, 58, 30)))[n.argmax(0)] / 255.
r = a[y0:Y1, X0:X1]; tone = np.percentile(r.reshape(-1, 3), 80, 0); bare = nd.gaussian_filter((nd.binary_erosion(np.abs(r - tone).max(2) < 26, iterations=1)).astype(float), 1); al = ((255 - d) / 255 * .34 * bare)[..., None]; a[y0:Y1, X0:X1] = r * (1 - al) + r * C * al
print('gold drawing', W, H, 'from y', y0, 'ink share', round(float((d < 128).mean()), 3), 'empty upper left', round(float((d[:d.shape[0] // 2, :W // 2] < 128).mean()), 3))
Image.fromarray(a.clip(0, 255).astype('u1')).save('raw/pics/week-clean-3.png')
