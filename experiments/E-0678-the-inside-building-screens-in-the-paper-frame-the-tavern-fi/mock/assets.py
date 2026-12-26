"""Pictures of the inside-building screens -> mock/play/{art.js, art-<building>.js, frame.css} (git-ignored). The frame, its cards, top bar and glow are E-0675's; rooms: E-0648; icons: E-0670; the people of the good's card: E-0667. python3 mock/assets.py"""
import base64, glob, io, json, os, re, shutil, sys, numpy as np
from PIL import Image, ImageDraw
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); X = lambda n: glob.glob(f'../E-{n}-*')[0] + '/'; sys.path.insert(0, X('0675') + 'mock'); IC = X('0670'); W = json.load(open(IC + 'where.json')); ART = {}
from parts import cards, strips, woodcut, tiers, clean; from bar import bar
def put(k, im, q=88): b = io.BytesIO(); im.save(b, 'WEBP', quality=q, alpha_quality=88, method=4); ART[k] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
def icon(k, name, z=144, rim=''): put(k, Image.open(f'{IC}raw/cut/{W[name]}{rim}.webp').convert('RGBA').resize((z, z), Image.LANCZOS))
def out(f, js=''): open('mock/play/' + f, 'w').write('Object.assign(window.ART??={},' + json.dumps(ART) + ')' + (js or ';\n')); print(f, len(ART), 'pictures', os.path.getsize('mock/play/' + f) // 1024, 'KB'); ART.clear()
# the frame, the same for every building
cards(put, IC + 'raw/paper/')
for k, n in dict(work='Company numbers / Work', away='What a unit is or does / On a quest', ups='Parts of the build menu and tabs / Upgrades', gold='Company numbers / Gold', blue='Prizes and items / Blueprint', morale='Company numbers / Morale', step='Buttons / Build here', place="States of things and buildings / Worker's place", lock='States of things and buildings / Locked', off='States of things and buildings / Switched off', all='Buttons / Everyone', new='Buttons / New recruits too', none='States of things and buildings / Out of stock').items(): icon(k, n)
g = Image.open(io.BytesIO(base64.b64decode(re.search(r'--ground:url\(data:image/\w+;base64,([^)]+)\)', open(X('0669') + 'mock/play/paper-ground.css').read())[1]))).convert('RGB'); put('page', g.crop((1150, 0, 1920, 1080)), 92); clean(put, g, 'sheet', 1156, 234, 0, 846)
BARJS = bar(put, icon); put('land', Image.open(IC + 'raw/paper/w-strip.webp').convert('RGBA'), 84); out('art.js', BARJS)
s = open(X('0675') + 'mock/play/farm.html').read(); open('mock/play/frame.css', 'w').write(s[s.index('<style>') + 7:s.index('</style>')])
open('mock/play/glow.js', 'w').write(re.sub(r'^/\*.*?\*/\n', '', open(X('0675') + 'mock/glow.js').read())); shutil.copy(X('0667') + 'mock/play/spectral.woff2', 'mock/play/')
U = json.load(open(X('0642') + 'mock/units.json')); M = json.loads(re.search(r'\{.*\}', open(X('0667') + 'mock/play/data.js').read(), re.S)[0])
def face(u): put('u-' + u, Image.open(f"../../v5/public/img/units/{U[u]['pic']}-face.webp").convert('RGBA').resize((420, 420), Image.LANCZOS), 90)
def band(b): # the building's carved strip, or until it is drawn a plain band in the tier's colour
    f = f'raw/pics/st-{b}.png'
    if os.path.exists(f): return strips(put, f)
    for t, c in enumerate([(110, 97, 82), (71, 92, 44), (49, 90, 127), (117, 64, 104), (160, 100, 6), (140, 30, 38)], 1):
        rn = np.random.RandomState(3); a = np.ones((200, 112, 3)) * c + rn.normal(0, 5, (200, 112, 1)); a[:, [8, 9, 10, 101, 102, 103]] = (240, 226, 184); put(f'strip-t{t}', Image.fromarray(a.clip(0, 255).astype('u1')), 90)
def grand(b, rooms): # the six grand tier pictures (tiers.py's islands), or until they are drawn the six rooms themselves
    f = f'raw/pics/tu-{b}.png'
    if os.path.exists(f): return tiers(put, f, 'w-c')
    for t, r in enumerate(rooms, 1):
        im = Image.open(r).convert('RGB'); h = im.height; w = round(h * 1.12); im = im.crop(((im.width - w) // 2, 0, (im.width + w) // 2, h)).resize((540, 482), Image.LANCZOS).convert('RGBA'); m = Image.new('L', im.size, 0); ImageDraw.Draw(m).rounded_rectangle((3, 3, 536, 478), 26, fill=255); im.putalpha(m); ImageDraw.Draw(im).rounded_rectangle((3, 3, 536, 478), 26, outline=(58, 42, 28, 255), width=7); put(f'w-c{t}', im, 86)
# the Tavern
T = X('0648') + 'raw/'; R = [T + f'concepts/t/{n}.webp' for n in ('taproom', 'cozy-taproom', 'minstrels-taproom', 'tavern')] + [T + f'six/tavern-T{t}-empty.jpg' for t in (5, 6)] # I to IV the accepted ones (point 2603); V and VI are not drawn again yet
for t, r in enumerate(R, 1): put(f'room{t}', Image.open(r).convert('RGB').resize((1920, 1080), Image.LANCZOS), 90)
for g_, n in {'water': 'Water', 'milk': 'Milk', 'juice': 'Juice', 'grog': 'Grog', 'beer': 'Beer', 'wine': 'Wine', 'mead': 'Mead', 'liqueur': 'Liqueur', 'mulled-wine': 'Mulled wine', 'iced-drinks': 'Frost essence'}.items(): icon('g-' + g_, 'Goods / ' + n, 210)
icon('skill', 'Skills and attributes / Negotiation'); face('corvin'); band('tavern'); grand('tavern', R)
woodcut(put, X('0669') + 'raw/pics/dr-w-mood.png', ((122, 74, 30), (150, 98, 26), (104, 58, 30)))
P = [p for p in M['people'] if p['k'] == 'merc'][:26]; A = X('0667') + 'mock/play/art.js'; a = json.loads(re.search(r'\{.*\}', open(A).read(), re.S)[0])
for p in P: ART['f-' + p['id']] = a['f-' + p['id']]
out('art-tavern.js', ';window.PEOPLE=' + json.dumps([[p['id'], p['n']] for p in P]) + ';\n')
