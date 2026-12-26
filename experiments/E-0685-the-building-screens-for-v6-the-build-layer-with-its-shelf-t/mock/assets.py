"""Pictures of the build screens -> mock/play/i/ (git-ignored), from what is already drawn: rooms E-0648, signs and icons E-0670, islands E-0675, strips E-0678, paper E-0669, top bar E-0673, the fort mock/fort.mjs. python3 mock/assets.py"""
import base64, glob, io, json, os, re, shutil, sys, numpy as np; from concurrent.futures import ThreadPoolExecutor as TP; from PIL import Image, ImageDraw
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); X = lambda n: glob.glob(f'../E-{n}-*')[0] + '/'; O = 'mock/play/i/'; os.makedirs(O, exist_ok=True); sys.path.insert(0, X('0675') + 'mock'); from parts import tiers, woodcut, clean; from bar import sign
IC = X('0670'); W = json.load(open(IC + 'where.json')); B = json.loads(re.search(r'window\.B=(\{.*?\});window\.SEC', open('mock/play/data.js').read())[1]); R = X('0648') + 'raw/final/'; L = X('0673') + 'raw/look/'; five = glob.glob('../../../5/experiments/E-0669-*')[0]
def put(k, im, q=88): im.save(f'{O}{k}.webp', quality=q, alpha_quality=88, method=4)
def fit(f, w, h): im = Image.open(f).convert('RGB'); z = max(w / im.width, h / im.height); im = im.resize((round(im.width * z), round(im.height * z)), Image.LANCZOS); x, y = (im.width - w) // 2, (im.height - h) // 2; return im.crop((x, y, x + w, y + h))
def rnd(im, r=16): m = Image.new('L', im.size, 0); ImageDraw.Draw(m).rounded_rectangle((2, 2, im.width - 3, im.height - 3), r, fill=255); im = im.convert('RGBA'); im.putalpha(m); ImageDraw.Draw(im).rounded_rectangle((2, 2, im.width - 3, im.height - 3), r, outline=(58, 42, 28, 255), width=5); return im
SIGN = {'hunter-s-lodge': 'hunters-lodge', 'broker-s-hall': 'captive-classroom'}; STR = {'alchemy-lab': 'alchemy', 'hunter-s-lodge': 'hunter', 'broker-s-hall': 'broker', 'mess-hall': 'messhall', 'common-room': 'commonroom', 'work-yard': 'workyard', 'mage-tower': 'magetower', 'guild-hall': 'guildhall', 'tournament-grounds': 'tournament', 'war-room': 'warroom', 'training-ground': 'training', 'contracts-office': 'contracts', 'training-pit': 'trainingpit', 'torture-chamber': 'torture', 'captive-yard': 'captiveyard', 'thrall-mess': 'thrallmess', 'discipline-yard': 'discipline', 'pillory-hall': 'pillory', 'captive-market': 'captivemarket'}
NM = lambda k: {'hunter-s-lodge': "Hunter's Lodge", 'broker-s-hall': 'Captive Classroom'}.get(k, B[k]['b'])
def one(k):
    x = B[k]; r = re.sub('[^a-z]+', '-', x['n'].lower()).strip('-'); f = R + r + '.webp'; f = f if os.path.exists(f) else R + r + '-below.webp'; put('r-' + k, fit(f, 1156, 650), 80); put('c-' + k, fit(f, 540, 270), 82)
    if os.path.exists(R + r + '-below.webp'): put('d-' + k, fit(R + r + '-below.webp', 540, 270), 82)
    for s, q in (('', 's-'), ('-r', 'g-')): put(q + k, Image.open(f'{IC}raw/cut/on-{SIGN.get(k, k)}{s}.webp').convert('RGBA').resize((208, 208), Image.LANCZOS), 88)
    shutil.copy(f'{X("0678")}raw/strips/{STR.get(k, k)}-t1.webp', f'{O}strip-{k}.webp')
if __name__ == '__main__':
    with TP(3) as p: list(p.map(one, B))
    for n in ('fort',): put(n, Image.open(f'raw/fort/{n}.png').convert('RGB'), 88)
    for u in ('up', 'down'): put('empty-' + u, fit(X('0674') + f'raw/page/k/empty-{u}.webp', 540, 270), 84)
    im = Image.open('raw/fort/fort.png').convert('RGB'); put('emblem', im.crop((330, 50, 1100, 820)).resize((440, 440), Image.LANCZOS), 86) # the company's own fort, in the middle of the tree
    tiers(put, X('0675') + 'raw/pics/tu-smithy-1.png', 'w-smithy'); tiers(put, X('0675') + 'raw/pics/tu-c-2.png', 'w-farm'); tiers(put, X('0678') + 'raw/pics/tu-tavern.png', 'w-tavern'); tiers(put, X('0673') + 'raw/pics/tu-embassy-1.png', 'w-embassy')
    g = Image.open(io.BytesIO(base64.b64decode(re.search(r'--ground:url\(data:image/\w+;base64,([^)]+)\)', open(five + '/mock/play/paper-ground.css').read())[1]))).convert('RGB'); put('ground', g, 90); clean(put, g, 'sheet', 1156, 234, 0, 846)
    woodcut(put, X('0669') + 'raw/pics/dr-w-ups.png'); shutil.move(O + 'cut.webp', O + 'cut-ups.webp'); woodcut(put, X('0669') + 'raw/pics/dr-w-store.png', ((122, 74, 30), (150, 98, 26), (104, 58, 30)))
    put('bar', Image.open(L + 'w-bar-early.png').convert('RGB'), 94); put('sign-ew', Image.open(L + 'sign-ew.png').convert('RGBA'), 94); open('mock/play/ew.js', 'w').write('window.EW=' + json.dumps(sign('i/sign-ew.webp')) + ';\n')
    I = dict(gold='Company numbers / Gold', prestige='Company numbers / Prestige', work='Company numbers / Work', lock='States of things and buildings / Locked', built='States of things and buildings / Being built', short='States of things and buildings / Short of a good', place="States of things and buildings / Worker's place", new='States of things and buildings / New', hammer='Buttons / Build here', dig='Buttons / Dig', move='Buttons / Move a room', demolish='Buttons / Demolish', build='Menus and layers / Build', quests='Menus and layers / Quests', roster='Menus and layers / Roster', items='Menus and layers / Items', market='Menus and layers / Market menu', map='Menus and layers / Map', report='Menus and layers / Report', factions='Menus and layers / Factions', goals='Menus and layers / Goals', memories='Menus and layers / Memories', settings='Menus and layers / Settings', pretty='Menus and layers / Pretty view', jobs='Menus and layers / Jobs', toggles='Menus and layers / Toggles', decorate='Menus and layers / Decorate')
    I |= {'sec-' + a: 'Parts of the build menu and tabs / ' + b for a, b in dict(morale='Morale buildings', farmland='Gatherers', industry='Workshops', prestige='Prestige buildings', quests='Quest buildings', others='Rooms', thralls='Captive buildings').items()}
    gd = {q for x in B.values() for z in (*x['goods'], *x['uses']) for q in z}; miss = []
    N = {n.split(' / ')[1].lower(): n for n in W if n.startswith('Goods /')}
    for q in sorted(gd | {'wood', 'planks'}):
        n = N.get(q) or N.get({'armour': 'armor', 'practice weapons': 'practice weapons'}.get(q, q)); miss += [q] * (not n)
        if n: I['x-' + q.replace(' ', '-').replace("'", '')] = n
    for s in {x['skill'] for x in B.values() if x['skill']}: I['k-' + s.lower().replace(' ', '-')] = 'Skills and attributes / ' + s
    for k, n in I.items():
        if n not in W: miss.append(n); continue
        put(k, Image.open(f'{IC}raw/cut/{W[n]}.webp').convert('RGBA').resize((144, 144), Image.LANCZOS)); r = f'{IC}raw/cut/{W[n]}-r.webp'
        if not k.startswith(('x-', 'k-')) and os.path.exists(r): put('o-' + k, Image.open(r).convert('RGBA').resize((144, 144), Image.LANCZOS))
    for k in B: put('b-' + k, Image.open(f"{IC}raw/cut/{W['Buildings / ' + NM(k)]}-r.webp").convert('RGBA').resize((112, 112), Image.LANCZOS)) # the room's icon, on the Decorate layer
    for n in range(1, 13): put(f'deco-{n}', Image.open(f'../../v5/public/img/hold/decor/decor-{n}.webp').convert('RGBA'), 90)
    U = '../../v5/public/img/units/'
    for k, u in dict(liss='westerner-woman/smithing', rurik='wolfkin-man/smithing', kesh='southerner-man/smithing').items(): put('f-' + k, Image.open(U + u + '-face.webp').convert('RGBA').resize((260, 260), Image.LANCZOS))
    from fontTools.ttLib import TTFont; from fontTools import subset; from fontTools.varLib import instancer
    f = TTFont('../../v6/apps/game/fonts/merriweather/Merriweather[opsz,wdth,wght].ttf'); f = instancer.instantiateVariableFont(f, {'opsz': 24, 'wdth': 95}); s = subset.Subsetter(subset.Options(layout_features=['kern', 'liga', 'lnum', 'tnum'])); s.populate(unicodes=[*range(32, 127), 0x2019, 0x2013, 0xd7, 0x2212, 0xb7]); s.subset(f); f.flavor = 'woff2'; f.save('mock/play/mw.woff2')
    print('missing', miss, len(os.listdir(O)), 'files', sum(os.path.getsize(O + f) for f in os.listdir(O)) // 2**20, 'MB')

# the painted pages
for k in ('tree', 'stands'):
    if os.path.exists(f'raw/pics/page-{k}-1.png'): Image.open(f'raw/pics/page-{k}-1.png').convert('RGB').save(f'{O}paint-{k}.webp', quality=93, method=4)

# the signs as ink lines only, for buildings not built yet
import json, numpy as np; s=open('mock/play/data.js').read(); B=json.JSONDecoder().raw_decode(s[s.index('{'):])[0]
D=np.array([58,36,19.]); P=np.array([249,240,217.])
for k in B:
    im=np.asarray(Image.open(f'mock/play/i/s-{k}.webp').convert('RGBA')).astype(float); L=(im[...,:3]@[.299,.587,.114])/255; t=np.clip((L-.16)/(.40-.16),0,1); t=t*t*(3-2*t)
    o=np.dstack([D*(1-t[...,None])+P*t[...,None],im[...,3]]).clip(0,255).astype('uint8'); Image.fromarray(o,'RGBA').save(f'mock/play/i/n-{k}.webp',quality=88,alpha_quality=88,method=4)
