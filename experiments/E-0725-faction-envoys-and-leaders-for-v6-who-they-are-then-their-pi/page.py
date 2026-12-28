"""The page "Faction homes and envoys" -> raw/page/. python3 page.py; every finished envoy or home in raw/pics is taken up"""
import os, glob, html
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__))); O = 'raw/page/'; os.makedirs(O, exist_ok=True)
F = [('jarldom', 'Northern Jarldom'), ('kingdom', 'Western Kingdom'), ('empire', 'Eastern Empire'), ('isles', 'Southern Isles'), ('tribes', 'Wolfkin Tribes'), ('bazaar', 'Catfolk Bazaar'), ('woods', 'Elven Woods'), ('throne', 'Dragon Throne'), ('horde', 'Orc Horde')]
def put(src, dst, q=90):
    if not os.path.exists(src): return None
    i = Image.open(src); i.save(O + dst, 'WEBP', quality=q, method=4); return dst, i.size
def fig(p, cap, cls=''): return f'<figure class="{cls}"><button><img src="{p[0]}" width="{p[1][0]}" height="{p[1][1]}" alt="{html.escape(cap)}"></button><figcaption>{html.escape(cap)}</figcaption></figure>' if p else ''
# round 3: the backgrounds, new beside old
L = {  # one plain sentence a home, Claude's
 'kingdom': 'A colossal white castle, half fortress and half cathedral, above a walled city, with an old stone bridge across a misty gorge.',
 'woods': 'Pale towers and hanging bridges in trees as huge as mountains, high above a still, dark lake.',
 'jarldom': 'A great timber hall with dragon heads on its gables, on a cliff above a frozen fjord, under the northern lights.',
 'empire': 'A palace of stacked red and gold roofs, rising floor over floor above a river city, red maples and evening mist.',
 'isles': 'A white domed palace on a cliff at sunrise, above a turquoise harbour full of sails.',
 'tribes': 'A ring of lodges round a bonfire, small under giant snowy pines and the full moon.',
 'bazaar': 'A city of domes round an oasis at blue dusk, lit by a thousand lamps, with half-buried giant ruins behind it.',
 'throne': 'A gate as tall as a mountain, carved into a volcano, with lava falling on both sides of its stairs.',
 'horde': 'A huge camp of hide tents inside the bones of a dead dragon, under a red sky.'}
H = '../' + [x for x in os.listdir('..') if x.startswith('E-0673-')][0] + '/raw/pics/'; V = '../../v5/public/img/tiles/embassy-'; EV = '/mnt/work/airaider-events/pics/'
OLD = {'kingdom': 'n0050-1', 'woods': 'n0131-1'}; N = dict(F); B = ''
for k in ('kingdom', 'woods'):
    c = [fig(put(H + f'h-{k}.png', f'now-{k}.webp'), 'On the faction screen today, the envoy painted in'), fig(put(f'raw/pics/home-{k}.png', f'home-{k}.webp'), 'My first try today'), fig(put(EV + OLD[k] + '.webp', f'event-{k}.webp'), 'An event picture we already have, for the style'), fig(put(V + k + '.jpg', f'v5-{k}.webp'), 'v5: the Embassy tile, the only picture v5 has', 'small')]
    B += f'<section><h2>{N[k]}</h2><p class="c">{L[k]}</p>{fig(put(f"raw/pics/home-{k}-3.png", f"new-{k}-quiet.webp", 93), "NEW, A: quiet and huge, one thing to look at", "wide")}{fig(put(f"raw/pics/home-{k}-2.png", f"new-{k}-full.webp", 93), "NEW, B: fuller, the events’ art style word for word", "wide")}<div class="row">{"".join(c)}</div></section>'
B += '<section><h2>The other seven, as I would paint them</h2><dl>' + ''.join(f'<dt>{N[k]}</dt><dd>{t}</dd>' for k, t in L.items() if k not in OLD) + '</dl></section>'
B += '<section><h2>The lady knight, from before</h2><div class="row">' + fig(put('raw/look/kingdom-woman.png', 'screen-kingdom-woman.webp', 88), 'On the faction screen') + fig(put('raw/pics/envoy-kingdom-woman.png', 'envoy-kingdom-woman.webp'), 'Cut out', 'cut small') + '</div></section>'
open(O + 'index.html', 'w').write('''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Faction homes and envoys</title><meta name="claude:search" content="Concept art for the factions of a fantasy mercenary company game: each faction home as a painting, its envoys as cut-out figures, and both together on the game screen. Dark gallery page; pictures enlarge."><meta name="viewport" content="width=device-width,initial-scale=1"><style>
:root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;background:#17130f;color:#eee3cf;font:17px/1.5 Georgia,serif}main{max-width:1500px;margin:auto;padding:24px 16px 60px}h1{font-size:30px;margin:0 0 4px}h2{font-size:24px;margin:34px 0 10px}p{margin:0;color:#c9b997}
figure{margin:0 0 14px}button{all:unset;display:block;cursor:zoom-in;width:100%}button:focus-visible{outline:3px solid #d9b44a}img{display:block;width:100%;height:auto;border-radius:4px}figcaption{color:#c9b997;font-size:15px;padding-top:4px}
.row{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));gap:14px;align-items:start}p.c{margin:0 0 12px;max-width:70ch}.small{max-width:325px}dl{display:grid;grid-template-columns:minmax(120px,190px) minmax(0,1fr);gap:8px 18px;margin:0;max-width:1000px}dt{color:#e8c56a}dd{margin:0}.cut img,dialog.cut img{background:repeating-conic-gradient(#8f8778 0 25%,#b5ad9d 0 50%) 0 0/28px 28px}@media(max-width:620px){dl{grid-template-columns:1fr;gap:2px}dd{margin-bottom:10px}}
dialog{border:0;padding:0;background:#000c;max-width:100vw;max-height:100vh;width:100vw;height:100vh}dialog[open]{display:grid;place-items:center}dialog img{max-width:100vw;max-height:100vh;width:auto}</style></head><body><main><h1>Faction homes and envoys</h1><p>The backgrounds first: two pilots in the events’ art style, beside what we have now. Press a picture to see it large.</p>''' + B + '''</main><dialog><img alt=""></dialog><script>const d=document.querySelector('dialog'),i=d.firstElementChild;document.querySelectorAll('figure button').forEach(b=>b.onclick=()=>{const s=b.firstElementChild;i.src=s.src;i.alt=s.alt;d.className=b.parentElement.className;d.showModal()});d.onclick=()=>d.close()</script></body></html>''')
print(sum(os.path.getsize(f) for f in glob.glob(O + '*')) // 1024, 'KB', sorted(os.listdir(O)))
