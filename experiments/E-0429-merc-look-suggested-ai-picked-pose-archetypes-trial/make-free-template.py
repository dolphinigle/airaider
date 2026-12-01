"""E-0429, the "free" variant (the designer: "try WITHOUT the yellow line, and just let the ai draw as much as it wants in each cell"): the
sep3 layout with only the cyan separators: 1280x1008 drawn, saved at half size 640x504 as the others; three equal rows of 332 px (166 at
half) with 6 px separators, five columns (the bottom row three narrow cells and the wide attack cell), each line drawn edge to edge, the line
above the attack cell stopping at the bottom row's separator; no border, no yellow head line, no stand-in figures (no stand-ins is the
coordinator's choice: one drawn at the unit's height would set the size again). Cells transparent.
  python3 make-free-template.py   -> templates/t-free.png, out/raw/template-free.webp (RGBA, lossless)"""
import os
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__))
W, H, LW, CELL_H = 1280, 1008, 6, 332  # as make-sep2-template.py's sep2/sep3 geometry
ROWS = [(r * (CELL_H + LW), r * (CELL_H + LW) + CELL_H) for r in range(3)]; XS = [0, 257, 514, 771, 1028]; CW = [251, 251, 251, 251, 252]
im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im); CYAN = (0, 255, 255, 255)
for r in range(2): d.rectangle((0, ROWS[r][1], W - 1, ROWS[r][1] + LW - 1), fill=CYAN)
for c in range(4):
    xv = XS[c] + CW[c]; d.rectangle((xv, 0, xv + LW - 1, (ROWS[2][0] - 1) if c == 3 else H - 1), fill=CYAN)
im = im.resize((W // 2, H // 2), Image.NEAREST); im.save(os.path.join(HERE, 'templates', 't-free.png'))
im.save(os.path.join(HERE, 'out', 'raw', 'template-free.webp'), 'WEBP', lossless=True, exact=True)
print('ok', im.size)
