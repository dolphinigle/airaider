# E-0398 v25 slice: cut the curio sheets into their four quadrants (point 231) and key the magenta out of curios and rooms.
#   python3 -I slice/process.py <experiment dir>
# Curios: slice/cut/curio-<slug>-closed.png / -open.png, cropped to the prop, both states of a curio cropped to one shared box
# so they line up. Rooms: slice/cut/room-<slug>.png with the magenta sky made transparent (the code paints the sky).
import json, os, sys, re
from PIL import Image
import numpy as np
# round B: text-only rooms, transparent curio sheets
# usage: process.py <experiment dir> [sheets dir] [rooms dir] [cut dir] [LOCATION file]  (defaults: the woods, point 239 adds more)
E = sys.argv[1]; arg = lambda i, d: os.path.join(E, sys.argv[i] if len(sys.argv) > i else d)
RS = arg(2, 'slice/raw-b')  # the curio sheets (raw-c: the sprites' style, point 233)
R = arg(3, 'slice/raw-b'); C = arg(4, 'slice/cut'); os.makedirs(C, exist_ok=True); LOCF = arg(5, 'curios/out/wilderness/bandits.json')
slug = lambda s: re.sub(r'^-|-$', '', re.sub(r'[^a-z0-9]+', '-', s.lower()))

def key(im):
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    m = np.minimum(r, b) - g  # how magenta a pixel is
    alpha = 1 - np.clip((m - 60) / 110, 0, 1)
    # despill: pull the leftover pink out of the soft edge
    spill = np.clip(np.minimum(r, b) - g, 0, None) * (1 - alpha) ** 0.5
    edge = (alpha > 0) & (alpha < 1)
    out = a.copy()
    out[..., 0] = np.where(edge, r - spill * 0.8, r); out[..., 2] = np.where(edge, b - spill * 0.8, b)
    rgba = np.dstack([np.clip(out, 0, 255), alpha * 255]).astype(np.uint8)
    return Image.fromarray(rgba, 'RGBA'), alpha

report = {'curios': {}, 'rooms': {}}
loc = json.load(open(LOCF))
by = {c['name']: c for c in loc['curios']}
for sh in json.load(open(os.path.join(RS, 'sheets.json'))):
    im = Image.open(os.path.join(RS, sh['id'] + '.png')).convert('RGBA'); W, H = im.size
    for row, name in [(0, sh['top']), (1, sh['bottom'])]:
        if not name: continue  # an empty row (a one-curio sheet, or a curio replaced, point 233)
        cells = []
        for col in (0, 1):
            q = im.crop((col * W // 2, row * H // 2, (col + 1) * W // 2, (row + 1) * H // 2))
            if q.mode == 'RGBA' and np.asarray(q)[..., 3].min() < 20: k = q; al = np.asarray(q)[..., 3] / 255.0  # drawn transparent
            else: k, al = key(q)
            ys, xs = np.where(al > 0.5)
            touch = len(xs) and (xs.min() < 3 or ys.min() < 3 or xs.max() > q.size[0] - 4 or ys.max() > q.size[1] - 4)
            cells.append((k, (xs.min(), ys.min(), xs.max(), ys.max()) if len(xs) else None, bool(touch)))
        boxes = [c[1] for c in cells if c[1]]
        x0, y0 = min(b[0] for b in boxes) - 6, min(b[1] for b in boxes) - 6
        x1, y1 = max(b[2] for b in boxes) + 6, max(b[3] for b in boxes) + 6
        out = {}
        for (k, b, touch), st in zip(cells, ['closed', 'open']):
            f = f'curio-{slug(name)}-{st}.png'
            k.crop((max(0, x0), max(0, y0), x1, y1)).save(os.path.join(C, f))
            out[st] = {'file': f, 'empty': b is None, 'touches_edge': touch}
        out['size'] = by[name]['size']; out['box'] = [int(x1 - x0), int(y1 - y0)]
        report['curios'][name] = out
for f in sorted(os.listdir(R)):
    if f.startswith('room-') and f.endswith('.png'):
        k, al = key(Image.open(os.path.join(R, f)))
        k.save(os.path.join(C, f))
        report['rooms'][f] = {'sky_share': round(float((al < 0.5).mean()), 3)}
json.dump(report, open(os.path.join(C, 'report.json'), 'w'), indent=1)
for n, c in report['curios'].items():
    flags = [s for s in ('closed', 'open') if c[s]['empty'] or c[s]['touches_edge']]
    print(f"{n:24s} {c['box']} {'CHECK ' + ','.join(flags) if flags else 'ok'}")
print('rooms', {k: v['sky_share'] for k, v in report['rooms'].items()})
