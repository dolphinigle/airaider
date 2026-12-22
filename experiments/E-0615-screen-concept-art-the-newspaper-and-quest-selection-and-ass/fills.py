# E-0615 round 2: fill the space the 3:2 trim (fit32.py) freed with real page parts, not a bare gap.
#   NA: a column of body-text strokes beside the lead picture, as a paper runs text beside a photo.
#   NB: the twelve-week calendar strip (cut from NC, same game) in the band between the header and the picture.
import random
from PIL import Image, ImageDraw
P = 'raw/pics/'
random.seed(7)
a = Image.open(P + 'NA-m.png').convert('RGB')
import subprocess
subprocess.run(['python3', 'fit32.py', P + 'NA-m.png', P + 'NA-t.png', '20,186,843,627:left'], check=True)
a = Image.open(P + 'NA-t.png').convert('RGB'); d = ImageDraw.Draw(a)
x0, x1, y, y1 = 694, 828, 196, 620
d.line((x0 - 8, 190, x0 - 8, 624), fill=(120, 100, 85), width=1)
line = 0
while y + 6 < y1:
    last = line % 7 == 6
    L = (x1 - x0) * (random.uniform(.35, .6) if last else random.uniform(.82, 1))
    d.rounded_rectangle((x0, y, x0 + L, y + 6), radius=3, fill=(168, 152, 138))
    y += 26 if last else 17; line += 1
a.save(P + 'NAf.png')
b = Image.open(P + 'NBf.png').convert('RGB')
cal = Image.open(P + 'NC.png').convert('RGB').crop((18, 96, 1653, 213))
h = 58; cal = cal.resize((round(cal.width * h / cal.height), h), Image.LANCZOS)
bx = 14 + (1175 - cal.width) // 2
b.paste(cal, (bx, 67 + (70 - h) // 2))
b.save(P + 'NBf2.png')
print('ok', cal.size, bx)
