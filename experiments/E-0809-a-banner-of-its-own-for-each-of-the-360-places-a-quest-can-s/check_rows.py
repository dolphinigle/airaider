"""E-0809: what can be measured of a row, by the game's own rules (Title.cs): does everything stay between the ends and below the interface, does a foot show, how much stands there, how large is what moves, does it stand out.
check_rows.py dummy -> all 360 rows with grey dummies in place of the drawings; check_rows.py ID.. -> the drawn ones; check_rows.py today -> the 19 accepted ones, to compare with."""
import json, math, os, sys; import numpy as np; from PIL import Image
import moves as V; from table import rows
here = V.here; UI = V.UI; Z = .5; Y0, Y1 = 90, 320
def val(p, what, usual, now, st):
    v = (p.get('starts') or {}).get(what, usual)
    for m in p.get('moves', []):
        if m['what'] == what: q = min(1, max(0, ((st if m.get('isStepped') else now) - m['at']) / m['lasts'])); h = m.get('how', 'out'); v += m['by'] * {'even': q, 'back': 1 + 2.4 * (q - 1) ** 3 + 1.4 * (q - 1) ** 2, 'gallop': q ** 1.25, 'pulse': math.sin(q * math.pi)}.get(h, 1 - (1 - q) ** 3)
    for w in p.get('waves', []):
        if w['what'] == what and now > w.get('from', 0) and now < w.get('until', 9e9): k = math.sin(st * w['speed'] + w.get('phase', 0)); v += w['by'] * {'hops': -abs(k), 'nods': max(0, k)}.get(w.get('beat'), k)
    return v
def place(p, now, sizes):
    """Name, middle on the page, half sides, turn, clearness; None if it is not there."""
    if now <= p.get('from', 0) or now >= p.get('until', 9e9): return None
    st = math.floor(now * 12) / 12; n = p['or'] if 'or' in p and math.floor(now * p.get('flaps', 0) + p.get('flap', 0)) % 2 == 0 else p['picture']; W, H = sizes(n); z = (p['wide'] / W if p.get('wide') else p.get('scale', 1)) * val(p, 'size', 1, now, st); al = min(1, max(0, val(p, 'clear', 1, now, st)))
    if z <= .002 or al <= 0: return None
    hi = val(p, 'high', 1, now, st); px, py = p.get('pivot', [.5, .5]); t = val(p, 'turn', 0, now, st); x = p['x'] + val(p, 'x', 0, now, st); y = p['y'] + val(p, 'y', 0, now, st) - (H * z / 2 if p.get('isOnFoot') else 0); qx, qy = x + (px - .5) * W * z, y + (py - .5) * H * z
    dx, dy = (.5 - px) * W * z * (-1 if p.get('isTurnedRound') else 1), (.5 - py) * H * z * hi; c, s = math.cos(t), math.sin(t); return n, qx + dx * c - dy * s, qy + dx * s + dy * c, W * z, H * z * hi, t, al
def box(q): _, x, y, w, h, t, _ = q; c, s = abs(math.cos(t)), abs(math.sin(t)); a, b = (w * c + h * s) / 2, (w * s + h * c) / 2; return x - a, y - b, x + a, y + b
def bounds(row, sizes, kind, reach=None):
    """The worst place where something goes over an end, into the interface or shows its foot (pieces that stand)."""
    bad = {}; T = V.tops(kind)
    for i, p in enumerate(row['pieces']):
        for now in np.arange(p.get('from', 0) + .36, min(3.3, p.get('until', 9)), 1 / 12):
            q = place(p, now, sizes)
            if not q or q[6] < .3: continue
            x0, y0, x1, y1 = box(q)
            if reach and any(m['what'] == 'turn' and abs(m['by']) > 1 for m in p.get('moves', [])) and p.get('pivot', [.5, .5]) == [.5, .5]: r = reach(q[0]) * q[4] / 2; x0, y0, x1, y1 = max(x0, q[1] - r), max(y0, q[2] - r), min(x1, q[1] + r), min(y1, q[2] + r)
            k = .88  # the corners of a turned box are empty
            for what, by in (('left', V.LEFT - x0), ('right', x1 - V.RIGHT), ('interface', V.HIGH - 1 - y0)):
                if abs(q[5]) > .25 and not (reach and q[3] < 1.35 * q[4] < 1.9 * q[3]): by -= (1 - k) * max(q[3], q[4]) / 2
                if by > 9 and by > bad.get((what, q[0]), (0,))[0]: bad[what, q[0]] = (round(by), round(float(now), 2))
    return bad
def picture(n, path):
    im = Image.open(path(n)).convert('RGBA'); return im
def draw(row, now, kind, path, ims, which=None):
    """The title at that moment without plate, as RGBA at half size; which: only these pieces."""
    c = Image.new('RGBA', (int(1600 * Z), int((Y1 - Y0) * Z)))
    for i, p in enumerate(row['pieces']):
        if which is not None and i not in which: continue
        q = place(p, now, lambda n: ims.setdefault(n, picture(n, path)).size)
        if not q: continue
        n, x, y, w, h, t, al = q; im = ims[n].resize((max(1, round(w * Z)), max(1, round(h * Z))), Image.BILINEAR)
        if p.get('isTurnedRound'): im = im.transpose(Image.FLIP_LEFT_RIGHT)
        if t: im = im.rotate(-math.degrees(t), expand=True, resample=Image.BILINEAR)
        if al < 1: im.putalpha(im.getchannel('A').point(lambda v: int(v * al)))
        c.alpha_composite(im, (0, 0)) if False else c.paste(Image.alpha_composite(c.crop((X := round(x * Z - im.width / 2), Yy := round((y - Y0) * Z - im.height / 2), X + im.width, Yy + im.height)), im), (X, Yy))
    return np.asarray(c).astype(float)
def measure(row, kind, path, movers):
    ims = {}; T = V.tops(kind)[::int(1 / Z)]; yy = np.arange(int((Y1 - Y0) * Z))[:, None] / Z + Y0; open_ = (yy < T[None, :]) & (yy > 102); xs = np.arange(T.size) / Z; span = (xs >= V.LEFT) & (xs <= V.RIGHT); band = open_ & span[None, :]
    a = draw(row, 1.6, kind, path, ims); there = (a[..., 3] > 120) & band; cover = there.sum() / band.sum(); columns = (there.sum(0) / Z > 22)[span].mean(); high = 1 - (there.any(0) * 0 + np.where(there.any(0), there.argmax(0), there.shape[0]))[span] / there.shape[0]; out = {'covered': round(float(cover), 2), 'columns': round(float(columns), 2), 'pieces': len(row['pieces'])}
    still = [i for i in range(len(row['pieces'])) if i not in movers]; best = []; con = []
    for now in (1.0, 1.3, 1.6, 2.0, 2.4):
        m = draw(row, now, kind, path, ims, movers); s = draw(row, now, kind, path, ims, still); v = (m[..., 3] > 120) & band
        if v.sum() < 20: continue
        from scipy import ndimage; L, k = ndimage.label(v); sz = ndimage.find_objects(L); best.append(max((max(b[0].stop - b[0].start, b[1].stop - b[1].start) / Z for b in sz), default=0)); bg = s[..., :3] * (s[..., 3:] / 255) + np.array([52, 38, 50]) * (1 - s[..., 3:] / 255); con.append(float(np.abs(m[..., :3] - bg)[v].mean()))
    pics = {n: V.Pic(n, np.asarray(i.getchannel('A'))) for n, i in ims.items()}; out['seen of each (share, high, area)'] = V.seen(row, kind, pics, hangs=any(p.get('pivot') == [.5, 0] for p in row['pieces']))[0] if all(n.rsplit('-', 1)[1].isdigit() for n in pics) else ''
    out['mover'] = round(max(best, default=0)); out['seen'] = f'{len(best)} of 5'; out['contrast'] = round(float(np.mean(con)), 0) if con else 0; return out
def movers(row, id): return [i for i, p in enumerate(row['pieces']) if int(p['picture'].rsplit('-', 1)[1]) >= 5]
def dummies(r):
    import random; d = random.Random(r['id']); m = r['movement']['kind']
    mates = ('fly', 'soar', 'flag', 'burn', 'flap', 'open', 'bend', 'hop')
    was = {}
    def get(n):
        if n in was: return was[n]
        was[n] = make(n); return was[n]
    def make(n):
        if n == 6 and m in mates: q = get(5); return V.Pic(f"{r['id']}-6", q.a * np.uint8(255))
        w, h = {1: (d.randint(300, 620), 430), 2: (d.randint(110, 300), 430), 3: (d.randint(240, 430), d.randint(260, 400)), 4: (d.randint(380, 620), d.randint(120, 220))}.get(n, (d.randint(200, 360), d.randint(180, 330)))
        a = np.full((h, w), 255, np.uint8)
        if n == 5 and m == 'swing': w, h = 330, 400; a = np.zeros((h, w), np.uint8); a[:, 20:70] = 255; a[30:60] = 255
        if n == 5 and m in ('spin', 'mill'): a = np.full((300, 300), 255, np.uint8)
        return V.Pic(f"{r['id']}-{n}", a)
    return get
if __name__ == '__main__':
    R, *_ = rows(); by = {r['id']: r for r in R}; kinds = {}; A = sys.argv[1:]; FIX = json.load(open(here + '/fixes.json')) if os.path.exists(here + '/fixes.json') else {}
    for r in R: r['turn'] = kinds.get(r['kind'], 0); kinds[r['kind']] = r['turn'] + 1
    if A == ['dummy']:
        bad = 0; n = []
        for r in R:
            g = dummies(r); S = {}; get = lambda k: S.setdefault(f"{r['id']}-{k}", g(k)); row = V.build(r, get, FIX.get(r['id']), r['turn'], search=False); b = bounds(row, lambda n: (S[n].W, S[n].H), r['kind']); n.append(len(row['pieces']))
            if b: bad += 1; print(r['id'], r['kind'], r['movement']['kind'], r['movement']['where'] or '', b)
        print('rows with something outside:', bad, 'of', len(R), '; pieces a row', min(n), sum(n) / len(n), max(n))
    elif A == ['today']:
        Q = json.load(open(UI + 'titles.json'))
        for k in V.PLATES:
            if not k.startswith('place/'): continue
            row = Q[k]; kind = k.split('/')[1]; path = lambda n: f'{UI}titles/{n}.webp'; mo = [i for i, p in enumerate(row['pieces']) if p.get('from', 0) >= .55]; print(kind, measure(row, kind, path, mo), bounds(row, lambda n: Image.open(path(n)).size, kind) or '')
    else:
        for id in A: r = by[id]; row = V.build(r, None, FIX.get(id), r['turn']); path = lambda n: f'{V.CUT}{n}.webp'; print(id, measure(row, r['kind'], path, movers(row, id)), bounds(row, lambda n: Image.open(path(n)).size, r['kind']) or '')
