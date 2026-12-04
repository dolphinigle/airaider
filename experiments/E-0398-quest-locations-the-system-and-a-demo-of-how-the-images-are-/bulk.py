# E-0398 version 34 (D-1103 point 242): the bulk run's code steps, the slice's process.py per LOCATION.
#   python3 bulk.py cut <type-slug>   -> bulk/<type>/<enemy>/cut/: rooms with their sky cut out (real transparency, or the magenta keyed on older rooms); curios cut from their sheets,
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

def cellmasks(al):
    """Each cell's pixels: the sheet's shapes (8-connected, alpha > 0.08), each given to the cell holding most of its mass,
    so a prop that crosses its quadrant's line stays whole and never takes a slice of its neighbour (v34: ~40% crossed).
    A shape spread over two cells (two props touching) is split on the quadrant lines."""
    from scipy import ndimage
    H, W = al.shape
    lab, n = ndimage.label(al > 0.08, structure=np.ones((3, 3)))
    qid = (np.arange(H)[:, None] >= H // 2).astype(int) * 2 + (np.arange(W)[None, :] >= W // 2).astype(int)
    owner = np.full(n + 1, -1)
    if n:
        counts = np.zeros((n + 1, 4))
        for q in range(4): counts[:, q] = np.bincount(lab[qid == q].ravel(), minlength=n + 1)
        tot = counts.sum(1); best = counts.argmax(1)
        ok = counts[np.arange(n + 1), best] >= 0.7 * np.maximum(tot, 1)
        owner = np.where(ok, best, -1); owner[0] = -1
    cell = np.where(lab > 0, owner[lab], -1)
    cell = np.where((lab > 0) & (cell < 0), qid, cell)  # split shapes: by quadrant
    return {(r, c): cell == r * 2 + c for r in (0, 1) for c in (0, 1)}

def enemies(t):
    base = os.path.join(HERE, 'bulk', t)
    return [(e, os.path.join(base, e)) for e in sorted(os.listdir(base)) if os.path.isdir(os.path.join(base, e, 'raw'))]

def cut(t):
    for e, d in enemies(t):
        raw, C = os.path.join(d, 'raw'), os.path.join(d, 'cut'); os.makedirs(C, exist_ok=True)
        loc = json.load(open(os.path.join(HERE, 'curios/out', t, e + '.json'))); by = {c['name']: c for c in loc['curios']}
        rp = os.path.join(C, 'report.json'); report = json.load(open(rp)) if os.path.exists(rp) else {'curios': {}, 'rooms': {}}
        if report.get('cutv') != 2: report['curios'] = {}; report['cutv'] = 2  # v2: cut by shapes, not by fixed quadrants
        for sh in json.load(open(os.path.join(raw, 'sheets.json'))):
            f = os.path.join(raw, sh['id'] + '.png')
            if not os.path.exists(f) or (sh['top'] in report['curios']): continue
            im = Image.open(f).convert('RGBA'); W, H = im.size
            al = np.asarray(im)[..., 3] / 255.0
            if al.min() > 0.08: im, al = key(im)  # not drawn transparent: key the magenta
            cells = cellmasks(al)
            for row, name in [(0, sh['top']), (1, sh['bottom'])]:
                if not name: continue
                ms = [cells[(row, 0)], cells[(row, 1)]]
                boxes = []
                for m in ms:
                    ys, xs = np.where(m & (al > 0.5))
                    boxes.append((int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())) if len(xs) else None)
                # one shared box for both states, x measured from each cell's column (the open cell is offset by W/2)
                bs = [(b[0] - k * (W // 2), b[1], b[2] - k * (W // 2), b[3]) for k, b in enumerate(boxes) if b]
                if not bs: report['curios'][name] = {'empty': True, 'sheet': sh['id'], 'row': row}; continue
                x0, y0 = min(b[0] for b in bs) - 6, max(0, min(b[1] for b in bs) - 6)
                x1, y1 = max(b[2] for b in bs) + 7, min(H, max(b[3] for b in bs) + 7)
                out = {'sheet': sh['id'], 'row': row, 'crop': [x0, y0, x1, y1], 'abs': True, 'sheetSize': [W, H], 'size': by[name]['size'], 'box': [x1 - x0, y1 - y0]}
                arr = np.asarray(im).copy()
                for k, (m, b, st) in enumerate(zip(ms, boxes, ['closed', 'open'])):
                    a2 = arr.copy(); a2[..., 3] = np.where(m, a2[..., 3], 0)
                    fn = f'curio-{slug(name)}-{st}.png'
                    o = k * (W // 2)
                    destination = os.path.join(C, fn)
                    if os.path.islink(destination):
                        raise ValueError(f'Restore the E-0451 curio archive before recutting {destination}')
                    Image.fromarray(a2, 'RGBA').crop((x0 + o, y0, x1 + o, y1)).save(destination)  # PIL pads outside the sheet
                    touch = bool(b) and (b[0] < 3 or b[1] < 3 or b[2] > W - 4 or b[3] > H - 4)  # only the sheet's outer edge cuts a prop now
                    out[st] = {'file': fn, 'empty': b is None, 'touches_edge': touch}
                report['curios'][name] = out
        for f in sorted(os.listdir(raw)):
            if f.startswith('room-') and f.endswith('.png') and f not in report['rooms']:
                im = Image.open(os.path.join(raw, f)).convert('RGBA'); al = np.asarray(im)[..., 3] / 255.0
                k, al = (im, al) if al.min() < 0.08 else key(im)  # drawn on real transparency (D-1103 point 283) keeps its alpha; an older one keys the magenta
                destination = os.path.join(C, f)
                if os.path.islink(destination):
                    raise ValueError(f'Restore the E-0451 room archive before recutting {destination}')
                k.save(destination)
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
                # v2 crops are in sheet pixels; a source just over the line belongs to the cell whose crop holds it
                if not c.get('abs'):
                    if row != c['row']: continue
                    lx, ly = X - col * W / 2 - x0, Y - row * H / 2 - y0
                else:  # v2: x from the cell's column, y from the sheet's top; the source must lie in this curio's box
                    lx, ly = X - col * W / 2 - x0, Y - y0
                    if not (0 <= lx <= cw and 0 <= ly <= ch): continue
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

if __name__ == '__main__':
    mode, t = sys.argv[1], sys.argv[2]
    {'cut': lambda: cut(t), 'map': lambda: mapread(t), 'list': lambda: todo(t, sys.argv[3])}[mode]()
