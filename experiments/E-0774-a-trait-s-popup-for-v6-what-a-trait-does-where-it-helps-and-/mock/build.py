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
for b, (i, s) in D.BI.items(): ic('Buildings / ' + i, 'b-' + b, 128); put('s-' + b, Image.open(f'{R}docs/img/concept-art/building-strips/{s}.webp').convert('RGB').resize((300, 182), Image.LANCZOS))
for a, n in D.AT.items(): ic('Skills and attributes / ' + n, 'at-' + a.lower())
for s in ('Melee', 'Ranged', 'Magic', 'Spirit'): ic('Skills and attributes / ' + s, 'sk-' + s.lower())
for k, n in {'Company numbers / Work': 'work', 'Company numbers / Morale': 'morale', 'Company numbers / Wages': 'wage', 'Company numbers / Gold': 'gold', 'Company numbers / Damage': 'damage', 'Company numbers / Critical hit': 'crit', 'Time / Weeks left': 'weeks', 'Bonds / Friends': 'friends', 'Bonds / Rivals': 'rivals', 'Bonds / Lovers': 'lovers', 'Bonds / Broke up': 'broke', 'What a unit is or does / Merc': 'merc', 'What a unit is or does / Thrall': 'thrall', 'What a unit is or does / Idle': 'idle', 'States of things and buildings / Locked': 'lock', 'Buildings / Infirmary': 'b-infirmary'}.items(): ic(k, n)
put('s-', Image.open(R + 'docs/img/concept-art/dialog-strips/leaves.webp').convert('RGB'), 336)
# the example company: the Roster's 48 people (E-0715), v6's names for traits and peoples, their workplaces (a few moved, to show a building with its people)
s = open(E('E-0715') + '/raw/page/data.js').read(); U = json.loads(s[s.index('{'):s.rindex('}') + 1])['U']; src = E('E-0715') + '/raw/page/i/'
J = {'Watchtower': 'guard', 'Mage Tower': 'mage', 'Kitchen': 'cook', 'Infirmary': 'infirmary', 'Torture Chamber': 'torture', 'Brewery': 'brew', 'Tailor': 'sewing', 'Guild Hall': 'guild', "Hunter's Lodge": 'hunter', 'Shrine': 'shrine', 'Farm': 'farm', 'Library': 'library', 'Apothecary': 'herbs', 'Pasture': 'pasture', '': ''}
MOVE = {10: 'wood', 11: 'arena', 13: 'quarry', 31: 'smithy', 22: 'arena'}; REN = {'Bandit': 'Outlaw', 'Wanderer': 'Traveler'}
RA = dict(northerner='Northern human', westerner='Western human', easterner='Eastern human', southerner='Southern human', wolfkin='Wolfkin', catkin='Catfolk', elf='Elf', dragonkin='Dragonkin', orc='Orc')
ORI = {4: 'Bisexual', 9: 'Gay', 17: 'Asexual', 25: 'Bisexual', 30: 'Gay'}; O = []
for u in U:
    i = u['i']; ts = [REN.get(t[1], t[1]) for t in u['tr']] + [RA[u['race']], ORI.get(i, 'Straight')] + (['Avatar'] if i == 4 else [])
    bad = [t for t in ts if t not in D.ALL]; assert not bad, bad
    for a in ts: assert D.OPP.get(a) not in ts, (u['n'], a)
    O.append(dict(n=u['n'].split()[0], lv=u['lv'], t=u['t'], b=MOVE.get(i, J[u['job']]), tr=ts)); put(f'f{i}', Image.open(f'{src}f{i}.webp').convert('RGBA'), 120)
BUILT = {o['b'] for o in O} | {'yard', 'train', 'envoy', 'armory'}
open(P + '/data.js', 'w').write('window.T=' + json.dumps(D.ALL, ensure_ascii=False, separators=(',', ':')) + ';window.KINDS=' + json.dumps(D.ORDER, ensure_ascii=False) + ';window.B=' + json.dumps({b: [D.W.B[b][0], int(b in BUILT)] for b in D.W.B} | {'infirmary': ['Infirmary', 1]}, ensure_ascii=False) + ';window.U=' + json.dumps(O, ensure_ascii=False))
K = sorted(URL)
for n in range(3): open(f'{P}/p{n}.js', 'w').write('window.URLS??={};Object.assign(URLS,' + json.dumps({k: URL[k] for k in K[n::3]}) + ')')
q = E('E-0703') + '/raw/page'; shutil.copy(q + '/mw.woff2', P); shutil.copy(q + '/i/ground.webp', P + '/i/')
Image.open(R + 'docs/img/concept-art/merc/unit-page-1-merc.jpg').convert('RGB').resize((1920, 1080), Image.LANCZOS).save(P + '/i/unit.webp', quality=80)
for f in ('index.html', 'style.css', 'page.js'): shutil.copy('mock/play/' + f, P)
print(len(D.ALL), 'traits', len(URL), 'pictures', sum(os.path.getsize(os.path.join(d, f)) for d, _, l in os.walk(P) for f in l) // 1024, 'KB; not built:', [D.W.B[b][0] for b in D.W.B if b not in BUILT])
