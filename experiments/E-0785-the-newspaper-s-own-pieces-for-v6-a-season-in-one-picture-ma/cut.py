#!/usr/bin/env python3
"""Cuts the drawn sheets (raw/pics) into the game's pieces.
Small ones go into v6/apps/game/Kit/printed, loaded as the game starts; the large pictures into the assets' v6/paper-screens, loaded when they are seen.
Usage: cut.py   cuts everything and prints every piece with its size."""
import os
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
PIECES, LARGE = HERE + '/../../v6/apps/game/Kit/printed/', '/mnt/work/airaider/assets/v6/paper-screens/'
WHITE, SOLID, LEAST = 236, 40, 900  # paper from here on; surely drawn; points of a piece, smaller is dirt


def sheet(name): return np.asarray(Image.open(f'{HERE}/raw/pics/{name}.png').convert('RGB')).astype(np.float32)


def parts(picture, near=5):
    """The boxes of what stands apart on the white sheet, and a mask of each, from top to bottom."""
    marks, _ = ndimage.label(ndimage.binary_dilation(picture.min(2) < WHITE, iterations=near))
    return [(box, marks[box] == i) for i, box in enumerate(ndimage.find_objects(marks), 1) if (marks[box] == i).sum() > LEAST]


def in_rows(found, rows):
    """In reading order, where so many pieces stand in each row."""
    found, out = sorted(found, key=lambda one: one[0][0].start + one[0][0].stop), []
    for many in rows: out += sorted(found[:many], key=lambda one: one[0][1].start); found = found[many:]
    assert not found, [box for box, _ in found]
    return out


def lifted(picture, box, mask, is_print=False):
    """A piece without its paper. A print is ink alone: the paper shows through wherever it is pale."""
    part, unlike = picture[box], (255 - picture[box].min(2)) * mask
    solid = np.zeros_like(mask) if is_print else ndimage.binary_erosion(ndimage.binary_fill_holes(unlike > SOLID), iterations=2)
    alpha = np.where(solid, 1, np.clip(unlike / (215 if is_print else 110), 0, 1))
    colour = np.where((alpha > 0)[..., None], (part - 255 * (1 - alpha[..., None])) / np.maximum(alpha, .05)[..., None], 0)
    return np.dstack([colour, alpha * 255]).clip(0, 255)


def save(name, rgba, trim=True):
    image = Image.fromarray(rgba.round().astype('uint8'), 'RGBA')
    if trim: image = image.crop(image.getchannel('A').point(lambda a: 255 * (a > 24)).getbbox())
    image.save(f'{PIECES}{name}.webp', quality=95, alpha_quality=100, exact=True, method=6); print(name, image.size)


def large(name, picture): Image.fromarray(picture.astype('uint8')).save(f'{LARGE}{name}.webp', quality=95, method=6); print('large', name, picture.shape[1::-1])


def season(name):
    """Its two strips: behind the newspaper's title, and the four weeks of the calendar. Their outermost lines are half white, so they stay out."""
    picture = sheet('season-' + name); drawn = (picture.min(2) >= 244).mean(1) < .9
    marks, _ = ndimage.label(drawn); strips = [box[0] for box in ndimage.find_objects(marks) if box[0].stop - box[0].start > 60]
    assert len(strips) == 2, strips
    for what, rows in zip(('title', 'weeks'), strips): large(f'{name}-{what}', picture[rows.start + 3:rows.stop - 3])


def press():
    picture = sheet('press'); block, hand, stamp = None, None, []
    for box, mask in parts(picture, near=9):
        red = np.median(picture[box][(picture[box].min(2) < 120) & mask], axis=0) if ((picture[box].min(2) < 120) & mask).any() else (0, 0, 0)
        if red[0] > 90: stamp.append((box, mask))
        elif box[1].stop - box[1].start > picture.shape[1] * .7: block = (box, mask)
        else: hand = box
    save('ink', lifted(picture, *block, is_print=True))
    # The hand lies on the block: what is pale and hangs together is the hand, and it keeps the line round it.
    part = picture[hand]; pale = ndimage.binary_closing(np.pad(part.min(2) > 150, 12), iterations=5)[12:-12, 12:-12]
    pale[:14] = pale[-14:] = False; pale[:, :14] = pale[:, -14:] = False  # the sheet round the block
    marks, _ = ndimage.label(pale); body = ndimage.binary_fill_holes(marks == np.argmax(np.bincount(marks[marks > 0])))
    save('hand', np.dstack([part, ndimage.gaussian_filter(ndimage.binary_dilation(body, iterations=3).astype(np.float32), 1) * 255]))
    box = tuple(slice(min(b[i].start for b, _ in stamp), max(b[i].stop for b, _ in stamp)) for i in (0, 1))
    save('stamp', lifted(picture, box, np.ones([s.stop - s.start for s in box], bool), is_print=True))


def digits():
    picture = sheet('digits'); found = parts(picture, near=3); low = picture.shape[0] / 2
    # A letter, its leaves and its flourishes lie apart; the word is everything in the upper half.
    word = [box for box, _ in found if (box[0].start + box[0].stop) / 2 < low]
    box = tuple(slice(min(b[i].start for b in word), max(b[i].stop for b in word)) for i in (0, 1))
    save('scribe-week', lifted(picture, box, np.ones([s.stop - s.start for s in box], bool), is_print=True))
    single = [one for one in found if (one[0][0].start + one[0][0].stop) / 2 >= low]
    # All of a row as high as its highest, so that they stand on one line.
    for first, row in ((0, in_rows(single, (5, 5))[:5]), (5, in_rows(single, (5, 5))[5:])):
        rows = slice(min(box[0].start for box, _ in row), max(box[0].stop for box, _ in row))
        for digit, (box, _) in enumerate(row, first): save(f'scribe-{digit}', lifted(picture, (rows, box[1]), np.ones((rows.stop - rows.start, box[1].stop - box[1].start), bool), is_print=True), trim=False)


def main():
    os.makedirs(LARGE, exist_ok=True)
    for name in ('spring', 'summer', 'autumn', 'winter'): season(name)
    large('cellar', sheet('cellar')); large('sunrise', sheet('sunrise'))
    press(); digits()
    for name, names, rows in (('calendar', ['sign', 'pennant', 'parchment', 'medallion', 'plate', 'disc', 'ribbon-blue', 'ribbon-cream'], (2, 2, 2, 1, 1)), ('papers', ['old-paper-year', 'old-paper'], (2,))):
        picture = sheet(name)
        for piece, (box, mask) in zip(names, in_rows(parts(picture), rows), strict=True): save(piece, lifted(picture, box, mask))
    picture = sheet('cat'); save('cat', lifted(picture, *max(parts(picture), key=lambda one: one[1].sum())))


if __name__ == '__main__': main()
