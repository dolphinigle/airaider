"""E-0425: a room's lower part for a check or the gallery: from TOP of the height down, scaled, transparent on a grey checkerboard,
the stage's walking line (0.865 of the height) drawn in red.   python3 crop.py <room.png> <out.jpg> [width=1216] [top=0.55]"""
import sys
from PIL import Image, ImageDraw

FOOT = 0.865
src, out = sys.argv[1], sys.argv[2]
w = int(sys.argv[3]) if len(sys.argv) > 3 else 1216
top = float(sys.argv[4]) if len(sys.argv) > 4 else 0.55
im = Image.open(src).convert('RGBA')
W, H = im.size
im = im.crop((0, int(H * top), W, H))
s = w / W
im = im.resize((w, round(im.height * s)), Image.LANCZOS)
bg = Image.new('RGBA', im.size, (255, 255, 255, 255)); d = ImageDraw.Draw(bg); c = 16
for y in range(0, im.height, c):
    for x in range(0, im.width, c):
        if (x // c + y // c) % 2: d.rectangle([x, y, x + c - 1, y + c - 1], fill=(190, 190, 190, 255))
bg.alpha_composite(im)
y = round((FOOT - top) * H * s)
ImageDraw.Draw(bg).line([(0, y), (w, y)], fill=(255, 0, 0, 255), width=max(2, w // 600))
bg.convert('RGB').save(out, quality=85)
