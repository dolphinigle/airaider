"""What lives in the 14 painted lands (v6-todo B33, docs/design/land-and-sky.md "Polish for v6"): each layer of each land (summer, and the deep ground) looked at in pieces, then verify.py's strict second look.
  python3 -B lands.py    -> raw/lands.json: {land: {layer: [effects, 0..1 of that layer's picture]}}; answers kept in raw/a, goes on after a stop
Water is not asked: water.webp of each land says where it glints. The Volcanic land's glow has its own pictures."""
from mark import *; import verify, collections; LD = '/mnt/work/airaider/assets/v6/land/'; J = json.load(open(LD + 'lands.json'))['lands']; KK = 'flow spray lava flame smoke steam embers glow bubbles fireflies spores mist wisps petals magic drips'.split(); T = 1150; Image.MAX_IMAGE_PIXELS = None; PICS = {}
def tiles(land, lay, p):
    im = PICS[p] = Image.open(LD + p).convert('RGBA'); a = np.asarray(im)[..., 3]; w, h = im.size
    for y in sorted({min(y, max(0, h - T)) for y in range(0, h, 1050)}):
        for x in sorted({min(x, w - T) for x in range(0, w, 1050)}):
            if (a[y:y + T, x:x + T] > 100).mean() > .06: yield land, lay, p, (x, y, x + T, min(h, y + T))
def one(j):
    land, lay, p, b = j; im = PICS[p]; w, h = im.size; i = f"{land}-{lay}-{b[0]}-{b[1]}"; f = f'{H}/raw/a/land-{i}.png'
    if not os.path.exists(f'{H}/raw/a/l-land-{i}.json'): im.crop(b).save(f)
    c = im.crop(b); o = dict(id='land-' + i, name=f'a piece of the {land} country, painted scenery behind a fort' if lay != 'deep' else f'a piece of the cut earth deep under the {land} country', text='Look for: a waterfall or fast stream, surf, lava, fire, smoke, steam, lit windows or lamps, glowing crystals, mushrooms or runes, bubbling mud, dripping water, blossom that sheds petals. Most pieces have nothing: then an empty list. Still water, clouds, grass and trees do not count.', pic=f, told={'effects': []})
    def go(): r = ask('back', o); assert not r.get('failed'); return r
    r = keep('l-' + o['id'], go); os.path.exists(f) or c.save(f); E = check(o, r)['effects']; os.remove(f); g = lambda e: dict(e, x=round((b[0] + e['x'] * c.width) / w, 5), y=round((b[1] + e['y'] * c.height) / h, 5), w=round(e['w'] * c.width / w, 5), h=round(e['h'] * c.height / h, 5), land=land, lay=lay, pic=p, **({'start': [round((b[0] + e['start'][0] * c.width) / w, 5), round((b[1] + e['start'][1] * c.height) / h, 5)]} if e.get('start') else {}))
    return [g(e) for e in E if e['kind'] in KK]
A = [t for land, v in J.items() for lay, p in [*((k, q) for k, q in v['seasons']['summer'].items() if isinstance(q, str)), ('deep', v['deep']['summer'])] if isinstance(p, str) and os.path.exists(LD + p) and 'water' not in lay for t in tiles(land, lay, p)]; print(len(A), 'pieces', flush=True)
with X(int(os.environ.get('SLOTS', '4'))) as ex: R = sum(ex.map(one, A), [])
O = []
for e in R:
    if not any(z['pic'] == e['pic'] and z['kind'] == e['kind'] and abs(e['x'] - z['x']) < max(.008, (e['w'] + z['w']) * .35) and abs(e['y'] - z['y']) < max(.015, (e['h'] + z['h']) * .35) for z in O): O.append(e)
def close(e):
    im = PICS[e['pic']]; w, h = im.size; b = max(220, e['w'] * w * .8, e['h'] * h * .8); x, y = e['x'] * w, e['y'] * h; return {'c': im.crop(tuple(map(round, (x - b, y - b, x + b, y + b))))}, 'pic', dict(e, x=.5, y=.5, w=e['w'] * w / 2 / b, h=e['h'] * h / 2 / b)
verify.scene = lambda o, s: o['c']; G = [O[i:i + 12] for i in range(0, len(O), 12)]
with X(4) as ex: V = sum(ex.map(verify.sheet, [(f'land{i}', [close(e) for e in g]) for i, g in enumerate(G)]), [])
D2 = collections.defaultdict(lambda: collections.defaultdict(list)); [D2[e['land']][e['lay']].append(dict({k: v2 for k, v2 in e.items() if k not in ('land', 'lay', 'pic')}, seen=v)) for e, v in zip(O, V) if v != 'no']; json.dump(D2, open(H + '/raw/lands.json', 'w'), indent=1); print(len(O), collections.Counter(V))
for l, v in D2.items(): print(l, {k: [(e['kind'], e['on'], e['seen']) for e in E] for k, E in v.items()})
