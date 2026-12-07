# E-0469: a contact sheet of cut-outs on the poster's paper colour, numbered, at two sizes (big and the size on a card), for a Haiku read.
#   python3 contact.py <out.png> <img1> <img2> ...
import sys
from PIL import Image, ImageDraw, ImageFont
out, files = sys.argv[1], sys.argv[2:]
BIG, SMALL, PAD = 160, 56, 20
W = len(files) * (BIG + PAD) + PAD
im = Image.new('RGB', (W, BIG + SMALL + 4 * PAD + 30), (244, 231, 201))
d = ImageDraw.Draw(im)
try: f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
except Exception: f = ImageFont.load_default()
for i, p in enumerate(files):
    x = PAD + i * (BIG + PAD)
    c = Image.open(p).convert('RGBA')
    im.paste(c.resize((BIG, BIG), Image.LANCZOS), (x, PAD), c.resize((BIG, BIG), Image.LANCZOS))
    s = c.resize((SMALL, SMALL), Image.LANCZOS)
    im.paste(s, (x + (BIG - SMALL) // 2, BIG + 2 * PAD), s)
    d.text((x + BIG // 2 - 8, BIG + SMALL + 3 * PAD), str(i + 1), fill=(42, 28, 8), font=f)
im.save(out)
