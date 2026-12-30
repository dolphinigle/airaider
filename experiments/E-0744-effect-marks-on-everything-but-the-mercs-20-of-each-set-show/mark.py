"""Effect marks on places and things (D-1103 point 3804). The table says what (words()), one look says where (look()), code checks (check()). One data form: docs/design/particles.md section 8.
  python3 -B mark.py quest|fort|season|curio|back [N] [SEED]   N by chance -> raw/<set>.json (answers kept in raw/a/, so it goes on after a stop)"""
import sys, json, re, glob, os, random, hashlib, io; from concurrent.futures import ThreadPoolExecutor as X; import numpy as np; from PIL import Image, ImageDraw, ImageFont
H = os.path.dirname(os.path.abspath(__file__)); W = os.path.normpath(H + '/../..') + '/'; sys.path[:0] = [W + 'tools', glob.glob(W + 'experiments/E-0738-*')[0]]; from art_vision import read_haiku; from fxlib import call, js
Q = glob.glob(W + 'experiments/E-0676-*')[0]; F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17); D = json.load(open(W + 'docs/design/particles.json')); K = {k['name']: k for k in D['kinds']}; OLD = dict(motes='rays', window='glow', fungi='glow', haze='heat', water='ripples', rime='frost', fumes='poison', swarm='flies', debris='grit', flock='birds', arcs='lightning', hex='curse'); os.makedirs(H + '/raw/a', exist_ok=True)
LIST = '\n'.join(f"- {k['name']}: {k['hint']}" for k in D['kinds']); GROUND = [f['name'] for f in D['footsteps']]
# ---------- the sets
def quests():
    P = json.load(open(Q + '/points.json')); O = []
    for f in sorted(glob.glob(Q + '/final/*.json')):
        d = json.load(open(f)); i = os.path.basename(f)[:-5]
        if 'rooms' in d: O.append((i, d, P.get(i) or P.get(d['location']) or {}))
    return O
def pick(s, n, seed):
    random.seed(seed); O = []
    if s == 'quest':
        for i, d, p in quests():
            q = next(iter(p.values()))['sheet'].split('-')[0] if p else i
            O += [dict(id=f'{q}-r{k}', name=f"{d['location']}: {r['name']}", text=r['concept'] + f" Ground: {r['ground']}.", cover=r['cover'], pic=f'{Q}/raw/pics/{q}-r{k}.webp') for k, r in enumerate(d['rooms'], 1)]
    if s in ('fort', 'season'):
        T = open(W + 'docs/design/place-rooms.md').read(); R = json.load(open(W + 'v6/fort/rooms/rooms.json')); S = {}
        N = lambda x: re.sub("[^a-z ]", '', x.lower()).strip(); NEW = {"Broker's Hall": 'Obedience Classroom', 'Mage Tower': "Mage's Study", 'Pillory Hall': 'Whipping Yard', 'Tailor': 'Sewing Room', 'Training Ground': 'Training Hall', 'Watchtower': 'Guard Post', 'Zoo': 'Beast Pens'}
        for b in re.findall(r'^### (.+)$', T, re.M):
            for z in re.split(r'\n(?=\d\. \*\*)', T[T.index('### ' + b):].split('\n### ')[0])[1:]:
                for lab, x in re.findall(r'- \*\*([^*]+?)\.\*\* (.+)', z): [S.setdefault((N(p), int(z[0])), {}).setdefault('Underground' in lab, x) for p in b.split(' / ')]
        for r, v in R.items():
            L = S.get((N(NEW.get(v['building'], v['building'])), v['tier']), {}); t = re.sub(r'\*Space:.*?\*Mood:\*[^*]*|\*', '', L.get(v['underground'], next(iter(L.values()), ''))); t or print('no text', r)
            a = dict(name=f"{v['name']}, tier {v['tier']}" + (', underground' if v['underground'] else ''), text=t, building=v['building'])
            if s == 'fort': O.append(dict(a, id=r, pic=f'{W}v6/fort/rooms/{r}.webp', **({'front': f'{W}v6/fort/rooms/{r}-front.webp'} if v.get('front') else {})))
            else: O += [dict(a, id=f'{r}-{z}', season=z, name=a['name'] + ', ' + z, pic=f'{W}v6/fort/rooms/{r}-{z}.webp') for z in v.get('seasons', [])]
    if s == 'curio':
        for i, d, p in quests():
            for c in d['curios']:
                m = p.get(c['name'])
                if m: O.append(dict(id=m['sheet'], name=c['name'], text=c['concept'], after=c['after'], skills=[[a, b] for a, b, *_ in c['skills']], pic=f"{Q}/raw/cuts/{m['sheet']}a.webp", pic2=f"{Q}/raw/cuts/{m['sheet']}b.webp", marks=m))
    if s == 'other':      # the other sex of every recruit and captive curio (point 3966), and the one of the first version that was redrawn (3968)
        for i, d, p in quests():
            for c in d['curios']:
                m, z = p.get(c['name']) or {}, c.get('other') or {}
                if m.get('other') and z: v = m['other']; O.append(dict(id=v['sheet'], name=z['name'], text=z['concept'], after=z['after'], skills=[[a[0], b if isinstance(b, str) else b[1] if len(b) > 1 and b[0] == a[0] else b[0]] for a, b in zip(c['skills'], z['skills'])], pic=f"{Q}/raw/cuts/{v['sheet']}a.webp", pic2=f"{Q}/raw/cuts/{v['sheet']}b.webp", marks=v))
                if m.get('sheet') == 'q069-c1-3-2': O.append(dict(id=m['sheet'], name=c['name'], text=c['concept'], after=c['after'], skills=[[a, b] for a, b, *_ in c['skills']], pic=f"{Q}/raw/cuts/{m['sheet']}a.webp", pic2=f"{Q}/raw/cuts/{m['sheet']}b.webp", marks=m))
    if s == 'back': O = [dict(id=f'foyer-T{t}', name=f'the entrance hall of the fort, tier {t}', text='', pic=f'{W}docs/img/concept-art/opening/foyer-T{t}.jpg') for t in range(1, 7)]
    O = [o for o in O if os.path.exists(o['pic'])]; print(s, len(O), 'in the set'); return random.sample(O, min(n, len(O)))
# ---------- what (the table)
WHAT = """Each line describes a painted, still picture of a fantasy game: {what}. The game lays moving effects over it. For each line give:
- "effects": what in the picture would keep moving, shining, drifting, dripping or falling by itself: only what the line says or plainly means, at most 4; most lines have none to two. Each {{"kind": a word of the list, "on": the thing it comes from, 1 to 4 words}}.{more}
{l}

{t}

Answer with only JSON: {{"1": {shape}, "2": ...}}, every line."""
SWAY = ''     # nothing sways in a painted room: the wall behind it would bend too (the designer, D-1103 point 3806)
MORE = {'quest': SWAY + '\n- "ground": what people walk on: ' + ' / '.join(GROUND) + '.', 'fort': ' Add "works": true to those that run only while somebody works there (steam over a pot, sparks at an anvil, a stirred brew); a lamp or a hearth is always on.' + SWAY + '\n- "ground": what people walk on: ' + ' / '.join(GROUND) + '.',
 'curio': ' The same for "after": what the picture shows once somebody has dealt with it.\n- "skills": for every skill named, the one word of the list for what flies up or comes off at the moment it is used on the thing, or "" when nothing would (looking, talking, opening a lid).'}
MORE['season'] = MORE['fort']; WHATS = {'quest': 'a place', 'fort': 'a room of the company\'s fort', 'season': 'a room of the company\'s fort in one season', 'curio': 'a thing, an animal or a person found on a quest'}
SHAPES = {'quest': '{"effects": [], "ground": ""}', 'curio': '{"effects": [], "after": [], "skills": {"Mining": ""}}'}; SHAPES['fort'] = SHAPES['season'] = SHAPES['quest']
def keep(k, f): return json.load(open(p)) if os.path.exists(p := f"{H}/raw/a/{k}.json") else (lambda v: (json.dump(v, open(p, 'w')), v)[1])(f())
def words(s, O):
    def ten(g):
        t = '\n'.join(f"{n}. {o['name']}" + (f" (it is {o['season']})" if o.get('season') else '') + f": {o['text']}" + (f" After: {o['after']} Skills: " + '; '.join(f'{a} ({b})' for a, b in o['skills']) if s == 'curio' else '') for n, o in enumerate(g, 1)); p = WHAT.format(what=WHATS[s], more=MORE[s], l='The list:\n' + LIST, t=t, shape=SHAPES[s])
        for _ in range(3):
            try: r = js(call([], p, {})); assert all(str(n) in r for n in range(1, len(g) + 1)); return r
            except Exception as e: err = e
        raise err
    G = [O[i:i + 10] for i in range(0, len(O), 10)]
    with X(4) as ex: R = list(ex.map(lambda g: keep('w-' + s + hashlib.md5('|'.join(o['id'] for o in g).encode()).hexdigest()[:10], lambda: ten(g)), G))
    ok = lambda L: [dict(q, kind=OLD.get(q['kind'], q['kind'])) for q in L or [] if isinstance(q, dict) and (q.get('kind') in K or q.get('kind') in OLD)]
    for g, r in zip(G, R):
        for n, o in enumerate(g, 1): v = r[str(n)]; o['told'] = {'effects': ok(v.get('effects')), 'after': ok(v.get('after')), 'sways': v.get('sways') or [], 'ground': v.get('ground', ''), 'skills': {a: b for a, b in (v.get('skills') or {}).items() if b in K}}; o['off'] = [q.get('kind') for q in (v.get('effects') or []) + (v.get('after') or []) if isinstance(q, dict) and q.get('kind') not in K]
# ---------- where (one look)
LOOK = """A painted picture of a fantasy game: {what}, "{name}". It was ordered as: {text}
A grid lies over it. The numbers along the top (0 to 100, left to right) and along the left side (0 to 100, top to bottom) are percent of the picture. The game lays moving effects over it. The text above calls for: {told}. The drawing decides: leave out what is not drawn, add what is.
Give:
- "effects": up to 14, the clearest first: whatever would keep moving, shining, drifting, dripping or falling by itself. Each {{"on": the thing, 1 to 4 words, "kind": one of the list, "box": [left, top, right, bottom] round the whole place it comes from, "at": [x, y] the spot inside the box where it starts, "color": a hex code, "strength": 1 faint, 2 normal, 3 bright}}. One entry for each lamp, window or fire; one entry for a whole row of small candles or a whole pool.{works} Nothing for things that merely look pretty or polished. [] when none.
The list:
{l}
Read the numbers carefully from the grid lines. Answer with only JSON: {{"effects": [...]}}"""
def scene(o, k='pic'):
    im = Image.open(o[k]).convert('RGBA')
    if o.get('front') and k == 'pic': f = Image.open(o['front']).convert('RGBA'); im.alpha_composite(f if f.size == im.size else f.resize(im.size))
    return im
def grid(im, n, big=1300):
    k = big / max(im.size); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS); g = Image.new('RGB', (im.width + 60, im.height + 40), '#8c8c8c'); g.paste(im, (50, 30), im); d = ImageDraw.Draw(g)
    for q in range(11):
        x, y = 50 + im.width * q / 10, 30 + im.height * q / 10; c = '#00e5ff' if q % 5 else '#ff00d4'; d.line([(x, 30), (x, 30 + im.height)], fill=c); d.line([(50, y), (50 + im.width, y)], fill=c); d.text((x - 8, 6), str(q * 10), fill='white', font=F); d.text((6, y - 10), str(q * 10), fill='white', font=F)
    p = f'{H}/raw/a/g-{n}.jpg'; g.save(p, quality=90); return p
def ask(s, o, k='pic', told=None):
    t = o['told']['effects'] if told is None else told; T = ', '.join(f"{q['kind']} on {q.get('on')}" + (' (while somebody works)' if q.get('works') else '') for q in t) or 'nothing'; T += ('. Hanging: ' + ', '.join(map(str, o['told']['sways']))) if o['told'].get('sways') else ''
    p = LOOK.format(what={'curio': 'a thing', 'back': 'a hall'}.get(s, 'a room'), name=o['name'], text=o['after'] if k == 'pic2' else o['text'], told=T, l=LIST, works=' Add "works": true to those that run only while somebody works there.' if s in ('fort', 'season') else ''); g = grid(scene(o, k), f"{o['id']}{k[3:]}", 1000 if s == 'curio' else 1300)
    for _ in range(3):
        try: a = read_haiku([g], p, 'You read places on a grid exactly.'); r = json.loads(re.search(r'\{.*\}', a, re.S)[0]); [q['box'][3] for q in r['effects'] + r.get('sways', [])]; os.remove(g); return r
        except Exception as e: err = e
    print('ERR', o['name'], repr(err)[:200]); return {'effects': [], 'sways': [], 'failed': 1}
# ---------- the checks of code
def box(q):
    a, b, c, d = (min(100, max(0, float(v))) / 100 for v in q['box']); a, c = sorted((a, c)); b, d = sorted((b, d)); return dict(x=round((a + c) / 2, 4), y=round((b + d) / 2, 4), w=round(max(c - a, .012), 4), h=round(max(d - b, .012), 4))
def cutout(z, q, m=0): w, h = z.shape[1], z.shape[0]; return z[max(0, int((q['y'] - q['h'] / 2 - m * q['h']) * h)):max(1, int((q['y'] + q['h'] / 2 + m * q['h']) * h) + 1), max(0, int((q['x'] - q['w'] / 2 - m * q['w']) * w)):max(1, int((q['x'] + q['w'] / 2 + m * q['w']) * w) + 1)]
def check(o, r, k='pic'):
    im = scene(o, k); a = np.asarray(im).astype(float); L = a[..., :3].max(2); A = a[..., 3]; fr = np.asarray(Image.open(o['front']).convert('RGBA').resize(im.size))[..., 3] if o.get('front') and k == 'pic' else None; E, drop = [], []
    for q in r['effects']:
        kind = OLD.get(q.get('kind'), q.get('kind')); why = None
        if kind not in K: drop.append((q.get('kind'), 'not on the list')); continue
        e = {'kind': kind, **box(q)}; i = cutout(L, e); al = cutout(A, e); s = q.get('at')
        if K[kind]['plays'] == 'burst' and not q.get('works'): why = 'only bursts'
        elif (al > 60).mean() < .04: why = 'on nothing'
        elif K[kind]['light'] and kind not in ('rays', 'glint', 'stars', 'magic', 'fireflies') and np.percentile(i[al > 60], 92) < 105: why = 'no light there'
        elif any(z['kind'] == kind and abs(z['x'] - e['x']) < (z['w'] + e['w']) * .22 and abs(z['y'] - e['y']) < (z['h'] + e['h']) * .22 for z in E): why = 'twice'
        if why: drop.append((kind + ' on ' + str(q.get('on')), why)); continue
        if s and len(s) == 2:
            s = [float(v) / 100 for v in s]
            if abs(s[0] - e['x']) <= e['w'] / 2 + .01 and abs(s[1] - e['y']) <= e['h'] / 2 + .01: e['start'] = [round(v, 4) for v in s]
        if re.fullmatch('#[0-9a-fA-F]{6}', str(q.get('color'))): e['color'] = q['color'].lower()
        e['strength'] = max(1, min(3, int(q.get('strength') or 2))); e['on'] = q.get('on')
        if q.get('works'): e['when'] = 'works'
        if fr is not None and (cutout(fr, e) > 60).mean() > .5: e['layer'] = 'front'
        E.append(e)
    return {'effects': E, 'dropped': drop}
SURE = 'flame embers smoke steam lava drips ripples flow spray bubbles glow wisps lightning spores fireflies flies'.split()     # what is plainly painted stays, named or not; breath, glint, magic, sleep, dust and the like only when the table names them
def curio(o):
    """the old marks that the table names stay where they are; a look only for a picture where the table names a kind that is not marked"""
    out = {}
    for side, k, t in (('before', 'pic', o['told']['effects']), ('after', 'pic2', o['told']['after'])):
        old = [dict(kind=OLD.get(q['type'], q['type']), **{a: q[a] for a in ('x', 'y', 'w', 'h', 'color', 'strength')}) for q in o['marks'][side]['sources']]; want = list(dict.fromkeys(q['kind'] for q in t if K[q['kind']]['plays'] != 'burst')); have = [q for q in old if q['kind'] in want or q['kind'] in SURE]; miss = [w for w in want if w not in {q['kind'] for q in have}]; new = []; drop = [(q['kind'], 'not in the table') for q in old if q not in have]
        if os.path.exists(o[k]) and have: a = np.asarray(scene(o, k)).astype(float); L, A = a[..., :3].max(2), a[..., 3]; bad = [q for q in have if K[q['kind']]['light'] and q['kind'] in SURE and (lambda i, m: not m.any() or np.percentile(i[m], 92) < 105)(cutout(L, q), cutout(A, q) > 60)]; have = [q for q in have if q not in bad]; drop += [(q['kind'], 'no light there') for q in bad]
        if miss and os.path.exists(o[k]):
            c = check(o, keep('l-' + o['id'] + k[3:], lambda: ask('curio', o, k, t)), k); new = [q for q in c['effects'] if q['kind'] in miss]; drop += c['dropped']; o['looked'] = o.get('looked', 0) + 1
        out[side] = {'effects': have + new, 'dropped': drop, 'missed': [m for m in miss if m not in {q['kind'] for q in new}]}
    out['hits'] = [dict(skill=h['skill'], x=h['x'], y=h['y'], burst=o['told']['skills'].get(h['skill'], '')) for h in o['marks']['before'].get('hits', [])]; return out
if __name__ == '__main__':
    s, n, seed = sys.argv[1], int((sys.argv + [20])[2]) if len(sys.argv) > 2 else 20, int(sys.argv[3]) if len(sys.argv) > 3 else 17; O = pick(s, n, seed)
    if s == 'back': [o.update(told={'effects': [], 'sways': []}) for o in O]
    else: words(s, O)
    with X(7) as ex: R = list(ex.map(curio if s == 'curio' else lambda o: check(o, keep('l-' + o['id'], lambda: ask(s, o))), O))
    for o, r in zip(O, R): o['marks'] = r
    json.dump(O, open(f'{H}/raw/{s}.json', 'w'), indent=1, ensure_ascii=False)
    for o in O:
        m = o['marks']; T = o['told']; print(o['id'], '|', o['name'], '|', o['text'].strip()[:150]); 
        if s == 'curio': print('   told', [q['kind'] for q in T['effects']], '>', [q['kind'] for q in T['after']], T['skills'], '\n   have', [q['kind'] for q in m['before']['effects']], '>', [q['kind'] for q in m['after']['effects']], 'missed', m['before']['missed'], m['after']['missed'], 'looked', o.get('looked', 0))
        else: print('   told', [(q['kind'], q.get('on')) for q in T['effects']], T['sways'], T.get('ground'), '\n   seen', [(q['kind'], q['on'], q.get('when', '')) for q in m['effects']], [q['what'] for q in m.get('motion', [])], 'dropped', m['dropped'])
