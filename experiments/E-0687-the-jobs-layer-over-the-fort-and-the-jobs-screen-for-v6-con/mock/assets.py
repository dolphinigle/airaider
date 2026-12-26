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
# a building's icon is its plain object, without the sign (E-0670 rest.py PLAIN), on the sheet and on the people's cards
sys.path.insert(0, IC); import importlib.util as iu; cw = os.getcwd(); os.chdir(IC); sp = iu.spec_from_file_location('rest', 'rest.py'); rest = iu.module_from_spec(sp); sp.loader.exec_module(rest); os.chdir(cw)
import unicodedata; slug = lambda n: n.lower().replace("'", '-').replace(' ', '-'); PL = {slug(n): v for n, v in rest.PLAIN.items()}
def icon(k):
    im = Image.open(f"{IC}raw/cut/{PL[k]}.webp").convert('RGBA'); im = im.crop(im.getchannel('A').point(lambda v: 255 * (v > 30)).getbbox()); im.thumbnail((240, 240), Image.LANCZOS); put('b-' + k, im)
PL['broker-s-hall'] = PL['captive-classroom']; print('no icon:', [k for k in B if k not in PL]); [icon(k) for k in B if k in PL]
U, CO = company(B)
I = dict(jobless='What a unit is or does / Idle', sick='What a unit is or does / Hurt', work='Company numbers / Work', idle='What a unit is or does / Idle', away='What a unit is or does / On a quest', merc='What a unit is or does / Merc', thrall='What a unit is or does / Thrall', bed='What a unit is or does / In a sickbed', hurt='What a unit is or does / Hurt', best='What a unit is or does / Best of the squad', all='Buttons / Everyone', auto='Buttons / Auto', tile='Buttons / Buy a tile', off='Buttons / Take off', control='Company numbers / Control', obey='Company numbers / Obedience', morale='Company numbers / Morale', jobs='Menus and layers / Jobs', roster='Menus and layers / Roster', short='States of things and buildings / Short of a good', none='States of things and buildings / Out of stock', people='Company numbers / Manpower', exp='Company numbers / Experience')
for k, n in I.items():
    put(k, Image.open(f'{IC}raw/cut/{W[n]}.webp').convert('RGBA').resize((144, 144), Image.LANCZOS))
V = '../../v5/public/img/units/'; miss = [u['pic'] for u in U.values() if not os.path.exists(f"{V}{u['pic']}-face.webp")]; assert not miss, miss
def face(i): put('f-' + i, Image.open(f"{V}{U[i]['pic']}-face.webp").convert('RGBA').resize((200, 200), Image.LANCZOS), 86)
with TP(3) as p: list(p.map(face, U))
open('mock/play/data.js', 'w').write('window.B=' + json.dumps(B) + ';window.SEC=' + json.dumps(SEC) + ';window.U=' + json.dumps(U) + ';window.CO=' + json.dumps(CO) + ';window.PICS=' + json.dumps([f[:-5] for f in os.listdir(O) if f[:2] == 'x-']) + ';\n')
print(len(U), 'people', len(CO['mid']['seats']), len(CO['late']['seats']), 'workplaces', sum(os.path.getsize(O + f) for f in os.listdir(O)) >> 20, 'MB', len(os.listdir(O)), 'files')
