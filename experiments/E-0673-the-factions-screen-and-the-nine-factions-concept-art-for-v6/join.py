"""Round 7: the bars' two halves joined at 1,920 wide and laid on the working screen; the columns laid on it too -> raw/look/j-bar-<k>.jpg (the bar alone), j-screen-<k>.jpg, j-bars.jpg. python3 join.py (after mock/look.cjs)"""
import os, numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as nd
os.chdir(os.path.dirname(os.path.abspath(__file__))); S = Image.open('raw/look/e-embassy.png').convert('RGB'); out = []
def boxes(im, least): # the big things on the white ground
    a = np.asarray(im).astype(int); L, _ = nd.label(nd.binary_closing((255 - a.min(2)) > 14, iterations=5)); return sorted((s for s in nd.find_objects(L) if s[1].stop - s[1].start > least), key=lambda s: s[0].start)
for k in 'abc':
    f = f'raw/pics/bar-{k}.png'
    if not os.path.exists(f): continue
    im = Image.open(f).convert('RGB'); B = boxes(im, im.width * .8); print(k, im.size, [(s[0].start, s[0].stop, s[1].start, s[1].stop) for s in B])
    if len(B) != 2: continue
    h = [im.crop((max(s[1].start, 0) + 2, s[0].start + 2, s[1].stop - 2, s[0].stop - 2)) for s in B]; H = round(sum(x.height * 960 / x.width for x in h) / 2); bar = Image.new('RGB', (1920, H)); [bar.paste(x.resize((960, H), Image.LANCZOS), (960 * i, 0)) for i, x in enumerate(h)]
    bar.save(f'raw/look/j-bar-{k}.jpg', quality=95); s = Image.new('RGB', S.size); s.paste(S.crop((0, 72, 1920, 1080)).resize((1920, 1080 - H), Image.LANCZOS), (0, H)); s.paste(bar, (0, 0)) # the screen under it a few percent lower, for the picture only
    s.save(f'raw/look/j-screen-{k}.jpg', quality=93); out.append((k, bar))
if out:
    T = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 26); y = 0; R = Image.new('RGB', (1920, sum(b.height + 60 for _, b in out)), '#17110b'); G = ImageDraw.Draw(R)
    for k, b in out: G.text((10, y + 8), k.upper(), fill='#fbf0d8', font=T); R.paste(b, (0, y + 44)); y += b.height + 60
    R.save('raw/look/j-bars.jpg', quality=95)
