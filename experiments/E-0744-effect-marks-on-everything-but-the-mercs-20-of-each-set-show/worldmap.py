"""The world map's effects (v6-todo B33). The 225 drawn landmarks have a text each (docs/design/world-map.json): the text says what would be seen moving from high above, one look at the enlarged landmark says where; what no text names (rivers' falls, lava, smoke between the places) comes from a sweep over 60 pieces; verify.py's close-up look throws out what is wrong.
  python3 -B worldmap.py words|look|sweep|join      -> raw/map.json: effects in 0..1 of the whole picture"""
import sys; from mark import *; import verify
M = json.load(open(W + 'docs/design/world-map.json')); PIC = W + 'docs/img/concept-art/world/world-map-full.webp'; FAR = 'flame smoke steam embers lava glow flow ripples spray lightning snow petals birds mist poison magic stars bubbles sand'.split(); FL = '\n'.join(f"- {k}: {K[k]['hint']}" for k in FAR); L = [p for p in M['places'] if p['landmark']]
P1 = """Landmarks on a painted fantasy world map, seen from high above, each about as big as a thumbnail. The game lays small moving effects over the map so that it lives. For each landmark name what would be SEEN moving or shining from so far away, and only when the text says it or plainly means it: smoke of a volcano or a forge town, a fire, lit lanterns, a waterfall, steam of hot springs, surf at a rock, birds, falling petals, something that glows by magic. At most 2. Most have none: people, animals, treasure, flags and what happens inside a house do not count.
The words:
{l}

{t}

Answer with only JSON, every number: {{"1": [{{"kind": "smoke", "on": "volcano's top"}}], "2": [], ...}}"""
def words1():
    G = [L[i:i + 15] for i in range(0, len(L), 15)]
    def one(g):
        t = '\n'.join(f"{n}. {p['name']}: {p['text']}" for n, p in enumerate(g, 1))
        for _ in range(3):
            try: r = js(call([], P1.format(l=FL, t=t), {})); assert all(str(n) in r for n in range(1, len(g) + 1)); return r
            except Exception as e: err = e
        raise err
    with X(5) as ex: R = list(ex.map(lambda z: keep(f'mw-{z[0]}', lambda: one(z[1])), enumerate(G)))
    return {p['id']: [q for q in r[str(n)] if q.get('kind') in FAR] for g, r in zip(G, R) for n, p in enumerate(g, 1)}
def piece(b, i): p = f'{H}/raw/a/map-{i}.png'; Image.open(PIC).convert('RGB').crop(b).save(p); return p
def rebox(E, b): return [dict(e, x=round((b[0] + e['x'] * (b[2] - b[0])) / 4000, 5), y=round((b[1] + e['y'] * (b[3] - b[1])) / 2250, 5), w=round(e['w'] * (b[2] - b[0]) / 4000, 5), h=round(e['h'] * (b[3] - b[1]) / 2250, 5), **({'start': [round((b[0] + e['start'][0] * (b[2] - b[0])) / 4000, 5), round((b[1] + e['start'][1] * (b[3] - b[1])) / 2250, 5)]} if e.get('start') else {})) for e in E]
def bounds(p):
    v = [float(z) for z in re.findall(r'-?\d+\.?\d*', p['outline'])]; x, y = v[::2], v[1::2]; a, b, c, d = (2.5 * z for z in (min(x), min(y), max(x), max(y))); r = max(c - a, d - b, 150) / 2 + 25; cx, cy = (a + c) / 2, (b + d) / 2; cx, cy = min(4000 - r, max(r, cx)), min(2250 - r, max(r, cy)); return tuple(round(z) for z in (cx - r, cy - r, cx + r, cy + r))
def seen(o, b): r = check(o, keep('ml-' + o['id'], lambda: ask('back', o))); return [dict(e, place=o['place']) for e in rebox([e for e in r['effects'] if e['kind'] in FAR], b)]
def looks():
    T = words1(); J = [p for p in L if T[p['id']]]; print(len(J), 'of', len(L), 'have something')
    def one(p): b = bounds(p); o = dict(id=f"p{p['id']}", place=p['id'], name=p['name'], text=p['text'], pic=piece(b, f"p{p['id']}"), told={'effects': T[p['id']]}); k = {q['kind'] for q in T[p['id']]}; return [e for e in seen(o, b) if e['kind'] in k or e['kind'] in ('flame', 'lava', 'smoke', 'flow')]
    with X(5) as ex: return sum(ex.map(one, J), [])
def sweep():
    B = [(x, y, x + 440, y + 440) for y in range(0, 2250 - 100, 400) for x in range(0, 4000 - 100, 400)]; B = [(min(a, 3560), min(b, 1810), min(a, 3560) + 440, min(b, 1810) + 440) for a, b, _, _ in B]
    def one(b): o = dict(id=f's{b[0]}-{b[1]}', place=None, name='a piece of the world map, seen from high above', text='Mountains, rivers, coast, towns. Look for: falls, lava, smoke, fires, lit windows and lanterns, things that glow, surf.', pic=piece(b, f's{b[0]}-{b[1]}'), told={'effects': []}); return [e for e in seen(o, b) if e['kind'] in ('flow', 'lava', 'smoke', 'flame', 'glow', 'steam', 'spray')]
    with X(5) as ex: return sum(ex.map(one, B), [])
if __name__ == '__main__':
    a = sys.argv[1]
    if a == 'words': T = words1(); import collections; print(sum(map(bool, T.values())), collections.Counter(q['kind'] for v in T.values() for q in v)); [print(p['short'], [(q['kind'], q['on']) for q in T[p['id']]]) for p in L[::9]]
    if a in ('look', 'sweep'): r = (looks if a == 'look' else sweep)(); json.dump(r, open(f'{H}/raw/map-{a}.json', 'w')); import collections; print(len(r), collections.Counter(e['kind'] for e in r))
    if a == 'join':
        E = json.load(open(H + '/raw/map-look.json')); near = lambda e, z: abs(e['x'] - z['x']) < max(.006, (e['w'] + z['w']) * .35) and abs(e['y'] - z['y']) < max(.01, (e['h'] + z['h']) * .35); same = lambda a, b: a == b or {a, b} <= {'flow', 'spray', 'ripples'} or {a, b} <= {'smoke', 'steam'} or {a, b} <= {'flame', 'glow', 'lava', 'embers'}
        O = []
        for e in E + json.load(open(H + '/raw/map-sweep.json')):
            if not any(same(e['kind'], z['kind']) and near(e, z) for z in O): O.append(e)
        o = dict(id='worldmap', name='map', pic=PIC); im = Image.open(PIC).convert('RGBA'); verify.scene = lambda *_: im
        def tile(o, s, e, n, _t=verify.tile): b = 200; x, y = round(min(3800, max(200, e['x'] * 4000))), round(min(2050, max(200, e['y'] * 2250))); c = im.crop((x - b, y - b, x + b, y + b)); return _t({'c': c}, s, dict(e, x=(e['x'] * 4000 - x + b) / 400, y=(e['y'] * 2250 - y + b) / 400, w=e['w'] * 10, h=e['h'] * 2250 / 400), n)
        verify.scene = lambda o, s: o['c']; T0 = tile; G = [O[i:i + 12] for i in range(0, len(O), 12)]; tl = verify.tile; verify.tile = T0
        with X(5) as ex: V = sum(ex.map(verify.sheet, [(f'map{i}', [(o, 'pic', e) for e in g]) for i, g in enumerate(G)]), [])
        [e.update(seen=v) for e, v in zip(O, V)]; import collections; print(len(O), collections.Counter(V)); print('out', collections.Counter(e['kind'] for e in O if e['seen'] == 'no')); json.dump([e for e in O if e['seen'] != 'no'], open(H + '/raw/map.json', 'w'), indent=1, ensure_ascii=False); print(collections.Counter(e['kind'] for e in O if e['seen'] != 'no'))
