# E-0214: contact sheet of the nine shipped icons: each at 256 px, then at 40, 28 and 20 px on the game's dark surface (--dark #2a221a)
# and its panel (--panel #fbfaf7), and at 40 px faint (opacity 0.45, the empty slot's hint) on both.
#   python3 contact.py <icon dir> <out.png>
import sys
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]
names = 'furniture,decor,tool,literature,baubles,restraint,equipment,provision,relic'.split(',')
W = 270
sheet = Image.new('RGBA', (W * len(names), 256 + 30 + 2 * 60), (239, 233, 220, 255))
dr = ImageDraw.Draw(sheet)
for i, n in enumerate(names):
    ic = Image.open(f'{d}/{n}.png').convert('RGBA'); X = i * W
    sheet.alpha_composite(ic, (X + 7, 0)); dr.text((X + 10, 260), n, fill=(0, 0, 0, 255))
    for row, g in enumerate([(42, 34, 26), (251, 250, 247)]):
        Y = 286 + row * 60
        dr.rectangle([X, Y, X + W - 4, Y + 56], fill=g + (255,))
        x = X + 6
        for s, op in ((40, 1), (28, 1), (20, 1), (40, .45)):
            im = ic.resize((s, s), Image.LANCZOS)
            if op < 1: im.putalpha(im.getchannel('A').point(lambda a: int(a * op)))
            sheet.alpha_composite(im, (x, Y + (56 - s) // 2)); x += s + 14
sheet.save(out); print('wrote', out)
