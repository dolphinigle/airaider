"""sheet.py: the trials of all bars on contact sheets, 8 each -> raw/try/sheet-<n>.png"""
import os; from PIL import Image, ImageDraw, ImageFont; from bars import BARS
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20); K = [k for k in BARS if os.path.exists(f'raw/try/{k}.png')]
for n in range(0, len(K), 8):
    im = Image.new('RGB', (1620, 4 * 212), 'white'); d = ImageDraw.Draw(im)
    for i, k in enumerate(K[n:n + 8]): x, y = i % 2 * 812, i // 2 * 212; d.text((x + 4, y + 1), k, font=f, fill='black'); im.paste(Image.open(f'raw/try/{k}.png').resize((800, 184), Image.LANCZOS), (x, y + 25))
    im.save(f'raw/try/sheet-{n // 8 + 1}.png')
print(len(K))
