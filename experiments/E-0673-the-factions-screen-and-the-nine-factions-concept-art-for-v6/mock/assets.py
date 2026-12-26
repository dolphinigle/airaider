"""Pictures and data of the working Embassy screen -> mock/play/art.js (git-ignored). Icons and wagon tiles: E-0670's woodcuts; paintings: raw/pics/h-*.png; the paper frame (sheets, cards, strip, woodcut, tier islands): E-0675, its mock/parts.py, and raw/pics/{st,wc,tu}-embassy*.png (frame.py). python3 mock/assets.py"""
import base64, glob, io, json, os, re, shutil, sys
import numpy as np
from scipy import ndimage as nd
from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); IC = '../E-0670-v6-icons-drawn-on-paper-goods-skills-traits-buildings-and-ti/'; W = json.load(open(IC + 'where.json')); ART = {}
FR = glob.glob('../E-0675-*')[0] + '/'; sys.path.insert(0, FR + 'mock'); from parts import cards, strips, woodcut, tiers
def put(k, im, q=86): b = io.BytesIO(); im.save(b, 'WEBP', quality=q, alpha_quality=85, method=4); ART[k] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
def icon(k, name, z=128, rim=''): put(k, Image.open(f'{IC}raw/cut/{W[name]}{rim}.webp').convert('RGBA').resize((z, z), Image.LANCZOS))
F = json.load(open('raw/factions.json')); SH = dict(jarldom='Jarldom', kingdom='Kingdom', empire='Empire', isles='Isles', tribes='Tribes', bazaar='Bazaar', woods='Woods', throne='Throne', horde='Horde')
goods = {}
for f in F:
    icon('m-' + f['id'], 'Factions / ' + f['name'], 190); w = f'Embassy, empty and winter tiles / Embassy wagons: {SH[f["id"]]}'; icon('w-' + f['id'], w, 210)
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
icon('gold', 'Company numbers / Gold'); icon('gem', 'Company numbers / Prestige'); icon('blue', 'Prizes and items / Blueprint'); icon('goldr', 'Company numbers / Gold', 96, '-r'); icon('gemr', 'Company numbers / Prestige', 96, '-r')
for k in ['embassy'] + [f['id'] for f in F]:
    p = f'raw/pics/h-{k}.png'
    if os.path.exists(p): im = Image.open(p).convert('RGB'); im.thumbnail((1600, 1600)); put('h-' + k, im, 84)
    else: print('not drawn', p)
cards(put, IC + 'raw/paper/'); css = open(glob.glob('../E-0669-*')[0] + '/mock/play/paper-ground.css').read(); g = Image.open(io.BytesIO(base64.b64decode(re.search(r'--ground:url\(data:image/\w+;base64,([^)]+)\)', css)[1]))).convert('RGB'); put('page', g.crop((1150, 0, 1920, 1080)), 92)
def sheet(k, big): # a sheet of E-0675's plate: the wide one at the bottom left, or the tall one at the right
    im = Image.open(FR + 'raw/pics/pl-main-2.png').convert('RGB'); L, _ = nd.label(nd.binary_opening(np.asarray(im).astype(int).max(2) > 70, iterations=3)); B = nd.find_objects(L)
    s = max(B, key=lambda x: x[0].stop - x[0].start) if big else max((x for x in B if x[0].start > 500), key=lambda x: x[1].stop - x[1].start)
    c = im.crop((s[1].start, s[0].start, s[1].stop, s[0].stop)); m = nd.binary_fill_holes(np.asarray(c).max(2) > 70); m = nd.gaussian_filter(nd.binary_erosion(m, iterations=2).astype(float), .8); c.putalpha(Image.fromarray((m * 255).astype('u1'))); c = c.resize((round(c.width * 1920 / 1672), round(c.height * 1920 / 1672)), Image.LANCZOS); put(k, c, 93); print(k, c.size)
sheet('sheet', 0); sheet('tall', 1); put('land', Image.open(IC + 'raw/paper/w-strip.webp').convert('RGBA'), 84)
if os.path.exists('raw/pics/st-embassy.png'): strips(put, 'raw/pics/st-embassy.png')
if os.path.exists('raw/pics/wc-embassy.png'): woodcut(put, 'raw/pics/wc-embassy.png')
if os.path.exists('raw/pics/tu-embassy-1.png'): tiers(put, 'raw/pics/tu-embassy-1.png', 'w-c')
V = '../../v5/public/img/units/'; U = json.load(open('../E-0642-building-screen-for-v6-several-layouts-as-a-clickable-mock-a/mock/units.json'))
for u in ('corvin', 'nahir', 'sefa'): put('u-' + u, Image.open(f"{V}{U[u]['pic']}-face.webp").convert('RGBA').resize((420, 420), Image.LANCZOS)); print(u, U[u])
D = [dict(id=f['id'], n=f['name'], home=f['home'], sk=f['skills'], goods=goods[f['id']], lean=f['lean'], t5=f['t5'], c=f['colors']['main']) for f in F]
open('mock/play/art.js', 'w').write('window.ART=' + json.dumps(ART) + ';window.FAC=' + json.dumps(D, ensure_ascii=False) + ';\n')
for f in ('sans.woff2', 'spectral.woff2'): shutil.copy('../E-0667-morale-and-terror-screens-for-v6-first-concept-pictures/mock/play/' + f, 'mock/play/')
print(len(ART), 'pictures', os.path.getsize('mock/play/art.js') // 1024, 'KB')
