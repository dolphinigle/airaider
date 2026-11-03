# E-0041: crops each sheet's splash (left third), keys out the magenta and writes a small webp thumb for the review pages.
#   python3 -I thumbs.py   ->  raw/thumbs/<race>-<gender>/<skill>.webp
import os, sys
from PIL import Image
here = os.path.dirname(os.path.abspath(sys.argv[0]))
src, out = os.path.join(here, 'raw', 'set'), os.path.join(here, 'raw', 'thumbs')
for d in sorted(os.listdir(src)):
    if not os.path.isdir(os.path.join(src, d)) or d == 'foes': continue
    os.makedirs(os.path.join(out, d), exist_ok=True)
    for f in sorted(os.listdir(os.path.join(src, d))):
        if not f.endswith('.png'): continue
        im = Image.open(os.path.join(src, d, f)).convert('RGB')
        w, h = im.size
        im = im.crop((0, 0, w // 3, h)).resize((w // 3 * 180 // h, 180), Image.LANCZOS).convert('RGBA')
        px = im.load()
        for y in range(im.height):
            for x in range(im.width):
                r, g, b, _ = px[x, y]
                if r > 150 and b > 150 and g < 110: px[x, y] = (0, 0, 0, 0)
        im.save(os.path.join(out, d, f[:-4] + '.webp'), 'WEBP', quality=72)
