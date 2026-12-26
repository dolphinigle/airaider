"""Pictures and data of the working fort screen -> mock/play/art.js (git-ignored). The fort: raw/fort.png (fort.cjs, from E-0674); faces: the final v6 units (E-0669 raw/faces); icons: E-0670's woodcuts; cards, sheets, the top bar: E-0675 mock/. python3 mock/assets.py"""
import base64, glob, io, json, os, re, shutil, sys, numpy as np
from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); X = lambda n: glob.glob(f'../E-{n}-*')[0] + '/'; sys.path.insert(0, X('0675') + 'mock'); from parts import cards, clean; from bar import bar
IC = X('0670'); W = json.load(open(IC + 'where.json')); LOW = {k.lower(): k for k in W}; ART = {}
def put(k, im, q=88): b = io.BytesIO(); im.save(b, 'WEBP', quality=q, alpha_quality=88, method=4); ART[k] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
def icon(k, name, z=112): put(k, Image.open(f'{IC}raw/cut/{W[LOW[name.lower()]]}.webp').convert('RGBA').resize((z, z), Image.LANCZOS))
for f in ('fort', 'start'):
    if os.path.exists(f'raw/{f}.png'): put(f, Image.open(f'raw/{f}.png').convert('RGB').resize((2560, 1440), Image.LANCZOS), 90)
cards(put, IC + 'raw/paper/')
css = open(X('0669') + 'mock/play/paper-ground.css').read(); g = Image.open(io.BytesIO(base64.b64decode(re.search(r'--ground:url\(data:image/\w+;base64,([^)]+)\)', css)[1]))).convert('RGB')
clean(put, g, 'tray', 1728, 330, 0, 750); clean(put, g, 'menu', 76, 700, 200, 60); clean(put, g, 'goods', 192, 1020, 1728, 60); clean(put, g, 'lay', 330, 72, 900, 100); clean(put, g, 'ctl', 330, 330, 1200, 700)
put('land', Image.open(IC + 'raw/paper/w-strip.webp').convert('RGBA'), 84)
M = 'Menus and layers / '; MENU = [('build', 'Build', M + 'Build'), ('goods', 'Goods', M + 'Goods'), ('quests', 'Quests', M + 'Quests'), ('paper', 'Paper', M + 'Paper'), ('map', 'Map', M + 'Map'), ('market', 'Market', M + 'Market menu'), ('roster', 'Roster', M + 'Roster'), ('plan', 'Week plan', M + 'Week plan'), ('items', 'Items', M + 'Items'), ('relics', 'Relics', 'Quest and route / Hoard'), ('unknowns', 'Unknowns', M + 'Unknowns'), ('report', 'Report', M + 'Report')]
for k, _, n in MENU: icon('m-' + k, n)
for k, n in dict(pretty=M + 'Pretty view', data=M + 'Data view', jobs=M + 'Jobs', toggles=M + 'Toggles', decor=M + 'Decorate', idle='What a unit is or does / Idle', merc='What a unit is or does / Merc', thrall='What a unit is or does / Thrall', hurt='What a unit is or does / Hurt', up='Company numbers / Experience', nature='Skills and attributes / Nature', lock='States of things and buildings / Locked', weeks='Time / Weeks left', eff='Company numbers / Work', happy='Company numbers / Morale', gold='Company numbers / Gold', gem='Company numbers / Prestige', inj='Company numbers / Injuries', quest='What a unit is or does / On a quest').items(): icon('i-' + k, n)
G = json.loads(open(X('0669') + 'mock/play/goods-data.js').read().split('=', 1)[1].rstrip(';\n')); FIX = {'practice-weapons': 'Practice weapons'}
for b in G:
    icon('b-' + b['b'].replace(' ', '-').replace("'", ''), 'Buildings / ' + b['b'])
    for x in b['L']:
        n = 'goods / ' + x['n'].lower()
        if n in LOW: icon('g-' + x['id'], n)
        else: print('no icon', x['n'])
for b in {u for g in G for x in g['L'] if not x['lock'] for u in x['by']} | {'Gate', 'Dormitory', 'War Room', 'Tavern', 'Library', 'Infirmary', 'Prison', 'Mage Tower', 'Embassy'}: icon('b-' + b.replace(' ', '-').replace("'", ''), 'Buildings / ' + b)
# the company: name, face, rarity (stars), level, Nature, where the unit works, thrall
U = [l.split('|') for l in '''Rusk|wolfkin-man--survival-1|4|12|9|Hunter's Lodge|
Nia|southerner-woman--nature-1|3|10|8|Farm|
Hesk|orc-man--smithing-5|5|14|7|Smithy|
Ama|easterner-woman--nature-2|3|9|7|Pasture|
Pell|elf-man--thrall-nature-5|2|7|6|Farm|t
Mira|elf-woman--artistry-4|4|11|6|Atelier|
Odo|northerner-man--nature-4|2|8|5|Work Yard|
Torv|northerner-man--survival-4|3|10|5|quest|
Dagna|northerner-woman--thrall-mining-4|2|6|4|Mine|t
Tamsin|southerner-woman--alchemy-5|1|4|4|idle|
Kell|southerner-man--mining-5|3|9|3|Mine|
Garrow|westerner-man--cooking-4|2|7|3|Kitchen|
Bram|westerner-man--crafting-3|2|6|2|hurt|
Sigrid|northerner-woman--weapon-and-shield-2|4|13|2|quest|
Vosk|orc-man--thrall-mining-4|3|8|2|Mine|t
Lene|northerner-woman--cooking-3|2|7|2|Kitchen|
Brann|northerner-man--weapon-and-shield-1|3|11|1|quest|
Ysolde|elf-woman--intimidation-7|5|15|1|Alchemy Lab|
Corr|catkin-man--thrall-crafting-3|1|3|1|Workshop|t
Halla|easterner-woman--alchemy-3|2|6|1|Alchemy Lab|
Fenn|wolfkin-man--polearm-3|3|9|1|War Room|
Iska|catkin-woman--polearm-3|4|12|1|Tavern|
Marro|southerner-man--smithing-3|2|8|0|Smithy|
Tova|southerner-woman--crafting-4|1|5|0|Workshop|
Wenna|wolfkin-woman--intimidation-3|3|10|0|Prison|
Ost|dragonkin-man--thrall-crafting-5|3|7|0|Smithy|t
Rhea|dragonkin-woman--elemental-4|4|13|0|Embassy|'''.split('\n')]
for i, u in enumerate(U): put(f'u{i}', Image.open(f"{X('0669')}raw/faces/{u[1]}-f.webp").convert('RGBA'), 92)
BARJS = bar(put, icon)
L = X('0673') + 'raw/look/'; put('b-bar3', Image.open(L + 'w-bar-early.png').convert('RGB'), 96); early = json.dumps(''.join(f'<span style="left:{a}px;width:{b - a}px" data-tip="{t}"></span>' for a, b, t in json.load(open(L + 'w-early.json'))))
BARJS += f''';window.BAR3='<img alt="" src="'+ART['b-bar3']+'">'+{early}+BAR2.slice(BAR2.indexOf('<button'))''' # the bar of the first weeks (join7.py)
D = dict(MENU=[[k, n] for k, n, _ in MENU], UNITS=[[u[0], int(u[2]), int(u[3]), int(u[4]), u[5], bool(u[6])] for u in U], ROOMS={f: json.load(open(f'raw/{f}.json')) for f in ('fort', 'start') if os.path.exists(f'raw/{f}.json')}, GOODS=G)
open('mock/play/art.js', 'w').write('window.ART=' + json.dumps(ART) + BARJS + ''.join(f';window.{k}={json.dumps(v)}' for k, v in D.items())); shutil.copy(X('0667') + 'mock/play/spectral.woff2', 'mock/play/'); print(len(ART), 'pictures', os.path.getsize('mock/play/art.js') // 1024, 'KB', len(U), 'units')
# the full goods list (accepted, point 2504; E-0669 goods.html) with the woodcut icons, laid over the fort -> play/goods.html, art-goods.js
Q = X('0669') + 'mock/play/'; O = json.loads(open(Q + 'goods-art.js').read().split('=', 1)[1].rstrip(';\n')); N = {'store': O['store']}
for b in G:
    for k in [b['b']] + [u for x in b['L'] if not x['lock'] for u in x['by']]: i = 'b-' + k.replace(' ', '-').replace("'", ''); N[re.sub('[A-Z]', lambda m: m[0], 'b-' + k.strip().replace(' ', '-').replace("'", ''))] = ART[i]
    for x in b['L']: N['g-' + x['id']] = ART.get('g-' + x['id'], O.get('g-' + x['id']))
open('mock/play/art-goods.js', 'w').write('window.ART = ' + json.dumps(N) + ';window.GOODS=' + json.dumps(G) + ';\n')
h = open(Q + 'goods.html').read()
def r(a, b, n=1): global h; assert h.count(a) == n, (h.count(a), a); h = h.replace(a, b)
r('<script src="goods-art.js"></script><script src="goods-data.js"></script>', '<script src="art-goods.js"></script>'); r('html,body{background:#0d0a08;', 'html,body{background:none;'); r(' g.style.backgroundImage = `url(${ART.fort})`;', ''); r('height:1034px;', 'height:1020px;')
h = re.sub(r"const z = Math\.min\(innerWidth / 1920, innerHeight / 1080\); g\.style\.transform = `[^`]*`;", "g.style.transform = 'translate(0,-46px)';", h); r('.gr>img{width:54px;height:54px;border-radius:8px;border:2px solid #6d5231}', '.gr>img{width:58px;height:58px;margin-left:-2px}'); r('#c .l img{width:70px;height:70px;border-radius:9px;border:2px solid #6d5231}', '#c .l img{width:70px;height:70px}')
r("addEventListener('keydown'", "addEventListener('click', e => { if (!e.target.closest('#p,#c') && e.target.isConnected) parent.postMessage('close', '*'); });\naddEventListener('keydown'"); shutil.copy(Q + 'paper-ground.css', 'mock/play/'); open('mock/play/goods.html', 'w').write(h); print(len(N), 'in the goods list')
