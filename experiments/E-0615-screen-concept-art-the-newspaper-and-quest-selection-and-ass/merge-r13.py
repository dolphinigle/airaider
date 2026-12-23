# E-0615 round 13: paste only the changed area of each edit back onto the accepted paper, and say how far the rest had drifted.
# Usage: merge-r13.py   writes raw/pics/<id>-m.png and samples/<id>.jpg
import glob, os
from PIL import Image, ImageChops, ImageDraw, ImageFilter
H = os.path.dirname(os.path.abspath(__file__)); SRC = glob.glob(H + '/../E-0624*/raw/pics')[0]
BOX = {'C1': ('PA1m', (0.0, 0.335, 0.2685, 1.0)), 'C2': ('PA2m', (0.0, 0.335, 0.2443, 1.0)), 'C4': ('PA4m', (0.205, 0.835, 0.795, 1.0))}
for k, (s, b) in BOX.items():
    if not os.path.exists(f'{H}/raw/pics/{k}.png'): print('MISSING', k); continue
    a = Image.open(f'{SRC}/{s}.png').convert('RGB'); e = Image.open(f'{H}/raw/pics/{k}.png').convert('RGB'); W, Hh = a.size; size = e.size; e = e.resize(a.size) if e.size != a.size else e
    m = Image.new('L', a.size, 0); ImageDraw.Draw(m).rectangle([int(W * b[0]), int(Hh * b[1]), int(W * b[2]), int(Hh * b[3])], fill=255)
    out = Image.composite(e, a, m.filter(ImageFilter.GaussianBlur(2))); out.save(f'{H}/raw/pics/{k}-m.png'); out.save(f'{H}/samples/{k}.jpg', quality=90)
    d = ImageChops.difference(a, e).convert('L'); d.paste(0, mask=m); h = d.histogram(); x, y = int(W * b[0]), int(Hh * b[1])
    seam = ImageChops.difference(a, e).convert('L').crop((max(0, int(W * b[2]) - 3), y, min(W, int(W * b[2]) + 3), Hh)).histogram(); mean = lambda h: sum(i * v for i, v in enumerate(h)) / max(1, sum(h))
    print(k, size, 'outside the box, mean change', round(mean(h), 2), 'at the right seam', round(mean(seam), 2))
