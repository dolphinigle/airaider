# Sheets to read each seat's true size from: the 3-star sitter, then its seat at five sizes A to E (seat width / sitter width).  python3 seatsize.py <folder>
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
H = os.path.dirname(os.path.abspath(__file__)); d = json.load(open(H + '/set.json')); K = sorted(k[5:-10] for k in d['size'] if k.endswith('-seat.webp')); W = (.5, .65, .8, .95, 1.1); F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 26)
for p in range(0, len(K), 3):
    B = Image.new('RGB', (2100, 3 * 440), (225, 225, 225)); D = ImageDraw.Draw(B)
    for r, k in enumerate(K[p:p + 3]):
        c = Image.open(f'{H}/raw/cut/{k}-3-sitting.webp').convert('RGBA'); t = min(370 / c.height, 330 / c.width); c = c.resize((int(c.width * t), int(c.height * t))); y = r * 440 + 425; s = Image.open(f'{H}/raw/open/{k}-seat.webp').convert('RGBA')
        D.line((0, y, 2100, y), fill=(150, 150, 150), width=2); D.text((10, y - 420), k, fill=0, font=F); B.paste(c, (180 - c.width // 2, y - c.height), c)
        for i, w in enumerate(W): q = s.resize((int(c.width * w), int(s.height * c.width * w / s.width))); x = 540 + i * 340; B.paste(q, (x - q.width // 2, y - q.height), q); D.text((x - 8, y - 420), 'ABCDE'[i], fill=0, font=F)
    B.save(f'{sys.argv[1]}/seats-{p // 3 + 1:02}.png')
print(len(K), 'seats')
