# E-0408 round 6b (D-1103 point 461): a grander scale by resolution. The painting is cut into 2x2 overlapping quarters (each 3:2),
# each quarter is repainted at full 3072x2048 (tile.mjs), and the quarters are blended back into one map about 5460x3640.
#   python3 -I tiles.py cut  raw/paint-4-high-v7-3072x2048.png tiles/      -> tiles/in-<r><c>.png
#   python3 -I tiles.py join tiles/ grand.png                               -> blends tiles/out-<r><c>.png
import sys, os
from PIL import Image
OVX, OVY = 192, 128            # overlap on the 3072x2048 painting; tiles are (1536+OVX) x (1024+OVY) = 1728x1152, 3:2
TW, TH = 1536 + OVX, 1024 + OVY
XS, YS = [0, 3072 - TW], [0, 2048 - TH]
OUTW, OUTH = 3072, 2048        # each repainted tile
K = OUTW / TW                   # scale from the painting to the repaint
if sys.argv[1] == 'cut':
    im = Image.open(sys.argv[2]).convert('RGB'); os.makedirs(sys.argv[3], exist_ok=True)
    for r, y in enumerate(YS):
        for c, x in enumerate(XS):
            im.crop((x, y, x + TW, y + TH)).save(os.path.join(sys.argv[3], f'in-{r}{c}.png'))
else:
    W, H = round(3072 * K), round(2048 * K)
    acc = Image.new('RGB', (W, H))
    for r, y in enumerate(YS):
        for c, x in enumerate(XS):
            t = Image.open(os.path.join(sys.argv[2], f'out-{r}{c}.png')).convert('RGB').resize((OUTW, OUTH))
            X0, Y0 = round(x * K), round(y * K)
            # mask: full inside, linear ramp across the overlap on the sides that meet another tile
            m = Image.new('L', (OUTW, OUTH), 255); px = m.load()
            ox, oy = round(OVX * K), round(OVY * K)
            for i in range(OUTW):
                for j in range(OUTH):
                    a = 1.0
                    if c == 1 and i < ox: a *= i / ox
                    if r == 1 and j < oy: a *= j / oy
                    if a < 1: px[i, j] = int(255 * a)
            acc.paste(t, (X0, Y0), m)
    acc.save(sys.argv[3], quality=90)
    print('grand map', W, H)
