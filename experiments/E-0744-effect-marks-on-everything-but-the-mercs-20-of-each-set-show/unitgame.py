"""What moves on every sprite, in the game's form (docs/design/particles.md section 8; v6-todo B35): one small file a sheet, for folder 1 to pack beside its WebP.
  python3 -B unitgame.py cast|enemy|envoy [ID ..]   -> raw/game/<set>/<sheet>.json
Places are 0 to 1 of that one picture's width and height, sizes of a glow and lengths of its width; `box`: where the picture lies on the cut sheet; `shift`: where the second picture's top left corner stands, seen from the first one's, so that nobody jumps (work to work-b, windup to attack); both in pixels of the sheet as cut. Names outside particles.json are left out and counted."""
import sys, os, glob, json, collections; from concurrent.futures import ProcessPoolExecutor as X
H = os.path.dirname(os.path.abspath(__file__)); W = os.path.realpath(H + '/../..'); Y = glob.glob(W + '/experiments/E-0737-*')[0] + '/raw'; COL = glob.glob(W + '/experiments/E-0738-*')[0] + '/raw/columns'
KIND = {k['name']: k for k in json.load(open(W + '/docs/design/particles.json'))['kinds']}; END = dict(flat='tip'); NO = collections.Counter()
import re; src = open(H + '/page.py').read(); exec(re.search(r'^LAMP = .*$', src, re.M)[0]); exec(re.search(r'^def light\(q\):.*?(?=^def )', src, re.M | re.S)[0])
def pose(f, told=()):
    """one picture, from E-0737's data or bulk_units.py's"""
    w, h = f['size']; P = lambda p: [round(p[0] / w, 4), round(p[1] / h, 4)]; o = {'size': [w, h], 'low': round(f['low'] / h, 4)}; E = []
    for e in f.get('effects', f.get('fx')) or []:
        k = re.sub(r'^other: *', '', e['kind']); e = {**e, 'kind': k if k in KIND else e['kind']}      # "other: mist" is mist
        if e['kind'] not in KIND: NO[e['kind']] += 1; continue
        x, y = P(e['at']); q = {'kind': e['kind'], 'x': x, 'y': y, 'w': round(e['w'] / w, 4), 'h': round(e['h'] / h, 4)}
        if not (-.5 <= x <= 1.5 and -.5 <= y <= 1.5): NO['far outside the picture'] += 1; continue
        if e.get('start') and max(abs(a - b) for a, b in zip(P(e['start']), (x, y))) > .004: q['start'] = P(e['start'])
        if re.fullmatch('#[0-9a-fA-F]{6}', str(e.get('color'))): q['color'] = e['color'].lower()
        if e.get('strength', 2) != 2: q['strength'] = e['strength']
        if e['kind'] == 'glow': q['light'] = light({**e, 'on': e.get('on') or ' '.join(told)})
        if e.get('behind'): q['behind'] = True
        E.append(q)
    if E: o['effects'] = E
    o['points'] = {k: P(v) for k, v in f['points'].items()}; I = []
    for i in f['items']:
        q = {k: i[k] for k in ('slot', 'shape') if i.get(k)}; q.update({k: P(i[k]) for k in ('grip', 'base', 'tip', 'head', 'end', 'emit', 'face', 'rim', 'swing', 'strike', 'rests') if i.get(k)})
        if i.get('glow'): q['glow'] = [[*P(c), round(c[2] / w, 4)] for c in i['glow']]
        if not i.get('ok', True): q['doubtful'] = True
        I.append(q)
    if I: o['items'] = I
    if f.get('contact') and f['contact'].get('at'): o['contact'] = {'at': P(f['contact']['at']), 'flies': f['contact']['flies']}
    if f.get('leaves'): o['leaves'] = [{'at': P(l['at']), 'what': l['what']} for l in f['leaves'] if l.get('at')]
    if f.get('eyes'): o['eyes'] = [P(e) for e in f['eyes']]
    if f.get('stream') and f['stream'].get('path'): o['stream'] = {'what': f['stream']['what'], 'path': [P(p) for p in f['stream']['path']]}
    if f.get('sound'): o['sound'] = f['sound']
    return o
def strike(t, **m): f = t.get('flies') or {}; return {'way': t['attack'], **({'flies': {k: f[k] for k in ('what', 'count', 'together', 'path', 'colour') if f.get(k) not in (None, '', False)}} if f.get('what') else {}), **({'sheds': t['sheds']} if t.get('sheds') else {}), **m}
SEEN = {}
def seen(u, D):
    """what merclook.py called the wrong spot goes out"""
    if not SEEN: [SEEN.update(json.load(open(f))) for f in glob.glob(H + '/raw/bulk/cast-seen/*.json')]; SEEN.setdefault('', {})
    for n, f in D.items(): v = (SEEN.get(u) or {}).get(n) or {}; NO['the wrong spot'] += sum(x == 'no' for x in v.values()); f['effects'] = [e for i, e in enumerate(f['effects']) if v.get(str(i)) != 'no']
def cast(u):
    d = json.load(open(f'{Y}/data2/{u}.json')); p = json.load(open(f'{Y}/pairs/{u}.json')); t = json.load(open(f'{COL}/{u}.json')); names = [q['name'] for q in t['things']]; seen(u, d['frames'])
    B = json.load(open(f'{Y}/cut2/{u}.json'))['frames']      # where each picture lies on the cut sheet (raw/cut2/<u>.png)
    return {'sheet': u, 'pxPerCm': d['px_per_cm'], 'attack': strike(t), 'shift': {k: v['shift'] for k, v in p.items() if v.get('shift')}, 'poses': {n: {'box': B[n]['box'], **pose(f, (t['cells'].get(n) or {}).get('holds') or names)} for n, f in d['frames'].items()}}
def write(z):
    s, u, o = z; NO.clear(); o = o or cast(u); json.dump(o, open(f'{H}/raw/game/{s}/{u}.json', 'w'), ensure_ascii=False, separators=(',', ':')); P = o['poses'].values()
    for q in P:
        for e in q.get('effects', []): assert e['w'] > 0 and e['h'] > 0, (u, e)
    return len(o['poses']), sum(len(q.get('effects', [])) for q in P), dict(NO)
if __name__ == '__main__':
    s, U = sys.argv[1], sys.argv[2:]; os.makedirs(f'{H}/raw/game/{s}', exist_ok=True)
    if s == 'cast': J = [(s, u, None) for u in U or sorted(os.path.basename(f)[:-5] for f in glob.glob(Y + '/data2/*.json'))]
    else:
        WS = json.load(open(f'{H}/raw/game/{s}-work.json')) if os.path.exists(f'{H}/raw/game/{s}-work.json') else {}      # envoywork.py
        J = [(s, o['k'].replace('/', '--'), {'sheet': o['k'], 'attack': strike(o['told'], element=o['el'], **({'heavy': True} if o['heavy'] else {})), 'shift': {**({'work': WS[o['k']]} if o['k'] in WS else {}), 'windup': o['shift']}, 'poses': {n: pose({**f, **({'leaves': o['leaves']} if n == 'attack' else {})}, o['things']) for n, f in o['f'].items()}}) for f in sorted(glob.glob(f'{H}/raw/bulk/{s}/*.json')) for o in json.load(open(f)) if not U or o['k'] in U]
    T = collections.Counter(); P = E = 0
    with X(3) as ex:
        for a, b, c in ex.map(write, J, chunksize=40): P += a; E += b; T.update(c)
    print(s, len(J), 'sheets,', P, 'pictures,', E, 'effects;', sum(T.values()), 'left out, no such name:', T.most_common(8))
