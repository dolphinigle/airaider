"""E-0425 calibration: a few rooms' lower parts stacked in one labelled sheet (for a handful only, never the whole set).
  python3 sheet.py <locations root> <out.jpg> <id> [<id> ...]"""
import os, subprocess, sys, tempfile
from PIL import Image, ImageDraw

root, out, ids = sys.argv[1], sys.argv[2], sys.argv[3:]
here = os.path.dirname(os.path.abspath(__file__))
tiles = []
with tempfile.TemporaryDirectory() as t:
    for i, rid in enumerate(ids):
        ty, en, rm = rid.split('/')
        j = os.path.join(t, f'{i}.jpg')
        subprocess.run(['python3', os.path.join(here, 'crop.py'), os.path.join(root, ty, en, 'cut', rm + '.png'), j, '640', '0.6'], check=True)
        tiles.append((rid, Image.open(j).copy()))
cols = 2
w, h = tiles[0][1].size
rows = (len(tiles) + cols - 1) // cols
S = Image.new('RGB', (cols * w, rows * (h + 18)), 'black'); d = ImageDraw.Draw(S)
for i, (rid, im) in enumerate(tiles):
    x, y = (i % cols) * w, (i // cols) * (h + 18)
    d.text((x + 4, y + 3), f'{i + 1}. {rid}', fill='white'); S.paste(im, (x, y + 18))
S.save(out, quality=80)
