"""E-0461: one contact sheet per merc for the designer: columns live (the run's own sheet, re-cut) | A | B | C, one band per sample;
D (sample 1 only) the diagnostic opaque draw; in each column the cut idle, hurt and attack at 1:1 (as the game holds them) and the idle's face at 2x (nearest), on mid-grey.
  python3 contact.py   -> contact-<merc>.png"""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from blind import head_box, on_grey

HERE = os.path.dirname(os.path.abspath(__file__))
MERCS = {'m155-mxac22y2': 'dragonkin man (Morvaen)', 'm225-mxaezb12': 'wolfkin man (Korrin)', 'm17-mx6cg20h': 'southerner woman (Mahnaz)'}
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 26)
NAMES = {'D': 'D  diagnostic: opaque output (magenta, keyed)', 'L0': 'LIVE (as drawn in play)', 'A': 'A  today\'s prompt again', 'B': 'B  prompt fixes', 'C': 'C  fixes + full-size template'}


def crop_fig(im, pad=8):
    a = np.asarray(im)[..., 3]; ys, xs = np.where(a > 40)
    return im.crop((max(0, xs.min() - pad), max(0, ys.min() - pad), min(im.width, xs.max() + pad + 1), min(im.height, ys.max() + pad + 1)))


def column(d):
    tiles = []
    for fr in ('idle', 'hurt', 'attack'):
        im = Image.open(os.path.join(d, f'u-{fr}.webp')).convert('RGBA')
        tiles.append(on_grey(crop_fig(im) if fr == 'attack' else im.crop((80, 0, 560, 512))))
    idle = Image.open(os.path.join(d, 'u-idle.webp')).convert('RGBA'); f = on_grey(idle.crop(head_box(np.asarray(idle))))
    tiles.append(f.resize((f.width * 2, f.height * 2), Image.NEAREST))
    w = max(t.width for t in tiles); h = sum(t.height for t in tiles) + 10 * len(tiles)
    col = Image.new('RGB', (w, h), (70, 70, 70)); y = 0
    for t in tiles: col.paste(t, ((w - t.width) // 2, y)); y += t.height + 10
    return col


def band(mc, n, with_live):
    cols = ([('L0', f'raw/{mc}/L0')] if with_live else []) + [(v, f'raw/{mc}/{v}{n}') for v in 'ABCD' if os.path.exists(os.path.join(HERE, f'raw/{mc}/{v}{n}/u-idle.webp'))]
    ims = [(v, column(os.path.join(HERE, p))) for v, p in cols]
    w = sum(c.width for _, c in ims) + 20 * (len(ims) + 1); h = max(c.height for _, c in ims) + 60
    b = Image.new('RGB', (w, h), (40, 40, 40)); d = ImageDraw.Draw(b); x = 20
    for v, c in ims:
        d.text((x, 14), NAMES[v] + ('' if v == 'L0' else f'  (sample {n})'), fill=(255, 255, 255), font=F); b.paste(c, (x, 50)); x += c.width + 20
    return b


if __name__ == '__main__':
    os.chdir(HERE)
    for mc, title in MERCS.items():
        bands = [band(mc, '1', True), band(mc, '2', True)]
        w = max(b.width for b in bands); h = sum(b.height for b in bands) + 60
        out = Image.new('RGB', (w, h), (25, 25, 25)); ImageDraw.Draw(out).text((20, 14), f'E-0461  {title}  ({mc})', fill=(255, 220, 0), font=F)
        y = 60
        for b in bands: out.paste(b, (0, y)); y += b.height
        out.save(f'contact-{mc}.png'); print(f'contact-{mc}.png', out.size)
