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
for x in ('farm.html', 'art.js', 'spectral.woff2'): shutil.copy('mock/play/' + x, O)
open(O + 'index.html', 'w').write(open('page.html').read().replace('<!--S-->', h)); print(sorted(os.listdir(O + 'i')))
