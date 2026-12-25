# The lootbox drafts (round 2) and, on a second tab, the older ones, as raw/loot-page/. Usage: loot_page.py
import os
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); O = H + '/raw/loot-page'; os.makedirs(O, exist_ok=True)
W = [('In the Warehouse', [('l3-ware-a-rows', 'A. A Lootboxes tab'), ('l3-ware-b-items', 'B. An Items tab, lootboxes on top')])]
C = [('Three boxes for each star, closed and open', [(f'l3-chests-{n}', f'{n} star' + 's' * (n > 1)) for n in range(1, 6)])]
IN = [('The opening', [('l4-1-lands', '1. It lands'), ('l4-2-strains', '2. It strains'), ('l4-3-bursts', '3. It bursts'), ('l4-4-face-down', '4. The finds, face down'), ('l4-5-best', '5. The best one turns last'), ('l4-6-end', '6. The end'), ('l4-7-five-bursts', 'Five stars: it bursts'), ('l4-8-five-best', 'Five stars: the best one'), ('l4-9-only-gold', 'One star: only gold')])]
OLD = [('Earlier drafts', [('m1-find', 'Found on a quest'), ('m2-haul', 'The haul when the squad comes home')])]
def jpg(im, f): im.convert('RGB').resize((1920, round(1920 * im.height / im.width)), Image.LANCZOS).save(f'{O}/{f}.jpg', quality=90)
for S in (W, IN, OLD):
    for f, _ in S[0][1]:
        if f[0] == 'l': jpg(Image.open(f'{H}/raw/pics/{f}.png'), f)
for n in range(1, 6): # closed above, open below, on a dark wall
    c, o = (Image.open(f'{H}/raw/pics/l3-{k}-{n}.png').convert('RGBA') for k in ('star', 'open'))
    c, o = (i.crop((0, max(0, i.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox()[1] - 40), 2048, min(1152, i.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox()[3] + 40))) for i in (c, o))
    b = Image.new('RGBA', (2048, c.height + o.height), (44, 36, 30, 255)); b.alpha_composite(c); b.alpha_composite(o, (0, c.height)); jpg(b, f'l3-chests-{n}')
fig = lambda f, c: f'<figure><figcaption>{c}</figcaption><button data-f="{f}.jpg" aria-label="Enlarge: {c}"><img src="{f}.jpg" alt="{c}" loading="lazy"></button></figure>'
sec = lambda S: ''.join(f'<h2>{t}</h2>' + ''.join(fig(*x) for x in L) for t, L in S)
PLAY = '<section id="play"><div id="fit"><div id="stage"><div id="hall"><div id="world"><div id="bg"></div><div id="rays"><i></i></div><div id="dark"></div><div id="halo"></div><div id="shade"><i></i></div><div id="box"></div><div id="pillar"></div><div id="stars"></div><canvas id="fx" width="1600" height="900"></canvas></div><div id="flash"></div><button id="bk" aria-label="Back">←</button></div><div id="list"></div></div></div><div id="try"></div></section>'
import base64, re # the art and the sounds go into one file, the page's own four
U = lambda f: 'data:' + {'webp': 'image/webp', 'jpg': 'image/jpeg', 'mp3': 'audio/mpeg', 'woff2': 'font/woff2'}[f.split('.')[1]] + ';base64,' + base64.b64encode(open(f'{O}/play/{f}', 'rb').read()).decode()
open(O + '/art.js', 'w').write('// the pictures and sounds of the opening, by name\n' + open(O + '/play/data.js').read() + 'const ART = {\n' + ',\n'.join(f'"{f}": "{U(f)}"' for f in sorted(os.listdir(O + '/play')) if f.endswith(('.webp', '.mp3'))) + '};\n')
open(O + '/play.js', 'w').write(open(H + '/mock/play.js').read()); open(O + '/play.css', 'w').write(re.sub(r'url\(play/([\w.-]+)\)', lambda m: f'url({U(m[1])})', open(H + '/mock/play.css').read()))
open(O + '/index.html', 'w').write('''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Loot drafts</title>
<meta name="claude:search" content="A playable lootbox opening for a fantasy mercenary game, with sound: pick a box from the warehouse list or any of fifteen treasure boxes and it lands, strains, bursts and turns over its cards. A second tab holds the concept pictures. Dark page.">
<meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="play.css">
<style>:root{color-scheme:dark}*{box-sizing:border-box;min-width:0}body{margin:0;background:#17120d;color:#f1e6cf;font:20px/1.4 Georgia,'Times New Roman',serif}nav{display:flex;gap:8px;justify-content:center;padding:12px}nav a{padding:8px 26px;border-radius:8px;color:#f1e6cf;text-decoration:none;font-size:22px}nav a.on{background:#4a3417;box-shadow:inset 0 0 0 1px #d2a650}main,#play{max-width:1500px;margin:auto;padding:0 16px 60px}main{display:grid;gap:30px}#play{max-width:min(1500px,calc((100vh - 220px)*1.78))}[hidden]{display:none!important}h2{margin:18px 0 -10px;font-size:32px}figure{margin:0}figure button{display:block;width:100%;padding:0;border:0;background:none;cursor:zoom-in}figure img{display:block;width:100%;height:auto;border-radius:6px}figcaption{padding:0 2px 8px;font-size:24px;color:#f0c566}dialog{border:0;padding:0;background:#000;max-width:100vw;max-height:100vh;margin:auto;cursor:zoom-out}dialog img{display:block;max-width:100vw;max-height:100vh}dialog::backdrop{background:#000d}@media(max-width:800px){#play{max-width:none}}</style></head>
<body><nav><a href="#play-it">Play it</a><a href="#pictures">Pictures</a></nav>''' + PLAY + '<main hidden>' + sec(IN) + sec(W) + sec(C) + sec(OLD) + '''</main><dialog id="big"><img alt=""></dialog>
<script>{const d=document.getElementById('big'),tab=()=>{const p=location.hash==='#pictures';document.querySelector('main').hidden=!p;document.getElementById('play').hidden=p;document.querySelectorAll('nav a').forEach((a,i)=>a.classList.toggle('on',i===+p))};document.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{const i=d.firstChild;i.src=b.dataset.f;i.alt=b.querySelector('img').alt;d.showModal()});d.onclick=()=>d.close();addEventListener('hashchange',()=>{tab();scrollTo(0,0)});tab()}</script><script src="art.js"></script><script src="play.js"></script></body></html>''')
