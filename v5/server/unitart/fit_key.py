"""D-1103 point 1559: an image AI's answer fitted to the size the redraw asked (xAI's Grok answers JPEG at its own pixel size), and with
--key the flat magenta background it was asked for keyed to transparency (magenta_key.key_sheet, the sprite sheet's key: the cyan
separator kept opaque, as cut.py's splash_gaps finds the splash and faces by it). A sheet is fitted only: cut.py keys an opaque sheet.
  python3 fit_key.py <in> <out.png> <width> <height> [--key]"""
import os
import sys

import numpy as np
from PIL import Image


def main(src, dst, w, h, key):
    im = Image.open(src).convert('RGB')
    if im.size != (w, h):
        im = im.resize((w, h), Image.LANCZOS)
    if not key:
        im.save(dst, 'PNG')
        return
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from magenta_key import key_sheet
    rgba, _ = key_sheet(np.asarray(im))
    Image.fromarray(rgba, 'RGBA').save(dst, 'PNG')


if __name__ == '__main__':
    a = sys.argv[1:]
    main(a[0], a[1], int(a[2]), int(a[3]), '--key' in a)
