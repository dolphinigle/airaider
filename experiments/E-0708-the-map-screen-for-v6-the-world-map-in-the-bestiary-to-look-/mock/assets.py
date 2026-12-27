"""Pictures and data of the map screen's mock -> raw/page/ . python3 mock/assets.py (from anywhere; ~1 min)
Everything is an accepted piece: the map (E-0704), the marks and colours (point 2692), icons (E-0670 through folder 4's E-0687), the Embassy's picture and pennant of each people (E-0673)."""
import base64, glob, json, os, re, shutil; from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); X = lambda n: glob.glob(f'../E-{n}-*')[0] + '/'; O = 'raw/page/i/'; os.makedirs(O, exist_ok=True); D = '../../docs/'
A = glob.glob('/mnt/work/airaider/4/experiments/E-0687-*/mock/play/')[0];
M = json.load(open(D + 'design/world-map.json')); DM = json.load(open(X('0704') + 'raw/plan/demo.json'))
COL = dict(jarldom=('#9ec7dc', '#1c3452'), kingdom=('#233468', '#efe2c0'), empire=('#af3328', '#f3dfb4'), isles=('#f3a310', '#3a2410'), tribes=('#775441', '#f0e2c4'), bazaar=('#704063', '#f0dcb0'), woods=('#b2d67e', '#22461e'), throne=('#2c2828', '#e8a83a'), horde=('#1e4a2c', '#e8d6aa'))
def put(k, im, q=86): im.save(f'{O}{k}.webp', quality=q, alpha_quality=88, method=4)
for f in 'bar fort-far ground lock o-map b-zoo b-colosseum b-tournament-grounds b-museum b-library b-garden b-guild-hall b-salon b-armory b-port b-gate relics o-unknowns'.split(): shutil.copy(f'{A}i/{f}.webp', O)
shutil.copy(A + 'mw.woff2', 'raw/page/')
W = json.load(open(X('0670') + 'where.json'))
for k, n in dict(back='Buttons / Move a room', items='Menus and layers / Items', people='Menus and layers / Roster', events='Menus and layers / Chronicle', goods='Menus and layers / Goods', build='Menus and layers / Build').items(): put(k, Image.open(f'{X("0670")}raw/cut/{W[n]}.webp').convert('RGBA').resize((144, 144), Image.LANCZOS))
for k in COL:
    for t in ('mark', 'emblem'): im = Image.open(f'{X("0673")}raw/marks/{t}-{k}.webp').convert('RGBA'); im.thumbnail((200, 200), Image.LANCZOS); put(f'{t}-{k}', im)
Image.open(D + 'img/concept-art/world/world-map-full.webp').convert('RGB').save(O + 'map.webp', quality=82, method=4)
F = {f['id']: f for f in json.load(open(X('0673') + 'raw/factions.json'))}
o = dict(k={k: dict(n=v['name'], c=COL[k][0], w=COL[k][1], x=v['label'][0], y=v['label'][1], b=v['bounds'], p=v['outline'], home=F[k]['home'], who=F[k]['story']) for k, v in M['kingdoms'].items()},
         l={k: dict(n=v['name'], k=v['kingdom'], b=v['biome'], c=v['city'], p=v['outline']) for k, v in M['lands'].items()},
         p=[dict(n=p['name'], s=p['short'], d=p['text'], k=p['kingdom'], l=p['land'], m=p['landmark'], x=p['point'][0], y=p['point'][1], p=p['outline'], h=DM['p'][p['id']].get('h') or 0) for p in M['places']])
art = open(X('0673') + 'mock/play/art.js').read()
for k in re.findall(r'"((?:h-|pen)[\w-]*)": "data', art):
    t, d = re.search(rf'"{k}": "data:image/(\w+);base64,([^"]+)"', art).groups(); open(f'{O}{k}.webp', 'wb').write(base64.b64decode(d)); print(k, t, Image.open(f'{O}{k}.webp').size, end='; ')
print(re.findall(r'PEN ?= ?\{.*?\};?', art)[:1])
o['f'] = DM['f']
open('raw/page/data.js', 'w').write('window.M=' + json.dumps(o, ensure_ascii=False)); print(o['f'], o['p'][o['f']]['n']); os.system('du -sh raw/page; ls -la raw/page/i | sort -k5 -n | tail -12')
for k in F: print(k, '|', F[k]['home'], '|', F[k]['story'])
