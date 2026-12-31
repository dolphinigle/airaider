# The trait's popup: data and pictures into raw/page, the pictures packed in scripts so that a publish names few files. Run from the experiment folder: python3 -B mock/build.py
import json, glob, os, shutil, re, base64, io, sys
from PIL import Image
sys.path.insert(0, 'mock'); import data as D
R = '../../'; P = 'raw/page'; os.makedirs(P + '/i', exist_ok=True)
E = lambda n: glob.glob(f'{R}experiments/{n}*')[0]
W = json.load(open(E('E-0670') + '/where.json')); C = E('E-0670') + '/raw/cut'; slug = lambda s: re.sub(r'[^a-z]+', '-', s.lower().replace('’', '').replace("'", '')).strip('-'); URL = {}
def put(name, im, px=None, q=88):
    if px: im.thumbnail((px, px), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=4); URL[name] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
ic = lambda key, name, px=96: put(name, Image.open(f'{C}/{W[key]}.webp').convert('RGBA'), px)
G = {'Personality': 'Personality and mood', 'Mood': 'Personality and mood', 'Background': 'Backgrounds', 'Fighting style': 'Fighting styles'}
N = {'Freed Thrall': 'Freed thrall', 'Northern human': 'Northerner', 'Western human': 'Westerner', 'Eastern human': 'Easterner', 'Southern human': 'Southerner', 'Catfolk': 'Catkin'}
for t, x in D.ALL.items(): ic(f"{G.get(x['k'], 'Peoples, bodies, marks')} / {N.get(t, t)}", 't-' + slug(t), 224)
for b, (i, s) in D.BI.items(): ic('Buildings / ' + i, 'b-' + b, 128)
for a, n in D.AT.items(): ic('Skills and attributes / ' + n, 'at-' + a.lower(), 160)
SK = list(D.W.ATTR); assert len(SK) == 21, SK
for s in SK: ic('Skills and attributes / ' + s, 'sk-' + slug(s), 160)
for k, n in {'Company numbers / Work': 'work', 'Company numbers / HP': 'hp', 'Company numbers / Terror': 'terror', 'Company numbers / Morale': 'morale', 'Company numbers / Wages': 'wage', 'Company numbers / Gold': 'gold', 'Company numbers / Damage': 'damage', 'Company numbers / Critical hit': 'crit', 'Time / Weeks left': 'weeks', 'Bonds / Friends': 'friends', 'Bonds / Rivals': 'rivals', 'Bonds / Lovers': 'lovers', 'Bonds / Broke up': 'broke', 'What a unit is or does / Merc': 'merc', 'What a unit is or does / Thrall': 'thrall', 'What a unit is or does / Idle': 'idle', 'States of things and buildings / Locked': 'lock'}.items(): ic(k, n)
PICK = dict(trait='trait-b', attribute='attribute-b', injury='injury-a', mood='mood-b', fighting='fighting-a', faction='faction-b')   # of two tries each, accepted with point 4137
for c in ['skill', 'omen', 'decoration', 'item', 'enemy'] + list(PICK.values()): put('s-' + c, Image.open(f'raw/carvings/strips/{c}.webp').convert('RGB'), q=90)   # the carvings of popups.md (carvings/)
for k, v in PICK.items(): URL['s-' + k] = URL['s-' + v]
# the example company: the Roster's 48 people (E-0715), v6's names for traits and peoples, their workplaces (a few moved, to show a building with its people)
s = open(E('E-0715') + '/raw/page/data.js').read(); U = json.loads(s[s.index('{'):s.rindex('}') + 1])['U']; src = E('E-0715') + '/raw/page/i/'
J = {'Watchtower': 'guard', 'Mage Tower': 'mage', 'Kitchen': 'cook', 'Infirmary': 'infirmary', 'Torture Chamber': 'torture', 'Brewery': 'brew', 'Tailor': 'sewing', 'Guild Hall': 'guild', "Hunter's Lodge": 'hunter', 'Shrine': 'shrine', 'Farm': 'farm', 'Library': 'library', 'Apothecary': 'herbs', 'Pasture': 'pasture', '': ''}
MOVE = {10: 'brew', 11: 'arena', 13: 'tavern', 31: 'sewing', 22: 'arena', 26: 'alchemy', 28: 'alchemy', 30: 'alchemy'}; REN = {'Bandit': 'Outlaw', 'Wanderer': 'Traveler'}
RA = dict(northerner='Northern human', westerner='Western human', easterner='Eastern human', southerner='Southern human', wolfkin='Wolfkin', catkin='Catfolk', elf='Elf', dragonkin='Dragonkin', orc='Orc')
Q = open(E('E-0663') + '/mock/play/people.js').read(); Q = json.JSONDecoder().raw_decode(Q[Q.index('[{'):])[0]; q = open(E('E-0663') + '/mock/play/others.js').read(); k0 = q.index('{"n"'); q = '[' + q[k0:]; Q += [p for p in json.loads(q[:q.rindex('}') + 1] + ']') if p.get('kind') != 'captive']   # the same people on the unit page: its facts count
MORE = dict(mess=('Mess Hall', 'Mess Hall', 'Cooking'), tavern=('Taproom', 'Tavern', 'Negotiation'), bath=('Wash House', 'Bathhouse', 'Alchemy'), laundry=('Laundry', 'Laundry', 'Survival'), infirmary=('Infirmary', 'Infirmary', 'Doctor'), common=('Common Room', 'Common Room', 'Artistry'), dorm=('Dormitory', 'Dormitory', 'Athletics'), inn=('Hostel', 'Inn', 'Leadership'), slaver=('Captive Market', 'Captive Market', 'Leadership'))   # buildings no trait helps, so data.py has none of them: name at tier 1, icon, skill (ledger.json `jobs`)
for b, (n, i, k) in MORE.items(): ic('Buildings / ' + i, 'b-' + b, 128)
MERC = {'torture', 'whip', 'guard', 'obey', 'inn', 'slaver'}   # mercs only
O = []
for u in U:
    i = u['i']; ts = [REN.get(t[1], t[1]) for t in Q[i]['traits']] + [RA[u['race']], Q[i]['ori']] + (['Avatar'] if i == 4 else [])
    bad = [t for t in ts if t not in D.ALL]; assert not bad, bad
    for a in ts: assert D.OPP.get(a) not in ts, (u['n'], a)
    if u['rel']: put(u['rel'][0], Image.open(f"{src}{u['rel'][0]}.webp").convert('RGBA'), 96)
    O.append(dict(n=u['n'].split()[0], lv=u['lv'], t=u['t'], b=MOVE.get(i, J[u['job']]) or {4: 'parlor', 40: 'guild'}[i], tr=ts, r=u['r'], g=u['g'], ra=RA[u['race']], at=[round(a) for a in Q[i]['at']], sk=[[z[0], z[1], z[2]] for z in u['sk']], mo=u['mo'], rel=u['rel'] or 0, dt=Q[i]['atk']['type'], bs=[Q[i]['main'], next(z[2] for z in Q[i]['sk'] if z[0] == Q[i]['main']), int(Q[i]['atk']['imp'])])); put(f'f{i}', Image.open(f'{src}f{i}.webp').convert('RGBA'), 120)
SKB = {b: D.W.B[b][3] for b in D.W.B} | {b: MORE[b][2] for b in MORE}; no = [(i, o['n'], o['b']) for i, o in enumerate(O) if SKB[o['b']] not in [z[0] for z in o['sk']] + ['any'] and o['b'] != 'arena']; assert not no, no
BUILT = {'smithy', 'wood', 'quarry', 'pasture', 'herbs'} | {o['b'] for o in O} | (set(MORE) - {'slaver'}) | {'yard', 'train', 'envoy', 'armory'}
# the attributes and skills: what a point gives (mercs.md "Attributes"), which buildings work with it
AN = {v: k for k, v in D.AT.items()}; FA = dict(STR='How hard they hit and how much they lift', DEX='Quick hands and quick feet', INT='How fast they learn and how well they think', CHA='How much others like and follow them', CON='How much they can take')
AR = {v: [['sk-*', 'Its skills', 'each point over 10', '+5%', 1]] + {'INT': [['work', 'All skills but fighting', 'each point over 10', '+1%', 1]], 'CON': [['hp', 'HP', 'each point over 10', '+1%', 1]], 'CHA': [['gold', 'Gold from quests', 'each point over 10', '+1%', 1]]}.get(k, []) for k, v in D.AT.items()}
FS = {'Melee': 'Fights up close', 'Ranged': 'Fights from far away', 'Magic': 'Fights with spells', 'Spirit': 'Fights with prayers and nature', 'Leadership': 'Gets others to work together', 'Negotiation': 'Talks until the price is right', 'Intimidation': 'Makes others afraid', 'Roguery': 'Picks locks, pockets and lies', 'Lore': 'Knows old books and older stories', 'Artistry': 'Makes beautiful things', 'Doctor': 'Treats the sick and the wounded', 'Alchemy': 'Mixes potions, and rarely explodes', 'Cooking': 'Turns food into meals', 'Tailoring': 'Cuts and sews cloth', 'Crafting': 'Builds things out of wood', 'Smithing': 'Works hot metal', 'Mining': 'Breaks rock and finds ore', 'Nature': 'Grows and gathers plants', 'Survival': 'Lives off the wild', 'Animal Handling': 'Calms, feeds and trains animals', 'Athletics': 'Runs, climbs, lifts and swims'}
SKI = {k: dict(a=D.AT[D.W.ATTR[k]], f=FS[k], b=[b for b in D.W.B if D.W.B[b][3] == k] + [b for b in MORE if MORE[b][2] == k]) for k in SK}; ATI = {v: dict(f=FA[k], R=[r for r in AR[v] if r[0] != 'sk-*'], s=[x for x in SK if D.W.ATTR[x] == k]) for k, v in D.AT.items()}
ICO = {i: b for b, (n, i, k) in MORE.items()} | {i: b for b, (i, _) in D.BI.items()}; names = {'Obedience Classroom': 'obey'}
for x in json.load(open(R + 'v5/src/engine/data/ledger.json'))['buildings']:
    for w in x['jobs']:
        k = w['skill'].split(';')[0]
        if 'teaches' in w['skill'] or k not in SKI: continue   # lessons, and the patients' beds
        b = ICO.get(x['name'].replace('’', "'")) or {"Broker's Hall": 'obey'}.get(x['name']); assert b and b in SKI[k]['b'], (x['name'], k, b); assert ('mercs only' in w['skill']) == (b in MERC), x['name']
json.dump([dict(i=n, b=o['b'], wn=dict([(b, D.W.B[b][0]) for b in D.W.B] + [(b, MORE[b][0]) for b in MORE])[o['b']], work={v: k for k, v in ICO.items()}[o['b']], n=o['n']) for n, o in enumerate(O)], open('raw/work.json', 'w'), ensure_ascii=False)
# the other kinds (more.py): pictures, faces of enemy kinds, who has it
import more as M
SP = '/mnt/work/airaider/airaider-sprites-v6/enemy/'; AS = '/mnt/work/airaider/assets/v6/decorations/'; CA = R + 'docs/img/concept-art/'
def pic(k, px):
    if k in URL or k[1:2] != ':': assert k in URL, k; return
    a, n = k.split(':', 1)
    if a == 'E': x, y, w, h = json.load(open(SP + n + '.json'))['poses']['idle']['box']; put(k, Image.open(SP + n + '.webp').crop((x, y, w if x + w > 1e9 else x + w, y + h)), 400)
    elif a == 'V': put(k, Image.open(AS + n + '.webp').convert('RGBA'), 400)
    else: ic(M.SHEET[a] + ' / ' + n, k, px)
def face(kind):
    f = ICON.get(kind)
    if f: put('K:' + kind, Image.open(f).convert('RGBA'), 200); return
    for f in sorted(glob.glob(SP + slug(kind) + '-*-normal-a.json')):
        q = json.load(open(f))['poses']['idle']; h = q['points'].get('head')
        if not h: continue
        x, y, w, t = q['box']; z = .2 * t; cx, cy = x + h[0] * w, y + h[1] * t; put('K:' + kind, Image.open(f[:-4] + 'webp').crop([round(v) for v in (max(x, cx - z), max(y, cy - z), min(x + w, cx + z), min(y + t, cy + z))]), 224); return
    raise SystemExit('no face for ' + kind)
TY = [[c.strip() for c in l.split('|')] for l in open('types/table.txt') if l.strip() and l[0] != '#']; assert len(TY) == 36
TO = {t[0]: f'types/raw/cut/y-{i % 9}-{i // 9}.webp' for i, t in enumerate(TY)}; ICON = {k: f for k, f in TO.items() if os.path.exists(f)}   # the drawn icons (types/prompts.py: type n is sheet n % 9, place n // 9)
XS = {}; BAL = json.load(open(R + 'v5/src/engine/data/balance.json'))['goods']; Gn = lambda g: g[0].upper() + g[1:]
def prod(d):   # a production building's week, from the game's own sums (Work.md part 10): work = 1 + 0.5 a level over 1, a tile takes 1 work, tier 2 +10%, a toggle of tier 2 +50% and takes goods worth 25%
    W_ = 0.
    for i, o in enumerate(O):
        if o['b'] != d['b']: continue
        l = next(z[2] for z in o['sk'] if z[0] == d['skill']); up = sum(int(r[3].strip('+%')) for t in o['tr'] for _, rs in D.ALL[t]['R'] for r in rs if r[0] == 'b-' + d['b'] and r[3][0] == '+'); W_ += (1 + .5 * (l - 1)) * (1 + up / 100)
    n = sum(t[2] for t in d['tiles']); assert n <= d['own'] and n - 1 < W_, (n, W_); eff = 1.6; made, use = [], {}
    left = W_
    for g, k, t in d['tiles']:
        r = BAL[g]['sources'][k]; assert r['building'] == d['v5']; w = min(t, left); left -= w; m = w * eff / r['work']; made.append((g, t, m))
        for a, b in r['inputs'].items(): use[a] = use.get(a, 0) + m * b
    tn, tg = d['tog']; tu = .25 * W_ / BAL[tg]['value']; f = lambda v: f'{v:,.0f}'
    rows = [('G:' + Gn(g), Gn(g), f'{t} tiles', '+' + f(m), 1, '') for g, t, m in made]
    us = [('G:' + Gn(g), Gn(g), f"{d['stock'][g]} in stock, enough for {d['stock'][g] / v:.0f} weeks", '−' + f(v), -1, '') for g, v in use.items()] + [('G:' + Gn(tg), Gn(tg), f"{tn} · {d['stock'][tg]} in stock, enough for {d['stock'][tg] / tu:.0f} weeks", '−' + f(tu), -1, '')]
    print('  ', d['v5'], 'work', round(W_, 2), 'made', [(g, round(m, 1)) for g, _, m in made], 'used', {k: round(v, 1) for k, v in use.items()}, tn, round(tu, 1))
    return dict(L=[('Makes each week|+' + f(sum(m for *_, m in made)), rows), ('Uses each week|−' + f(sum(use.values()) + tu), us)],
      R0=[('', [('sk-' + slug(d['skill']), d['skill'], 'the skill used here', '', 0, 's:' + d['skill']), ('work', 'Work', 'of all workers', f'{W_:.1f}', 0, ''), ('N:Effectiveness', 'Effectiveness', f'tier 2 +10%, {tn} +50%', '160%', 1, ''), ('H:Tiles', 'Tiles', 'at work', f"{n} of {d['own']}", 0, '')])])
KD = {}
for l in open(R + 'docs/design/enemy-types.md'):
    c = [x.strip() for x in l.strip().strip('|').split('|')]
    if len(c) == 4 and c[0] not in ('Enemy', '---') and '-' not in c[2][:2]: KD.setdefault(c[0], [{'Storm': 'Lightning'}.get(x, x) for x in c[2:]])
for n, x in M.X.items():
    if 'prod' in x: x |= prod(x['prod'])
    if 'e' in x:   # an enemy: its splash, its figure, what its kind resists and is weak to
        e = x['e']; m = Image.open(f'/mnt/work/airaider/airaider-enemies-v6/splash/{e}.webp').convert('RGB'); put('e:' + e, m, 1012, 80); pic('E:' + e, 400); x['res'], x['weak'] = KD[x['kind']]
        for k in ['D:' + v for v in (x['res'], x['weak'], x['el'])] + [x['ab'][0]] + [y[0] for y in x['mods']] + ['M:' + q for q in x['q']] : pic(k, 96)
    pic(x['img'], 224)
    for _, rs in x.get('L', []) + x.get('R', []) + x.get('R0', []):
        for r in rs: pic(r[0], 96)
    k = x['s']
    if k == 'criers': k = 's-criers'; put(k, Image.open(CA + 'dialog-strips/criers.webp').convert('RGB').crop((224, 0, 336, 330)))
    elif k[:2] == 'B:': _, b, t = k.split(':'); put(k, Image.open(CA + f'building-strips/{b}.webp').convert('RGB').crop((112 * int(t) - 112, 0, 112 * int(t), Image.open(CA + f'building-strips/{b}.webp').height)))
    else: k = 's-' + k
    w = x.get('who'); T = lambda q: [i for i, p in enumerate(Q) if q(p)]
    if w == 'inj': w = T(lambda p: any(y[0] == n for y in p['inj']))
    elif w == 'mood': w = T(lambda p: any(y[1] == n for y in p['sp']))
    elif w == 'atk': w = T(lambda p: p['atk']['name'] == n)
    elif w == 'mod': w = T(lambda p: n in p['atk']['mods'])
    elif w == 'type': w = T(lambda p: p['atk']['type'] == x['kinds'])
    elif w == 'heal': w = T(lambda p: any(y[1] <= x['star'] for y in p['inj']))
    elif w == 'tribe': w = [i for i, o in enumerate(O) if o['ra'] == 'Wolfkin']
    elif isinstance(w, str) and w[:2] == 'b:': w = [i for i, o in enumerate(O) if o['b'] == w[2:]]
    elif isinstance(w, str): w = [i for i, o in enumerate(O) if any(z[0] == w for z in o['sk'])]
    d = {**x, 's': k, 'who': w}; d.pop('prod', None)
    if x.get('who') in ('atk', 'mod', 'type'): d['bat'] = 1; d['wide'] = 1
    if 'kinds' in x: d['K'] = [['Weak to it', M.WK[x['kinds']]], ['Resists it', M.RS[x['kinds']]]]; [face(q) for q in M.WK[x['kinds']] + M.RS[x['kinds']]]
    XS[n] = d
for x in XS.values():
    for _, rs in x.get('L', []) + x.get('R', []):
        for r in rs: assert not r[5] or r[5][0] != 'x' or r[5][2:] in XS, r
# the 36 enemy types: weak and resist (enemy-types.md), the classes they mostly send (enemy-classes.json); the icons are types/
CJ = dict([c.strip() for c in l.split('|')] for l in open('types/classes.txt')); EC = json.load(open(R + 'docs/design/enemy-classes.json')); YS = {}; assert set(KD) == {t[0] for t in TY}, set(KD) ^ {t[0] for t in TY}
for n, f, a in TY:
    face(n); k = EC['kinds'][slug(n)]; top = max(k.values()); re_, we = [None if v.lower() == 'none' else v for v in KD[n]]
    YS[n] = dict(f=f, a=a, res=re_, weak=we, cls=[[c['name'].split(' / ')[0], CJ[c['name']], 'sk-' + c['cls'].lower()] for c in EC['classes'] if k[c['name']] == top])
    for v in (re_, we): v and pic('D:' + v, 96)
pic('Y:Front of the line', 96); pic('Y:Back of the line', 96)
# popups.md as the page's second view: the document is the source, the page only shows it
import html
def md(t):
    t = html.escape(t, quote=False); t = re.sub(r'!?\[([^\]]*)\]\([^)]*\)', r'\1', t); t = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', t); t = re.sub(r'(?<!\*)\*(?!\*)(.+?)\*', r'<i>\1</i>', t); return re.sub(r'`([^`]*)`', r'<code>\1</code>', t)
def doc(s):
    o = []; L = s.split('\n'); i = 0
    while i < len(L):
        l = L[i]
        if l.startswith('|'):
            T = []
            while i < len(L) and L[i].startswith('|'): T.append([md(c.strip()) for c in L[i].strip('|').split('|')]); i += 1
            o.append('<table><thead><tr>' + ''.join(f'<th>{c}</th>' for c in T[0]) + '</tr></thead><tbody>' + ''.join('<tr>' + ''.join(f'<td data-l="{re.sub("<.*?>", "", h)}">{c}</td>' for h, c in zip(T[0], r)) + '</tr>' for r in T[2:]) + '</tbody></table>'); continue
        m = re.match(r'(#+) (.*)', l)
        if m: o.append(f'<h{len(m[1])}>{md(m[2])}</h{len(m[1])}>')
        elif re.match(r'(\d+\.|-) ', l): o.append(f'<p class="li">{md(l)}</p>')
        elif l.strip(): o.append(f'<p>{md(l)}</p>')
        i += 1
    return ''.join(o)
DOC = doc(open(R + 'docs/design/popups.md').read())
open(P + '/data.js', 'w').write('window.T=' + json.dumps(D.ALL, ensure_ascii=False, separators=(',', ':')) + ';window.KINDS=' + json.dumps(D.ORDER, ensure_ascii=False) + ';window.B=' + json.dumps({b: [n, int(b in BUILT), int(b in MERC)] for b, n in [(b, D.W.B[b][0]) for b in D.W.B] + [(b, MORE[b][0]) for b in MORE]}, ensure_ascii=False) + ';window.U=' + json.dumps(O, ensure_ascii=False) + ';window.S=' + json.dumps(SKI, ensure_ascii=False) + ';window.A=' + json.dumps(ATI, ensure_ascii=False) + ';window.XX=' + json.dumps(XS, ensure_ascii=False) + ';window.Y=' + json.dumps(YS, ensure_ascii=False) + ';window.XG=' + json.dumps(M.GROUP, ensure_ascii=False) + ';window.DOC=' + json.dumps(DOC, ensure_ascii=False))
K = sorted(URL)
for n in range(4): open(f'{P}/p{n}.js', 'w').write('window.URLS??={};Object.assign(URLS,' + json.dumps({k: URL[k] for k in K[n::4]}) + ')')
q = E('E-0703') + '/raw/page'; shutil.copy(q + '/mw.woff2', P); shutil.copy(q + '/i/ground.webp', P + '/i/')
Image.open(R + 'docs/img/concept-art/merc/unit-page-1-merc.jpg').convert('RGB').resize((1920, 1080), Image.LANCZOS).save(P + '/i/unit.webp', quality=80)
[Image.open(R + f'docs/img/concept-art/screens/{f}.jpg').convert('RGB').save(P + f'/i/{f}.webp', quality=90) for f in ('quest-1-selection', 'quest-2-assignment')]   # the page's view of the quest screens
Image.open(R + 'docs/img/concept-art/screens/midquest-1-fight.jpg').convert('RGB').resize((1920, 1080), Image.LANCZOS).save(P + '/i/fight.webp', quality=80)   # behind an enemy
Image.open(R + 'docs/img/concept-art/screens/paper-2-company-week.jpg').convert('RGB').resize((1920, 1080), Image.LANCZOS).save(P + '/i/paper.webp', quality=80)   # behind a person: the paper their face was pressed in
for f in ('index.html', 'style.css', 'page.js'): shutil.copy('mock/play/' + f, P)
print(len(D.ALL), 'traits', len(URL), 'pictures', sum(os.path.getsize(os.path.join(d, f)) for d, _, l in os.walk(P) for f in l) // 1024, 'KB; not built:', [D.W.B[b][0] for b in D.W.B if b not in BUILT])
