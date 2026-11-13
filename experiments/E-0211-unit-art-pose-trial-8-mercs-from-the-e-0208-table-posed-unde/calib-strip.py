# E-0211 calibration strip: every stand-in library figure (sheet A, sheet B, walk pair) at the template scale (each normalised by its own box
# height, the walk by its passing frame), applied CALIB factors, side by side on one ground line, with guides at idle A's head top and chin.
# python3 calib-strip.py <out.png>
import sys, json, os, numpy as np
from PIL import Image, ImageDraw
sys.argv += ['--scale', '1']
here = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(here, 'calib-lib.py')).read())
out = sys.argv[1]; H = 360; unit = 240  # px per box-height unit
CH = 300  # the ground line
figs = [('A%d' % i, f, bh) for i, (f, bh) in enumerate(A)] + [('B%d' % i, f, bh) for i, (f, bh) in enumerate(B)] + [('W0', WALK[0], wbh), ('W1', WALK[1], wbh)]
W = sum(max(60, round(f.width * unit / bh * CAL.get(n, 1))) + 10 for n, f, bh in figs) + 20
im = Image.new('RGB', (W, H), (245, 244, 240)); d = ImageDraw.Draw(im); x = 10
ht, hc = HEAD_TOP_FRAC, HEAD_CHIN_FRAC  # idle A head top and chin as fractions of its figure height
f0, b0 = A[0]; s0 = unit / b0; top = CH - f0.height * s0
for frac in (0, 1):
    y = round(top + (hc if frac else 0) * f0.height * s0 + (0 if frac else ht * f0.height * s0)); d.line((0, y, W, y), fill=(220, 120, 0))
for n, f, bh in figs:
    s = unit / bh * CAL.get(n, 1); g = f.resize((max(1, round(f.width * s)), max(1, round(f.height * s))), Image.LANCZOS)
    im.paste(g, (x, CH - g.height), g); d.text((x, CH + 8), n, fill=(30, 30, 30)); x += max(60, g.width) + 10
d.line((0, CH, W, CH), fill=(0, 0, 0)); im.save(out); print('ok', im.size)
