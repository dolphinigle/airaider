"""Pictures and data of the working Embassy screen -> mock/play/art.js (git-ignored). Icons and wagon tiles: E-0670's woodcuts; paintings: raw/pics/h-*.png; paper: E-0669's sheets as E-0670 cut them. python3 mock/assets.py"""
import base64, io, json, os, shutil
from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); IC = '../E-0670-v6-icons-drawn-on-paper-goods-skills-traits-buildings-and-ti/'; W = json.load(open(IC + 'where.json')); ART = {}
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
icon('gold', 'Company numbers / Gold'); icon('goldr', 'Company numbers / Gold', 96, '-r'); icon('gemr', 'Company numbers / Prestige', 96, '-r')
for k in ['embassy'] + [f['id'] for f in F]:
    p = f'raw/pics/h-{k}.png'
    if os.path.exists(p): im = Image.open(p).convert('RGB'); im.thumbnail((1100, 1100)); put('h-' + k, im, 84)
    else: print('not drawn', p)
b = Image.open('raw/pics/h-embassy.png' if os.path.exists('raw/pics/h-embassy.png') else 'raw/pics/f2-closed.png').convert('RGB').resize((480, 270)); put('bg', b, 60)
for i, n in enumerate(('0', '3', '1')):
    for t in 'hv':
        p = f'{IC}raw/paper/s{t}{n}.webp'
        if os.path.exists(p): im = Image.open(p).convert('RGBA'); im.thumbnail((1000, 1000)); put(f'p{t}{i}', im, 88)
V = '../../v5/public/img/units/'; U = json.load(open('../E-0642-building-screen-for-v6-several-layouts-as-a-clickable-mock-a/mock/units.json'))
for u in ('corvin', 'nahir', 'sefa'): put('u-' + u, Image.open(f"{V}{U[u]['pic']}-face.webp").convert('RGBA').resize((180, 180), Image.LANCZOS)); print(u, U[u])
D = [dict(id=f['id'], n=f['name'], home=f['home'], sk=f['skills'], goods=goods[f['id']], lean=f['lean'], t5=f['t5'], c=f['colors']['main']) for f in F]
open('mock/play/art.js', 'w').write('window.ART=' + json.dumps(ART) + ';window.FAC=' + json.dumps(D, ensure_ascii=False) + ';\n')
for f in ('sans.woff2', 'spectral.woff2'): shutil.copy('../E-0667-morale-and-terror-screens-for-v6-first-concept-pictures/mock/play/' + f, 'mock/play/')
print(len(ART), 'pictures', os.path.getsize('mock/play/art.js') // 1024, 'KB')
