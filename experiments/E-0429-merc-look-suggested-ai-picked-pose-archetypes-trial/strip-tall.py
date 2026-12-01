"""E-0429: display strips rebuilt from the sheet cells on a canvas as tall as the tallest scaled frame (Hedran's free75 wind-up passed the
512 px frame canvas and was clipped). Every frame at one shared scale for all mercs: 2.2773 px a cm x 0.75 = 1.708 px a cm (the strips'
scale so far); each frame cropped to its figure across (12 px side margin), its lowest pixel on one shared ground row; 16 px between frames,
16 px of margin above the tallest frame. No API call.
  VARIANT=free75 python3 strip-tall.py <merc ...>   -> out/<merc>-<VARIANT>-strip.webp (RGBA, lossless); raw/<VARIANT>-strip-check.json"""
import json, os, sys
import numpy as np
from PIL import Image
from common import *
from free import cells_of, figure
from sep3 import NAMES, PPC_CANVAS, edges
V = os.environ.get('VARIANT', 'free75'); PX_CM = PPC_CANVAS * 0.75; TOP_M, SIDE_M, GAP = 16, 12, 16
check = {}
for merc in sys.argv[1:]:
    tag = f'{merc}-{V}'; R = json.load(open(os.path.join(HERE, 'looks', f'{tag}.json')))[V]; ppc = R['idle_read']['px_per_cm']; s = PX_CM / ppc
    im = np.asarray(Image.open(os.path.join(HERE, 'raw', 'art', f'{tag}-sheet.png')).convert('RGBA')); cells = cells_of(im)[0]
    frames = []
    for (x0, y0, x1, y1), n in zip(cells, NAMES):
        c = im[y0:y1, x0:x1].copy(); f = figure(c); c[..., 3] = np.where(f, c[..., 3], 0); ys, xs = np.where(f)
        c = np.pad(c[ys.min():ys.max() + 1, xs.min():xs.max() + 1], ((0, 0), (SIDE_M, SIDE_M), (0, 0)))  # figure top to its lowest pixel, 12 px clear each side
        fr = Image.fromarray(c, 'RGBA'); frames.append((n, fr.resize((max(1, round(fr.width * s)), max(1, round(fr.height * s))), Image.LANCZOS), int(f.sum())))
    H = max(fr.height for _, fr, _ in frames) + TOP_M + 2; ground = H - 2  # the lowest pixel of every frame on row H-3 (2 px under it)
    W = sum(fr.width for _, fr, _ in frames) + GAP * (len(frames) - 1)
    strip = Image.new('RGBA', (W, H)); x = 0; spans = []
    for n, fr, _ in frames:
        low = int(np.where((np.asarray(fr)[..., 3] > 40).any(1))[0].max())  # the frame's lowest solid row after the resize goes on the ground row
        strip.alpha_composite(fr, (x, ground - 1 - low))  # alpha_composite keeps the soft edges (paste with its own mask squares their alpha)
        spans.append((n, x, x + fr.width)); x += fr.width + GAP
    p = os.path.join(HERE, 'out', f'{tag}-strip.webp'); strip.save(p, 'WEBP', lossless=True, exact=True)
    # the check on the file as saved
    A = np.asarray(Image.open(p).convert('RGBA'))[..., 3] > 40; per = {}
    for n, a, b in spans:
        seg = A[:, a:b]; ys = np.where(seg.any(1))[0]
        per[n] = {'top_row': int(ys.min()), 'lowest_row': int(ys.max()), 'touches_top': bool(seg[:2].sum() > 3), 'height_px': int(ys.max() - ys.min() + 1), 'height_cm': round((ys.max() - ys.min() + 1) / PX_CM, 1)}
    check[tag] = {'file': os.path.relpath(p, HERE), 'mode': Image.open(p).mode, 'size': [W, H], 'px_per_cm': round(PX_CM, 4), 'sheet_px_per_cm': ppc, 'scale_from_sheet': round(s, 4),
                  'strip_edges_px': edges(A), 'ground_rows': sorted({v['lowest_row'] for v in per.values()}), 'frames': per,
                  'idle_height_cm': per['idle']['height_cm'], 'min_space_above_px': min(v['top_row'] for v in per.values())}
    print(tag, {k: v for k, v in check[tag].items() if k != 'frames'})
json.dump(check, open(os.path.join(HERE, 'raw', f'{V}-strip-check.json'), 'w'), indent=1)
