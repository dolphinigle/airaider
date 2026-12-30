"""Enemies and envoys by the mercs' own question (E-0738 question.py, columns.py, read.py: nothing copied, only the list of pictures differs).
  python3 -B units.py enemy|envoy [N] [SEED]   cut, columns, look -> raw/units/, then raw/<set>-units.json and pictures in the page's folder"""
import os, sys, glob, json, re, random, inspect; W = '/mnt/work/airaider/4/'; H0 = os.path.dirname(os.path.abspath(__file__)); X = glob.glob(W + 'experiments/E-0738-*')[0]; V = glob.glob(W + 'experiments/E-0725-*')[0]; EN = glob.glob(W + 'experiments/E-0654-*')[0]; PG = '/mnt/work/airaider/airaider-splash/pages'; SHEET = '/mnt/work/airaider/airaider-enemies-v6/sheet/'
os.environ.setdefault('SLOTS', '5'); sys.path[:0] = [X, PG + '/effect-points']; os.chdir(X); from fxlib import *; import read, columns, pairs, closeup, question as Qm; from concurrent.futures import ThreadPoolExecutor as TX; from scipy import ndimage as ND
U0 = H0 + '/raw/units'; [os.makedirs(f'{U0}/{d}', exist_ok=True) for d in ('raw', 'data', 'over', 'columns', 'cut', 'closeup')]
for m in (read, pairs): m.RAW, m.DATA, m.OVER = U0 + '/raw', U0 + '/data', U0 + '/over'
columns.OUT = U0 + '/columns'; r1 = lambda p: [round(float(v), 1) for v in p]
EPOSE = [['idle', 'hurt', 'debuffed', 'cry'], ['windup', 'attack', 'defeated']]; ALIAS = {'work-a': 'work', 'walk-a': 'walk'}
_CUT = {}
def cutter():
    """folder 1's cutter (E-0737 cutter.py: the painter's border round a sheet, ground left in a gap, a missing line) for the enemies' two rows, four over three"""
    if not _CUT:
        import types; Y = glob.glob(W + 'experiments/E-0737-*')[0]; s = open(Y + '/cutter.py').read()
        for a, b in [('len(rows) != 3', 'len(rows) != 2'), ('round(H * k / 3) + (3 if k else 0), round(H * (k + 1) / 3) - (3 if k < 2 else 0)) for k in range(3)', 'round(H * k / 2) + (3 if k else 0), round(H * (k + 1) / 2) - (3 if k < 1 else 0)) for k in range(2)'), ('if n < 2 else H', 'if n < 1 else H')]: assert s.count(a) == 1, 'E-0737 cutter.py has changed: ' + a; s = s.replace(a, b)
        m = types.ModuleType('enemycutter'); m.__file__ = Y + '/cutter.py'; exec(compile(s, 'enemycutter', 'exec'), m.__dict__); m.POSE = EPOSE; m.SHARE = [[1, 1, 1, 1], [1, 1.35, 1.35]]; _CUT['f'] = m.frames
    return _CUT['f']
def cut_enemy(u):
    if os.path.exists(f'{U0}/cut/{u}-defeated.png'): return
    o, size, note = cutter()(f'{SHEET}{u}.png'); assert len(o) == 7, (u, note); [f['im'].save(f'{U0}/cut/{u}-{p}.png') for p, f in o.items() if p != 'defeated']; o['defeated']['im'].save(f'{U0}/cut/{u}-defeated.png')
    if note or any(f['edge'] for f in o.values()): open(f'{U0}/cut-notes.txt', 'a').write(f"{u} | {'; '.join(note)} | at the sheet's edge: {[p for p, f in o.items() if f['edge']]}\n")
def load(u):
    F = {p: f'{U0}/cut/{u}-{p}.png' for R in EPOSE for p in R} if SET == 'enemy' else {ALIAS.get(p, p): f'{V}/raw/sprites/{u}-{p}.png' for p in ['idle', 'sad', 'leisure', 'rest', 'surprised', 'angry', 'talk', 'celebrate', 'work-a', 'work-b', 'walk-a', 'walk-b', 'windup', 'attack']}
    o = {}
    for p, f in F.items(): im = Image.open(f).convert('RGBA'); b = Image.new('RGBA', (im.width + 16, im.height + 16)); b.paste(im, (8, 8)); o[p] = {'im': b, 'at': [0, 0], 'cell': [0, 0, b.width, b.height]}
    return o, None, []
def people(n, seed):
    random.seed(seed)
    if SET == 'enemy':
        fs = sorted(glob.glob(EN + '/drawn/*.json')); L = [(k, v) for f in random.sample(fs, min(n, len(fs))) for d in [json.load(open(f))] for k in [random.choice(sorted(k for k in d if os.path.exists(SHEET + k + '.png')))] for v in [d[k]]]
        for k, v in L: c = v['concept']; PEOPLE[k] = {'name': f"{c['archetype']} of the {c['faction']} ({c['rank']})", 'who': c['who'], 'kit': str(c.get('weapon')), 'heightCm': 180, 'art': {**v['art'], 'surprised': ''}}
    else:
        S = json.load(open(V + '/sheets.json')); E = json.load(open(W + 'v6/envoys/envoys.json'))['envoys']; L = [(k, S[k]) for k in random.sample(sorted(k for k in S if os.path.exists(f'{V}/raw/sprites/{k}-idle.png')), n)]
        for k, a in L: PEOPLE[k] = {'name': f"{E[k]['concept'].replace('_', ' ').capitalize()} of the {E[k]['faction'].capitalize()}", 'who': E[k]['who'], 'kit': a['who'], 'heightCm': 180, 'art': a}
    return [k for k, _ in L]
def setup():
    read.load = pairs.load = load; h = read.hint; read.hint = lambda u, g: h(u, g) + columns.told(u, g); read.struck = columns.struck
    if SET != 'enemy': return
    read.G = [EPOSE[0], [], ['defeated', 'windup', 'attack']]; C = [p for R in EPOSE for p in R]; columns.CELLS = C + ['work', 'work-b']; js0 = columns.js     # the two work pictures an enemy does not have go in empty, so that tidy() stays as it is
    def js2(t):
        d = js0(t); c = d['cells']; c = {x.get('cell') or x.get('name') or x.get('picture'): x for x in c} if isinstance(c, list) else c; d['cells'] = {**c, 'work': {}, 'work-b': {}}; return d
    columns.js = js2; B = columns.BRIEF.replace('from which 12 small pictures', 'from which 7 small pictures')
    def ask_text(u): p = PEOPLE[u]; return B + f"\n\nThe character is an enemy: {p['name']}. {p['who']} {p['art']['who']} Carries: {p['kit']}.\n" + '\n'.join(f"- {n}: {p['art'].get(n) or ''}" for n in C) + f'\n\n"hurt" is struck by a blow, "debuffed" is weak under a spell, "cry" is the battle cry, "defeated" lies beaten.\nAnswer with only JSON, compact, all {len(C)} pictures: {columns.SHAPE}'
    columns.ask_text = ask_text
def moved(u, k, fr):
    """an answer from before the two prompts (point 3924) gets prompt 2's effects put over it"""
    f = f'{read.RAW}/{u}-{k}.json'; r = json.load(open(f)) if os.path.exists(f) else {'parts': 2}
    if r.get('parts') == 2: return
    if columns.lacks(u, r['answer']): os.makedirs(U0 + '/raw-first', exist_ok=True); os.replace(f, f'{U0}/raw-first/{u}-{k}.json'); return      # Opus's columns name something held that nobody was asked to find
    g = read.G[k]; j = f'{read.FX}/tmp/mv-{u}-{k}.jpg'; at = montage([(n, fr[n]['im']) for n in g], j)
    if all(abs(p - q) < .01 for n in g for p, q in zip(at[n], r['at'][n])):
        e = read.moved(j, k, g, Image.open(j).size, read.hint(u, g), sway=False)
        if e: r['answer'] = Qm.merge(r['answer'], e[0]); r['parts'] = 2; json.dump(r, open(f + '.part', 'w')); os.replace(f + '.part', f)
    os.remove(j)
def one(u):
    try: SET == 'enemy' and cut_enemy(u); columns.columns(u); fr = load(u)[0]; [moved(u, k, fr) or read.ask(u, k, fr) for k in range(3) if read.G[k]]; os.path.exists(f'{U0}/closeup/{u}.json') or closeup.weapons(json.loads(json.dumps(read.build(u, '', fr), default=float)), fr, f'{U0}/closeup/{u}.json', list(fr), call, js, F.END, read.SLOTS); return u
    except Exception as e: print('ERR', u, repr(e)[:260], flush=True)
EL = [('Fire', r'fire|flam|burn|lava|ember|torch'), ('Frost', r'\bice\b|icy|frost|snow'), ('Lightning', r'lightning|storm|spark|thunder'), ('Spirit', r'holy|sun\b|golden light|angel|blessed|spirit'), ('Dark', r'dark magic|shadow|curse|ghost|soul|necro|bone wand|violet|purple|hex|eldritch|demon')]
def data(u, tag=''):
    fr = load(u)[0]; D = json.loads(json.dumps(read.build(u, tag, fr), default=float)); closeup.put(D, f'{U0}/closeup/{u}.json'); fs = D['frames']; T = columns.columns(u); a = fs['attack']; P = PEOPLE[u]; sh = pairs.pair(u, fr, fs, tag)['windup']['shift']; how = a.get('attack') or T['attack']; f = T.get('flies') or {}; far = how in ('shoot', 'throw', 'cast', 'breathe', 'sound', 'creature')
    L = [{'at': r1(l['at']), 'what': l['what']} for l in a.get('leaves') or [] if l.get('at')]; FL = columns.FLYERS; kind = (f.get('what') or next((l['what'] for l in L if l['what'] in FL), '') or {'shoot': 'arrow', 'throw': 'thing', 'cast': 'ball', 'breathe': 'stream', 'sound': 'ring', 'creature': 'creature'}[how]) if far or (f and L) else ''
    txt = f"{P['kit']} {P['who']} {P['art'].get('attack')} {P['art'].get('windup')}".lower(); el = next((n for n, q in EL if re.search(q, txt)), 'Physical') if how in ('cast', 'breathe', 'creature') or SET == 'enemy' and re.search('burning|flaming|glowing|mage', txt + P['name'].lower()) else 'Physical'; el = 'Spirit' if el == 'Physical' and how == 'cast' else el
    o = {'k': u, 'name': P['name'], 'who': P['who'], 'how': how, 'kind': kind, 'path': f.get('path') or 'straight', 'own': f.get('colour') or '', 'count': f.get('count', 1), 'el': el, 'heavy': how == 'slam' or bool(re.search(r'two-handed|great(sword|axe|hammer|club)|huge|maul|giant', txt)), 'shift': sh, 'leaves': L, 'f': {}, 'wrong': D.get('wrong') or [], 'missing': D.get('missing') or [], 'told': {q: T.get(q) for q in ('attack', 'flies', 'sheds', 'weapon')}, 'things': [t['name'] for t in T['things']]}
    for n in fr:
        if n[:4] == 'walk' or n not in fs: continue
        im = fr[n]['im']; f = fs[n]; w, h = im.size; low = float(np.where((np.asarray(im)[..., 3] > 40).any(1))[0].max()); q = f['contact']
        o['f'][n] = {'size': [w, h], 'low': low, 'ground': r1(f['points'].get('ground') or [w / 2, low]), 'points': {a: r1(b) for a, b in f['points'].items()}, 'fx': [{**e, 'at': r1(e['at']), 'w': round(e['w']), 'h': round(e['h'])} for e in f['effects']], 'contact': {'at': r1(q['at']), 'flies': q['flies']} if q and q.get('at') else None, 'loose': [[r1(l['root']), r1(l['end'])] for l in f['loose'] if l.get('root') and l.get('end')], 'items': [{'slot': i['slot'], 'shape': i['shape'], 'ok': i['ok'], **{q: r1(i[q]) for q in ('grip', 'base', 'swing') if i.get(q)}, **({'end': r1(i[F.END[i['shape']]])} if i.get(F.END[i['shape']]) else {}), **({'glow': [r1(c) for c in i['glow']]} if i.get('glow') else {})} for i in f['items']], 'told': (T['cells'].get(n) or {}).get('effects')}
        im.save(f'{PG}/effect-marks/i/{u}-{n}.webp', quality=84)
    return o
if __name__ == '__main__':
    SET = sys.argv[1]; U = people(int((sys.argv + [20])[2]) if len(sys.argv) > 2 else 20, int(sys.argv[3]) if len(sys.argv) > 3 else 17); setup(); os.makedirs(PG + '/effect-marks/i', exist_ok=True)
    if SET == 'enemy': [cut_enemy(u) for u in U]
    with TX(7) as ex: K = [u for u in ex.map(one, U) if u]
    O = []
    for u in K:
        try: O.append(data(u))
        except Exception as e: import traceback; print('BUILD', u, traceback.format_exc()[-400:])
    json.dump(O, open(f'{H0}/raw/{SET}-units.json', 'w'), ensure_ascii=False)
    for o in O: print(o['k'], '|', o['name'], '|', o['how'], '/', o['told']['attack'], o['kind'], o['path'], o['own'], 'sheds', o['told']['sheds'], o['el'], '| leaves', [l['what'] for l in o['leaves']], '| fx', {n: [e['kind'] for e in f['fx']] for n, f in o['f'].items() if f['fx']}, '| missing', o['missing'], o['wrong'])
else: SET = os.environ.get('SET', 'enemy')
