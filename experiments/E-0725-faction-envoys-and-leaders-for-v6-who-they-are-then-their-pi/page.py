"""The page "Faction homes and envoys" -> raw/page/. python3 page.py; every finished envoy or home in raw/pics is taken up"""
import os, glob, html
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__))); O = 'raw/page/'; os.makedirs(O, exist_ok=True)
F = [('jarldom', 'Northern Jarldom'), ('kingdom', 'Western Kingdom'), ('empire', 'Eastern Empire'), ('isles', 'Southern Isles'), ('tribes', 'Wolfkin Tribes'), ('bazaar', 'Catfolk Bazaar'), ('woods', 'Elven Woods'), ('throne', 'Dragon Throne'), ('horde', 'Orc Horde')]
def put(src, dst, q=90):
    if not os.path.exists(src): return None
    i = Image.open(src); i.save(O + dst, 'WEBP', quality=q, method=4); return dst, i.size
def fig(p, cap, cls=''): return f'<figure class="{cls}"><button><img src="{p[0]}" width="{p[1][0]}" height="{p[1][1]}" alt="{html.escape(cap)}"></button><figcaption>{html.escape(cap)}</figcaption></figure>' if p else ''
# round 4: B chosen for both; the other seven homes and the envoys' personalities to read
L = {  # the art concept of a home, Claude's: what it shows; its hour and light
 'jarldom': ('A great timber hall with dragon heads on its gables, high on a cliff over a snowy town of longhouses. Longships lie in the frozen fjord below.', 'Dusk, warm windows, northern lights over white mountains.'),
 'empire': ('A palace of red walls and dark tiled roofs, rising floor over floor above a crowded river city. Arched bridges, red maples and small boats below.', 'Sunset, paper lanterns being lit, mist on the river.'),
 'isles': ('A white domed palace on a green cliff above a turquoise harbour full of saffron sails. Stilt houses and fruit boats crowd the shore.', 'Bright early morning, sun on the water, tall white clouds.'),
 'tribes': ('A hunting camp of fur-hung lodges round a great bonfire, tiny under giant snowy pines. Hides dry on racks, and a frozen waterfall hangs behind.', 'Night, a full moon through the trees, firelight on the snow.'),
 'bazaar': ('A desert city of sandstone domes round a palm oasis, with violet silk over its market lanes. Camels rest by the water, and giant old ruins stand half buried behind.', 'Blue dusk, hundreds of lamps.'),
 'throne': ('A gate as tall as a mountain, carved into black volcanic rock, with halls and forges cut into the cliff around it. Lava falls on both sides of its long stairs.', 'Dark sky, orange glow from below, ash in the air.'),
 'horde': ('A huge war camp of hide tents, spiked fences and big wagons on a bare steppe. The bones of a giant dragon arch over it.', 'Red evening sky, dust and the smoke of cooking fires.')}
P = {  # the envoy's job, the personality the faction document gives (from its form and voice)
 'jarldom': ('Shieldbearer', 'Short and blunt: the job, the danger, the pay. Will not come inside.'),
 'kingdom': ('Knight of the court', 'Always polite. Reads the King’s grand letter aloud. The document gives the King’s voice, not the knight’s own.'),
 'empire': ('Court scribe', 'Very polite and indirect, praises first, asks humbly. Waits while the scroll is read.'),
 'isles': ('Trade captain', 'Loud and cheerful, talks like a pirate. Usually brings something to eat.'),
 'tribes': ('Warrior', 'Few words, no small talk, talks like a hunter. Says it once and leaves a fang.'),
 'bazaar': ('Fence', 'Sly and friendly: whispers, hints and winks.'),
 'woods': ('Emissary', 'Quiet and mysterious: appears by the fire unseen, speaks in two rhymed lines.'),
 'throne': ('Appraiser', 'Exact and dry, like a ledger. Numbers and terms, no feelings.'),
 'horde': ('Slave trader', 'Crude and loud, bad grammar, all business.')}
N = dict(F); e = html.escape
B = '<section><h2>The two homes, version B</h2>' + ''.join(fig(put(f'raw/pics/home-{k}-2.png', f'new-{k}-full.webp', 93), N[k], 'wide') for k in ('kingdom', 'woods')) + '</section>'
B += '<section><h2>The other seven homes, to be painted the same way</h2><dl>' + ''.join(f'<dt>{N[k]}</dt><dd>{e(x)} <i>{e(y)}</i></dd>' for k, (x, y) in L.items()) + '</dl></section>'
B += '<section><h2>The envoys: one personality a faction</h2><p class="c">Four men and four women each, with different bodies, faces and hair, and all with this personality.</p><dl>' + ''.join(f'<dt>{n}</dt><dd><b>{e(P[k][0])}.</b> {e(P[k][1])}</dd>' for k, n in F) + '</dl></section>'
B += '<section><h2>The lady knight, from before</h2><div class="row">' + fig(put('raw/look/kingdom-woman.png', 'screen-kingdom-woman.webp', 88), 'On the faction screen') + fig(put('raw/pics/envoy-kingdom-woman.png', 'envoy-kingdom-woman.webp'), 'Cut out', 'cut small') + '</div></section>'
open(O + 'index.html', 'w').write('''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Faction homes and envoys</title><meta name="claude:search" content="Concept art for the factions of a fantasy mercenary company game: each faction home as a painting, its envoys as cut-out figures, and both together on the game screen. Dark gallery page; pictures enlarge."><meta name="viewport" content="width=device-width,initial-scale=1"><style>
:root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;background:#17130f;color:#eee3cf;font:17px/1.5 Georgia,serif}main{max-width:1500px;margin:auto;padding:24px 16px 60px}h1{font-size:30px;margin:0 0 4px}h2{font-size:24px;margin:34px 0 10px}p{margin:0;color:#c9b997}
figure{margin:0 0 14px}button{all:unset;display:block;cursor:zoom-in;width:100%}button:focus-visible{outline:3px solid #d9b44a}img{display:block;width:100%;height:auto;border-radius:4px}figcaption{color:#c9b997;font-size:15px;padding-top:4px}
.row{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));gap:14px;align-items:start}p.c{margin:0 0 12px;max-width:70ch}.small{max-width:325px}dl{display:grid;grid-template-columns:minmax(120px,190px) minmax(0,1fr);gap:8px 18px;margin:0;max-width:1000px}dt{color:#e8c56a}dd{margin:0}dd i{color:#c9b997}.cut img,dialog.cut img{background:repeating-conic-gradient(#8f8778 0 25%,#b5ad9d 0 50%) 0 0/28px 28px}@media(max-width:620px){dl{grid-template-columns:1fr;gap:2px}dd{margin-bottom:10px}}
dialog{border:0;padding:0;background:#000c;max-width:100vw;max-height:100vh;width:100vw;height:100vh}dialog[open]{display:grid;place-items:center}dialog img{max-width:100vw;max-height:100vh;width:auto}</style></head><body><main><h1>Faction homes and envoys</h1><p>Version B is the way to paint the homes. The other seven are written below, to read before they are drawn. Press a picture to see it large.</p>''' + B + '''</main><dialog><img alt=""></dialog><script>const d=document.querySelector('dialog'),i=d.firstElementChild;document.querySelectorAll('figure button').forEach(b=>b.onclick=()=>{const s=b.firstElementChild;i.src=s.src;i.alt=s.alt;d.className=b.parentElement.className;d.showModal()});d.onclick=()=>d.close()</script></body></html>''')
print(sum(os.path.getsize(f) for f in glob.glob(O + '*')) // 1024, 'KB', sorted(os.listdir(O)))
