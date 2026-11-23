# E-0388 foe sheet template: python3 make-template.py <cm> <out.png>
# The E-0211 empty template (tm2 / ts5b: cyan boxes on magenta, a yellow dashed head line in every narrow box, drawn at full size with
# 2 px lines and shrunk nearest-neighbour to half size, so 1 px lines) on the foe layout of D-1103 point 169: two rows of 512 px, each
# three narrow boxes (256 px) and one wide box (512 px). A box stands for 330 cm (the mercs' 155 px a metre: 220 cm in a 341 px row).
import sys
from PIL import Image, ImageDraw
cm, out = int(sys.argv[1]), sys.argv[2]
W, H, BOX_CM, SC = 1280, 1024, 330, 0.5
CYAN, MAG, YEL = (0, 255, 255), (255, 0, 255), (255, 255, 0)
LW = round(1 / SC)
im = Image.new('RGB', (W, H), MAG); d = ImageDraw.Draw(im)
for r in range(2):
    y0, y1 = r * 512, (r + 1) * 512 - 1
    ground, top = y1 - 12, y0 + 3          # the merc template's 2 px top and 8 px ground margins, scaled to the taller row
    ppc = (ground - top) / BOX_CM
    x = 0
    for w in (256, 256, 256, 512):
        x0, x1 = x, x + w - 1
        d.rectangle((x0, y0, x1, y1), outline=CYAN, width=LW)
        if w == 256:
            hy = round(ground - cm * ppc)
            for xx in range(x0 + 8, x1 - 8, 12 * LW): d.line((xx, hy, xx + 6 * LW, hy), fill=YEL, width=2 * LW)
        x += w
im = im.resize((round(W * SC), round(H * SC)), Image.NEAREST)
im.save(out); print('ok', out, im.size)
