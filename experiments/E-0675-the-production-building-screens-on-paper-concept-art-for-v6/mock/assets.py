"""Pictures of the working farm screen -> mock/play/art.js (git-ignored). The room: E-0648's accepted tier 1 Farm; icons and tiles: E-0670; unit cards: E-0669's empty cards as E-0670 cut them; the great sheet: the unit page's paper; the workers' sheet, the strip and the woodcut: raw/pics (plates.py, prompts/st-farm.txt). python3 mock/assets.py"""
import base64, glob, io, json, os, re, shutil, numpy as np
from PIL import Image
from scipy import ndimage as nd
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); X = lambda n: glob.glob(f'../E-{n}-*')[0] + '/'; IC = X('0670'); W = json.load(open(IC + 'where.json')); ART = {}
from parts import cards, strips, woodcut, tiers, topbar
def put(k, im, q=88): b = io.BytesIO(); im.save(b, 'WEBP', quality=q, alpha_quality=88, method=4); ART[k] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
def icon(k, name, z=144, rim=''): put(k, Image.open(f'{IC}raw/cut/{W[name]}{rim}.webp').convert('RGBA').resize((z, z), Image.LANCZOS))
for g in 'vegetables grain flax fruit flowers smokeleaf mandrake'.split(): icon('t-' + g, 'Goods tiles / Farm: ' + g.capitalize(), 330); icon('g-' + g, 'Goods / ' + g.capitalize())
icon('t-empty', 'Embassy, empty and winter tiles / Empty: Farm', 330)
for k, n in dict(fert='Goods / Fertilizer', weed='Goods / Acid', serum='Goods / Growth serum', nature='Skills and attributes / Nature', work='Company numbers / Work', rest='States of things and buildings / At rest', away='What a unit is or does / On a quest', auto='Buttons / Auto', wagons='Parts of the build menu and tabs / Tiles', ups='Parts of the build menu and tabs / Upgrades', step='Buildings / Farm', fine='Upgrades of their own / Fine supplies', lavish='Upgrades of their own / Lavish supplies', gold='Company numbers / Gold', blue='Prizes and items / Blueprint', gem='Company numbers / Prestige').items():
    m = [w for w in W if w.lower() == n.lower()]; icon(k, m[0]) if m else print('no icon', n)
r = Image.open(X('0648') + 'raw/concepts/t/farm.webp').convert('RGB'); put('room', r.resize((1920, 1080), Image.LANCZOS), 92)
cards(put, IC + 'raw/paper/')
U = json.load(open(X('0642') + 'mock/units.json'))
for u in ('ama', 'garrow', 'ursa'): put('u-' + u, Image.open(f"../../v5/public/img/units/{U[u]['pic']}-face.webp").convert('RGBA').resize((420, 420), Image.LANCZOS), 90)
css = open(X('0669') + 'mock/play/paper-ground.css').read(); g = Image.open(io.BytesIO(base64.b64decode(re.search(r'--ground:url\(data:image/\w+;base64,([^)]+)\)', css)[1]))).convert('RGB'); put('page', g.crop((1150, 0, 1920, 1080)), 92)
im = Image.open('raw/pics/pl-main-2.png').convert('RGB'); a = np.asarray(im).astype(int).max(2); L, _ = nd.label(nd.binary_opening(a > 70, iterations=3)); s = max((x for x in nd.find_objects(L) if x[0].start > 500), key=lambda x: x[1].stop - x[1].start)
c = im.crop((s[1].start, s[0].start, s[1].stop, s[0].stop)); m = nd.binary_fill_holes(np.asarray(c).max(2) > 70); m = nd.gaussian_filter(nd.binary_erosion(m, iterations=2).astype(float), .8); c.putalpha(Image.fromarray((m * 255).astype('u1'))); c = c.resize((round(c.width * 1920 / 1672), round(c.height * 1920 / 1672)), Image.LANCZOS); put('sheet', c, 93); topbar(put, icon, c)
strips(put, 'raw/pics/st-farm.png')
woodcut(put, 'raw/pics/wc-farm.png'); put('land', Image.open(IC + 'raw/paper/w-strip.webp').convert('RGBA'), 84)
tiers(put, 'raw/pics/tu-c-2.png', 'w-c')
open('mock/play/art.js', 'w').write('window.ART=' + json.dumps(ART) + ';\n'); shutil.copy(X('0667') + 'mock/play/spectral.woff2', 'mock/play/'); print(len(ART), 'pictures', os.path.getsize('mock/play/art.js') // 1024, 'KB')
# the smithy (smithy.py): its own pictures only -> art-smithy.js
ART.clear(); put('room', Image.open(X('0648') + 'raw/concepts/t/smithy.webp').convert('RGB').resize((1920, 1080), Image.LANCZOS), 92)
for g in 'iron steel chains iron-tools steel-tools cages armaments armour fine-armaments machinery'.split(): n = g.replace('-', ' ').capitalize(); icon('t-' + g, 'Goods tiles / Smithy: ' + n, 220); icon('g-' + g, 'Goods / ' + n)
for g in 'iron-ore coal planks leather linen hardwood gloves fire-essence'.split(): icon('g-' + g, 'Goods / ' + {'iron-ore': 'Ore'}.get(g, g.replace('-', ' ').capitalize()))
icon('smithing', 'Skills and attributes / Smithing')
for u in ('hesk', 'brannoc', 'dagny', 'zorai', 'holt'): put('u-' + u, Image.open(f"../../v5/public/img/units/{U[u]['pic']}-face.webp").convert('RGBA').resize((420, 420), Image.LANCZOS), 90)
if os.path.exists('raw/pics/wc-smithy2.png'): woodcut(put, 'raw/pics/wc-smithy2.png', ((58, 74, 96), (158, 74, 24), (92, 58, 40)))
if os.path.exists('raw/pics/st-smithy.png'): strips(put, 'raw/pics/st-smithy.png')
if os.path.exists('raw/pics/tu-smithy-1.png'): tiers(put, 'raw/pics/tu-smithy-2.png', 'w-c'); k = ART['w-c4']; tiers(put, 'raw/pics/tu-smithy-1.png', 'w-c'); ART['w-c4'] = k # tier 4's white brick came right in the second try
open('mock/play/art-smithy.js', 'w').write('Object.assign(window.ART,' + json.dumps(ART) + ');\n'); print(len(ART), 'smithy pictures', os.path.getsize('mock/play/art-smithy.js') // 1024, 'KB')
