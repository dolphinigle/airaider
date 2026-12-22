# E-0605 tiered walkways: checks for draw-tiered.sh output. Usage: python3 crops-tiered.py ID...
# Writes raw/crops/tiered/<ID>-t<row><col>.png (7 x 4 overlapping 300 px tiles at 3x, for the figure-by-figure read)
# and <ID>-pair<row><col>.png (6 regions, the accepted final on top, the edit below, at 2x); prints the mean change.
import sys, os
from PIL import Image, ImageChops, ImageStat
o = 'raw/crops/tiered'; os.makedirs(o, exist_ok=True)
for i in sys.argv[1:]:
    b = Image.open(f'raw/pics/tiered/{i}.png').convert('RGB')
    src = 'final-v1' if i[0] == 'M' else 'final'
    a = Image.open(f'raw/pics/{src}/{i[:2]}.png').convert('RGB').resize(b.size)
    W, H = b.size
    for r in range(4):
        for c in range(7):
            x = round(c * (W - 300) / 6); y = round(r * (H - 300) / 3)
            b.crop((x, y, x + 300, y + 300)).resize((900, 900), Image.LANCZOS).save(f'{o}/{i}-t{r}{c}.png')
    for r in range(2):
        for c in range(3):
            x = round(c * (W - 600) / 2); y = round(r * (H - 470)); bx = (x, y, x + 600, y + 470)
            p = Image.new('RGB', (600, 950), 'white'); p.paste(a.crop(bx), (0, 0)); p.paste(b.crop(bx), (0, 480))
            p.resize((1200, 1900), Image.LANCZOS).save(f'{o}/{i}-pair{r}{c}.png')
    print(i, b.size, 'mean change %.1f' % (sum(ImageStat.Stat(ImageChops.difference(a, b)).mean) / 3))
