"""E-0428: the style references. ref/room-<b>.png = the room sheet scaled to 1536 wide (the chibi call's reference);
   ref/style.png = the Kitchen's tier 2 panel (cut/room-kitchen-t2.png), the style reference for open slots, decorations, stairs and the panorama."""
import os
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__))
for b in ('kitchen', 'dormitory', 'smithy'):
    p = os.path.join(H, 'raw', f'room-{b}.png')
    if os.path.exists(p):
        im = Image.open(p).convert('RGBA'); w, h = im.size
        im.resize((1536, round(h * 1536 / w)), Image.LANCZOS).save(os.path.join(H, 'ref', f'room-{b}.png'))
t2 = os.path.join(H, 'cut', 'room-kitchen-t2.png')
if os.path.exists(t2):
    im = Image.open(t2).convert('RGBA')
    bg = Image.new('RGBA', im.size, (150, 200, 240, 255)); bg.alpha_composite(im)   # a plain sky behind the windows
    bg.convert('RGB').save(os.path.join(H, 'ref', 'style.png'))
print(sorted(os.listdir(os.path.join(H, 'ref'))))
