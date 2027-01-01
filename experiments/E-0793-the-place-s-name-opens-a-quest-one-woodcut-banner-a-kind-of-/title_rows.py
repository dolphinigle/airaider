"""E-0793: the rows of the moving titles for the game (assets v6/quest-ui/titles.json), in the form of v6/apps/game/Playback/Titles/TitleRow.cs.
title_rows.py          -> airaider-data/place-banners/rows.js, which play.html there plays (#key)
title_rows.py file KEY.. -> puts those rows (KEY or KEY*) with their pictures and sounds into the assets repo; rows of others stay as they are, letter by letter."""
import json, math, os, re, shutil, sys, fnmatch
from PIL import Image
D = '/mnt/work/airaider/airaider-data/'; FIVE, PLACE = D + 'quest-banners-page/five/', D + 'place-banners/'; GAME = '/mnt/work/airaider/assets/v6/quest-ui/'
COUNTRIES = 'catfolk-bazaar dragon-throne eastern-empire elven-woods northern-jarldom orc-horde southern-isles western-kingdom wolfkin-tribes'.split()
path = lambda n, e='.webp': next(p for p in (PLACE + n + e, FIVE + n + e) if os.path.exists(p)); _s = {}
def size(n): return _s.setdefault(n, Image.open(path(n)).size)
def clean(v): return round(v, 3) if isinstance(v, float) else {k: clean(x) for k, x in v.items()} if isinstance(v, dict) else [clean(x) for x in v] if isinstance(v, list) else v
def mv(what, by, at, lasts, how=None, stepped=False): return {'what': what, 'by': by, 'at': at, 'lasts': lasts, **({'how': how} if how else {}), **({'isStepped': True} if stepped else {})}
def wv(what, by, speed, phase=0, beat=None, **k): return {'what': what, 'by': by, 'speed': speed, 'phase': phase, **({'beat': beat} if beat else {}), **k}
def piece(n, x, y, wide, at, moves=(), waves=(), starts=None, **k):
    return {'picture': n, 'x': x, 'y': y, 'wide': wide, **k, 'from': at, **({'starts': starts} if starts else {}), **({'moves': list(moves)} if moves else {}), **({'waves': list(waves)} if waves else {})}
# It stands: feet at x, foot, so high. grow: it grows out of its foot; rise: it comes up from behind the strip.
def up(n, x, foot, h, at, grow=None, rise=None, how='back', moves=(), waves=(), starts=None, **k):
    w, H = size(n); s = dict(starts or {}); m = list(moves)
    if grow: s['size'] = 0; m.insert(0, mv('size', 1, at, grow, how))
    if rise: s['y'] = 120; m.insert(0, mv('y', -120, at, rise, how))
    return piece(n, x, foot, h * w / H, at, m, waves, s, isOnFoot=True, **{'pivot': [.5, 1], **k})
def row(pieces, sounds, y=285, wide=770, steps=12): return clean({**({'steps': steps} if steps != 12 else {}), 'lasts': 3.4, 'fades': 2.85, 'strip': {'y': y, 'wide': wide}, 'sounds': [{'sound': s, 'at': a, **({'loud': l} if l != 1 else {})} for s, a, l in sounds], 'pieces': pieces})
PAPER = ('paper', .03, .5); TAU = 2 * math.pi; END = 3.4

def danger():
    p = [up('danger-4', x - 44, 170, 58, b, grow=.87, how='out', moves=[mv('x', -22, b, 2.6, 'even', True), mv('y', -8, b, 2.6, 'even', True)], waves=[wv('turn', .06, 2, b * 9)]) for b, x in ((.3, 372), (.75, 430))]
    p.append(up('danger-1', 392, 240, 118, .15, grow=.28))
    p += [up('danger-2', x, foot, h, .38 + k * .06, grow=.2, how='out', starts={'high': .86}, waves=[wv('high', .14, 25.3, k * 1.9), wv('turn', .07, 18.7, k)], **{'or': 'danger-3', 'flaps': 11, 'flap': k}) for x, foot, h, k in ((346, 164, 42, 0), (380, 153, 48, 1), (418, 158, 46, 2), (456, 172, 38, 3))]
    p += [up(n, 500, 248, h, b, grow=.18, how='out', starts={'turn': .05}, moves=[mv('x', 232 * (END - b), b, END - b, 'even', True)], waves=[wv('y', 11, 8.5, b * 9, 'hops'), wv('turn', .05, 8.5, b * 9)]) for n, b, h in (('danger-6', .4, 138), ('danger-5', .78, 132), ('danger-7', 1.16, 128))]
    return row(p, [PAPER, ('f-fire', .1, .9), ('f-bell', .55, .5)], steps=11)
def good():
    p = [up(n, x, 290, h, b, rise=.28, waves=[wv('x', 7, 3.1, x / 2), wv('y', 11, 6.2, x, 'hops', **{'from': b + .28}), wv('turn', .07, 3.1, x / 2)]) for n, x, b, h in (('good-5', 655, .42, 172), ('good-7', 985, .5, 170), ('good-4', 820, .34, 174), ('good-6', 1140, .6, 172))]
    for n, b, x, far, h in (('good-2', .95, 370, -80, 62), ('good-3', 1.05, 420, 84, 50), ('good-3', 1.35, 340, -60, 48), ('good-2', 1.75, 335, -64, 58), ('good-3', 2.05, 390, 46, 50)):
        w, H = size(n); p.append(piece(n, x, 182, h * w / H, b, [mv('x', far * 1.4, b, 1, 'even', True), mv('y', 55, b, 1, 'even', True), mv('y', -38, b, 1, 'pulse', True), mv('turn', math.copysign(4, far), b, 1, 'even', True), mv('clear', -1, b + .8, .2, 'even')], until=b + 1))
    p += [up('good-2', x, 254, h, b, grow=.25, waves=[wv('turn', .03, 3, x)]) for x, b, h in ((1238, .7, 112), (1302, .85, 92))]
    p.append(up('good-1', 380, 254, 136, .1, starts={'x': -570, 'turn': -.02}, moves=[mv('x', 570, .1, 1.05, 'out', True), mv('turn', .02, 1.1, .25, 'back')], waves=[wv('y', 5, 13, 0, 'hops', until=.83), wv('turn', .02, 13, until=.83)]))
    return row(p, [PAPER, ('f-merry', .05, .8), ('f-cheer', .55, .7)], wide=750)
def rise():
    p = []
    for k, (n, x, h) in enumerate((('rise-5', 485, 168), ('rise-4', 605, 174), ('rise-7', 735, 166), ('rise-6', 860, 170), ('rise-3', 985, 172), ('rise-5', 1110, 166))):
        a = .14 + k * .05; p.append(up(n, x + (a - 1.4) * 26, 292, h, a, rise=.26, moves=[mv('x', 26 * (END - a), a, END - a, 'even')], waves=[wv('y', 9, TAU, k * .9, 'hops'), wv('turn', .05, TAU, k * .9)]))
    for x, way, late in ((338, 1, 0), (1262, -1, .25)):
        a, first = .3 + late * .4, .5 + late; turned = {'isTurnedRound': True} if way < 0 else {}
        p.append(up('rise-1', x, 252, 134, a, grow=.25, moves=[mv('high', -.08, first + i * .5, .2, 'pulse') for i in range(5)], **turned))
        p.append(piece('rise-2', x + way * 46, 194, 68, a, [mv('size', 1, a, .25, 'back')], [wv('x', -16 * way, TAU, -first * TAU, 'hops'), wv('y', 22, TAU, -first * TAU, 'hops'), wv('turn', -.6 * way, TAU, -first * TAU, 'hops')], {'size': 0, 'turn': -.25 * way}, pivot=[.9, .9], **turned))
    return row(p, [PAPER] + [('f-drum', .5 + i * .5, 1) for i in range(5)] + [('f-drum', .75 + i * .5, .5) for i in range(4)] + [('f-drums-far', .35, .55)])
def bounty():
    X, H = 500, (.56, .86, 1.16); p = [up('bounty-1', X, 252, 138, .15, grow=.25, moves=[mv('turn', .012, h, .16, 'pulse') for h in H])]
    p.append(piece('bounty-2', X, 194, 70, .28, [mv('size', -.2, .28, .2), mv('clear', 1, .28, .2), mv('y', 30, .28, .2)] + [mv('turn', -.017, h, .05) for h in H], [wv('turn', .07, 9, until=.56), wv('turn', .05, 9, **{'from': .56}, until=.86), wv('turn', .025, 9, **{'from': .86}, until=1.16)], {'size': 1.2, 'clear': 0, 'y': -30, 'turn': .051}, pivot=[.5, .06]))
    p.append(piece('bounty-4', X + 1, 137, 8, .4, [m for h in H for m in (mv('y', 3, h, .03), mv('high', -.24, h, .03))], pivot=[.5, 1]))
    p.append(piece('bounty-3', X + 34, 179, 86, .36, [mv('x', -220, .36, .14)] + [m for h in H for m in (mv('turn', -.5, h - .07, .07, 'even'), mv('turn', .5, h, .1, 'even'))] + [mv('x', 300, 1.27, .25, 'even'), mv('clear', -1, 1.27, .25, 'even')], (), {'x': 220, 'turn': .5}, pivot=[.95, .85], until=1.53))
    for n, x, hi, b, h in (('bounty-6', -78, 92, 0, 40), ('bounty-7', 72, 104, .03, 36), ('bounty-6', -34, 126, .05, 32), ('bounty-7', 112, 70, .02, 34), ('bounty-7', -118, 62, .06, 32)):
        a = 1.6 + b; p.append(piece(n, 1095 + x * .35, 208, h, a, [mv('x', x * .9, a, .85, 'even', True), mv('y', -hi * .675, a, .85, 'pulse', True), mv('turn', math.copysign(5, x), a, .85, 'even', True), mv('clear', -1, a + .7, .15, 'even')], until=a + .85))
    p.append(up('bounty-5', 1095, 262, 148, 1.36, starts={'y': -40, 'clear': 0}, moves=[mv('y', 40, 1.36, .24, 'gallop'), mv('clear', 1, 1.36, .1, 'even'), mv('y', -9, 1.6, .13, 'pulse'), mv('y', -5, 1.73, .13, 'pulse'), mv('high', -.12, 1.6, .2, 'pulse')], waves=[wv('turn', .025, 40, **{'from': 1.6}, until=1.85)]))
    return row(p, [PAPER, ('f-nail', .56, .8), ('f-nail', .86, .9), ('f-nail', 1.16, 1), ('f-purse', 1.6, 1), ('f-coins', 1.68, 1)], wide=750, steps=15)
def faction(country=None):
    p = []; z = 176 / 500
    if country: p.append(piece('banner-' + country, 800, 210, 200 * 547 / 820, .2, [mv('y', -70, .2, .35, 'back')], [wv('turn', .035, 2.6)], {'y': 70}, pivot=[.5, 0]))
    for still, loud, x, way, b in (('faction-1', 'faction-2', 570, 1, .35), ('faction-4', 'faction-5', 1030, -1, .45)):
        W, w = size(still), size(loud); sway = [wv('turn', .012, 2, x)]
        p += [up(still, x, 290, W[1] * z, b, rise=.28, waves=sway, until=.62 if b + .28 < .7 else .73), up(still, x, 290, W[1] * z, 2.45, waves=sway)]
        p.append(up(loud, x + way * (w[0] - W[0]) * z / 2, 290, w[1] * z, .62 if b + .28 < .7 else .73, until=2.45, pivot=[.3 if way > 0 else .7, 1], moves=[mv('turn', -.03 * way, .85, .05), mv('turn', .03 * way, 1.3, .05), mv('turn', -.03 * way, 1.45, .05), mv('turn', .03 * way, 2.35, .05)], waves=sway + [wv('turn', .008, 30, **{'from': .85}, until=1.3), wv('turn', .008, 30, **{'from': 1.45}, until=2.35)]))
    return row(p, [PAPER, ('f-horn', .85, .9), ('f-horn-2', 1.45, .9)], wide=750)
ROWS = {'land-in-danger': danger(), 'land-s-good-week': good(), 'enemy-on-the-rise': rise(), 'bounty-on-an-enemy': bounty(), 'faction-s-region': faction(), **{f'faction-s-region/{c}': faction(c) for c in COUNTRIES}}
try: from place_rows import PLACES; ROWS.update(PLACES())
except ImportError: pass
pics = lambda r: {p[k] for p in r['pieces'] for k in ('picture', 'or') if k in p}

def text(key, r):
    j = lambda v: json.dumps(v, ensure_ascii=False); L = [f'    {j(k)}: {j(v)}' for k, v in r.items() if k != 'pieces']
    return f'  {j(key)}: {{\n' + ',\n'.join(L + ['    "pieces": [\n' + ',\n'.join('      ' + j(p) for p in r['pieces']) + '\n    ]']) + '\n  }'
if __name__ == '__main__':
    if sys.argv[1:2] == ['file']:
        want = [k for k in ROWS if any(fnmatch.fnmatch(k, a) for a in sys.argv[2:])]; assert want; t = open(GAME + 'titles.json').read(); blocks = re.findall(r'^  "[^"]+": \{(?:[^\n]+\}|\n.*?^  \})(?=,?\n)', t, re.S | re.M)
        assert '{\n' + ',\n'.join(blocks) + '\n}\n' == t.rstrip('\n') + '\n', 'the file has another form'; by = {re.match(r'  "([^"]+)"', b)[1]: b for b in blocks}
        for k in want:
            by[k] = text(k, ROWS[k])
            for n in pics(ROWS[k]) | ({'emblem-' + k.split('/')[1]} if k.startswith('faction-s-region/') else set()): shutil.copyfile(path(n), f'{GAME}titles/{n}.webp')
            for s in {s['sound'] for s in ROWS[k]['sounds']} - {'paper'}: shutil.copyfile(path(s, '.ogg'), f'{GAME}titles/sound/{s}.ogg')
        out = '{\n' + ',\n'.join(by.values()) + '\n}\n'; json.loads(out); open(GAME + 'titles.json', 'w').write(out); print('filed', want)
    else: open(PLACE + 'rows.js', 'w').write('window.ROWS=' + json.dumps(ROWS) + '\n'); print(len(ROWS), 'rows', {k: len(r['pieces']) for k, r in ROWS.items()})
