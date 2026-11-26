# E-0408: draws layout-N.json as the 1536x1024 colour layout the painter gets (rounded patches, red home dots, magenta region outlines).
#   python3 -I draw.py layout-1.json layout-1.png
import json, sys
from PIL import Image, ImageDraw, ImageFilter, ImageChops
COL = {'sea': '#1f4e9c', 'lake': '#5fb4ff', 'tundra': '#f4f6f8', 'taiga': '#3b5f6b', 'forest': '#2f7d32', 'jungle': '#0f4d2a',
       'plains': '#c8d98a', 'riverlands': '#7fd06a', 'hills': '#a08a50', 'mountains': '#8e8e8e', 'volcanic': '#8b1a1a',
       'marsh': '#6a8f4a', 'waterside': '#f0e0a8', 'savanna': '#b8b03a', 'desert': '#f0b860'}
j = json.load(open(sys.argv[1])); W, H = j['W'], j['H']; PW, PH = 1536, 1024; cw, ch = PW / W, PH / H
img = Image.new('RGB', (PW, PH)); d = ImageDraw.Draw(img)
for i, b in enumerate(j['bio']):
    x, y = i % W, i // W
    d.rectangle([round(x * cw), round(y * ch), round((x + 1) * cw), round((y + 1) * ch)], fill=COL[b])
img = img.quantize(colors=16).filter(ImageFilter.ModeFilter(31)).convert('RGB')
for r in j['regions']:
    m = Image.new('L', (PW, PH)); md = ImageDraw.Draw(m)
    for i in r['cells']:
        x, y = i % W, i // W
        md.rectangle([round(x * cw), round(y * ch), round((x + 1) * cw), round((y + 1) * ch)], fill=255)
    m = m.filter(ImageFilter.GaussianBlur(14)).point(lambda v: 255 if v > 110 else 0)
    edge = ImageChops.subtract(m.filter(ImageFilter.MaxFilter(9)), m)
    img.paste((255, 0, 255), mask=edge)
d = ImageDraw.Draw(img)
for h in j['homes']:
    i = h['cell']; cx, cy = (i % W + .5) * cw, (i // W + .5) * ch
    d.ellipse([cx - 20, cy - 20, cx + 20, cy + 20], fill='white'); d.ellipse([cx - 15, cy - 15, cx + 15, cy + 15], fill='#ff1a1a')
img.save(sys.argv[2])
