"""The faction marks page: python3 marks-page.py OUT (marks.py cut first)."""
import base64, io, json, os, sys
os.chdir(os.path.dirname(os.path.abspath(__file__))); from marks import M
from PIL import Image
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True); OLD = {'Northern Jarldom': 'f-3-0', 'Western Kingdom': 'f-0-1', 'Eastern Empire': 'f-3-1', 'Southern Isles': 'f-0-3', 'Wolfkin Tribes': 'f-1-0', 'Catfolk Bazaar': 'f-1-1', 'Elven Woods': 'f-1-2', 'Dragon Throne': 'f-3-2', 'Orc Horde': 'f-2-0'}
def uri(f, z): b = io.BytesIO(); im = Image.open(f).convert('RGBA'); im.thumbnail((z, z), Image.LANCZOS); im.save(b, 'WEBP', quality=94); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
rows = ''
for n, (_, _, _, mark, cloth) in M.items():
    k = n.lower().replace(' ', '-'); f = f'raw/marks/mark-{k}.webp'
    if not os.path.exists(f): continue
    m, e, o = uri(f, 440), uri(f'raw/marks/emblem-{k}.webp', 320), uri(f"raw/cut/{OLD[n]}.webp", 320)
    if os.path.exists(f'raw/marks/old-{k}.webp'): o = uri(f'raw/marks/old-{k}.webp', 320)
    rows += f'''<section><h2>{n}</h2><div class=row>
<figure><div class=pen style="background:{cloth}"><img src="{m}" style="width:60px" alt="{n} mark"></div><figcaption>Pennant, real size</figcaption></figure>
<figure><div class=big style="background:{cloth}"><img src="{m}" style="width:180px" alt=""></div><figcaption>Large</figcaption></figure>
<figure><div class=sm style="background:{cloth}"><img src="{m}" style="width:30px" alt=""></div><figcaption>30 px</figcaption></figure>
<figure><div class=em><img src="{e}" style="width:130px" alt="{n} emblem"><img src="{e}" style="width:40px" alt=""></div><figcaption>New emblem</figcaption></figure>
<figure><div class=em><img src="{o}" style="width:130px" alt="old emblem"><img src="{o}" style="width:40px" alt=""></div><figcaption>Old emblem</figcaption></figure>
</div></section>'''
open(OUT + '/index.html', 'w').write('''<!DOCTYPE html><html lang=en><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Faction marks</title><style>
body{margin:0;background:#efe6d0;color:#2a1c14;font:16px/1.4 Georgia,serif}main{max-width:900px;margin:auto;padding:24px 16px}h1{font-size:26px;margin:0 0 12px}h2{font-size:19px;margin:0 0 10px}section{border-top:1px solid #b9a988;padding:16px 0}
.row{display:flex;flex-wrap:wrap;gap:24px;align-items:flex-end}figure{margin:0}figcaption{font-size:14px;margin-top:6px}.pen{width:92px;height:150px;display:flex;align-items:center;justify-content:center;padding-bottom:24px;box-sizing:border-box;clip-path:polygon(0 0,100% 0,100% 100%,50% 84%,0 100%)}
.big{width:210px;height:210px;display:grid;place-items:center}.sm{width:44px;height:60px;display:grid;place-items:center}.em{display:flex;align-items:flex-end;gap:10px}img{display:block}</style></head><body><main><h1>Faction marks</h1>''' + rows + '</main></body></html>')
