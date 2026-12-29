"""The place question tried on real pictures: 10 quest rooms, 8 fort rooms, 6 curios by chance (seed 4). Text first (what the concept says moves), then one look (where). -> raw/places.json, raw/p-<n>.jpg
  python3 -B places.py"""
import sys, json, re, glob, os, random; from concurrent.futures import ThreadPoolExecutor as X; from PIL import Image, ImageDraw, ImageFont
H = os.path.dirname(os.path.abspath(__file__)); W = os.path.normpath(H + '/../..') + '/'; sys.path[:0] = [W + 'tools', glob.glob(W + 'experiments/E-0738-*')[0]]; from art_vision import read_haiku; from fxlib import call, js
Q = glob.glob(W + 'experiments/E-0676-*')[0]; F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17); D = json.load(open(W + 'docs/design/particles.json')); K = {k['name']: k for k in D['kinds']}
LIST = '\n'.join(f"- {k['name']}: {k['hint']}" for k in D['kinds'])
def pick():
    random.seed(4); O = []; R = json.load(open(Q + '/rest.json')); U = []
    for f in sorted(glob.glob(Q + '/final/*.json')):
        d = json.load(open(f))
        if 'rooms' in d: U.append((os.path.basename(f)[:-5], d))
    P = json.load(open(Q + '/points.json')); no = {l: next(iter(v.values()))['sheet'].split('-')[0] for l, v in P.items() if v}
    for l, d in random.sample(U, 10): i = random.randrange(len(d['rooms'])); O.append(dict(kind='quest room', name=f"{d['location']}: {d['rooms'][i]['name']}", text=d['rooms'][i]['concept'], pic=f"{Q}/raw/pics/{no.get(l) or no.get(d['location'])}-r{i + 1}.webp"))
    T = open(W + 'docs/design/place-rooms.md').read()
    for n, up in random.sample([(b, u) for b in re.findall(r'^### (.+)$', T, re.M) for u in (0, 1)], 8):
        s = T[T.index('### ' + n):].split('\n### ')[0]; L = re.findall(r'\*\*(?:Upper floors|Underground)\.\*\* (.+?) \*Space', s); t = random.randint(1, 4); slug = n.split(' / ')[0].lower().replace(' ', '-').replace("'", ''); p = f"{W}v6/fort/rooms/{slug}-t{t}{'-below' if up else ''}.webp"
        if len(L) >= 8 and os.path.exists(p): O.append(dict(kind='fort room', name=f"{n} T{t}{', underground' if up else ''}", text=L[(t - 1) * 2 + up], pic=p))
    for l, d in random.sample(U, 6):
        c = random.choice(d['curios']); s = next((v['sheet'] for k, v in (P.get(l) or P.get(d['location']) or {}).items() if k == c['name']), None)
        if s: O.append(dict(kind='curio', name=c['name'], text=c['concept'], pic=f'{Q}/raw/cuts/{s}a.webp'))
    return [o for o in O if os.path.exists(o['pic'])]
TEXT = """Each line describes a painted, still picture of a fantasy game: a room or a thing. The game lays moving effects over it. Name what in the picture would keep moving, shining, drifting, dripping or falling by itself, in words of this list only, the ones the line says or plainly means, at most 4; most lines have none to two. For a fort room also "works": those that run only while somebody works there (steam over a pot, sparks at an anvil, a stirred brew); a lamp or a hearth is always on.
{l}

{t}

Answer with only JSON: {{"1": {{"always": ["glow"], "works": []}}, "2": ...}}, every line."""
LOOK = """A painted picture of a fantasy game: {what}, "{name}". It was ordered as: {text}
A grid lies over it. The numbers along the top (0 to 100, left to right) and along the left side (0 to 100, top to bottom) are percent of the picture. The game lays moving effects over it. The text above calls for: {told}. The drawing decides: leave out what is not drawn, add what is.
Give:
- "effects": up to 8, the clearest first: whatever would keep moving, shining, drifting, dripping or falling by itself. Each {{"kind": one of the list, "box": [left, top, right, bottom] round the whole place it comes from, "at": [x, y] the spot inside the box where it starts, "color": a hex code, "strength": 1 faint, 2 normal, 3 bright}}. One entry for each lamp or fire; one entry for a whole row of small candles or a whole pool.{works} Nothing for things that merely look pretty or polished. [] when none.
- "sways": up to 4 hanging things that would swing or stir (a chain, a cloth, a hanging lamp, a vine): {{"what", "x", "y": where it hangs from, "x2", "y2": its lower end}}. [] when none.
The list:
{l}
Read the numbers carefully from the grid lines. Answer with only JSON: {{"effects": [...], "sways": [...]}}"""
def grid(o, n):
    im = Image.open(o['pic']).convert('RGBA'); k = 1300 / max(im.size) if o['kind'] != 'curio' else 1000 / max(im.size); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS); g = Image.new('RGB', (im.width + 60, im.height + 40), '#8c8c8c'); g.paste(im, (50, 30), im); d = ImageDraw.Draw(g)
    for q in range(11):
        x, y = 50 + im.width * q / 10, 30 + im.height * q / 10; c = '#00e5ff' if q % 5 else '#ff00d4'; d.line([(x, 30), (x, 30 + im.height)], fill=c); d.line([(50, y), (50 + im.width, y)], fill=c); d.text((x - 8, 6), str(q * 10), fill='white', font=F); d.text((6, y - 10), str(q * 10), fill='white', font=F)
    p = f'{H}/raw/g-{n}.png'; g.save(p); return p
def place(r):
    """box + at -> x, y (always the middle of the box), w, h, and start: "x, y, w, h" was read as a corner by some (folder 1, E-0737)"""
    for q in r['effects']: a, b, c, d = map(float, q.pop('box')); a, c = sorted((a, c)); b, d = sorted((b, d)); q.update(x=(a + c) / 2, y=(b + d) / 2, w=c - a, h=d - b, start=q.pop('at', None) or [(a + c) / 2, (b + d) / 2])
    return r
def look(z):
    n, o = z; t = o['told']; told = ', '.join(t['always'] + [w + ' (while somebody works)' for w in t['works']]) or 'nothing'
    for _ in range(3):
        try: a = read_haiku([grid(o, n)], LOOK.format(what=o['kind'], name=o['name'], text=o['text'], told=told, l=LIST, works=' Add "works": true to those that run only while somebody works there.' if o['kind'] == 'fort room' else ''), 'You read places on a grid exactly.'); return place(json.loads(re.search(r'\{.*\}', a, re.S)[0]))
        except Exception as e: err = e
    print('ERR', o['name'], repr(err)[:200]); return {'effects': [], 'sways': []}
if __name__ == '__main__':
    O = pick(); A = js(call([], TEXT.format(l=LIST, t='\n'.join(f"{i}. ({o['kind']}) {o['name']}: {o['text']}" for i, o in enumerate(O, 1))), {}))
    for i, o in enumerate(O, 1): o['told'] = {'always': [], 'works': [], **A.get(str(i), {})}
    with X(7) as ex: L = list(ex.map(look, enumerate(O)))
    for n, (o, r) in enumerate(zip(O, L)):
        o['look'] = r; im = Image.open(o['pic']).convert('RGBA'); b = Image.new('RGB', im.size, '#8c8c8c'); b.paste(im, (0, 0), im); d = ImageDraw.Draw(b); w, h = im.size
        for q in r['effects']: d.rectangle([(q['x'] - q['w'] / 2) * w / 100, (q['y'] - q['h'] / 2) * h / 100, (q['x'] + q['w'] / 2) * w / 100, (q['y'] + q['h'] / 2) * h / 100], outline='#ff00d4', width=4); d.text((q['x'] * w / 100 - 30, q['y'] * h / 100 - 10), q['kind'], fill='#fff', font=F, stroke_width=3, stroke_fill='#000')
        for q in r['sways']: d.line([(q['x'] * w / 100, q['y'] * h / 100), (q['x2'] * w / 100, q['y2'] * h / 100)], fill='#7dff7d', width=5)
        b.save(f'{H}/raw/p-{n}.jpg', quality=85); print(n, o['kind'], '|', o['name'], '|', o['text'].strip()[:130], '\n    told', o['told'], '\n    seen', [(q['kind'], q.get('works', '')) for q in r['effects']], [q['what'] for q in r['sways']])
    json.dump(O, open(H + '/raw/places.json', 'w'), indent=1); bad = [q['kind'] for r in L for q in r['effects'] if q['kind'] not in K]; print(len(O), 'off the list:', bad)
