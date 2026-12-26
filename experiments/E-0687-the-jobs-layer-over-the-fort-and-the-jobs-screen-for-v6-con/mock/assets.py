"""Pictures of the Jobs screen's mock -> mock/play/i/ (git-ignored), from E-0685's mock (rooms, icons, paper), E-0670 (cards, icons) , E-0673 (the top bar), v5's faces. python3 mock/assets.py"""
import glob, json, os, re, shutil, sys, numpy as np; from concurrent.futures import ThreadPoolExecutor as TP; from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); X = lambda n: glob.glob(f'../E-{n}-*')[0] + '/'; O = 'mock/play/i/'; os.makedirs(O, exist_ok=True); sys.path[:0] = [X('0675') + 'mock', 'mock']; from parts import cards; from people import company
A = X('0685') + 'mock/play/'; IC = X('0670'); W = json.load(open(IC + 'where.json')); d = open(A + 'data.js').read(); B = json.loads(re.search(r'window\.B=(\{.*?\});window\.SEC', d)[1]); SEC = json.loads(re.search(r'window\.SEC=(.*?);\n', d)[1])
def put(k, im, q=88): im.save(f'{O}{k}.webp', quality=q, alpha_quality=88, method=4)
put('bar', Image.open(X('0673') + 'raw/look/w-bar-full.png').convert('RGB'), 95)
for f in os.listdir(A + 'i'):
    if re.match(r'(k|x)-|strip-(farm|smithy|tavern|museum|prison|market)\.|sec-|(ground|cut|cut-ups|sign-ew|gold|work|lock|prestige|empty-up)\.webp', f): shutil.copy(A + 'i/' + f, O)
for f in ('mw.woff2',): shutil.copy(A + f, 'mock/play/')
cards(put, IC + 'raw/paper/'); put('land', Image.open(IC + 'raw/paper/w-strip.webp').convert('RGBA'), 84)
# for the Upgrades tab: the building as a small island, six tiers a sheet (FT-136), cut along the emptiest lines, the paper round each cleared; only the tiers shown
from scipy import ndimage as nd
SH = dict(farm=X('0675') + 'raw/pics/tu-c-2.png', smithy=X('0675') + 'raw/pics/tu-smithy-1.png', tavern=X('0678') + 'raw/pics/tu-tavern.png', embassy=X('0673') + 'raw/pics/tu-embassy-1.png'); N8 = X('0688') + 'raw/pics/tu-%s.png'
SH.update({k: N8 % v for k, v in {'mine': 'quarry', 'pasture': 'pasture', 'kitchen': 'cookhouse', 'workshop': 'woodshop', 'alchemy-lab': 'alchemy', 'library': 'library', 'garden': 'garden', 'dormitory': 'dormitory', 'torture-chamber': 'torture', 'colosseum': 'arena'}.items()})
def islands(k, f, want):
    a = np.asarray(Image.open(f).convert('RGB')).astype(float); H, W = a.shape[:2]; bg = np.median(np.concatenate([a[:8].reshape(-1, 3), a[-8:].reshape(-1, 3)]), 0); near = np.abs(a - bg).max(2) < 30; ink = ~near
    cut = lambda v, n: [0] + [int(len(v) * i / n) - 60 + int(np.argmin(nd.uniform_filter1d(v.astype(float), 9)[int(len(v) * i / n) - 60:int(len(v) * i / n) + 60])) for i in range(1, n)] + [len(v)]
    ys = cut(ink.sum(1), 2)
    for r in (0, 1):
        xs = cut(ink[ys[r]:ys[r + 1]].sum(0), 3)
        for c in (0, 1, 2):
            t = r * 3 + c + 1
            if t not in want: continue
            b = a[ys[r]:ys[r + 1], xs[c]:xs[c + 1]]; n = near[ys[r]:ys[r + 1], xs[c]:xs[c + 1]]; L, _ = nd.label(n); edge = set(np.unique(np.concatenate([L[0], L[-1], L[:, 0], L[:, -1]]))) - {0}; m = ~np.isin(L, list(edge)); q, z = nd.label(m); 
            if z > 1: sz = nd.sum(m, q, range(1, z + 1)); m = np.isin(q, [i + 1 for i, v in enumerate(sz) if v > .004 * max(sz)])
            al = np.clip(nd.gaussian_filter(m.astype(float), .8) * 1.6 - .5, 0, 1); im = Image.fromarray(np.dstack([b, al * 255]).astype('uint8'), 'RGBA'); im = im.crop(im.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox()); im.thumbnail((460, 460), Image.LANCZOS); put(f'isl-{k}-{t}', im)
# a building's icon is its plain object, without the sign (E-0670 rest.py PLAIN), on the sheet and on the people's cards
sys.path.insert(0, IC); import importlib.util as iu; cw = os.getcwd(); os.chdir(IC); sp = iu.spec_from_file_location('rest', 'rest.py'); rest = iu.module_from_spec(sp); sp.loader.exec_module(rest); os.chdir(cw)
import unicodedata; slug = lambda n: n.lower().replace("'", '-').replace(' ', '-'); PL = {slug(n): v for n, v in rest.PLAIN.items()}
def icon(k):
    im = Image.open(f"{IC}raw/cut/{PL[k]}.webp").convert('RGBA'); im = im.crop(im.getchannel('A').point(lambda v: 255 * (v > 30)).getbbox()); im.thumbnail((240, 240), Image.LANCZOS); put('b-' + k, im)
PL['broker-s-hall'] = PL['captive-classroom']; print('no icon:', [k for k in B if k not in PL]); [icon(k) for k in B if k in PL]
U, CO = company(B)
HAVE = [k for k in SH if os.path.exists(SH[k])]
with TP(3) as p: list(p.map(lambda k: islands(k, SH[k], range(1, 6)), HAVE))
# a building's own page (E-0675, E-0678): the goods' tiles, the carved strips in the tiers' colours, its frame's look
for n, v in W.items():
    if n.startswith('Goods tiles / '): put('t-' + slug(n.split(': ')[1]), Image.open(f'{IC}raw/cut/{v}.webp').convert('RGB').resize((168, 168), Image.LANCZOS), 82)
for t in ('Farm', 'Smithy'): 
    if f'Embassy, empty and winter tiles / Empty: {t}' in W: put('empty-' + t.lower(), Image.open(f"{IC}raw/cut/{W[f'Embassy, empty and winter tiles / Empty: {t}']}.webp").convert('RGB').resize((168, 168), Image.LANCZOS), 82)
SN = {'alchemy-lab': 'alchemy', 'broker-s-hall': 'broker', 'captive-market': 'captivemarket', 'common-room': 'commonroom', 'guild-hall': 'guildhall', 'hunter-s-lodge': 'hunter', 'mage-tower': 'magetower', 'mess-hall': 'messhall', 'pillory-hall': 'pillory', 'torture-chamber': 'torture', 'tournament-grounds': 'tournament', 'training-pit': 'trainingpit', 'training-ground': 'training', 'work-yard': 'workyard'}; C = '../../docs/img/concept-art/'
for k in CO['late']['seats']:
    im = Image.open(f'{C}building-strips/{SN.get(k, k)}.webp').convert('RGB')
    for t in {CO['mid']['tier'][k], CO['late']['tier'][k]}: put(f'strip-{k}-{t}', im.crop((112 * (t - 1), 0, 112 * t, im.height)), 84)
# four buildings whose sheets are their own: the accepted pictures of them stand in
for k, f in {'broker-s-hall': '6-obedience-classroom', 'training-pit': '12-training-pit', 'training-ground': '16-training-hall', 'embassy': '13-embassy'}.items(): put('own-' + k, Image.open(f'{C}screens/building-{f}.jpg').convert('RGB').crop((1204, 46, 1920, 1080)), 88)
css = re.search(r'<style>(.*?)</style>', open(X('0675') + 'mock/play/farm.html').read(), re.S)[1]; hall = open(X('0678') + 'mock/play/hall.html').read(); need = open(X('0678') + 'mock/play/inside.html').read()
css = css[css.index('.rb{'):css.index('#tt{')]; css = css.replace('Sp,', 'Mw,') + re.search(r'\.tp\{.*', hall)[0] + '\n' + re.search(r'\.box\{border.*', hall)[0] + '\n' + re.search(r'\.pt\{margin.*', hall)[0] + '\n' + '\n'.join(l for l in need.split('\n') if l.startswith(('.pl', '#sv'))); open('mock/frame.css', 'w').write(css)  # laid into play/style.css by hand
I = dict(tiles='Parts of the build menu and tabs / Tiles', ups='Parts of the build menu and tabs / Upgrades', blue='Prizes and items / Blueprint', effect='Company numbers / Effectiveness', defy='Company numbers / Defiance', relics='Backgrounds / Mercenary', jobless='What a unit is or does / Idle', sick='What a unit is or does / Hurt', work='Company numbers / Work', idle='What a unit is or does / Idle', away='What a unit is or does / On a quest', merc='What a unit is or does / Merc', thrall='What a unit is or does / Thrall', bed='What a unit is or does / In a sickbed', hurt='What a unit is or does / Hurt', best='What a unit is or does / Best of the squad', all='Buttons / Everyone', auto='Buttons / Auto', tile='Buttons / Buy a tile', off='Buttons / Take off', control='Company numbers / Control', obey='Company numbers / Obedience', morale='Company numbers / Morale', jobs='Menus and layers / Jobs', roster='Menus and layers / Roster', short='States of things and buildings / Short of a good', none='States of things and buildings / Out of stock', people='Company numbers / Manpower', exp='Company numbers / Experience')
for k, n in I.items():
    put(k, Image.open(f'{IC}raw/cut/{W[n]}.webp').convert('RGBA').resize((144, 144), Image.LANCZOS))
V = '../../v5/public/img/units/'; miss = [u['pic'] for u in U.values() if not os.path.exists(f"{V}{u['pic']}-face.webp")]; assert not miss, miss
def face(i): put('f-' + i, Image.open(f"{V}{U[i]['pic']}-face.webp").convert('RGBA').resize((200, 200), Image.LANCZOS), 86)
with TP(3) as p: list(p.map(face, U))
open('mock/play/data.js', 'w').write('window.B=' + json.dumps(B) + ';window.SEC=' + json.dumps(SEC) + ';window.U=' + json.dumps(U) + ';window.CO=' + json.dumps(CO) + ';window.REC=' + open('mock/recipes.json').read() + ';window.PICS=' + json.dumps([f[:-5] for f in os.listdir(O) if f[:2] in ('x-', 't-') or f[:4] in ('isl-', 'own-')]) + ';\n')
print(len(U), 'people', len(CO['mid']['seats']), len(CO['late']['seats']), 'workplaces', sum(os.path.getsize(O + f) for f in os.listdir(O)) >> 20, 'MB', len(os.listdir(O)), 'files')

for n in range(1, 9):  # the painted pages; the first with its banners mended (banners.py)
    f = f"raw/pics/page-jobs-{'1c' if n == 1 else n}.png"
    if os.path.exists(f): put(f'paint-{n}', Image.open(f).convert('RGB').resize((1672, 941)), 92)
f='raw/pics/page-layer-2.png'
if os.path.exists(f): put('paint-9', Image.open(f).convert('RGB').resize((1672, 941)), 92)  # the Jobs layer over the fort
f='raw/pics/page-toggles-2.png'
if os.path.exists(f): put('paint-10', Image.open(f).convert('RGB').resize((1672, 941)), 92)  # the Toggles layer over the fort
