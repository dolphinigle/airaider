# E-0393 foe sheet template: python3 make-template.py <line_cm> <out.png>
# The E-0211 empty template (tm2 / ts5b: cyan boxes on transparency (was magenta), a yellow dashed head line in every narrow box, drawn at full size with
# 2 px lines and shrunk nearest-neighbour to half size, so 1 px lines) on the foe layout of D-1103 point 174: three rows of equal height
# (341 px, the mercs' rows) of four 320 px units: row 1 four narrow boxes; rows 2 and 3 two narrow boxes and one wide box (640 px).
# A box stands for 220 cm, as the mercs' (E-0211 make-template.py: the top 2 px under the row's top, the ground 8 px over its bottom:
# 330 px for 220 cm). The head line goes at line_cm = min(height_cm, 200): a figure over 2 m is drawn to the 2 m line, the game scales it.
import sys
from PIL import Image, ImageDraw
cm, out = int(sys.argv[1]), sys.argv[2]
W, H, BOX_CM, SC = 1280, 1024, 220, 0.5
ROWS = [(320, 320, 320, 320), (320, 320, 640), (320, 320, 640)]
CYAN, YEL = (0, 255, 255, 255), (255, 255, 0, 255)
LW = round(1 / SC)
im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)  # D-1103 point 283: transparent inside the boxes, no magenta
rh = H / 3
for r, widths in enumerate(ROWS):
    y0, y1 = round(r * rh), round((r + 1) * rh) - 1
    ground, top = y1 - 8, y0 + 2          # E-0211's margins
    ppc = (ground - top) / BOX_CM
    x = 0
    for w in widths:
        x0, x1 = x, x + w - 1
        d.rectangle((x0, y0, x1, y1), outline=CYAN, width=LW)
        if w == 320:
            hy = round(ground - cm * ppc)
            for xx in range(x0 + 8, x1 - 8, 12 * LW): d.line((xx, hy, xx + 6 * LW, hy), fill=YEL, width=2 * LW)
        x += w
im = im.resize((round(W * SC), round(H * SC)), Image.NEAREST)
im.save(out); print('ok', out, im.size)
