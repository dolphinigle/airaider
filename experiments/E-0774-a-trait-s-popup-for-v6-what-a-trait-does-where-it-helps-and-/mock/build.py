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
for k, n in {'Company numbers / Work': 'work', 'Company numbers / HP': 'hp', 'Company numbers / Terror': 'terror', 'Company numbers / Morale': 'morale', 'Company numbers / Wages': 'wage', 'Company numbers / Gold': 'gold', 'Company numbers / Damage': 'damage', 'Company numbers / Critical hit': 'crit', 'Time / Weeks left': 'weeks', 'Bonds / Friends': 'friends', 'Bonds / Rivals': 'rivals', 'Bonds / Lovers': 'lovers', 'Bonds / Broke up': 'broke', 'What a unit is or does / Merc': 'merc', 'What a unit is or does / Thrall': 'thrall', 'What a unit is or does / Idle': 'idle', 'States of things and buildings / Locked': 'lock', 'Buildings / Infirmary': 'b-infirmary'}.items(): ic(k, n)
put('s-', Image.open(R + 'docs/img/concept-art/dialog-strips/leaves.webp').convert('RGB').crop((224, 0, 336, 232)))   # stands in until the carvings of popups.md are drawn
WORD = ['common', 'uncommon', 'rare', 'epic', 'legendary']; ST = lambda t, r: ('thrall-' if t else 'merc-') + WORD[int(r) - 1] + ('-half' if r % 1 else '')
# the example company: the Roster's 48 people (E-0715), v6's names for traits and peoples, their workplaces (a few moved, to show a building with its people)
s = open(E('E-0715') + '/raw/page/data.js').read(); U = json.loads(s[s.index('{'):s.rindex('}') + 1])['U']; src = E('E-0715') + '/raw/page/i/'
J = {'Watchtower': 'guard', 'Mage Tower': 'mage', 'Kitchen': 'cook', 'Infirmary': 'infirmary', 'Torture Chamber': 'torture', 'Brewery': 'brew', 'Tailor': 'sewing', 'Guild Hall': 'guild', "Hunter's Lodge": 'hunter', 'Shrine': 'shrine', 'Farm': 'farm', 'Library': 'library', 'Apothecary': 'herbs', 'Pasture': 'pasture', '': ''}
MOVE = {10: 'wood', 11: 'arena', 13: 'quarry', 31: 'smithy', 22: 'arena'}; REN = {'Bandit': 'Outlaw', 'Wanderer': 'Traveler'}
RA = dict(northerner='Northern human', westerner='Western human', easterner='Eastern human', southerner='Southern human', wolfkin='Wolfkin', catkin='Catfolk', elf='Elf', dragonkin='Dragonkin', orc='Orc')
ORI = {4: 'Bisexual', 9: 'Gay', 17: 'Asexual', 25: 'Bisexual', 30: 'Gay'}; O = []
def clean(im):   # the Roster's copies still have a strip of magenta at an edge here and there: cut it off, keep 3:4
    import numpy as np
    a = np.asarray(im).astype(int); m = ((a[..., 0] > 150) & (a[..., 2] > 130) & (a[..., 1] < 90)).mean(0) > .3; w, h = im.size; l = max([x + 1 for x in range(30) if m[x]] or [0]); r = min([x for x in range(w - 30, w) if m[x]] or [w])
    if (l, r) == (0, w): return im
    print('magenta edge', i, l, w - r); nw = r - l - 4; nh = round(nw * h / w); return im.crop((l + 2, h - nh, l + 2 + nw, h))
for u in U:
    i = u['i']; ts = [REN.get(t[1], t[1]) for t in u['tr']] + [RA[u['race']], ORI.get(i, 'Straight')] + (['Avatar'] if i == 4 else [])
    bad = [t for t in ts if t not in D.ALL]; assert not bad, bad
    for a in ts: assert D.OPP.get(a) not in ts, (u['n'], a)
    st = ST(u['t'], u['r']); URL.get('w-' + st) or put('w-' + st, Image.open(f'{R}docs/img/concept-art/merc/strips/{st}.webp').convert('RGB'), 700)
    put(f's{i}', clean(Image.open(f'{src}s{i}.webp').convert('RGB')).resize((495, 660), Image.LANCZOS), q=80)
    if u['rel']: put(u['rel'][0], Image.open(f"{src}{u['rel'][0]}.webp").convert('RGBA'), 96)
    O.append(dict(n=u['n'].split()[0], lv=u['lv'], t=u['t'], b=MOVE.get(i, J[u['job']]), tr=ts, st=st, r=u['r'], g=u['g'], ra=RA[u['race']], at=[a[0] + a[1] for a in u['at']], sk=[[z[0], z[1], z[2]] for z in u['sk']], mo=u['mo'], rel=u['rel'] or 0)); put(f'f{i}', Image.open(f'{src}f{i}.webp').convert('RGBA'), 120)
BUILT = {o['b'] for o in O} | {'yard', 'train', 'envoy', 'armory'}
# the attributes and skills: what a point gives (mercs.md "Attributes"), which buildings work with it
AN = {v: k for k, v in D.AT.items()}; FA = dict(STR='How hard they hit and how much they lift', DEX='Quick hands and quick feet', INT='How fast they learn and how well they think', CHA='How much others like and follow them', CON='How much they can take')
AR = {v: [['sk-*', 'Its skills', 'each point over 10', '+5%', 1]] + {'INT': [['work', 'All skills but fighting', 'each point over 10', '+1%', 1]], 'CON': [['hp', 'HP', 'each point over 10', '+1%', 1]], 'CHA': [['gold', 'Gold from quests', 'each point over 10', '+1%', 1]]}.get(k, []) for k, v in D.AT.items()}
FS = {'Melee': 'Fights up close', 'Ranged': 'Fights from far away', 'Magic': 'Fights with spells', 'Spirit': 'Fights with prayers and nature', 'Leadership': 'Gets others to work together', 'Negotiation': 'Talks until the price is right', 'Intimidation': 'Makes others afraid', 'Roguery': 'Picks locks, pockets and lies', 'Lore': 'Knows old books and older stories', 'Artistry': 'Makes beautiful things', 'Doctor': 'Treats the sick and the wounded', 'Alchemy': 'Mixes potions, and rarely explodes', 'Cooking': 'Turns food into meals', 'Tailoring': 'Cuts and sews cloth', 'Crafting': 'Builds things out of wood', 'Smithing': 'Works hot metal', 'Mining': 'Breaks rock and finds ore', 'Nature': 'Grows and gathers plants', 'Survival': 'Lives off the wild', 'Animal Handling': 'Calms, feeds and trains animals', 'Athletics': 'Runs, climbs, lifts and swims'}
SKI = {k: dict(a=D.AT[D.W.ATTR[k]], f=FS[k], b=[b for b in D.W.B if D.W.B[b][3] == k] + (['infirmary'] if k == 'Doctor' else [])) for k in SK}; ATI = {v: dict(f=FA[k], R=[r for r in AR[v] if r[0] != 'sk-*'], s=[x for x in SK if D.W.ATTR[x] == k]) for k, v in D.AT.items()}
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
open(P + '/data.js', 'w').write('window.T=' + json.dumps(D.ALL, ensure_ascii=False, separators=(',', ':')) + ';window.KINDS=' + json.dumps(D.ORDER, ensure_ascii=False) + ';window.B=' + json.dumps({b: [D.W.B[b][0], int(b in BUILT)] for b in D.W.B} | {'infirmary': ['Infirmary', 1]}, ensure_ascii=False) + ';window.U=' + json.dumps(O, ensure_ascii=False) + ';window.S=' + json.dumps(SKI, ensure_ascii=False) + ';window.A=' + json.dumps(ATI, ensure_ascii=False) + ';window.DOC=' + json.dumps(DOC, ensure_ascii=False))
K = sorted(URL)
for n in range(4): open(f'{P}/p{n}.js', 'w').write('window.URLS??={};Object.assign(URLS,' + json.dumps({k: URL[k] for k in K[n::4]}) + ')')
q = E('E-0703') + '/raw/page'; shutil.copy(q + '/mw.woff2', P); shutil.copy(q + '/i/ground.webp', P + '/i/')
Image.open(R + 'docs/img/concept-art/merc/unit-page-1-merc.jpg').convert('RGB').resize((1920, 1080), Image.LANCZOS).save(P + '/i/unit.webp', quality=80)
for f in ('index.html', 'style.css', 'page.js'): shutil.copy('mock/play/' + f, P)
print(len(D.ALL), 'traits', len(URL), 'pictures', sum(os.path.getsize(os.path.join(d, f)) for d, _, l in os.walk(P) for f in l) // 1024, 'KB; not built:', [D.W.B[b][0] for b in D.W.B if b not in BUILT])
