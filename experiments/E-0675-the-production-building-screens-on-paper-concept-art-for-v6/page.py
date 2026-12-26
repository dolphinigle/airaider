"""The page: python3 page.py -> raw/page/ (index.html and i/*.jpg). PICK: which tries are shown, first the better"""
import json, os
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__))); O = 'raw/page/'; os.makedirs(O + 'i', exist_ok=True)
S = json.load(open('pick.json')); h = ''
for s in S:
    f = ''
    for p in s['pics']:
        im = Image.open(p if '/' in p else f'raw/pics/{p}.png').convert('RGB'); n = os.path.basename(p).split('.')[0]; im.save(f'{O}i/{n}.jpg', quality=92)
        f += f'<button class="p" data-big="i/{n}.jpg"><img src="i/{n}.jpg" width="{im.width}" height="{im.height}" alt="{s["t"]}" loading="lazy"></button>'
    h += f'<section><h2>{s["t"]}</h2><p>{s["p"]}</p><div class="pair{" one" if len(s["pics"]) == 1 else ""}">{f}</div></section>'
import shutil
U = [('a', 1, 'A. The gateway'), ('b', 2, 'B. The crest'), ('c', 2, 'The whole farm, tiers I to VI'), ('smithy', 3, 'The whole smithy, tiers I to VI')]; up = {}
for k, n, t in U: Image.open(f'raw/pics/tu-{k}-{n}.png').convert('RGB').save(f'{O}i/tu-{k}.jpg', quality=93); up[k] = f'<section><h2>{t}</h2><button class="p" data-big="i/tu-{k}.jpg"><img src="i/tu-{k}.jpg" width="1536" height="1024" alt="{t}" loading="lazy"></button></section>'
for x in ('farm.html', 'art.js', 'ups.js', 'costs.js', 'art-mats.js', 'art-smithy.js', 'spectral.woff2'): shutil.copy('mock/play/' + x, O)
open(O + 'index.html', 'w').write(open('page.html').read().replace('<!--S-->', h).replace('<!--U-->', up['c']).replace('<!--W-->', up['smithy']).replace('<!--V-->', up['a'] + up['b'])); print(sorted(os.listdir(O + 'i')))
