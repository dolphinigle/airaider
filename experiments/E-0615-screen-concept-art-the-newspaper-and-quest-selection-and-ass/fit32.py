# E-0615 round 2: the image model drew the paper's event pictures at the wrong shape (NA 1.86, NB 1.38, NC 1.69); the event picture is 3:2
# (1536x1024, scene-art.md; pt 1984). This trims a drawn picture to a true 3:2 inside its own frame and fills what is left with the ground
# next to it, so the layout shows the real shape.
# Usage: fit32.py IN OUT x0,y0,x1,y1:align[:fill] [...]
#   the box is the picture's outer frame, roughly (each edge is snapped to the darkest line within 14 px);
#   align: left | centre | right (a too-wide picture keeps that side; 'left>centre' keeps the left side and places it centred) or bottom | top (a too-tall picture keeps that side);
#   fill: r,g,b for the freed strip (default: the median colour just outside the frame on that side).
import sys
import numpy as np
from PIL import Image, ImageDraw

def snap(g, x0, y0, x1, y1):
    def best(vals, lo, hi):
        return lo + int(np.argmin(vals[lo:hi]))
    H, W = g.shape
    r = 14
    rows = lambda a, b: g[:, x0 + 20:x1 - 20].mean(1)
    cols = lambda a, b: g[y0 + 20:y1 - 20, :].mean(0)
    rm, cm = rows(0, 0), cols(0, 0)
    return (best(cm, max(0, x0 - r), x0 + r), best(rm, max(0, y0 - r), y0 + r),
            best(cm, x1 - r, min(W, x1 + r)), best(rm, y1 - r, min(H, y1 + r)))

im = Image.open(sys.argv[1]).convert('RGB')
a = np.asarray(im).astype(int); g = a.mean(2)
for spec in sys.argv[3:]:
    parts = spec.split(':'); box = list(map(int, parts[0].split(','))); align, place = (parts[1].split('>') + [None])[:2]
    x0, y0, x1, y1 = snap(g, *box)
    w, h = x1 - x0, y1 - y0
    print(f'frame {x0},{y0},{x1},{y1} = {w}x{h}, {w/h:.2f}', end=' -> ')
    b = 3  # the drawn border
    inner = im.crop((x0 + b, y0 + b, x1 - b, y1 - b)); iw, ih = inner.size
    if iw / ih > 1.5:
        nw = round(ih * 1.5); off = {'left': 0, 'centre': (iw - nw) // 2, 'right': iw - nw}[align]
        pic = inner.crop((off, 0, off + nw, ih))
        px = {'left': x0, 'centre': x0 + (w - (nw + 2 * b)) // 2, 'right': x1 - (nw + 2 * b)}[place or align]; py = y0
        side = (x1 + 4, y0 + h // 3, x1 + 10, y0 + 2 * h // 3) if align == 'left' else (x0 - 10, y0 + h // 3, x0 - 4, y0 + 2 * h // 3)
    else:
        nh = round(iw / 1.5); off = {'top': 0, 'bottom': ih - nh}[align]
        pic = inner.crop((0, off, iw, off + nh)); px = x0
        py = y0 if align == 'top' else y1 - (nh + 2 * b)
        side = (x0 + w // 3, y0 - 10, x0 + 2 * w // 3, y0 - 4) if align == 'bottom' else (x0 + w // 3, y1 + 4, x0 + 2 * w // 3, y1 + 10)
    fill = tuple(map(int, parts[2].split(','))) if len(parts) > 2 else tuple(int(v) for v in np.median(a[side[1]:side[3], side[0]:side[2]].reshape(-1, 3), 0))
    d = ImageDraw.Draw(im)
    d.rectangle((x0, y0, x1 - 1, y1 - 1), fill=fill)
    pw, ph = pic.size
    d.rectangle((px, py, px + pw + 2 * b - 1, py + ph + 2 * b - 1), fill=(40, 30, 22))
    im.paste(pic, (px + b, py + b))
    print(f'picture {pw}x{ph} = {pw/ph:.3f} at {px},{py}, fill {fill}')
im.save(sys.argv[2])
