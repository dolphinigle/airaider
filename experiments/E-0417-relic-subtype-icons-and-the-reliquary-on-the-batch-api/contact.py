#!/usr/bin/env python3
"""E-0417: one contact sheet to confirm the cutter: the 34 subtype icons at 96 and 32 px on a dark brown, then the Reliquary's four tiers.
  python3 contact.py   -> samples/contact.png"""
import os

from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
IMG = os.path.join(HERE, '..', '..', 'v5', 'public', 'img')
SUB = os.path.join(IMG, 'relics', 'sub')
names = sorted(os.listdir(SUB))
cols, cw, ch = 9, 150, 130
rows = -(-len(names) // cols)
sheet = Image.new('RGB', (cols * cw, rows * ch + 260), (52, 36, 26))
d = ImageDraw.Draw(sheet)
for i, n in enumerate(names):
    x, y = (i % cols) * cw, (i // cols) * ch
    ic = Image.open(os.path.join(SUB, n)).convert('RGBA')
    big, sm = ic.resize((96, 96), Image.LANCZOS), ic.resize((32, 32), Image.LANCZOS)
    sheet.paste(big, (x + 6, y + 6), big)
    sheet.paste(sm, (x + 108, y + 38), sm)
    d.text((x + 6, y + 106), n[:-4], fill=(240, 230, 210))
for t in range(1, 5):
    im = Image.open(os.path.join(IMG, 'buildings', f'reliquary-t{t}.jpg')).resize((240, 240))
    sheet.paste(im, (10 + (t - 1) * 250, rows * ch + 10))
sheet.save(os.path.join(HERE, 'samples', 'contact.png'))
print('samples/contact.png', sheet.size)
