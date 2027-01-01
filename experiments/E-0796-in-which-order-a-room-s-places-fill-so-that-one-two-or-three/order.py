#!/usr/bin/env python3
"""E-0796: in which order a room's places fill. Numbers leave four orders that are in balance; Haiku sees each with one, two and three people and picks.
  python3 order.py trial            eight rooms -> raw/trial.json, raw/after/<room>.jpg (old order above, new below, with 1, 2 and 3 people)
  python3 order.py all [lanes]      every room -> orders.json (goes on where it was)"""
import sys, os, json, glob, io, base64, subprocess, re, itertools
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw, ImageFont
H = os.path.dirname(os.path.realpath(__file__)); A = os.environ.get('ROOMS', '/mnt/work/airaider/assets/v6/fort/rooms/'); R = json.load(open(A + 'rooms.json'))
N = glob.glob(H + '/../E-0674-*')[0]; F = json.load(open(N + '/newrooms.json')); WIDE, HIGH, BX, BY = 1440, 720, 48, 27
# each building's own people, as they stood in the finished forts
OWN = {}
for tier in F['forts'].values():
    for q in tier.values():
        if q.get('p'): OWN.setdefault(re.sub(r'-t\d.*', '', q['u'][2:]), [p[0] for p in q['p']])
USUAL = OWN['common-room']
def figure(i):
    s = F['sprites'][i]; return Image.open(N + '/raw/page/' + s['u']).convert('RGBA'), s['c']
def scene(name, places, wide=640, turned={}):
    """The room with person 1, 2, .. at these places, as the game lays it out (Furnishing.cs)."""
    row = R[name]; k = wide / WIDE; im = Image.open(A + name + '.webp').convert('RGBA').resize((round((WIDE + 2*BX)*k), round((HIGH + 2*BY)*k)), Image.LANCZOS)
    page = Image.new('RGBA', im.size, (150, 190, 215, 255)); page.alpha_composite(im); own = OWN.get(re.sub(r'-t\d.*', '', name), USUAL); own = (own + USUAL)[:5]; put = []
    for who, at in enumerate(places):
        x, tall, down, flip = row['people'][at]; flip = turned.get(at, flip); q, px = figure(own[who]); cm = .9*tall/100*HIGH/190; w, h = q.width/px*cm, q.height/px*cm; half = w/2/WIDE*100
        x = half + .5 if x <= 11 else 99.5 - half if x >= 89 else x; x = max(half*.85, min(100 - half*.85, x))
        q = q.resize((max(1, round(w*k)), max(1, round(h*k))), Image.LANCZOS); put.append((down, q.transpose(0) if flip else q, (x/100*WIDE - w/2 + BX)*k, (down/100*HIGH - h + BY)*k))
    for _, q, x, y in sorted(put, key=lambda p: p[0]): page.alpha_composite(q, (max(0, round(x)), max(0, round(y))))
    if row.get('front'): page.alpha_composite(Image.open(A + name + '-front.webp').convert('RGBA').resize(im.size, Image.LANCZOS))
    return page.convert('RGB').crop((round(BX*k), round(BY*k), round((BX + WIDE)*k), round((BY + HIGH)*k)))
FONT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 30)
def sheet(panels, names, across=2):
    w, h = panels[0].size; S = Image.new('RGB', (across*(w + 8), -(-len(panels)//across)*(h + 44)), 'white'); d = ImageDraw.Draw(S)
    for i, (p, n) in enumerate(zip(panels, names)): x, y = i % across*(w + 8), i//across*(h + 44); S.paste(p, (x, y + 38)); d.text((x + 8, y), n, 'black', FONT)
    return S
def ask(im, text):
    b = io.BytesIO(); im.save(b, 'JPEG', quality=88); m = {'type': 'user', 'message': {'role': 'user', 'content': [{'type': 'image', 'source': {'type': 'base64', 'media_type': 'image/jpeg', 'data': base64.b64encode(b.getvalue()).decode()}}, {'type': 'text', 'text': text}]}}
    out = subprocess.run(['claude', '-p', '--model', 'claude-haiku-5-5', '--no-session-persistence', '--tools', '', '--strict-mcp-config', '--setting-sources', '', '--system-prompt', 'You look at pictures of a game and answer exactly what is asked.', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose'], input=json.dumps(m) + '\n', capture_output=True, text=True, cwd='/tmp/airaider-empty', timeout=180).stdout
    return next((json.loads(l).get('result') or '' for l in out.splitlines() if '"type":"result"' in l), '')
def fits(name):
    """The four pairs that lie best by their numbers, each with who of the two comes first and who comes third (the designer, 4395: the room is made for two)."""
    X = [p[0] for p in R[name]['people']]
    def cost(t):
        c = 0
        for n, much in ((1, 1), (2, 3), (3, .7)):
            x = sorted(X[i] for i in t[:n]); gap = min((b - a for a, b in zip(x, x[1:])), default=99)
            c += much*(abs(sum(x)/n - 50)/n**.5 + 3*max(0, 20 - gap) + (60 if n == 1 and not 15 < x[0] < 85 else 0))
        return c
    best, seen = [], set()
    for t in sorted(itertools.permutations(range(len(X)), min(3, len(X))), key=cost):
        k = tuple(sorted(X[i] for i in t[:2]))
        if k not in seen: seen.add(k); best.append(t)
    return best[:4]
CROWDED = ('torture-chamber', 'watchtower', 'pillory-hall')   # usually full of workers (the designer, 4395)
def crowd(name, turned={}):
    """For the crowded ones: Haiku picks the best picture with four, which says who comes last; the numbers pick the three, two and one of them."""
    n = len(R[name]['people']); L = 'ABCDE'[:n]; X = [p[0] for p in R[name]['people']]; four = [[i for i in range(n) if i != out] for out in range(n)]
    def cost(t):
        c = 0
        for m, much in ((3, 3), (2, 1), (1, .5)):
            x = sorted(X[i] for i in t[:m]); gap = min((b - a for a, b in zip(x, x[1:])), default=99); c += much*(abs(sum(x)/m - 50)/m**.5 + 3*max(0, 20 - gap))
        return c
    im = sheet([scene(name, t, 760, turned) for t in four], list(L), 2)
    t = (f'A room of a fort in a game, {n} times, with the same four people at work, each time at other places. In which picture, {", ".join(L)}, do the four look best in the room? '
         'The whole picture is well balanced, all four are seen, and they cover neither each other nor the thing the room is about. '
         f'Answer with one letter ({", ".join(L)}), then a dash and the reason in at most 15 words.')
    for _ in range(3):
        a = ask(im, t); m = re.search(r'\b([A-E])\b', a)
        if m and m[1] in L: out = L.index(m[1]); return {'order': [*min(itertools.permutations(four[out]), key=cost), out], 'of': out, 'why': a.strip()[:200], 'two': 1, 'crowd': 1}
def third(name, q, turned, known):
    """The pair stands; Haiku picks the place of the third (optimize for 2, should look ok with 3)."""
    n = len(R[name]['people']); rest = [i for i in range(n) if i not in q[:2]]; L = 'ABC'[:len(rest)]; best = q[2]
    t = (f'A room of a fort in a game, {len(L)} times, with the same three people at work; only the third stands somewhere else each time. In which picture, {", ".join(L)}, do the three look best: '
         'all seen whole, nobody close on another, nobody before the thing the room is about? '
         f'Answer with one letter ({", ".join(L)}), then a dash and the reason in at most 15 words.')
    a = ask(sheet([scene(name, [*q[:2], i], 760, turned) for i in rest], list(L), 2), t); m = re.search(r'\b([A-C])\b', a)
    if m and m[1] in L: best = rest[L.index(m[1])]
    return {'order': [*q[:2], best, *(i for i in rest if i != best)], **known, 'third': a.strip()[:200]}
def order(name, turned={}):
    if name.startswith(CROWDED): return crowd(name, turned)
    T = fits(name); L = 'ABCD'[:len(T)]; n = len(R[name]['people'])
    im = sheet([scene(name, t[:2], 760, turned) for t in T], list(L), 2)
    t = (f'A room of a fort in a game, {len(L)} times, with the same two people at work, each time at other places. In which picture, {", ".join(L)}, do the two look best in the room? '
         'The whole picture is well balanced, each stands at a thing they could work with, both are seen whole, and they cover neither each other nor the thing the room is about. '
         f'Answer with one letter ({", ".join(L)}), then a dash and the reason in at most 15 words.')
    for _ in range(3):
        a = ask(im, t); m = re.search(r'\b([A-D])\b', a)
        if m and m[1] in L: return third(name, T[L.index(m[1])], turned, {'of': L.index(m[1]), 'why': a.strip()[:200], 'two': 1})
def faces(name):
    """For each place: 1 mirrored, 0 not. Haiku sees everybody turned both ways, close by."""
    P = R[name]['people']; panels = []
    for i, p in enumerate(P):
        for flip in (0, 1):
            im = scene(name, [i], 900, {i: flip}); x = p[0]/100*900; x0 = round(min(900 - 470, max(0, x - 235))); panels.append(im.crop((x0, 110, x0 + 470, 450)))
    t = (f'A room of a fort in a game. Each of the {len(P)} rows shows one person at one place, in picture A turned one way, in picture B the other way. For each row: in which picture does the person face the right way? '
         'They face the thing they would work with or look at (a bench, a fire, a bed, a shelf, plants); if nothing is near, the middle of the room; never a bare wall or the edge of the picture close before them. '
         'Answer with one line a row: the number, the letter, and the thing they face in at most 5 words. Nothing else.')
    for _ in range(3):
        a = ask(sheet(panels, [f'{i + 1}{l}' for i in range(len(P)) for l in 'AB'], 2), t); got = dict(re.findall(r'(?m)^\W*(?:row )?(\d)\W*([AB])\b', a, re.I))
        if len(got) == len(P): return [0 if p[0] < 15 else 1 if p[0] > 85 else int(got[str(i + 1)].upper() == 'B') for i, p in enumerate(P)], a.strip()[:400]   # at an edge always into the room
KNOWN = json.load(open(H + '/raw/orders-for-three.json')) if os.path.exists(H + '/raw/orders-for-three.json') else {}
def both(name):
    """Which way each place faces does not hang on the order, so what an earlier run found stays."""
    k = KNOWN.get(name); f = (k['mirrored'], k['faces']) if k else faces(name)
    o = f and order(name, dict(enumerate(f[0]))); return o and {**o, 'mirrored': f[0], 'faces': f[1]}
def after(name, o, m):
    old = list(range(len(R[name]['people']))); os.makedirs(H + '/raw/after', exist_ok=True); m = dict(enumerate(m))
    sheet([scene(name, q[:n], 560, t) for q, t in ((old, {}), (o, m)) for n in (1, 2, 3)], [f'{w}, {n}' for w in ('now', 'new') for n in (1, 2, 3)], 3).save(f'{H}/raw/after/{name}.jpg', quality=88)
if __name__ == '__main__':
    trial = sys.argv[1] == 'trial'; P = H + ('/raw/trial.json' if trial else '/orders.json'); D = json.load(open(P)) if os.path.exists(P) else {}
    todo = [n for n in (['work-yard-t1', 'work-yard-t2', 'smithy-t1', 'kitchen-t1', 'dormitory-t1', 'library-t3', 'tavern-t2', 'farm-t1'] if trial else R) if not (D.get(n, {}).get('third') or D.get(n, {}).get('crowd'))]
    with ThreadPoolExecutor(int(sys.argv[2]) if len(sys.argv) > 2 else 3) as pool:
        for i, (n, o) in enumerate(zip(todo, pool.map(both, todo))):
            if o: D[n] = o; json.dump(D, open(P, 'w'), indent=0)
            if trial and o: after(n, o['order'], o['mirrored'])
            if trial or i % 20 == 0: print(i + 1, n, o, flush=True)
