# E-0408 round 3 (D-1103 point 457): the layout at the painting's own size (3072x2048), with every territory outlined and named in tiny
# text (its LOCATION's own name), and each faction city as a red circle sized to the city (a camp is small, a capital is large).
#   python3 -I draw3.py layout-3.json layout-3.png
import json, sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont
COL = {'sea': '#1f4e9c', 'lake': '#5fb4ff', 'tundra': '#f4f6f8', 'taiga': '#3b5f6b', 'forest': '#2f7d32', 'jungle': '#0f4d2a',
       'plains': '#c8d98a', 'riverlands': '#7fd06a', 'hills': '#a08a50', 'mountains': '#8e8e8e', 'volcanic': '#8b1a1a',
       'marsh': '#6a8f4a', 'waterside': '#f0e0a8', 'savanna': '#b8b03a', 'desert': '#f0b860'}  # as draw.py
SIZE = {  # city footprint radius in cells, and its size word for the prompt
    'Westerners': (0.95, 'a great walled capital'), 'Easterners': (0.95, 'a great castle city'), 'Elves': (0.85, 'a great city'),
    'Catfolk': (0.8, 'a large city'), 'Southerners': (0.8, 'a large port town'), 'Northerners': (0.6, 'a mid-sized town'),
    'Dragonkin': (0.6, 'a fortress'), 'Wolfkin': (0.4, 'a small village'), 'Orcs': (0.45, 'a small camp'),
}
j = json.load(open(sys.argv[1])); W, H = j['W'], j['H']; PW, PH = 3072, 2048; cw, ch = PW / W, PH / H
img = Image.new('RGB', (PW, PH)); d = ImageDraw.Draw(img)
for i, b in enumerate(j['bio']):
    x, y = i % W, i // W
    d.rectangle([round(x * cw), round(y * ch), round((x + 1) * cw), round((y + 1) * ch)], fill=COL[b])
img = img.quantize(colors=16).filter(ImageFilter.ModeFilter(61)).convert('RGB'); d = ImageDraw.Draw(img)
owner = {}
for k, t in enumerate(j['terr']):
    for c in t['cells']: owner[c] = k
# thin outlines between neighbouring territories (grid edges), so each place's area is a highlighted square or group of squares
for c, k in owner.items():
    x, y = c % W, c // W
    for dx, dy in ((1, 0), (0, 1)):
        n = (y + dy) * W + (x + dx)
        if x + dx < W and y + dy < H and n in owner and owner[n] != k:
            if dx: d.line([((x + 1) * cw, y * ch), ((x + 1) * cw, (y + 1) * ch)], fill='#2a2a2a', width=2)
            else: d.line([(x * cw, (y + 1) * ch), ((x + 1) * cw, (y + 1) * ch)], fill='#2a2a2a', width=2)
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansCondensed-Bold.ttf', 14)
FH = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansCondensed-Bold.ttf', 20)
def wrap(text, font, width):
    lines, cur = [], ''
    for w in text.split(' '):
        t = (cur + ' ' + w).strip()
        if d.textlength(t, font=font) <= width or not cur: cur = t
        else: lines.append(cur); cur = w
    return lines + [cur]
def mid(cells):
    cx = sum(c % W for c in cells) / len(cells); cy = sum(c // W for c in cells) / len(cells)
    return min(cells, key=lambda c: (c % W - cx) ** 2 + (c // W - cy) ** 2)
inCity = lambda c: any(((c % W) - (h['cell'] % W)) ** 2 + ((c // W) - (h['cell'] // W)) ** 2 <= (SIZE[h['name']][0] + .6) ** 2 for h in j['homes'])
for t in j['terr']:
    if t['home'] or not (t.get('look') or t['name']): continue
    free = [c for c in t['cells'] if not inCity(c)] or t['cells']
    c = mid(free); x, y = c % W, c // W; lines = wrap(t.get('look') or t['name'], F, cw - 10); top = (y + .5) * ch - 8 * len(lines)
    for k, l in enumerate(lines):
        d.text(((x + .5) * cw - d.textlength(l, font=F) / 2, top + 16 * k), l, font=F, fill='#111', stroke_width=2, stroke_fill='white')
for h in j['homes']:
    i = h['cell']; cx, cy = (i % W + .5) * cw, (i // W + .5) * ch; r = SIZE[h['name']][0] * cw
    d.ellipse([cx - r, cy - r, cx + r, cy + r], outline='#ff1a1a', width=6)
    lines = wrap(h['label'], FH, 2 * r + 60)
    for k, l in enumerate(lines):
        d.text((cx - d.textlength(l, font=FH) / 2, cy - 11 * len(lines) + 22 * k), l, font=FH, fill='#c00000', stroke_width=3, stroke_fill='white')
for h in j['homes']: h['size'] = SIZE[h['name']][1]
json.dump(j, open(sys.argv[1], 'w'))
img.save(sys.argv[2])
