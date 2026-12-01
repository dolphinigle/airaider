"""One contact image of every set's idle-frame head (a crop with a y ruler in frame px), for Claude to label the skull top by eye."""
import json, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); SETS = json.load(open(os.path.join(HERE, 'sets.json')))
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 13)
cells = []
for kind, K in SETS.items():
    for name, s in K['sets'].items():
        p = os.path.join(HERE, K['dir'], *name.split('/')[:-1], f'{name.split("/")[-1]}-idle.webp')
        im = Image.open(p).convert('RGBA'); a = np.array(im)[..., 3] > 40
        ys, xs = np.where(a); top = ys.min(); line = K['ground'] - min(s['cm'], K.get('cap', 999)) * K['ppc']
        y0 = int(max(0, min(top, line) - 30)); y1 = y0 + 200; x0, x1 = int(xs.min()), int(xs.max())
        crop = im.crop((x0, y0, x1, y1)); bg = Image.new('RGBA', crop.size, (90, 90, 90, 255)); bg.alpha_composite(crop)
        sc = 2; bg = bg.resize((crop.width * sc, crop.height * sc), Image.LANCZOS).convert('RGB'); d = ImageDraw.Draw(bg)
        for y in range(y0 - y0 % 10, y1, 10):
            yy = (y - y0) * sc
            d.line([(0, yy), (14 if y % 50 else 30, yy)], fill=(0, 255, 255), width=1)
            if y % 50 == 0: d.text((32, yy - 7), str(y), fill=(0, 255, 255), font=F, stroke_width=2, stroke_fill=(0, 0, 0))
            d.line([(bg.width - (14 if y % 50 else 30), yy), (bg.width, yy)], fill=(0, 255, 255), width=1)
        cells.append((name, bg))
W = 1800; rows = []; row = []; x = 0
for n, c in cells:
    if row and x + c.width + 10 > W: rows.append(row); row = []; x = 0
    row.append((n, c)); x += c.width + 10
rows.append(row)
H = sum(max(c.height for _, c in r) + 24 for r in rows); out = Image.new('RGB', (W, H), (30, 30, 30)); d = ImageDraw.Draw(out); y = 0
for r in rows:
    x = 0
    for n, c in r:
        d.text((x + 2, y + 2), n, fill=(255, 255, 0), font=F); out.paste(c, (x, y + 22)); x += c.width + 10
    y += max(c.height for _, c in r) + 24
out.save(os.path.join(HERE, 'out', 'label-heads.jpg'), quality=90); print(out.size)
