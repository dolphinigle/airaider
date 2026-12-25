"""The level 2 samples on top of the page of the redrawn pictures. python3 steps2_page.py FOLDER ID .. (after pictures_rooms_page.py FOLDER) -> puts a section and s.js into the page"""
import base64, html, io, json, sys
from PIL import Image
import art_lean as A, buildings as Z
O = sys.argv[1] + '/'; e = html.escape; E = {f"{x['id']}-{k}": (x, c) for x in A.everything() for k, c in enumerate(x.get('cards') or [x], 1)}; P = {r['id']: r for r in A.load(A.D + 'steps2.jsonl')}; js = card = ''
SAY = {'slice': 'everyday', 'middle': 'attractive, ordinary moment', 'hot': 'hot'}
for i in sys.argv[2:]:
    m = Image.open(f'/mnt/work/airaider/airaider-events/redraw/{i}.png').convert('RGB').resize((1200, 800), Image.LANCZOS); b = io.BytesIO(); m.save(b, 'JPEG', quality=88)
    js += f'document.getElementById("{i}").src="data:image/jpeg;base64,{base64.b64encode(b.getvalue()).decode()}";\n'; c = E[i][1]
    card += f'<article><button><img id="{i}" width="1200" height="800" alt="{e(c["title"])}"></button><h3>{e(c["title"])}</h3><p>{e(Z.show(c["text"]))}</p><p class="w">{i} · {e(c["to"])} · {SAY[P[i]["tone"]]}</p></article>'
t = open(O + 'index.html').read(); t = t.replace('<main>', f'<main><section><h2>Level 2 samples</h2><div class="g">{card}</div></section>', 1).replace('<script defer ', '<script defer src="s.js"></script><script defer ', 1)
open(O + 'index.html', 'w').write(t); open(O + 's.js', 'w').write(js); print(len(t), len(js), t.count('s.js'))
