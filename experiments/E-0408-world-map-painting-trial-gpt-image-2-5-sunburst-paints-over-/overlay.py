# E-0408: draws the layout's biome borders (white) and home spots (red rings) over a painting, to measure how closely it kept the layout.
#   python3 -I overlay.py layout-1.json paint-1-high.png overlay-1-high.jpg
import json, sys
from PIL import Image, ImageDraw, ImageFilter, ImageChops
j = json.load(open(sys.argv[1])); W, H = j['W'], j['H']
img = Image.open(sys.argv[2]).convert('RGB'); PW, PH = img.size; cw, ch = PW / W, PH / H
ids = sorted(set(j['bio'])); lab = Image.new('L', (PW, PH)); d = ImageDraw.Draw(lab)
for i, b in enumerate(j['bio']):
    x, y = i % W, i // W
    d.rectangle([round(x * cw), round(y * ch), round((x + 1) * cw), round((y + 1) * ch)], fill=ids.index(b) * 15 + 10)
lab = lab.filter(ImageFilter.ModeFilter(31))
edge = ImageChops.difference(lab.filter(ImageFilter.MaxFilter(3)), lab.filter(ImageFilter.MinFilter(3))).point(lambda v: 255 if v else 0)
img.paste((255, 255, 255), mask=edge)
d = ImageDraw.Draw(img)
for h in j['homes']:
    i = h['cell']; cx, cy = (i % W + .5) * cw, (i // W + .5) * ch
    d.ellipse([cx - 26, cy - 26, cx + 26, cy + 26], outline='#ff2020', width=4)
img.save(sys.argv[3], quality=88)
