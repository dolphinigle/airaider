#!/usr/bin/env python3
"""E-0790: cuts the black and white sheets with E-0783's cut.py (the same pieces.json as Kit/drawn).   cut.py [sheet ...]"""
import glob, json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, glob.glob(HERE + '/../E-0783-*')[0]); sys.dont_write_bytecode = True
import cut as C
C.SHEETS = {'frames': ['plate', 'plate-nailed', 'card-cord', 'card', 'card-stitched'], 'rounds': ['round', 'disc', 'disc-toothed', 'tier-banner', 'hourglass-plate'],
            'signs': ['out', 'short', 'up', 'down', 'then', 'done', 'chevron-up', 'chevron-down'], 'notice': ['notice'],
            'bin': ['bin'], 'flag': ['flag'], 'more': ['bubble', 'bubble-tail', 'place-ring', 'seat-card', 'tile-cover']}
C.SIGNS = {'signs', 'bin', 'flag'}; C.OPEN_BELOW = set(); C.GRIP = {}
_d = C.ndimage.binary_dilation  # the two plates lie 29 px apart: reach less far than E-0783 does
C.ndimage.binary_dilation = lambda a, iterations=1: _d(a, iterations=min(iterations, 12))
os.chdir(HERE); L = 'raw/cut/pieces.json'; known = json.load(open(L)) if os.path.exists(L) else {}
for s in sys.argv[1:] or C.SHEETS: known.update(C.main(s))
json.dump(known, open(L, 'w'), indent=1)
# What the measure can't know: notches, stitches and cord are ornament all along, so their corners are set by hand; the notice is looked through.
import numpy as np
from PIL import Image
for n, c in {'notice': 90, 'card-stitched': 60, 'card-cord': 61}.items():
    if n in known: known[n].update(cornerX=c, cornerY=c)
p = 'raw/cut/notice.webp'
if os.path.exists(p):
    a = np.asarray(Image.open(p).convert('RGBA')).copy(); h, w = a.shape[:2]
    areas, _ = C.ndimage.label(a[..., 0] > 127); inside = areas == areas[h // 2, w // 2]
    a[..., 3] = np.where(C.ndimage.binary_dilation(inside, iterations=2), np.minimum(a[..., 3], 255 - a[..., 0]), a[..., 3]); a[inside] = 0
    Image.fromarray(a).save(p, lossless=True, exact=True)
json.dump(known, open(L, 'w'), indent=1)
