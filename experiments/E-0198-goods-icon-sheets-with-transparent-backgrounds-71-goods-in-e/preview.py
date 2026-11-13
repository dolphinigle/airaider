# E-0198: contact sheet of the cut icons on a checkerboard, a dark and a coloured ground, to judge the cut.
import sys, glob, os
from PIL import Image, ImageDraw
files = sorted(glob.glob(sys.argv[1] + '/*.png')); out = sys.argv[2]
S = 96; grounds = ['check', (32, 30, 40), (238, 228, 205), (120, 170, 110)]
W = S * len(grounds); im = Image.new('RGB', (W, S * len(files)), 'white')
for r, f in enumerate(files):
    ic = Image.open(f).resize((S, S), Image.LANCZOS)
    for c, g in enumerate(grounds):
        tile = Image.new('RGB', (S, S), (200, 200, 200))
        if g == 'check':
            d = ImageDraw.Draw(tile)
            for y in range(0, S, 12):
                for x in range(0, S, 12):
                    if (x // 12 + y // 12) % 2: d.rectangle([x, y, x + 11, y + 11], fill=(255, 255, 255))
        else: tile = Image.new('RGB', (S, S), g)
        tile.paste(ic, (0, 0), ic); im.paste(tile, (c * S, r * S))
im.save(out)
