# E-0211 combined reference: python3 make-refstrip.py <splash.png> <height_cm> <out.png>
# Designer: "combine the splash art, face, with the line suggestion ... on its right, put the example where the lines / separators must be
# vertically. but no need to draw horizontaly". Appends a 128 px strip right of the four faces: magenta, the sheet's two row separators in
# cyan at the sheet's heights (the image is 1024 tall like the sheet), and a yellow dashed head line in each row at height_cm of 220 cm.
import sys
from PIL import Image, ImageDraw
src, cm, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]
BOX_CM, SW = 220, 128
sp = Image.open(src).convert('RGB'); W, H = sp.size
im = Image.new('RGB', (W + SW, H), (255, 0, 255)); im.paste(sp, (0, 0)); d = ImageDraw.Draw(im)
rh = H / 3
d.rectangle((W, 0, W + SW - 1, H - 1), outline=(0, 255, 255), width=2)
for r in range(3):
    y0, y1 = round(r * rh), round((r + 1) * rh) - 1
    if r: d.line((W, y0, W + SW, y0), fill=(0, 255, 255), width=3)
    ground = y1 - 8; hy = round(ground - cm / BOX_CM * (ground - y0 - 2))
    for xx in range(W + 6, W + SW - 6, 12): d.line((xx, hy, xx + 6, hy), fill=(255, 255, 0), width=2)
im.save(out); print('ok', out, im.size)
