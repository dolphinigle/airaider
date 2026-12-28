"""The page "Faction homes and envoys" -> raw/page/. python3 page.py; every finished envoy or home in raw/pics is taken up"""
import os, glob, html
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__))); O = 'raw/page/'; os.makedirs(O, exist_ok=True)
F = [('jarldom', 'Northern Jarldom'), ('kingdom', 'Western Kingdom'), ('empire', 'Eastern Empire'), ('isles', 'Southern Isles'), ('tribes', 'Wolfkin Tribes'), ('bazaar', 'Catfolk Bazaar'), ('woods', 'Elven Woods'), ('throne', 'Dragon Throne'), ('horde', 'Orc Horde')]
def put(src, dst, q=90):
    if not os.path.exists(src): return None
    i = Image.open(src); i.save(O + dst, 'WEBP', quality=q, method=4); return dst, i.size
def fig(p, cap, cls=''): return f'<figure class="{cls}"><button><img src="{p[0]}" width="{p[1][0]}" height="{p[1][1]}" alt="{html.escape(cap)}"></button><figcaption>{html.escape(cap)}</figcaption></figure>' if p else ''
B = ''
for k, n in F:
    s = ''.join(fig(put(f'raw/look/{k}-{w}.png', f'screen-{k}-{w}.webp', 88), f'On the faction screen, the {w}', 'wide') for w in ('woman', 'man'))
    r = fig(put(f'raw/pics/home-{k}.png', f'home-{k}.webp'), 'The home, alone', 'home') + ''.join(fig(put(f'raw/pics/envoy-{k}-{w}.png', f'envoy-{k}-{w}.webp'), f'The envoy, the {w}, cut out', 'cut') for w in ('woman', 'man'))
    if s or r: B += f'<section><h2>{n}</h2>{s}<div class="row">{r}</div></section>'
open(O + 'index.html', 'w').write('''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Faction homes and envoys</title><meta name="claude:search" content="Concept art for the factions of a fantasy mercenary company game: each faction home as a painting, its envoys as cut-out figures, and both together on the game screen. Dark gallery page; pictures enlarge."><meta name="viewport" content="width=device-width,initial-scale=1"><style>
:root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;background:#17130f;color:#eee3cf;font:17px/1.5 Georgia,serif}main{max-width:1500px;margin:auto;padding:24px 16px 60px}h1{font-size:30px;margin:0 0 4px}h2{font-size:24px;margin:34px 0 10px}p{margin:0;color:#c9b997}
figure{margin:0 0 14px}button{all:unset;display:block;cursor:zoom-in;width:100%}button:focus-visible{outline:3px solid #d9b44a}img{display:block;width:100%;height:auto;border-radius:4px}figcaption{color:#c9b997;font-size:15px;padding-top:4px}
.row{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px;align-items:start}.home{grid-column:span 2}.cut img,dialog.cut img{background:repeating-conic-gradient(#8f8778 0 25%,#b5ad9d 0 50%) 0 0/28px 28px}@media(max-width:620px){.home{grid-column:auto}}
dialog{border:0;padding:0;background:#000c;max-width:100vw;max-height:100vh;width:100vw;height:100vh}dialog[open]{display:grid;place-items:center}dialog img{max-width:100vw;max-height:100vh;width:auto}</style></head><body><main><h1>Faction homes and envoys</h1><p>The home stands behind, the envoy in front as a layer of its own. Press a picture to see it large.</p>''' + B + '''</main><dialog><img alt=""></dialog><script>const d=document.querySelector('dialog'),i=d.firstElementChild;document.querySelectorAll('figure button').forEach(b=>b.onclick=()=>{const s=b.firstElementChild;i.src=s.src;i.alt=s.alt;d.className=b.parentElement.className;d.showModal()});d.onclick=()=>d.close()</script></body></html>''')
print(sum(os.path.getsize(f) for f in glob.glob(O + '*')) // 1024, 'KB', sorted(os.listdir(O)))
