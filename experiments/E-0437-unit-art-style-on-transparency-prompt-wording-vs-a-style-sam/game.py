# E-0437 as the game shows it: the cut idle frame (cut.py's u-idle.webp, the set's own idle webp for the wolfkin) cropped to the
# figure and zoomed 2x with smooth (bilinear) scaling, as a browser zoom on the hold, on the hold's dark backdrop; plus each cut
# file's edge fade: partly-clear pixels (alpha 8-247) per pixel of silhouette edge. Writes samples/game-<id>.png, prints the fades.
import os
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
HERE = os.path.dirname(os.path.abspath(__file__))
SET = os.path.join(HERE, '..', '..', 'v5', 'public', 'img', 'units')
IDS = {'human-woman__two-handed-heavy': None, 'human-man__bow': None, 'wolfkin-man__dual-wield': 'wolfkin-man/dual-wield-idle.webp'}
def fade(im):
    a = np.asarray(im)[..., 3].astype(int); fig = a > 127
    return round(((a >= 8) & (a <= 247)).sum() / max(1, (fig & ~ndimage.binary_erosion(fig)).sum()), 2)
for i, s in IDS.items():
    rows = ([('set', os.path.join(SET, s))] if s else []) + [(v, os.path.join(HERE, 'raw', 'cut', v, i, 'u-idle.webp')) for v in ('t', 'th', 'c', 'ch')]
    ims = []
    for v, p in rows:
        im = Image.open(p).convert('RGBA'); im = im.crop(im.getbbox()); print(i, v, 'fade', fade(im), im.size)
        z = im.resize((im.width * 2, im.height * 2), Image.BILINEAR); bg = Image.new('RGBA', z.size, (58, 52, 48, 255)); bg.alpha_composite(z)
        ims.append((v, bg.convert('RGB')))
    W = sum(x.width + 16 for _, x in ims) + 16; H = max(x.height for _, x in ims) + 40
    out = Image.new('RGB', (W, H), (30, 28, 26)); d = ImageDraw.Draw(out); x = 16
    for v, im in ims: d.text((x, 8), v, fill=(255, 255, 255)); out.paste(im, (x, 32)); x += im.width + 16
    out.save(os.path.join(HERE, 'samples', f'game-{i}.png'))
