"""E-0792: both sheets, three rows of four, to raw/cut/<word>.webp: what belongs to one cell is one picture (five coins are one)."""
import json, numpy as np; from PIL import Image; from scipy import ndimage
import sys
ROWS, COLS = (2, 5) if 'rest' in sys.argv else (3, 4)
for sheet, words in zip(*((['c'], [json.load(open('words-hit.json'))]) if 'hit' in sys.argv else (['d'], [json.load(open('words-hit-rest.json'))]) if 'rest' in sys.argv else ('ab', json.load(open('words.json'))))):
    P = np.asarray(Image.open(f'raw/pics/{sheet}.png').convert('RGB')).astype(float); H, W = P.shape[:2]; pink = np.minimum(P[..., 0], P[..., 2]) - P[..., 1]
    back = pink > 170; l, _ = ndimage.label(back); z = np.bincount(l.ravel()); back &= z[l] > 12
    rim = ndimage.binary_dilation(back, iterations=3) & ~back; a = np.ones((H, W)); a[back] = 0; a[rim] = np.clip(1 - pink[rim] / 200, 0, 1); a[a < .15] = 0
    dark = ~back & ((pink > 65) & (P[..., 2] > 120) | ndimage.binary_dilation(back, iterations=5) & (pink > 40)); P[dark] = (30, 22, 20)   # pink left in the outline becomes outline
    m, n = ndimage.label(a > .5); mid = ndimage.center_of_mass(m > 0, m, range(1, n + 1)); size = np.bincount(m.ravel())
    cell = np.array([-1] + [int(y * ROWS // H) * COLS + int(x * COLS // W) if size[i + 1] > 60 else -1 for i, (y, x) in enumerate(mid)]); where = cell[m]
    where = np.where(a > 0, np.where(m > 0, where, ndimage.grey_dilation(where, size=5)), -1)
    for i, w in enumerate(words):
        q = np.dstack([P, a * 255]).astype('u1'); q[where != i] = 0; im = Image.fromarray(q); im = im.crop(im.getchannel('A').getbbox()); im.save(f'raw/cut/{w}{"-hit" if sheet in "cd" else ""}.webp', lossless=True, exact=True); print(w, im.size, end='  ')
# The axe as drawn bites downwards: its hit picture is the flying axe turned until its edge faces right, the edge cut off straight.
if 'hit' in sys.argv:
    im = Image.open('raw/cut/axe.webp').convert('RGBA').rotate(62, Image.BICUBIC, expand=True); im = im.crop(im.getchannel('A').getbbox()); im = im.crop((0, 0, int(im.width * .84), im.height)); im = im.crop(im.getchannel('A').getbbox()); im.save('raw/cut/axe-hit.webp', lossless=True, exact=True); print('axe', im.size)
# Of the rest, the card and the pan read better from their flying pictures: the card buried by a third, the pan turned flat against the target.
if 'rest' in sys.argv:
    im = Image.open('raw/cut/card.webp').convert('RGBA').rotate(-14, Image.BICUBIC, expand=True); im = im.crop(im.getchannel('A').getbbox()); im.crop((0, 0, int(im.width * .66), im.height)).save('raw/cut/card-hit.webp', lossless=True, exact=True)
    im = Image.open('raw/cut/pan.webp').convert('RGBA').rotate(-62, Image.BICUBIC, expand=True); im = im.crop(im.getchannel('A').getbbox()); im.resize((int(im.width * .6), im.height), Image.LANCZOS).save('raw/cut/pan-hit.webp', lossless=True, exact=True)
