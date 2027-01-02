"""E-0809: a place's row in titles.json, built from its line in places.json and its cut pieces (pictures <id>-1 landmark, -2 tall, -3 middle, -4 low, -5.. what moves).
Nothing is placed by hand: the plate's upper edge is measured, every piece stands so far behind it that no foot shows and its telling part does; ends (x 388 and 1212) and the
interface (y 103) hold as in E-0793 place_rows.py. fixes.json corrects single places: {id: {"big": .36 (where the landmark stands, 0 to 1), "turn": ["mid"], "scale": {"tall": .9}, "mover": 1.2, "mirror": [5] (cut.py turns that picture round: it faced left), "hub": [.4, .2] (where the sails are fixed, as shares of the landmark's picture)}}."""
import functools, glob, json, math, os, re, sys
import numpy as np
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, glob.glob(here + '/../E-0793*')[0])
from title_rows import clean, mv, wv, piece, PAPER   # the game's form, one source for it
LEFT, RIGHT, HIGH, END = 388, 1212, 104, 3.4; UI = '/mnt/work/airaider/assets/v6/quest-ui/'; CUT = here + '/raw/cut/'
PLATES = json.load(open(UI + 'plates.json')); STRIP = {'y': 285, 'wide': 820}; _tops = {}
def tops(kind):
    """The y of the plate's upper edge at each x of the 1600 wide page."""
    if kind not in _tops:
        p = PLATES['place/' + kind]; im = Image.open(f"{UI}titles/{p['picture']}.webp").getchannel('A'); z = p['wide'] / im.width; im = im.resize((p['wide'], round(im.height * z))); a = np.asarray(im) > 128; y = min(STRIP['y'], 388 - im.height / 2) - im.height / 2
        t = np.full(1600, 400.); x0 = round(800 - p['wide'] / 2); col = a.any(0); t[x0:x0 + im.width][col] = y + a.argmax(0)[col]; _tops[kind] = t
    return _tops[kind]
class Pic:
    def __init__(s, name, alpha): s.name, s.a = name, alpha > 100; s.H, s.W = alpha.shape; c = np.flatnonzero(s.a[int(s.H * .9):].any(0)); s.base = (c[0] / s.W, c[-1] / s.W) if len(c) else (.3, .7)
    @functools.cached_property
    def tip(s):  # where its highest part is: (x, y) as shares
        r = s.a[:max(2, int(s.H * .05))]; return float(np.flatnonzero(r.any(0)).mean() / s.W), 0.
    @functools.cached_property
    def hook(s):  # the under side of a long arm near its right end, and how far out that is
        c = int(s.W * .9); col = s.a[:int(s.H * .5), max(0, c - 4):c + 4].any(1); i = np.flatnonzero(col); return .9, float((i[-1] if len(i) else s.H * .1) / s.H)
    @functools.cached_property
    def muzzle(s): i = np.flatnonzero(s.a[:, int(s.W * .96):].any(1)); return 1., float(i.mean() / s.H) if len(i) else .3
    @functools.cached_property
    def reach(s): y, x = np.nonzero(s.a); return float(np.hypot(x - s.W / 2, y - s.H / 2).max() / (s.H / 2))  # a wheel's true radius when it turns, against half its height
    @property
    def post(s):  # does the long arm of a post point right? how much of its foot lies left
        return (s.base[0] + s.base[1]) / 2 < .5
def real(id):
    def get(n): im = Image.open(f'{CUT}{id}-{n}.webp'); return Pic(f'{id}-{n}', np.asarray(im.getchannel('A')))
    return get
PLANT = re.compile(r'\b(tree|trees|pine|fir|oak|palm|palms|reeds|grass|bush|bushes|bamboo|willow|flower|flowers|ferns?|cedar|beech|birch|poplar|corn|seaweed|thorns?|vines?|hedge|brambles|leaves|stalks?|lilies|beanstalk|yew)\b'); HARD = re.compile(r'\b(stone|house|hut|rock|castle|palace|temple|cottage|cliff|wall|arch|lodge|shrine|trunk)\b')
WATER = re.compile(r'^(a |one )?(long|low long|big|grey)? ?.*\b(band|waves?|bank of|stream of|pool of green jelly|flat cream cloud|flat cloud|flat pink cloud|flat orange cloud|cloud of small)\b')
def clampx(x, w): return min(max(x, LEFT + w / 2), RIGHT - w / 2)
class Scene:
    def __init__(s, row, get, fix=None, turn=0, plan=None):
        s.plan = plan or {}; s.r, s.T, s.fix = row, tops(row['kind']), fix or {}; s.m = row['movement']; s.k = s.m['kind']; s.P = {k: get(n) for n, k in enumerate(('big', 'tall', 'mid', 'low'), 1)}; s.M = [get(n) for n in range(5, 5 + count(row))]
        s.back, s.fill, s.front, s.low, s.movers, s.sounds, s.stood = [], [], [], [], [], [], []; s.n = turn; s.bigx = None; s.zoom = s.fix.get('mover', 1)
    def top(s, x0, x1): return s.T[int(max(x0, LEFT)):int(min(x1, RIGHT)) + 1]
    def room(s, x, w=120): return float(s.top(x - w / 2, x + w / 2).mean()) - HIGH
    def gap(s, role):  # room kept free above a piece for what burns, smokes or streams on it
        return {'flag': 46, 'burn': 38, 'tramp': 10, 'ride': 5, 'smoke': 34, 'spew': 30, 'mill': 42, 'beam': 20, 'shine': 30, 'breathe': 46}.get(s.k, 0) if s.m['where'] == role or (role == 'big' and s.k in ('mill', 'shine', 'breathe')) else 0
    def fit(s, pic, x, part, show, most, gap=0, grow=0, full=False):
        """How high, and where its foot is: `part` of the room above the plate, `show` of itself above the plate; no foot above the plate's edge."""
        V = s.room(x, 160); h = min(part * (V - gap) / show, 178 + grow)
        for _ in range(40):
            w = h * pic.W / pic.H
            if w > most: h = most * pic.H / pic.W; w = most
            X = clampx(x, w); t = s.top(X - w / 2, X + w / 2).mean(); b = s.top(X + (pic.base[0] - .5) * w, X + (pic.base[1] - .5) * w); foot = max(HIGH + gap + h, (b.max() if len(b) else t) + 7) if full else min(max(t + (1 - show) * h, (b.max() if len(b) else t) + 7), 300)
            if foot - h >= HIGH + gap - .5 or h < 30: break
            h -= 3
        return X, foot, h, w
    def up(s, pic, x, foot, h, at, turned=False, waves=(), moves=(), starts=None, grow=.32, how='back', pivot=None, **k):
        w = h * pic.W / pic.H; return piece(pic.name, x, foot, w, at, [mv('size', 1, at, grow, how), *moves], waves, {'size': 0, **(starts or {})}, isOnFoot=True, pivot=pivot or [.5, 1], **({'isTurnedRound': True} if turned else {}), **k)
    def sway(s, role, x):
        t = s.r['pieces'].get(role, '') if role in s.P else ''; W = []
        if PLANT.search(t) and not HARD.search(t): W = [wv('turn', .018, 2.4, x * .011), wv('turn', .008, 4.1, x)]
        if s.k == 'float': W = [wv('y', 7, 2.1, x * .01), wv('turn', .02, 1.7, x)]
        if s.k == 'bob': W = [wv('y', 4, 2.3, x * .01), wv('turn', .03, 2.3, x * .01 + 1)]
        return W
    def stand(s, role, x, at, turned=False, part=None, to=None, **k):
        pic = s.P[role]; part0, show, most = {'big': (1, .62, 400), 'tall': (.92, .58, 260), 'mid': (.7, .62, 250), 'low': (.5, .66, 288)}[role]; part0 = part = 1 if s.m['where'] == role and role in ('tall', 'mid') and s.k == 'burn' else part0 if part is None else part; z = s.fix.get('scale', {}).get(role, 1)
        if s.k in ('float', 'bob'): show -= .05
        show = s.plan.get('show', show) if role == 'big' else show; deep = role == 'big' and s.plan.get('deep'); X, foot, h, w = s.fit(pic, x, (part or part0) * z, show, (460 if deep else most) * z, s.gap(role), 100 if deep else 34 if role == 'big' else 0, full=bool(deep)); turned = turned != (role in s.fix.get('turn', [])) != bool(deep and s.plan.get('turned'))
        p = s.up(pic, round(X), round(foot, 1), h, at, turned, s.sway(role, x) + k.pop('waves', []), **k); q = dict(role=role, x=X, foot=foot, h=h, w=w, at=at, pic=pic, turned=turned, piece=p); s.stood.append(q); (s.front if to is None else to).append(p); return q
    def at(s, q, sx, sy):  # a point of a standing piece, given as shares of its picture, on the page
        sx = 1 - sx if q['turned'] else sx; return q['x'] + (sx - .5) * q['w'], q['foot'] - q['h'] * (1 - sy)
    def tip(s, q): return s.at(q, *q['pic'].tip)
    # What goes with it as a thing that stands there (an arm with a bell, a gate that opens, a wheel): it gets a place of its own beside the landmark.
    def guests(s):
        k, n, M = s.k, s.m['many'], s.M
        if k == 'swing': return [('arm', M[0], 1., .7, 230)] * 2
        if k == 'flap': return [('pair', M[0], 1., .68, 270 if n == 1 else 210)] * (1 if n == 1 else 2)
        if k == 'open': return [('open', M[0], 1., .68, 250)]
        if k == 'spin': return [('wheel', M[0], z, .62, 300) for z in (1, .8, .66)[:n]]
        if k == 'blast': return [('gun', M[0], .78, .7, 190)]
        return []
    def build(s):
        big = s.P['big']; asp = big.W / big.H; w0 = min(400, 170 * asp); goes = s.m['where'] == 'big' and s.k in ('ride', 'tramp'); G = s.guests()[:s.plan.get('guests', 9)]
        # Where the landmark stands: middle, left or right in turn, where the plate leaves it room enough.
        want = [.5, .33, .67]; want = want[s.n % 3:] + want[:s.n % 3]; X = [LEFT + f * (RIGHT - LEFT) for f in want]; best = max(s.room(x, w0 * .8) for x in X + [LEFT + w0 / 2, RIGHT - w0 / 2])
        if s.k in ('swing', 'blast', 'open') or len(G) == 1: X = X[::-1] if s.k != 'blast' else [LEFT + .66 * (RIGHT - LEFT), *X]
        x = next((x for x in X if s.room(x, w0 * .8) >= .8 * best), None) or max((LEFT + w0 / 2, RIGHT - w0 / 2), key=lambda x: s.room(x, w0 * .8))
        if 'big' in s.plan: x = LEFT + s.plan['big'] * (RIGHT - LEFT)
        if 'big' in s.fix: x = LEFT + s.fix['big'] * (RIGHT - LEFT)
        if goes: x = 575
        behind = s.r.get('behind'); span = []
        if behind == 'big': q = s.stand('big', x, .1, to=s.back, part=1.); s.B = q
        else:
            q = s.B = s.stand('big', x, .1)
            if goes: s.going(q)
        edge = {-1: q['x'] - q['w'] / 2, 1: q['x'] + q['w'] / 2}
        if behind == 'big': edge = {-1: q['x'] - q['w'] * .22, 1: q['x'] + q['w'] * .22}
        if goes: edge = {-1: LEFT + 10, 1: LEFT + 10}
        t, turn, order = .15, 0, {-1: ['tall', 'mid'], 1: ['mid', 'tall']} if not s.plan.get('swap') else {-1: ['mid', 'tall'], 1: ['tall', 'mid']}; seen = {'tall': 0, 'mid': 0}
        # Guests first, next to the landmark: on the side with more room, then the other.
        sides = sorted((-1, 1), key=lambda d: -(abs((LEFT if d < 0 else RIGHT) - edge[d])))
        for i, (what, pic, part, show, most) in enumerate(G):
            d = sides[i % 2]; free = abs((LEFT if d < 0 else RIGHT) - edge[d])
            if free < 90: d = -d; free = abs((LEFT if d < 0 else RIGHT) - edge[d])
            if free < 90: continue
            # Its own width first, then where that is.
            _, _, h, w = s.fit(pic, edge[d] + d * 70, part * s.zoom, show, min(most, free)); gx, foot, h, w = s.fit(pic, edge[d] + d * (w / 2 - 6), part * s.zoom, show, min(most, free)); s.guest(what, pic, gx, foot, h, w, t + .12, d, i); edge[d] += d * (w - 8); t += .05
        if s.k == 'mill':
            for f, part in ((.16, .78), (.84, .7)):
                if abs(LEFT + f * 824 - s.B['x']) > 190: s.sails(s.stand('big', LEFT + f * 824, .3, to=s.fill, part=part))
            s.sails(s.B)
        for i in range(12):
            d = max((-1, 1), key=lambda d: abs((LEFT if d < 0 else RIGHT) - edge[d])); free = abs((LEFT if d < 0 else RIGHT) - edge[d])
            if free < 34: break
            role = order[d].pop(0); order[d].append(role); pic = s.P[role]
            if behind == role:
                if seen[role]: role = 'tall' if role == 'mid' else 'mid'
                else: s.stand(role, edge[d] + d * 60, .2, to=s.back, part=1.); seen[role] += 1; continue
            part = (None, .8 if role == 'tall' else .62, .9 if role == 'tall' else .74)[seen[role] % 3]; X, foot, h, w = s.fit(s.P[role], edge[d] + d * 60, part or {'tall': .92, 'mid': .7}[role], .6, 260); w = min(w, free + 26); cx = edge[d] + d * (w * .5 - w * .13)
            if free < 60 and seen['mid'] + seen['tall'] > 3: break
            q = s.stand(role, cx, round(t, 2), turned=(seen[role] % 2 == 1), part=part, to=s.fill); seen[role] += 1; t += .035; new = q['x'] + d * q['w'] / 2; edge[d] = new if (new - edge[d]) * d > 12 else edge[d] + d * 24
        s.lows(); s.fill.reverse(); getattr(s, 'do_' + s.k, lambda: None)()
        out = [*s.back, *s.fill, *s.front, *s.low, *s.movers]; row = clean({'lasts': END, 'fades': 2.85, 'strip': STRIP, 'sounds': s.cues(), 'pieces': out}); return row
    def lows(s):
        t = s.r['pieces']['low']
        if WATER.search(t):
            for i, x in enumerate((546, 800, 1054)): s.stand('low', x, .42 + .04 * i, turned=i == 1, to=s.low, waves=[wv('x', 13, 2.6, x), wv('y', 3, 3.1, x + 1)])
        else:
            # where the plate is lowest and the landmark is not; the one in the best place larger, the other the other way round
            B = s.B; w = 120; X = [x for x in range(450, 1160, 30) if abs(x - B['x']) > B['w'] * .32 + 40] or [460, 1140]; X.sort(key=lambda x: -s.room(x, w)); first = X[min(s.plan.get('low', 0) * 2, len(X) - 1)]; far = [x for x in X if abs(x - first) > 260]
            s.stand('low', first, .42, to=s.low, part=.58)
            if far: s.stand('low', far[0], .47, turned=True, to=s.low, part=.44)
    def cues(s):
        n = 'b-' + s.r['sound']; w = SOUND_WITH.get(s.k); return [{'sound': PAPER[0], 'at': PAPER[1], 'loud': PAPER[2]}, {'sound': n, 'at': w if w and s.r['sound'] in ONCE else .1}]
    # --- what moves ---
    def add(s, *p): s.movers.extend(p)
    def size(s, pic, high, wide): z = min(high * s.zoom / pic.H, wide * s.zoom / pic.W); return z * pic.W, z * pic.H
    def level(s, x, w=60): return float(s.top(x - w / 2, x + w / 2).min())   # the plate's edge there
    def cross(s, pic, x0, x1, at, w, y, moves=(), waves=(), starts=None, ends=END, **k): return piece(pic.name, x0, y, w, at, [mv('size', 1, at, .2), mv('x', x1 - x0, at, ends - at, 'even', True), *moves], waves, {'size': 0, **(starts or {})}, **k)
    def both(s, a, b, w, **k): z = w / a.W; return {'or': b.name, 'scale': round(z, 4), **k}
    def winged(s, n, w, flaps, arc=0):
        A, B = s.M; w, h = s.size(A, .84 * (s.room(800, 700)), w); z = w / A.W; lo, hi = HIGH + h / 2 + (6 if arc else 3), max(HIGH + h / 2 + 8, s.level(800, 700) - h * .3); far = RIGHT - LEFT - w - 20
        for i in range(n):
            at = (.8 if n > 1 else .9) + .2 * i; go = far if n == 1 else far * (.62 + .07 * (i % 3)); x0 = LEFT + w / 2 + 10 + (0 if n == 1 else (far - go) * ((i * .61 + .2) % 1)); y = lo + (hi - lo) * ((i * .62 + .55) % 1)
            p = s.cross(A, x0, x0 + go * (END - at) / 2.5 if n > 1 else x0 + go, at, w, min(y, hi), moves=[mv('y', lo - y, at, END - at, 'pulse', True), *([mv('turn', .16, at, END - at, 'even', True)] if arc else [])], starts={'turn': -.1}, **s.both(A, B, w, flaps=flaps, flap=round(.35 * i, 2))); p.pop('wide'); x1 = p['x'] + p['moves'][1]['by']; p['moves'][1]['by'] -= max(0, x1 - (RIGHT - w / 2)); s.add(p)
    def do_fly(s): t = s.m['things'][0]; s.winged(s.m['many'], {1: 150, 2: 124, 3: 104, 4: 92, 5: 82}[s.m['many']], 14 if re.search('bee|wasp|locust', t) else 5 if re.search('book|butterfly|moth|paper', t) else 9)
    def do_soar(s): s.winged(1, 205, 3.6, arc=1)
    def places(s, n, w, off=110):  # free places for what comes up in front, not before the landmark
        b = s.B; X = [x for x in (440, 520, 620, 700, 800, 900, 980, 1080, 1160) if abs(x - b['x']) > min(off, b['w'] / 2 + w * .3)]; k = [round(i * (len(X) - 1) / max(1, n - 1)) if n > 1 else len(X) // 2 for i in range(n)]
        if n == 1: return [max(X, key=lambda x: s.room(x, 100) - abs(x - 800) * .06)]
        return [clampx(X[i], w) for i in k]
    def do_drop(s):
        A, puff = s.M; still = re.search(r'icicle|drop of|drop$|point down|clump', s.m['things'][0]); src = [s.B, *[q for q in s.stood if q['role'] == 'tall']][:2]; w, h = s.size(A, 70, 84); pw, ph = s.size(puff, 76, 130)
        for i, q in enumerate(src):
            tx, ty = s.tip(q); x = clampx(tx + (.3 if i == 0 else 0) * q['w'] * .6, pw); lv = s.level(x, 50); w, h = s.size(A, min(84, max(44, .62 * (lv - HIGH))), 100); y0 = HIGH + h / 2 + 2; d = max(36, lv - 6 - h * .3 - y0); a = (.95, 1.75)[i]
            s.add(piece(A.name, x, y0, w, a - .4, [mv('size', 1, a - .4, .2), mv('y', d, a, .42, 'gallop', True), *([] if still else [mv('turn', 1.3, a, .42, 'even', True)]), mv('x', 10, a, .42, 'even', True)], (), {'size': 0}, until=a + .45),
                  piece(puff.name, clampx(x + 10, pw * 1.1), max(lv - ph * .28, HIGH + ph * .55 + 8), pw, a + .38, [mv('size', .65, a + .38, .5), mv('y', -10, a + .38, .5), mv('clear', -1, a + .68, .32, 'even')], (), {'size': .4}, until=a + 1.02))
    def falling(s, n, size, up):
        A = s.M[0]; w, h = s.size(A, size, size * 1.9)
        for i in range(n):
            a = .62 + .3 * i; x = clampx(LEFT + 60 + (RIGHT - LEFT - 120) * ((i * .618 + .13) % 1), w + 50); lv = s.level(x, 60); lo, hi = HIGH + h / 2 + 2, lv + h * .45; last = 1.75; d = hi - lo
            s.add(piece(A.name, x, hi if up else lo, w, a, [mv('size', .8, a, .25), mv('y', -d if up else d, a, last, 'even', True), *([mv('clear', -1, a + last - .3, .3, 'even')] if up else [])], [wv('x', 20, 3.1, i * 1.7), wv('turn', .1 if up else .5, 2.6, i * 2.1)], {'size': .2}, until=min(END, a + last)))
    def do_drift(s): s.falling(7, 60, False)
    def do_rise(s): s.falling(7, 60, True)
    def source(s):
        q = [q for q in s.stood if q['role'] == s.m['where']]; return q if s.m['where'] != 'big' else q[:1]
    def do_smoke(s):
        A = s.M[0]; Q = s.source()[:3]
        for j, q in enumerate(Q):
            tx, ty = s.tip(q); n = 6 if len(Q) == 1 else 4; w, h = s.size(A, 66 if len(Q) == 1 else 54, 100)
            for i in range(n):
                a = .5 + i * (.42 if len(Q) == 1 else .6) + .15 * j; x0 = clampx(tx, w); y0 = max(ty + 4, HIGH + h * .5 + 2); rise = max(0, y0 - (HIGH + h * .5)); d = min(52, RIGHT - w * .6 - x0) * (1 if len(Q) > 1 or i % 2 else -.8); d = max(d, LEFT + w * .6 - x0)
                s.add(piece(A.name, x0, y0, w, a, [mv('size', .62, a, .9), mv('x', d, a, 1.1), mv('y', -rise, a, 1.1), mv('clear', -1, a + .75, .35, 'even')], [wv('turn', .1, 3, i)], {'size': .35}, until=a + 1.1))
        s.movers = s.movers; s.fill[0:0] = []; s.back += s.movers; s.movers = []   # it rises from behind what it comes out of
        if s.m['where'] != 'big': s.fill, s.back = s.back + s.fill, []
    def do_spew(s):
        A = s.M[0]; Q = s.source(); n = 10
        for i in range(n):
            q = Q[i % len(Q)]; tx, ty = s.tip(q); w, h = s.size(A, 46, 54); a = .7 + .24 * i; way = (-1, 1)[(i // len(Q)) % 2]; d = way * (50 + 24 * (i % 4)); d = min(max(d, LEFT + w - tx), RIGHT - w - tx); hi = max(6, min(46, ty - HIGH - h * .5 - 10)); fall = s.level(tx + d) + h * .4 - ty
            s.add(piece(A.name, tx, ty, w, a, [mv('x', d, a, .85, 'even', True), mv('y', fall, a, .85, 'gallop', True), mv('y', -hi - fall * .32, a, .85, 'pulse', True), mv('turn', way * 3, a, .85, 'even', True)], (), {'turn': -.4 * way}, until=min(END, a + .85)))
    def do_leap(s):
        A, spl = s.M; w, h = s.size(A, 92, 128); pw, ph = s.size(spl, 62, 96); far = 170
        for i, x in enumerate((500, 850)):
            a = .9 + 1.05 * i; lv = s.level(x + far / 2, far); y = lv + h * .1; hi = y - (HIGH + max(h * .55, w * .34) + 6)
            s.add(piece(A.name, x, y, w, a, [mv('x', far, a, .85, 'even', True), mv('y', -hi, a, .85, 'pulse', True), mv('turn', 1.5, a, .85, 'even', True)], (), {'turn': -.75}, until=a + .85))
            for xx, aa in ((x, a), (x + far, a + .8)): s.add(piece(spl.name, xx, s.level(xx, pw) + 8, pw, aa, [mv('size', 1, aa, .14, 'back'), mv('high', -.8, aa + .2, .24, 'even')], (), {'size': 0}, isOnFoot=True, pivot=[.5, 1], until=aa + .44))
    def do_hop(s):
        sit, jump = s.M; X = [LEFT + f * 824 for f in (.16, .5, .84)]; w, h = s.size(sit, 90, 120); z = w / sit.W; a = .6
        for i, x in enumerate(X):
            f = float(s.top(x - w / 2, x + w / 2).max()) + 7; go = a + .62 if i < 2 else END
            s.add(s.up(sit, x, f, h, a, grow=.18 if i == 0 else .06, waves=[wv('high', .04, 8, 0, 'nods')], until=go))
            if i < 2: n = float(s.top(X[i + 1] - w / 2, X[i + 1] + w / 2).max()) + 7; jh = jump.H * z; y0, y1 = f - jh / 2, n - jh / 2; top = max(0, (y0 + y1) / 2 - HIGH - jh * .55); s.add(piece(jump.name, x, y0, jump.W * z, go, [mv('x', X[i + 1] - x, go, .46, 'even', True), mv('y', y1 - y0, go, .46, 'even', True), mv('y', -min(top, 46), go, .46, 'pulse', True), mv('turn', .6, go, .46, 'even', True)], (), {'turn': -.3}, until=go + .46)); a = go + .46
    def do_roll(s):
        A = s.M[0]; n = s.m['many']; w, h = s.size(A, min(98 if n == 1 else 84, .86 * s.room(800, 700)), 110)
        for i in range(n): a = .75 + .75 * i; x0, x1 = LEFT + w / 2 + 6, RIGHT - w / 2 - 10; f = max(float(s.top(x0, x1).mean()) - h * .32, HIGH + h * .5 + 12); s.add(s.cross(A, x0, x1, a, w, f, [mv('turn', (x1 - x0) / (h / 2), a, 2.5, 'even', True)], [wv('y', 20, 5.2, -5.2 * a, 'hops')], ends=a + 2.5))
    def going(s, q):  # the landmark itself goes
        p = q['piece']; x1 = RIGHT - q['w'] / 2 - 4; q['x'] = p['x'] = LEFT + q['w'] / 2 + 4; lv = max(float(s.top(LEFT + 30, RIGHT - 30).max()) + 6, 0); q['foot'] = p['y'] = max(q['foot'], lv); slow = s.k == 'tramp'
        p['moves'].append(mv('x', max(60, min(x1 - p['x'], 330)), .5, 2.9, 'even', True)); p['waves'] = [wv('y', 9, 3.6, 0, 'hops'), wv('turn', .02, 3.6, .8)] if slow else [wv('y', 4, 2.4), wv('turn', .025, 2.4, 1)]
    def small(s, n=2, high=.55):  # the fifth thing where all or the landmark moves
        A = s.M[0]; w, h = s.size(A, high * s.room(800, 600), 150); return A, w, h
    def do_ride(s):
        A = s.M[0]; n = s.m['many']; t = s.m['things'][0]
        if s.m['where'] == 'big': A, w, h = s.small(high=.6); x = min(range(940, int(RIGHT - w / 2) - 10, 10), key=lambda x: float(s.top(x - w * .4, x + w * .4).max())); f = float(s.top(x - w * .4, x + w * .4).max()) + 9; s.add(s.up(A, x, f, h, .5, waves=[wv('y', 4, 2.6, 2), wv('turn', .05, 2.6, 1)])); return
        low = re.search('mist|fog|cloud', t); V = s.room(800, 700)
        if low:
            w, h = s.size(A, .5 * V, 330)
            for i in range(n): x0, x1 = LEFT + w / 2 + 4 + i * 60, RIGHT - w / 2 - 4 - (n - 1 - i) * 60; a = .5 + .15 * i; x0, x1 = (x0, x1) if i % 2 == 0 else (x1, x0); y = s.level(800, 700) - h * (.18 if 'cloud' not in t else .55 + .2 * (i % 2)); y = max(y, HIGH + h / 2); s.add(piece(A.name, x0, y, w, a, [mv('clear', .95, a, .3, 'even'), mv('x', (x1 - x0) * .62, a, END - a, 'even', True)], [wv('y', 4, 2, i * 2)], {'clear': 0}, **({'isTurnedRound': True} if i % 2 else {})))
            return
        walks = 'walking' in t or 'trotting' in t; w, h = s.size(A, (.98 if n == 1 else .62) * V + 14, 215 if n == 1 else 150); swim = 'fish' in t
        for i in range(n):
            a = .7 + .32 * i; x0 = LEFT + w / 2 + 6; x1 = RIGHT - w / 2 - 6; f = float(s.top(x0 - w * .3, x1 + w * .3).mean()) + 12; y = f - h / 2
            if swim: y = HIGH + h / 2 + (V - h) * (.15, .75, .42)[i % 3]
            far = x1 - x0; s.add(s.cross(A, x0 + (0 if n == 1 else far * .09 * (n - 1 - i)), x0 + far * (1 if n == 1 else .95 - .2 * i), a, w, y, (), [wv('y', 5, 8, i, 'hops'), wv('turn', .025, 8, i)] if walks else [wv('y', 4, 2.8, i * 2), wv('turn', .05 if swim else .035, 2.8, i * 2 + 1)]))
    def do_run(s):
        A = s.M[0]; n = s.m['many']; slow = 'walking' in s.m['things'][0]; V = s.room(800, 700); w, h = s.size(A, {1: .95, 2: .86, 3: .74, 4: .62}[n] * V + 8, {1: 200, 2: 170, 3: 138, 4: 116}[n]); x0, x1 = LEFT + w / 2 + 6, RIGHT - w / 2 - 6; f = float(s.top(x0, x1).mean()) + 9; last = 2.7 if slow else 1.9
        for i in range(n): a = .75 + (.34 if n > 2 else .5) * i; e = min(END, a + last); far = (x1 - x0) * (e - a) / last; s.add(s.cross(A, x0, x0 + far, a, w, max(f - h / 2, HIGH + h / 2 + (4 if slow else 12)), (), [wv('y', 3, 13, i, 'hops'), wv('turn', .03, 13, i)] if slow else [wv('y', 15, 8.5, i * .9, 'hops'), wv('turn', .09, 8.5, i * .9 + 1)], ends=e, **({} if e == END else {'until': e})))
    def do_tramp(s):
        A = s.M[0]
        if s.m['where'] == 'big': return s.do_ride()
        V = s.room(800, 700); w, h = s.size(A, V + 24, 210); x0, x1 = LEFT + w / 2 + 6, RIGHT - w / 2 - 6; f = float(s.top(x0, x1).mean()) + 18; s.add(s.cross(A, x0, x1, .65, w, max(f - h / 2, HIGH + h / 2 + 10), (), [wv('y', 9, 4.4, 0, 'hops'), wv('turn', .035, 4.4, 1)]))
    def do_burn(s):
        A, B = s.M; Q = s.source()[:4]; on = s.m['where']
        if on == 'low': Q = s.low_burn()
        for j, q in enumerate(Q):
            tx, ty = s.tip(q) if on in ('big', 'tall') else (q['x'], q['foot'] - q['h'] * .84); hi = min(ty + 12 - HIGH - 2, 92); w, h = s.size(A, hi, max(92 if A.W > 1.5 * A.H else 58, q['w'] * (.95 if on == 'big' else 1.2 if on == 'tall' else .8))); h = max(h, 30); z = h / A.H; p = s.up(A, clampx(tx, h * max(A.W / A.H, B.W / B.H) * 1.12), ty + 10, h, .5 + .08 * j, waves=[wv('high', .1, 17, tx), wv('turn', .05, 7, tx)], grow=.25, starts={'high': .9}, **s.both(A, B, w, flaps=8, flap=j % 2)); p.pop('wide'); p['scale'] = round(z, 4); s.add(p)
    def low_burn(s):  # a campfire: its logs are the low piece, made larger and put in front of all
        for p in s.low: pass
        s.low = []; keep = [q for q in s.stood if q['role'] != 'low']; s.stood = keep; out = []
        for i, x in enumerate(s.places(2, 120)): out.append(s.stand('low', x, .42 + .05 * i, turned=i % 2 == 1, to=s.low, part=.72))
        return out
    def do_flag(s):
        A, B = s.M
        for j, q in enumerate(s.source()[:3]):
            tx, ty = s.tip(q); hi = ty + 9 - HIGH; w, h = s.size(A, hi, 130); z = h / A.H; x = min(tx + .3 * w, RIGHT - .8 * w); p = s.up(A, x, ty + 9, h, .5 + .05 * j, grow=.2, pivot=[.2, 1], waves=[wv('high', .05, 9, tx)], **s.both(A, B, w, flaps=6, flap=round(tx / 300, 2))); p.pop('wide'); p['scale'] = round(z, 4); s.back.append(p)
    def guest(s, what, pic, x, foot, h, w, at, d, i):
        k = s.k
        if what == 'arm':
            turned = (d < 0) != (not pic.post) if i % 2 == 0 or True else False; q = dict(x=x, foot=foot, h=h, w=w, turned=turned, pic=pic); s.fill.append(s.up(pic, x, foot, h, at, turned)); hx, hy = s.at(q, *pic.hook); T = s.M[1]; lv = s.level(hx, 50); tw, th = s.size(T, (lv - hy) * 1.25, min(w * .9, 140)); hy -= 3; z = th / T.H
            hx = min(max(hx, LEFT + tw * .5 + th * .2), RIGHT - tw * .5 - th * .2)
            s.add(piece(T.name, hx, hy + th / 2, tw, at + .2, [mv('size', 1, at + .2, .2, 'back')], [wv('turn', .2, 3.4, i * 1.4)], {'size': 0}, pivot=[.5, 0]))
        elif what == 'pair':
            B = s.M[1]; h *= min(1, (foot - HIGH) / (h * B.H / pic.H), 2 * min(x - LEFT, RIGHT - x) / (h * B.W / pic.H) if h * B.W / pic.H > w else 1); rate = {'fast': 7, 'med': 2.6, 'slow': 1.25}[s.m['rate'] or 'med']; p = s.up(pic, x, foot, h, at, **{'or': B.name, 'flaps': rate, 'flap': round(1 - at * rate + .5 * i, 2), 'scale': round(h / pic.H, 4)}); p.pop('wide'); s.add(p)
        elif what == 'open':
            B = s.M[1]; z = h / pic.H; go = 1.25; h2 = min(B.H * z, foot - HIGH); s.add(s.up(pic, x, foot, h, at, moves=[mv('turn', .025, go - .3, .14, 'pulse'), mv('turn', -.025, go - .16, .14, 'pulse')], until=go), s.up(B, clampx(x, h2 * B.W / B.H), foot, h2, go, grow=.22, starts={'size': .88}) | {}); q = s.movers[-1]; q['moves'][0]['by'] = .12
        elif what == 'wheel':
            r = h / 2; k = max(1, pic.reach); y = max(foot - r, HIGH + r + 2); s.add(piece(pic.name, x, y, w / k, at, [mv('size', 1, at, .32, 'back'), mv('turn', (1, -1)[i % 2] * 1.5 * (END - at) * min(1.6, 90 / r), at, END - at, 'even', True)], (), {'size': 0}))
        elif what == 'gun':
            p = s.up(pic, x, foot, h, at, moves=[mv('x', -14, a, .3, 'pulse') for a in (1., 2.)]); s.add(p); q = dict(x=x, foot=foot, h=h, w=w, turned=False, pic=pic); mx, my = s.at(q, *pic.muzzle); P = s.M[1]; pw, ph = s.size(P, 88, 120); my = max(my, HIGH + ph * .5 + 4)
            for a in (1., 2.): s.add(piece(P.name, min(mx + pw * .4, RIGHT - pw - 20), my, pw, a, [mv('size', .8, a, .4), mv('x', 46, a, .9), mv('clear', -1, a + .5, .4, 'even')], (), {'size': .25}, until=a + .9))
    def sails(s, q):
        A = s.M[0]; hub = s.fix.get('hub') if q['role'] == 'big' else None; cx, hy = s.at(q, *hub) if hub else (s.tip(q)[0], q['foot'] - q['h'] * .84); d = min(2 * (hy - HIGH - 1), q['w'] * 2.1, 168) / max(1, A.reach) * A.W / A.H; a = q['at'] + .25; (s.movers if q is s.B else s.fill).insert(0 if q is not s.B else len(s.movers), piece(A.name, cx, hy, d, a, [mv('size', 1, a, .25, 'back'), mv('turn', 1.7 * (END - a), a, END - a, 'even', True)], (), {'size': 0}))
    def do_bend(s):
        A, B = s.M; w, h = s.size(A, .62 * s.room(800, 700) / .68, 240)
        for i, x in enumerate(s.places(s.m['many'], w, 60)): x = clampx(x, max(w, w * B.W / A.W) + 8); f = max(s.room(x, w) + HIGH + .32 * h, float(s.top(x - w * .45, x + w * .45).max()) + 6); p = s.up(A, x, f, h, .42 + .06 * i, waves=[wv('turn', .02, 2.4, x * .011)], **s.both(A, B, w, flaps=2.4, flap=round(1.7 - i * .33, 2))); p.pop('wide'); s.add(p)
    def do_reach(s):
        A = s.M[0]; n = s.m['many']
        for i, x in enumerate(s.places(n, 90, 100)):
            V = s.room(x, 80); w, h = s.size(A, (.98 - .1 * (i % 2)) * V + 30, 130); f = s.room(x, 80) + HIGH + 26; f = max(f, h + HIGH); a = .7 + .3 * i; down = h + 20
            s.add(piece(A.name, clampx(x, w * 1.1), f, w, a, [mv('y', -down, a, .5, 'back', True), *([mv('y', down, 2.35 + .12 * i, .45, 'gallop', True)] if n > 1 and i == 1 else [])], [wv('turn', .07, 3.2, i * 2), wv('high', .03, 5, i)], {'y': down}, isOnFoot=True, pivot=[.5, 1], **({'isTurnedRound': True} if i % 2 else {})))
    def do_twinkle(s):
        A = s.M[0]; n = 8
        for i in range(n): w, h = s.size(A, 62 if i % 3 == 0 else 50, 80); x = clampx(LEFT + 824 * ((i * .618 + .1) % 1), w * 1.3); lv = s.level(x, 50); lo, hi = HIGH + h * .62, max(HIGH + h * .7, lv - h * .55); y = lo + (hi - lo) * ((i * .382 + .25) % 1); a = .5 + .14 * i; s.add(piece(A.name, x, y, w, a, [mv('size', .7, a, .25, 'back')], [wv('size', .45, 4.6, i * 1.9), wv('turn', .15, 2, i)], {'size': 0}))
    def do_flash(s):
        A = s.M[0]; X = s.places(2, 90, 60)
        for i, (x, a) in enumerate(zip((X[0], X[-1], X[0]), (.9, 1.55, 2.2))): V = s.room(x, 80); w, h = s.size(A, V + 20, 130); s.add(piece(A.name, clampx(x, w), HIGH + h / 2, w, a, [mv('clear', -1, a + .26, .22, 'even')], [wv('size', .05, 50)], until=a + .48, **({'isTurnedRound': True} if i % 2 else {})))
    def do_bounce(s):
        A = s.M[0]
        for i, x in enumerate(s.places(s.m['many'], 110, 90)): V = s.room(x, 90); w, h = s.size(A, .7 * V, 125); f = float(s.top(x - w * .4, x + w * .4).max()) + 9; s.add(s.up(A, x, f, h, .5 + .12 * i, waves=[wv('y', min(30, V - h * .9), 5.4, i * 1.1, 'hops'), wv('high', .12, 10.8, i * 2.2)]))
    def do_volley(s):
        A = s.M[0]; w, h = s.size(A, 52, 128)
        for i in range(6): a = .75 + .33 * i; x0 = LEFT + w * .6 + 20 * (i % 3); x1 = RIGHT - w * .6 - 50 * (i % 2); lv = s.level(800, 700); y = lv - 4; hi = y - HIGH - w * .36; s.add(piece(A.name, x0, y, w, a, [mv('x', x1 - x0, a, .95, 'even', True), mv('y', -hi * (1 - .12 * (i % 3)), a, .95, 'pulse', True), mv('turn', .8, a, .95, 'even', True)], (), {'turn': -.4}, until=a + .95))
    def do_float(s):
        A, w, h = s.small(high=.62)
        for i, x in enumerate(s.places(2, w, 130)): y = HIGH + h / 2 + 10; s.add(piece(A.name, x, y, w * (1, .8)[i], .5 + .1 * i, [mv('size', 1, .5 + .1 * i, .25, 'back')], [wv('y', 9, 2.4, i * 2 + 1), wv('turn', .07, 1.9, i)], {'size': 0}, **({'isTurnedRound': True} if i else {})))
    def do_bob(s): A, w, h = s.small(high=.66); x = s.places(1, w, 150)[0]; x = min(x, RIGHT - w / 2 - 110); f = float(s.top(x - w / 2, x + w / 2 + 110).max()) + 8; s.add(s.up(A, x, f, h, .5, waves=[wv('y', 5, 3, 1), wv('turn', .07, 3, 2)], moves=[mv('x', 110, .6, 2.8, 'even', True)]))
    def do_breathe(s):
        q = s.B; q['piece'].setdefault('waves', []).append(wv('high', .06, 2.6, -1.5)); A = s.M[0]; w, h = s.size(A, 54, 70); tx, ty = s.tip(q)
        for i, d in enumerate((-.12, .1)): s.add(s.up(A, tx + d * q['w'], ty + 12 + 6 * i, h * (1, .8)[i], .45 + .1 * i, waves=[wv('y', -.06 * q['h'] * .9, 2.6, -1.5), wv('turn', .06, 2.6, i)]))
    def do_beam(s):
        A = s.M[0]; q = s.B; cx, _ = s.tip(q); y = q['foot'] - q['h'] * .88; P = []
        for side in (1, -1): far = (RIGHT - cx if side > 0 else cx - LEFT) - 8; w, h = s.size(A, 86, min(far, 420)); P.append(piece(A.name, cx + w / 2, y, w, .55, [mv('clear', .5, .55, .2, 'even')], [wv('turn', min(.09, max(.02, (y - HIGH - h / 2 + 4) / w)), 2.6, 0 if side > 0 else 2), wv('clear', .5, 2.6, 0 if side > 0 else 3.14)], {'clear': 0}, pivot=[0, .5], **({'isTurnedRound': True} if side < 0 else {})))
        s.movers = []; s.fill += P
    def do_shine(s): A = s.M[0]; q = s.B; cx, ty = s.tip(q); lv = s.level(cx, 100); w, h = s.size(A, 2 * (lv - HIGH), 420); y = lv - 4 if A.W < 1.5 * A.H else HIGH + h / 2; s.back.insert(0, piece(A.name, clampx(cx, w), y, w, .35, [mv('size', .92, .35, .35)], [wv('size', .07, 3.4), wv('turn', .05, 1.9)], {'size': 0}))
    def do_blow(s):
        A = s.M[0]; w, h = s.size(A, 62, 210)
        for i in range(6): a = .6 + .36 * i; x = LEFT + w / 2 + 8 + (RIGHT - LEFT - w - 190) * ((i * .618 + .05) % 1); lv = s.level(x, w); y = max(HIGH + h / 2, lv - h * (.3 + .35 * (i % 3))); s.add(piece(A.name, x, y, w, a, [mv('clear', .95, a, .25, 'even'), mv('x', 170, a, .95, 'even', True), mv('y', -min(12, y - HIGH - h / 2), a, .95, 'even', True), mv('clear', -.95, a + .6, .35, 'even')], (), {'clear': 0}, until=a + .95))
SOUND_WITH = {'fly': .8, 'soar': .9, 'drop': .95, 'leap': .9, 'run': .75, 'blast': 1., 'flash': .9, 'open': 1.2, 'swing': .4, 'flap': .4, 'hop': .7, 'ride': .7, 'roll': .75, 'tramp': .7}
# Recordings of one thing that sounds: they come with what moves. All others lie under it from the beginning.
ONCE = set('wings parrot crows gulls owl songbirds pigeons monkeys dragon huge-beast big-cat-or-bear-growling dogs pigs horses camels elephants wolves deer-or-elk sheep-and-goats fish-splashing bird-of-prey thunder-far-off cannon-far-off gavel gong church-bell small-bell pebbles-or-dust-trickling door-or-gate-swinging stone-grinding coins drums things-swinging-or-knocking-together jaws-or-shears-snapping heavy-stone-footsteps hammer-on-metal hollow-wood-knocking ice-cracking snow-sliding tavern-crowd branches-creaking bones-clacking cart-wheels shutters-banging'.split())
def count(row):
    from table import MOVES; return MOVES[row['movement']['kind']][1]
ROLE = {1: 'big', 2: 'tall', 3: 'mid', 4: 'low'}; _mask = {}
def seen(row, kind, pics, now=2.1, Z=.25, hangs=False):
    """What one sees of it behind the plate and in front of each other: for each role its best piece (share of it, height and area on the page), how much of the band is covered, left against right."""
    import check_rows as C; X0, Y0 = 380, 90; W, H = int((1220 - X0) * Z), int(210 * Z); lab = np.zeros((H, W), int); yy = np.arange(H)[:, None] / Z + Y0; open_ = (yy < tops(kind)[X0:X0 + int(W / Z):int(1 / Z)][None, :W]) & (yy > 103); whole = {}
    for i, p in enumerate(row['pieces'], 1):
        q = C.place(p, now, lambda n: (pics[n].W, pics[n].H))
        if not q or q[6] < .4: continue
        n, x, y, w, h, t, _ = q; w, h = max(1, round(w * Z)), max(1, round(h * Z)); k = (n, w, h, bool(p.get('isTurnedRound')))
        if k not in _mask: m = np.asarray(Image.fromarray(pics[n].a).resize((w, h))); _mask[k] = m[:, ::-1] if k[3] else m
        m = _mask[k]; x0, y0 = round((x - X0) * Z - w / 2), round((y - Y0) * Z - h / 2); whole[i] = (m.sum(), n); a, b, c, d = max(0, -x0), min(w, W - x0), max(0, -y0), min(h, H - y0)
        if b > a and d > c: lab[y0 + c:y0 + d, x0 + a:x0 + b][m[c:d, a:b]] = i
    lab[~open_] = 0; out = {r: (0, 0, 0) for r in (*ROLE.values(), 'moves')}
    for i, (n, name) in whole.items():
        r = ROLE.get(int(name.rsplit('-', 1)[1]), 'moves'); r = None if hangs and name.endswith('-5') else r; m = lab == i; v = int(m.sum())
        if r and v: got = (round(float(v / n), 2), round(m.any(1).sum() / Z), round(v / Z ** 2)); out[r] = max(out[r], got, key=lambda g: g[2])
    on = lab > 0; half = W // 2; L, Rr = on[:, :half].sum() / max(1, open_[:, :half].sum()), on[:, half:].sum() / max(1, open_[:, half:].sum()); return out, float(on.sum() / open_.sum()), float(abs(L - Rr))
NEED = {'big': (.5, 84, 9000), 'tall': (.42, 74, 3600), 'mid': (.4, 56, 3600), 'low': (.42, 40, 3000), 'moves': (.5, 64, 3000)}
def score(row, kind, pics, turn, plan, hangs):
    roles, cover, lean = seen(row, kind, pics, hangs=hangs); s = 0
    for r, (a, b, c) in NEED.items(): g = roles[r]; w = 2 if r == 'big' else 1; s += w * (min(1.1, g[0] / a) + min(1.15, g[1] / b) + min(1.15, g[2] / c))
    return s + 1.2 * min(cover, .62) - .8 * lean + (.35 if [(.5,), (.24, .33), (.67, .76)][turn % 3].count(plan['big']) else 0) + (.4 if plan.get('guests', 1) > 1 else 0)
def build(row, get=None, fix=None, turn=0, search=True):
    """Tries the layouts (where the landmark stands, which neighbour comes first, where the low piece lies, how deep the landmark stands) and takes the one in which each piece is seen best."""
    store = {}; get0 = get or real(row['id']); get = lambda n: store[n] if n in store else store.setdefault(n, get0(n))
    if not search: return Scene(row, get, fix, turn).build()
    pics = {}; [pics.setdefault(get(n).name, get(n)) for n in range(1, 5 + count(row))]; best = None; goes = row['movement']['where'] == 'big' and row['movement']['kind'] in ('ride', 'tramp'); _mask.clear()
    if row['kind'] == 'crypt' and not goes:
        # Its plate is the tallest: the landmark may stand deeper behind it and reach right up to the limit, where the plate's edge lets the most of it be seen, turned or not.
        for big in (0, .08, .14, .2, .26, .32, .68, .74, .8, .86, .92, 1):
            for turned in (0, 1):
                for show in (.62, .52, .44, .38):
                    plan = dict(big=big, turned=turned, show=show, deep=1); r = Scene(row, get, fix, turn, plan).build(); got, _, _ = seen(r, row['kind'], pics); g = got['big']; v = score(r, row['kind'], pics, turn, plan, row['movement']['kind'] == 'swing') + 2.2 * min(1.6, g[2] / 9000) + (-3 if g[0] < .4 else 0)
                    if best is None or v > best[0] + 1e-9: best = v, r, plan
        row['plan'] = best[2]; return best[1]
    for big in ([.5] if goes else [.5, .24, .33, .67, .76]):
        for swap in (0, 1):
            for low, guests in [(a, b) for a in (0, 1) for b in ((9, 1) if row['movement']['kind'] in ('swing', 'flap') and row['movement']['many'] != 1 or row['movement']['kind'] == 'swing' else (9,))]:
                for show in (.62, .54):
                    plan = dict(big=big, swap=swap, low=low, show=show, guests=guests); r = Scene(row, get, fix, turn, plan).build(); v = score(r, row['kind'], pics, turn, plan, row['movement']['kind'] == 'swing')
                    if best is None or v > best[0] + 1e-9: best = v, r, plan
    return best[1]
