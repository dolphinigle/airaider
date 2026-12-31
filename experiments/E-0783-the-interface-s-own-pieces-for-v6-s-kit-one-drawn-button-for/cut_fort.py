#!/usr/bin/env python3
"""Makes the coloured pieces of the fort's screen, for v6/apps/game/Kit/printed: the things of the top bar and its paper (drawn for the game, prompts/bar.txt),
and the nine unit cards (the accepted empty cards, E-0669 dr-card-*.png). Numbers and words are live text, in every language."""
import glob, os
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ALL, OUT = HERE + '/..', HERE + '/../../v6/apps/game/Kit/printed'
os.makedirs(OUT, exist_ok=True)


def sheet(name): return np.asarray(Image.open(glob.glob(f'{ALL}/{name}')[0]).convert('RGB')).astype(float)


def shorter(image):
    """The drawn cards are taller than the fort's (108 x 142): the plain middle of the painted ground is pressed together, corners and foot stay."""
    top, end, high = 110, round(image.height * .66), round(image.width * 142 / 108)
    out = Image.new('RGBA', (image.width, high))
    rest = image.height - end
    out.paste(image.crop((0, 0, image.width, top)))
    out.paste(image.crop((0, top, image.width, end)).resize((image.width, high - rest - top), Image.LANCZOS), (0, top))
    out.paste(image.crop((0, end, image.width, image.height)), (0, high - rest))
    return out


def save(name, rgba, width=None, then=lambda image: image):
    image = Image.fromarray(rgba.clip(0, 255).round().astype('uint8'), 'RGBA')
    if width: image = image.resize((width, round(image.height * width / image.width)), Image.LANCZOS)
    image = then(image)
    image.save(f'{OUT}/{name}.webp', quality=95, alpha_quality=100, exact=True)
    print(name, image.size)


# The things of the top bar and its paper: drawn for the game on one white sheet (prompts/bar.txt).
bar = np.asarray(Image.open(HERE + '/raw/pics/bar.png').convert('RGB')).astype(float)
ink = bar.min(2) < 236
marks, _ = ndimage.label(ndimage.binary_dilation(ink, iterations=3))
boxes = [b for b in ndimage.find_objects(marks) if b[0].stop - b[0].start > 60 and b[1].stop - b[1].start > 60]
strip = max(boxes, key=lambda b: b[1].stop - b[1].start)
rows = [sorted((b for b in boxes if b is not strip and (b[0].start < 400) == top), key=lambda b: b[1].start) for top in (True, False)]
names = [['leaf', 'shield', 'coin', 'gem', 'sun', 'pair'], ['chain', 'cage', 'swords', 'plaster', 'sad', 'wheel']]
assert [len(row) for row in rows] == [6, 6], [len(row) for row in rows]
for row, named in zip(rows, names):
    for name, b in zip(named, row):
        part, own = bar[b], marks[b] == np.bincount(marks[b][marks[b] > 0]).argmax()
        unlike = (255 - part.min(2)) * own
        # What is white inside the outline is the thing's own, but between the bars of the cage and in the links one looks through.
        solid = unlike > 60 if name in ('cage', 'chain') else ndimage.binary_fill_holes(unlike > 60)
        inside = ndimage.binary_erosion(solid, iterations=3)
        alpha = np.where(inside, 1, np.clip(unlike / 110, 0, 1))
        colour = np.where((alpha > 0)[..., None], (part - 255 * (1 - alpha[..., None])) / np.maximum(alpha, .05)[..., None], part)
        save(name, np.dstack([colour, alpha * 255]), then=lambda image: image.resize((round(image.width * 160 / image.height), 160), Image.LANCZOS))

# The lower end of the strip with its inked edge, twice, the second time mirrored: long enough for a 4K screen, without a seam.
top, end, left, right = strip[0].start, strip[0].stop, strip[1].start + 12, strip[1].stop - 12
wide = 2 * (right - left)
high = round(wide * 54 / 1920)
half = bar[end - 3 - high:end - 3, left:right]
paper = np.concatenate([half, half[:, ::-1]], 1)
# Under the inked edge there is nothing.
below = np.cumsum(paper.max(2)[::-1] < 150, 0)[::-1] == 0
alpha = np.where(below & (np.arange(high)[:, None] > high * .7), np.clip((255 - paper.min(2)) / 110, 0, 1), 1)
save('bar', np.dstack([paper, alpha * 255]))

for file, names in {'whole': ['1', '2', '3', '4', '5'], 'half': ['1h', '2h', '3h', '4h']}.items():
    cards = sheet(f'E-0669-*/raw/pics/dr-card-{file}.png')
    marks, n = ndimage.label(ndimage.binary_fill_holes(cards.min(2) < 225))
    found = sorted((b for b in ndimage.find_objects(marks) if (b[1].stop - b[1].start) > 200), key=lambda b: b[1].start)
    assert len(found) == len(names), len(found)
    for name, b in zip(names, found):
        part = cards[b]
        own = ndimage.binary_fill_holes(part.min(2) < 225)
        alpha = ndimage.gaussian_filter(ndimage.binary_erosion(own, iterations=2).astype(float), 1)
        save('card-' + name, np.dstack([part, alpha * 255]), 432, shorter)
