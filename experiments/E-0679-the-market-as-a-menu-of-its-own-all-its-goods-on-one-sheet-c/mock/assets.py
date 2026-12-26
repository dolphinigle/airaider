"""Pictures of the Market's menu -> mock/play/ (git-ignored). The frame, its top bar, upgrades and glow are E-0678's (run its assets.py frame and mats first); paper: E-0669; icons: E-0670; the room: E-0648. python3 mock/assets.py"""
import base64, glob, io, json, os, re, shutil, sys
from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); X = lambda n: glob.glob(f'../E-{n}-*')[0] + '/'; sys.path.insert(0, X('0675') + 'mock'); IC = X('0670'); W = json.load(open(IC + 'where.json')); ART = {}
from parts import woodcut
def put(k, im, q=88): b = io.BytesIO(); im.save(b, 'WEBP', quality=q, alpha_quality=88, method=4); ART[k] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
def icon(k, name, z=144): put(k, Image.open(f'{IC}raw/cut/{W[name]}.webp').convert('RGBA').resize((z, z), Image.LANCZOS))
for g in re.findall(r'[a-z-]+', re.search(r'FAM=`([^`]*)`', open('mock/play/goods.js').read())[1]): icon('g-' + g, 'Goods / ' + g.replace('-', ' ').capitalize(), 168)
for n in ('Farm', 'Pasture', "Hunter's Lodge", 'Work Yard', 'Mine', 'Workshop', 'Tailor', 'Smithy', 'Alchemy Lab', 'Apothecary', 'Kitchen', 'Brewery', 'Shrine', 'Mage Tower', 'Scriptorium', 'Atelier', 'Market'): icon('b-' + n, 'Buildings / ' + n)
at = os.getcwd(); os.chdir(IC); sys.path.insert(1, os.getcwd()); import prompts; os.chdir(at); PLAIN = {n: f'b-{i % 14:02}-{i // 14}' for i, n in enumerate(prompts.BLD)}  # as E-0670 rest.py's PLAIN; the makers in the list: the building's plain icon, no sign, cut to its edges
for n in ('Farm', 'Pasture', "Hunter's Lodge", 'Work Yard', 'Mine', 'Workshop', 'Tailor', 'Smithy', 'Alchemy Lab', 'Apothecary', 'Kitchen', 'Brewery', 'Shrine', 'Mage Tower', 'Scriptorium', 'Atelier'):
    q = Image.open(f'{IC}raw/cut/{PLAIN[n]}.webp').convert('RGBA'); q = q.crop(q.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()); q.thumbnail((144, 144), Image.LANCZOS); put('p-' + n, q)
for k, n in dict(none='States of things and buildings / Out of stock', wk='Time / Weeks left', winter='Time / Winter', wstall='Upgrades of their own / Winter Stall', buy='Buttons / Buy', stall='Menus and layers / Market menu', goods='Menus and layers / Goods').items(): icon(k, n)
put('board', Image.open(X('0673') + 'raw/look/sign-ew.png').convert('RGBA'), 94)
put('room1', Image.open(X('0648') + 'raw/concepts/t/market.webp').convert('RGB').resize((1920, 1080), Image.LANCZOS), 88)
for t in range(1, 7): ART[f'strip-t{t}'] = 'data:image/webp;base64,' + base64.b64encode(open(X('0678') + f'raw/strips/market-t{t}.webp', 'rb').read()).decode()
woodcut(put, X('0669') + 'raw/pics/dr-w-store.png', ((122, 74, 30), (150, 98, 26), (104, 58, 30)))
ART['store'] = json.loads(re.search(r'\{.*\}', open(X('0669') + 'mock/play/goods-art.js').read(), re.S)[0])['store'] # behind the top row, as on the goods list (point 2543)
open('mock/play/art-market.js', 'w').write('Object.assign(window.ART??={},' + json.dumps(ART) + ');\n'); print(len(ART), 'pictures', os.path.getsize('mock/play/art-market.js') // 1024, 'KB')
for f in ('art.js', 'art-mats.js', 'costs.js', 'ups.js', 'frame.css', 'glow.js', 'spectral.woff2'): shutil.copy(X('0678') + 'mock/play/' + f, 'mock/play/')
shutil.copy(X('0669') + 'mock/play/paper-ground.css', 'mock/play/')
