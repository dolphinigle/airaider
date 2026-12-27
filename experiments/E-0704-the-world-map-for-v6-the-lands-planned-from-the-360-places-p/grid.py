"""grid.py <painting>: four enlarged quarters with a numbered grid (units of the 160 x 90 map), raw/pics/g-1..4.png, to read where things really stand"""
import sys
from PIL import Image, ImageDraw, ImageFont
im = Image.open(sys.argv[1]).convert('RGB').resize((3344, 1882), Image.LANCZOS); K = 3344 / 160; d = ImageDraw.Draw(im, 'RGBA'); F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
for x in range(0, 160, 5): d.line([(x * K, 0), (x * K, 1882)], fill=(255, 0, 255, 200 if x % 10 == 0 else 90), width=2)
for y in range(0, 90, 5): d.line([(0, y * K), (3344, y * K)], fill=(255, 0, 255, 200 if y % 10 == 0 else 90), width=2)
for x in range(0, 160, 10):
    for y in range(0, 90, 10): t = f'{x},{y}'; d.rectangle([x * K + 2, y * K + 2, x * K + 6 + d.textlength(t, font=F), y * K + 25], fill=(255, 255, 255, 230)); d.text((x * K + 4, y * K + 2), t, font=F, fill='black')
for i, (x, y) in enumerate(((0, 0), (75, 0), (0, 42), (75, 42))): im.crop((int(x * K), int(y * K), int((x + 85) * K), int((y + 48) * K))).save(f'raw/pics/g-{i + 1}.png')
