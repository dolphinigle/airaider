"""The page: python3 mock/pack.py -> raw/out/index.html + map-*.jpg. Tabs in tabs.json."""
import base64, json, os, re, io
from PIL import Image; os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); import sys; sys.path.insert(0, '.')
from areas import LANDS, HOMES
w = json.load(open('raw/plan/world.json')); fs = open('../../v5/src/engine/data/factions.ts').read(); own = {p: l['owner'] for l in LANDS for p in l['places']} | {int(k): v for k, v in w['seaOwner'].items()}
b64 = lambda b, m: f'data:{m};base64,' + base64.b64encode(b).decode(); im = Image.open('raw/plan/ids.png'); o = io.BytesIO(); im.save(o, 'PNG')
F = {}
for k, h in w['homes'].items():
    s = fs[fs.index(f"id: '{k}'"):]; g = lambda r: re.search(r, s)[1]; x, y, r = h['at']; t = h['line'].split(': ')[-1]; F[k] = dict(n=g(r"name: '([^']+)"), h=g(r"home: '([^']+)"), c=g(r"main: '(#\w+)"), x=round(x, 2), y=round(y, 2), r=r, t=t[0].upper() + t[1:] + '.')
P = [dict(n=w['names'][str(i)], d=w['concept'][str(i)], o=own.get(i), x=round(w['spots'][str(i)][0], 2), y=round(w['spots'][str(i)][1], 2)) for i in range(360)]
os.makedirs('raw/out', exist_ok=True); T = json.load(open('mock/tabs.json'))
for t in T:
    a = Image.open(t['img']).convert('RGB'); n = os.path.basename(t['img']).rsplit('.', 1)[0] + '.jpg'; a.save('raw/out/' + n, quality=90); t['img'] = n
D = dict(ids=b64(o.getvalue(), 'image/png'), factions=F, places=P, tabs=T, fort=[106.5, 28], quests=[221, 103, 57, 233])
h = open('mock/index.html').read().replace('url(mw.woff2)', 'url(' + b64(open('raw/page/mw.woff2', 'rb').read(), 'font/woff2') + ')').replace('<script src="data.js"></script>', '<script>window.MAP=' + json.dumps(D, ensure_ascii=False).replace('</', '<\\/') + '</script>')
open('raw/out/index.html', 'w').write(h); print(len(h) >> 10, 'KB', os.listdir('raw/out'))
