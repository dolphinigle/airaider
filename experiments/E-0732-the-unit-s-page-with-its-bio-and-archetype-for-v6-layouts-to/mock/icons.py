"""The finished v6 icons (E-0670 where.json, colour woodcuts) under the names unit.html uses -> icons.js (window.ART and V6). Usage: icons.py
On the picture an icon takes its version with a paper rim (ID-r), on the paper the plain one."""
import base64, glob, io, json, os, re
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); E = glob.glob(H + '/../../E-0670*')[0]; W = json.load(open(E + '/where.json'))
slug = lambda s: s.lower().replace(' ', '-').replace("'", ''); G = {}
for k, v in W.items(): a, b = k.split(' / ', 1); G.setdefault(a, {})[slug(b)] = v
def uri(i, px=112):
    im = Image.open(f'{E}/raw/cut/{i}.webp').convert('RGBA'); im = im.crop(im.getbbox()); im.thumbnail((px, px), Image.LANCZOS); o = io.BytesIO(); im.save(o, 'WEBP', quality=90); return 'data:image/webp;base64,' + base64.b64encode(o.getvalue()).decode()
TR = {'race': 'Peoples, bodies, marks', 'gender': 'Peoples, bodies, marks', 'body': 'Peoples, bodies, marks', 'mark': 'Peoples, bodies, marks', 'personality': 'Personality and mood', 'mood': 'Personality and mood', 'background': 'Backgrounds', 'style': 'Fighting styles'}
AT = {'str': 'strength', 'dex': 'dexterity', 'con': 'constitution', 'int': 'intelligence', 'cha': 'charisma'}; ALIAS = {'catfolk': 'catkin', 'brokers-hall': 'captive-classroom'}
A, miss = {}, []
def put(f, g, n, rim=False):
    n = ALIAS.get(n, n); i = G[g].get(n)
    if not i: miss.append(f); return
    A[f] = uri(i + ('-r' if rim and os.path.exists(f'{E}/raw/cut/{i}-r.webp') else ''))
for f in sorted(os.listdir(H + '/art')):
    n = f[:-5]
    if '--' in f or not f.endswith('.webp'): continue
    if n[:3] == 'at-': put(f, 'Skills and attributes', AT[n[3:]])
    elif n[:3] == 'sk-': put(f, 'Skills and attributes', n[3:])
    elif n[:2] == 'g-': put(f, 'Goods', n[2:])
    elif n in ('bd-merc', 'bd-thrall', 'bd-captive'): put(f, 'What a unit is or does', n[3:])
    elif n[:3] == 'bd-': put(f, 'Buildings', n[3:])
    elif n[:3] == 'tr-': t, m = n[3:].split('-', 1); put(f, TR[t], m); put('rim-' + f, TR[t], m, True)
N, B = 'Company numbers', 'Buttons'
V = {'star': (N, 'experience'), 'smile': (N, 'morale'), 'chain': (N, 'terror'), 'obey': (N, 'obedience'), 'coin': (N, 'gold'), 'wage': (N, 'wages'), 'price': (N, 'price-of-a-captive'), 'fee': (N, 'healing-fee'), 'heart': (N, 'hp'), 'band': (N, 'injuries'), 'good': (N, 'good-mood'), 'bad': (N, 'bad-mood'), 'glass': ('Time', 'weeks-left'), 'scroll': ('What a unit is or does', 'wanted-by-a-side-quest'), 'talk': ('Menus and layers', 'talk'), 'train': (B, 'train'), 'brush': (B, 'new-picture'), 'door': (B, 'let-go'), 'cell': (B, 'back-to-the-pens'), 'mk-thrall': (B, 'make-a-thrall'), 'win': (B, 'win-over'), 'edit': (B, 'edit'), 'control': (N, 'control')}
V6 = {k: uri(G[g][n]) for k, (g, n) in V.items()}
for n in ('straight', 'bisexual', 'gay', 'asexual'): V6[n] = uri(G['Peoples, bodies, marks'][n] + '-r')
for n, i in G['Injuries'].items(): V6['inj-' + n] = uri(i)
for n, i in G['Moodlets'].items(): V6['ml-' + n] = uri(i)
open(H + '/icons.js', 'w').write('Object.assign(window.ART ??= {}, ' + json.dumps(A) + '); window.V6 = ' + json.dumps(V6) + ';'); print(len(A), 'icons,', len(V6), 'signs; no v6 icon for', miss, os.path.getsize(H + '/icons.js') // 1000, 'KB')
