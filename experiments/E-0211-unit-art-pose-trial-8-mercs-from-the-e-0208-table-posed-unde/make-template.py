# E-0211 sheet template: python3 make-template.py <out.png> <height_cm> [--tape]
# Without --tape (designer: "now remove the 'height meter' on the left") the boxes fill the full width and only the head line guides height.
# The empty sprite sheet drawn for the model to fill (designer: the height must come through): a white measuring tape left of each row
# (0 to 2.2 m, ticks every 10 cm, labels every 0.5 m), the 14 cyan boxes on magenta, and a thin yellow dashed head line at height_cm in
# every narrow box. Yellow (#FFFF00) is keyed out afterwards.
import sys
from PIL import Image, ImageDraw
out, cm = sys.argv[1], int(sys.argv[2])
W, H, ROWS, BOX_CM = 1280, 1024, [5, 5, 4], 220
TAPE = 40 if '--tape' in sys.argv else 0
# --scale 0.5 / 0.25: a tiny template to cut input-image cost (designer: "what if for the template file you give a tiny version of it instead?");
# lines are drawn thicker at full size, then the image is shrunk with nearest-neighbour so the colors stay pure.
SC = float(sys.argv[sys.argv.index('--scale') + 1]) if '--scale' in sys.argv else 1.0
LW = max(1, round(1 / SC))
# --mannequin <png>: instead of a head line, a grey standing mannequin scaled to height_cm stands in every box (designer: "put this standing
# person and scale it appropriately according to the character height ... keep the head sizes similar").
MAN = None
if '--mannequin' in sys.argv:
    import numpy as np
    m = Image.open(sys.argv[sys.argv.index('--mannequin') + 1]).convert('RGBA'); a = np.asarray(m).astype(int)
    key = (a[..., 0] > 170) & (a[..., 2] > 170) & (a[..., 1] < 110); ys, xs = np.where(~key)
    b = np.asarray(m).copy(); b[..., 3] = np.where(key, 0, 255); MAN = Image.fromarray(b).crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
NARROW = (W - TAPE) / 5
CYAN, MAG, YEL = (0, 255, 255), (255, 0, 255), (255, 255, 0)
im = Image.new('RGB', (W, H), MAG); d = ImageDraw.Draw(im)
rh = H / 3
for r in range(3):
    y0, y1 = round(r * rh), round((r + 1) * rh) - 1
    ground = y1 - 8; top = y0 + 2
    px_per_cm = (ground - top) / BOX_CM
    if TAPE:
      d.rectangle((2, top, TAPE - 4, ground), fill=(250, 250, 245), outline=(40, 40, 40))
      for c in range(0, BOX_CM + 1, 10):
        y = ground - c * px_per_cm; L = 14 if c % 50 == 0 else 7
        d.line((2, y, 2 + L, y), fill=(20, 20, 20), width=1)
        if c % 50 == 0 and c: d.text((19, y - 6), f'{c / 100:g}', fill=(20, 20, 20))
    # boxes
    widths = [NARROW] * 5 if r < 2 else [NARROW] * 3 + [NARROW * 2]
    x = TAPE
    for i, w in enumerate(widths):
        x0, x1 = round(x), round(x + w) - 1
        d.rectangle((x0, y0, x1, y1), outline=CYAN, width=(2 if SC == 1 else LW))  # 1 px after shrinking: the model scales line width up with the template
        if MAN is not None:
            hpx = round(cm * px_per_cm); mm = MAN.resize((round(MAN.width * hpx / MAN.height), hpx), Image.LANCZOS)
            cx = round(x0 + (x1 - x0) / 2) if w == NARROW else round(x0 + NARROW / 2)
            im.paste(mm, (cx - mm.width // 2, ground - hpx), mm)
        if (MAN is None or '--line' in sys.argv) and w == NARROW:  # --line: the head line too (designer: "try with both mannequin and the line")
            hy = round(ground - cm * px_per_cm)
            for xx in range(x0 + 8, x1 - 8, 12 * LW): d.line((xx, hy, xx + 6 * LW, hy), fill=YEL, width=2 * LW)
        x += w
if SC != 1: im = im.resize((round(W * SC), round(H * SC)), Image.NEAREST)
im.save(out); print('ok', out, im.size)
