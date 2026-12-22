# E-0615 round 3 (pt 1996, the designer: "do indicate things that are scrollable / clickable, and what happens if you click it"): a copy of
# a screen with each clickable part outlined in magenta dashes (the game's own badges are gold) and each scrollable part in blue dashes with an arrow, a numbered marker on
# each; the page lists what each number does. Drawn by code, never by the image model, so every mark sits exactly on its part.
# Usage: annotate.py IN OUT marks.json   marks: [{"n": 1, "box": [x0, y0, x1, y1], "kind": "click" | "scroll"}]
import json, sys
from PIL import Image, ImageDraw, ImageFont
im = Image.open(sys.argv[1]).convert('RGB'); marks = json.load(open(sys.argv[3]))
ov = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17)
except OSError: font = ImageFont.load_default()
COL = {'click': (255, 60, 200, 255), 'scroll': (60, 170, 255, 255)}
def dashed(box, col, w=3, dash=10, gap=6):
    x0, y0, x1, y1 = box
    for (ax, ay, bx, by) in [(x0, y0, x1, y0), (x1, y0, x1, y1), (x1, y1, x0, y1), (x0, y1, x0, y0)]:
        L = max(abs(bx - ax), abs(by - ay)); t = 0
        while t < L:
            e = min(t + dash, L); f0, f1 = t / L, e / L
            d.line((ax + (bx - ax) * f0, ay + (by - ay) * f0, ax + (bx - ax) * f1, ay + (by - ay) * f1), fill=(0, 0, 0, 200), width=w + 2)
            d.line((ax + (bx - ax) * f0, ay + (by - ay) * f0, ax + (bx - ax) * f1, ay + (by - ay) * f1), fill=col, width=w)
            t += dash + gap
for m in marks:
    col = COL[m['kind']]; x0, y0, x1, y1 = m['box']
    dashed((x0, y0, x1, y1), col)
    if m['kind'] == 'scroll':  # a down arrow at the right edge's middle
        cx, cy = x1 - 14, (y0 + y1) // 2
        d.polygon([(cx - 9, cy - 6), (cx + 9, cy - 6), (cx, cy + 10)], fill=col, outline=(0, 0, 0, 255))
    r = 13; cx, cy = x0 + 4, y0 + 4
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=col, outline=(0, 0, 0, 255), width=2)
    t = str(m['n']); tw = d.textlength(t, font=font)
    d.text((cx - tw / 2, cy - 10), t, fill=(0, 0, 0, 255), font=font)
Image.alpha_composite(im.convert('RGBA'), ov).convert('RGB').save(sys.argv[2])
print('ok', len(marks))
