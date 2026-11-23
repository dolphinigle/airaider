# E-0398 version 34 (D-1103 point 242): the bulk run's code steps, the slice's process.py per LOCATION.
#   python3 bulk.py cut <type-slug>   -> bulk/<type>/<enemy>/cut/: rooms with the magenta keyed out; curios cut from their sheets,
#                                        both states of a curio cropped to one shared box; cut/report.json (boxes, sky share, flags)
#   python3 bulk.py map <type-slug>   -> each sheet's particle read (raw/sheet-*.particles.json, sheet fractions) mapped onto its
#                                        four cuts: cut/curio-<slug>-closed|open.particles.json (fractions of the cut)
#   python3 bulk.py list <type-slug> rooms|sheets  -> paths still to read, one a line (for tools/particles-read.mjs --list)
# Run without -I (numpy). Never views an image: every check is code (D-1103 point 242).
import json, os, sys, re
from PIL import Image
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
slug = lambda s: re.sub(r'^-|-$', '', re.sub(r'[^a-z0-9]+', '-', s.lower()))

def key(im):
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    m = np.minimum(r, b) - g
    alpha = 1 - np.clip((m - 60) / 110, 0, 1)
    spill = np.clip(np.minimum(r, b) - g, 0, None) * (1 - alpha) ** 0.5
    edge = (alpha > 0) & (alpha < 1)
    out = a.copy()
    out[..., 0] = np.where(edge, r - spill * 0.8, r); out[..., 2] = np.where(edge, b - spill * 0.8, b)
    return Image.fromarray(np.dstack([np.clip(out, 0, 255), alpha * 255]).astype(np.uint8), 'RGBA'), alpha

def enemies(t):
    base = os.path.join(HERE, 'bulk', t)
    return [(e, os.path.join(base, e)) for e in sorted(os.listdir(base)) if os.path.isdir(os.path.join(base, e, 'raw'))]

def cut(t):
    for e, d in enemies(t):
        raw, C = os.path.join(d, 'raw'), os.path.join(d, 'cut'); os.makedirs(C, exist_ok=True)
        loc = json.load(open(os.path.join(HERE, 'curios/out', t, e + '.json'))); by = {c['name']: c for c in loc['curios']}
        rp = os.path.join(C, 'report.json'); report = json.load(open(rp)) if os.path.exists(rp) else {'curios': {}, 'rooms': {}}
        for sh in json.load(open(os.path.join(raw, 'sheets.json'))):
            f = os.path.join(raw, sh['id'] + '.png')
            if not os.path.exists(f) or (sh['top'] in report['curios']): continue
            im = Image.open(f).convert('RGBA'); W, H = im.size
            for row, name in [(0, sh['top']), (1, sh['bottom'])]:
                if not name: continue
                cells = []
                for col in (0, 1):
                    q = im.crop((col * W // 2, row * H // 2, (col + 1) * W // 2, (row + 1) * H // 2))
                    al = np.asarray(q)[..., 3] / 255.0
                    if al.min() > 0.08: q, al = key(q)  # not drawn transparent: key the magenta
                    ys, xs = np.where(al > 0.5)
                    touch = bool(len(xs)) and bool(xs.min() < 3 or ys.min() < 3 or xs.max() > q.size[0] - 4 or ys.max() > q.size[1] - 4)
                    cells.append((q, (int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())) if len(xs) else None, touch))
                boxes = [c[1] for c in cells if c[1]]
                if not boxes: report['curios'][name] = {'empty': True, 'sheet': sh['id'], 'row': row}; continue
                x0, y0 = max(0, min(b[0] for b in boxes) - 6), max(0, min(b[1] for b in boxes) - 6)
                x1, y1 = max(b[2] for b in boxes) + 6, max(b[3] for b in boxes) + 6
                out = {'sheet': sh['id'], 'row': row, 'crop': [x0, y0, x1, y1], 'sheetSize': [W, H], 'size': by[name]['size'], 'box': [x1 - x0, y1 - y0]}
                for (q, b, touch), st in zip(cells, ['closed', 'open']):
                    fn = f'curio-{slug(name)}-{st}.png'
                    q.crop((x0, y0, x1, y1)).save(os.path.join(C, fn))
                    out[st] = {'file': fn, 'empty': b is None, 'touches_edge': touch}
                report['curios'][name] = out
        for f in sorted(os.listdir(raw)):
            if f.startswith('room-') and f.endswith('.png') and f not in report['rooms']:
                k, al = key(Image.open(os.path.join(raw, f)))
                k.save(os.path.join(C, f))
                a = al < 0.5; h = a.shape[0]
                # the sky share, and how much of the walking band (the bottom quarter) keyed out: it must be ~0
                report['rooms'][f] = {'sky_share': round(float(a.mean()), 3), 'ground_keyed': round(float(a[int(h * 0.78):].mean()), 3)}
        json.dump(report, open(rp, 'w'), indent=1)
        flags = [n for n, c in report['curios'].items() if c.get('empty') or any(c.get(s, {}).get('empty') or c.get(s, {}).get('touches_edge') for s in ('closed', 'open'))]
        nosky = [f for f, r in report['rooms'].items() if r['ground_keyed'] > 0.02]
        print(f'{t}/{e}: {len(report["rooms"])} rooms, {len(report["curios"])} curios' + (f'; curio flags: {flags}' if flags else '') + (f'; room flags: {nosky}' if nosky else ''))

def mapread(t):
    for e, d in enemies(t):
        C = os.path.join(d, 'cut'); rp = os.path.join(C, 'report.json')
        if not os.path.exists(rp): continue
        report = json.load(open(rp))
        for name, c in report['curios'].items():
            if c.get('empty'): continue
            pf = os.path.join(d, 'raw', c['sheet'] + '.particles.json')
            if not os.path.exists(pf): continue
            W, H = c['sheetSize']; x0, y0, x1, y1 = c['crop']; cw, ch = x1 - x0, y1 - y0
            got = {'closed': [], 'open': []}
            for s in json.load(open(pf))['sources']:
                X, Y = s['x'] * W, s['y'] * H
                row, col = int(Y >= H / 2), int(X >= W / 2)
                if row != c['row']: continue
                lx, ly = X - col * W / 2 - x0, Y - row * H / 2 - y0
                n = {**s, 'x': round(lx / cw, 4), 'y': round(ly / ch, 4), 'w': round(s['w'] * W / cw, 4), 'h': round(s['h'] * H / ch, 4)}
                if -0.05 <= n['x'] <= 1.05 and -0.05 <= n['y'] <= 1.05: got['closed' if col == 0 else 'open'].append(n)
            for st in ('closed', 'open'):
                json.dump({'_doc': 'Particle sources read by Haiku on the curio sheet (tools/particles-read.mjs, a prop sheet), mapped by bulk.py onto this cut; x/y centre, w/h size, fractions of the cut.', 'sources': got[st]},
                          open(os.path.join(C, c[st]['file'].replace('.png', '.particles.json')), 'w'), indent=1)
        print(f'{t}/{e}: mapped')

def todo(t, what):
    for e, d in enemies(t):
        if what == 'rooms':
            C = os.path.join(d, 'cut')
            for f in sorted(os.listdir(C)) if os.path.isdir(C) else []:
                if f.startswith('room-') and f.endswith('.png') and not os.path.exists(os.path.join(C, f[:-4] + '.particles.json')): print(os.path.join(C, f))
        else:
            raw = os.path.join(d, 'raw')
            for f in sorted(os.listdir(raw)):
                if f.startswith('sheet-') and f.endswith('.png') and not os.path.exists(os.path.join(raw, f[:-4] + '.particles.json')): print(os.path.join(raw, f))

mode, t = sys.argv[1], sys.argv[2]
{'cut': lambda: cut(t), 'map': lambda: mapread(t), 'list': lambda: todo(t, sys.argv[3])}[mode]()
