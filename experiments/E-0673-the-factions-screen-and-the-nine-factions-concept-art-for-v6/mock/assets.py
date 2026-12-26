"""Pictures and data of the working Embassy screen -> mock/play/art.js (git-ignored). Icons and wagon tiles: E-0670's woodcuts; paintings: raw/pics/h-*.png; the paper frame (sheets, cards, strip, woodcut, tier islands): E-0675, its mock/parts.py, and raw/pics/{st,wc,tu}-embassy*.png (frame.py). python3 mock/assets.py"""
import base64, glob, io, json, os, re, shutil, sys
import numpy as np
from scipy import ndimage as nd
from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); IC = '../E-0670-v6-icons-drawn-on-paper-goods-skills-traits-buildings-and-ti/'; W = json.load(open(IC + 'where.json')); ART = {}
FR = glob.glob('../E-0675-*')[0] + '/'; sys.path.insert(0, FR + 'mock'); from parts import cards, strips, woodcut, tiers, clean, pennants; from bar import bar
def put(k, im, q=86): b = io.BytesIO(); im.save(b, 'WEBP', quality=q, alpha_quality=85, method=4); ART[k] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
def icon(k, name, z=128, rim=''): put(k, Image.open(f'{IC}raw/cut/{W[name]}{rim}.webp').convert('RGBA').resize((z, z), Image.LANCZOS))
F = json.load(open('raw/factions.json')); SH = dict(jarldom='Jarldom', kingdom='Kingdom', empire='Empire', isles='Isles', tribes='Tribes', bazaar='Bazaar', woods='Woods', throne='Throne', horde='Horde')
goods = {}
for f in F:
    put('m-' + f['id'], Image.open(f"raw/marks/emblem-{f['id']}.webp").resize((190, 190), Image.LANCZOS), 92); w = f'Embassy, empty and winter tiles / Embassy wagons: {SH[f["id"]]}'; icon('w-' + f['id'], w, 210)
    goods[f['id']] = [g for t in '4321' for g in f['goods'][t]][:4]
    for g in goods[f['id']]:
        n = 'Goods / ' + g[0].upper() + g[1:]
        if n in W: icon('g-' + g, n)
        else: print('no icon', g)
    for s in f['skills']: icon('s-' + s, 'Skills and attributes / ' + s)
icon('empty', 'Embassy, empty and winter tiles / Empty: Embassy', 210)
for k, n in dict(ink='Goods / Ink', wine='Goods / Wine', jewelry='Goods / Jewelry', neg='Skills and attributes / Negotiation', recruit='Prizes and items / Recruit', captive='Prizes and items / Captive', blueprint='Prizes and items / Blueprint', lootbox='Prizes and items / Lootbox', potion='Prizes and items / Healing Potion', goodsp='Prizes and items / Goods as a prize',
                 xp='Company numbers / Experience', weeks='Time / Weeks left', war='Factions / War', ally='Factions / Trade alliance', quests='Menus and layers / Quests', emb='Buildings / Embassy', auto='Buttons / Auto', fine='Upgrades of their own / Fine supplies', lavish='Upgrades of their own / Lavish supplies', lock='States of things and buildings / Locked', rest='States of things and buildings / At rest', work='Company numbers / Work',
                 relic='Quest and route / Hoard', gift='Company numbers / Next prize', wagons='Parts of the build menu and tabs / Tiles', ups='Parts of the build menu and tabs / Upgrades').items(): icon(k, n)
icon('gold', 'Company numbers / Gold'); icon('gem', 'Company numbers / Prestige'); icon('blue', 'Prizes and items / Blueprint'); 
for k in ['embassy'] + [f['id'] for f in F]:
    p = f'raw/pics/h-{k}.png'
    if os.path.exists(p): im = Image.open(p).convert('RGB'); im.thumbnail((1600, 1600)); put('h-' + k, im, 84)
    else: print('not drawn', p)
cards(put, IC + 'raw/paper/'); css = open(glob.glob('../E-0669-*')[0] + '/mock/play/paper-ground.css').read(); g = Image.open(io.BytesIO(base64.b64decode(re.search(r'--ground:url\(data:image/\w+;base64,([^)]+)\)', css)[1]))).convert('RGB'); put('page', g.crop((1150, 0, 1920, 1080)), 92)
ID = [f['id'] for f in F]; MARKS = ({f['id']: f"raw/marks/mark-{f['id']}.webp" for f in F}, # the marks in all their colours (marks.py); where the drawn marks stood in pen-closed.png and pen-open.png
  dict(zip(ID, [(405, 92, 535, 197), (420, 262, 524, 381), (418, 425, 510, 558), (405, 600, 530, 706), (433, 770, 506, 880), (432, 915, 502, 1027), (422, 1072, 514, 1168), (416, 1225, 527, 1303), (426, 1367, 510, 1471)])),
  dict(zip(ID, [(68, 82, 213, 188), (78, 252, 202, 368), (86, 424, 193, 556), (66, 597, 226, 718), (99, 776, 183, 892), (98, 938, 188, 1046), (82, 1089, 194, 1192), (69, 1247, 214, 1342), (84, 1406, 184, 1510)])), dict(jarldom=(158, 199, 220), kingdom=(35, 52, 104), empire=(175, 51, 40), isles=(243, 163, 16), tribes=(119, 84, 65), bazaar=(112, 64, 99), woods=(178, 214, 126), throne=(44, 40, 40), horde=(30, 74, 44)))
clean(put, g, 'sheet', 1156, 234, 0, 846); BARJS = bar(put, icon); PEN = pennants(put, 'raw/pics/pen-closed.png', 'raw/pics/pen-open.png', [f['id'] for f in F], dyes=dict(jarldom=((158, 199, 220), (28, 52, 82)), woods=((178, 214, 126), (34, 70, 30)), horde=((30, 74, 44), (232, 214, 170))), marks=MARKS)
put('land', Image.open(IC + 'raw/paper/w-strip.webp').convert('RGBA'), 84)
if os.path.exists('raw/pics/st-embassy.png'): strips(put, 'raw/pics/st-embassy.png')
if os.path.exists('raw/pics/wc-embassy.png'): woodcut(put, 'raw/pics/wc-embassy.png')
if os.path.exists('raw/pics/tu-embassy-1.png'): tiers(put, 'raw/pics/tu-embassy-1.png', 'w-c')
V = '../../v5/public/img/units/'; U = json.load(open('../E-0642-building-screen-for-v6-several-layouts-as-a-clickable-mock-a/mock/units.json'))
for u in ('corvin', 'nahir', 'sefa'): put('u-' + u, Image.open(f"{V}{U[u]['pic']}-face.webp").convert('RGBA').resize((420, 420), Image.LANCZOS)); print(u, U[u])
D = [dict(id=f['id'], n=f['name'], home=f['home'], sk=f['skills'], goods=goods[f['id']], lean=f['lean'], t5=f['t5'], c=f['colors']['main']) for f in F]
open('mock/play/art.js', 'w').write('window.ART=' + json.dumps(ART) + ';window.PEN=' + json.dumps(PEN) + ';window.FAC=' + json.dumps(D, ensure_ascii=False) + BARJS)
for f in ('sans.woff2', 'spectral.woff2'): shutil.copy('../E-0667-morale-and-terror-screens-for-v6-first-concept-pictures/mock/play/' + f, 'mock/play/')
print(len(ART), 'pictures', os.path.getsize('mock/play/art.js') // 1024, 'KB')
