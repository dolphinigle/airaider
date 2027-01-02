"""E-0792: a page that shows every thing flying at an orc and landing. Out: airaider-data/quest-hits/one.html"""
import base64, io, json, os
from PIL import Image
S = '/mnt/work/airaider/airaider-sprites-v6/enemy/orc-horde-monk-normal-a'; O = '/mnt/work/airaider/airaider-data/quest-hits/'; os.makedirs(O, exist_ok=True)
def uri(im, q=90):
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
j = json.load(open(S + '.json')); sheet = Image.open(S + '.webp'); pic, orc = {}, {}
for p in ('idle', 'hurt'):
    o = j['poses'][p]; pic[p] = uri(sheet.crop(o['box'])); orc[p] = {'low': o['low'], 'chest': o['points']['chest'], 'ground': o['points']['ground']}
pic['stage'] = uri(Image.open(__import__('glob').glob('../E-0676*/raw/pics/q040-r1.webp')[0]).convert('RGB').resize((1600, 900)), 82)
names = json.load(open('words-hit.json')) + json.load(open('words-hit-rest.json')); wide = {}
for n in names:
    for s in ('', '-hit'): im = Image.open(f'raw/cut/{n}{s}.webp'); wide[n + s] = im.width; pic[n + s] = uri(im)
html = open('page.html').read().replace('/*PIC*/', json.dumps(pic)).replace('/*ORC*/', json.dumps(orc)).replace('/*NAMES*/', json.dumps(names)).replace('/*WIDE*/', json.dumps(wide))
open(O + 'one.html', 'w').write(html); print(len(html) // 1000, 'KB')
