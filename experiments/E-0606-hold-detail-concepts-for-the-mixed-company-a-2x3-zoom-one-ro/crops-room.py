# E-0606: check crops for one room picture. Usage: python3 crops-room.py rooms/<id> -> raw/crops/<id>-full.png, <id>-t<r><c>.png (2 x 4 tiles of 500 px at 2x)
import sys, os
from PIL import Image
i = sys.argv[1]; n = os.path.basename(i)
im = Image.open(f'raw/pics/{i}.png'); print(n, im.size, im.mode)
im = im.convert('RGB'); W, H = im.size; o = 'raw/crops'
for r in range(2):
    for c in range(4):
        x = round(c * (W - 500) / 3); y = round(r * (H - 500))
        im.crop((x, y, x + 500, y + 500)).resize((1000, 1000), Image.LANCZOS).save(f'{o}/{n}-t{r}{c}.png')
im.resize((1600, int(1600 * H / W)), Image.LANCZOS).save(f'{o}/{n}-full.png')
