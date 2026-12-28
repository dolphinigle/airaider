"""The page "Faction homes and envoys" -> raw/page/. python3 page.py; every finished envoy or home in raw/pics is taken up"""
import os, glob, html, io, base64
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__))); O = 'raw/page/'; os.makedirs(O, exist_ok=True)
F = [('jarldom', 'Northern Jarldom'), ('kingdom', 'Western Kingdom'), ('empire', 'Eastern Empire'), ('isles', 'Southern Isles'), ('tribes', 'Wolfkin Tribes'), ('bazaar', 'Catfolk Bazaar'), ('woods', 'Elven Woods'), ('throne', 'Dragon Throne'), ('horde', 'Orc Horde')]
def put(src, dst, q=90):
    if not os.path.exists(src): return None
    i = Image.open(src); i.save(O + dst, 'WEBP', quality=q, method=4); return dst, i.size
def fig(p, cap, cls=''): return f'<figure class="{cls}"><button><img src="{p[0]}" width="{p[1][0]}" height="{p[1][1]}" alt="{html.escape(cap)}"></button><figcaption>{html.escape(cap)}</figcaption></figure>' if p else ''
# round 4: B chosen for both; the other seven homes and the envoys' personalities to read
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
C = {  # the faction's colours (v5/src/engine/data/factions.ts), where the home shows them, what the envoy wears in them
 'jarldom': ('#4a5560', '#f1f1ec', 'slate grey and white', 'pennants, sails and painted shields', 'cloak and shield'),
 'kingdom': ('#1f3a5f', '#d9b44a', 'navy blue and gold', 'banners and roofs', 'cape and armour trim'),
 'empire': ('#8e2a2a', '#1b1b1b', 'crimson and black', 'palace walls, lanterns and roofs', 'robes and sash'),
 'isles': ('#d99a2b', '#1f7a73', 'saffron and sea green', 'sails, awnings and painted doors', 'coat and sash'),
 'tribes': ('#7a6450', '#e8e0cc', 'brown-grey and bone white', 'lodge hides and bone totems', 'hides and bone ornaments'),
 'bazaar': ('#5b2a6e', '#d9b44a', 'violet and gold', 'silk awnings and gilded domes', 'silks and jewellery'),
 'woods': ('#e9ece4', '#3f6b3a', 'white and leaf green', 'towers, banners and canopies', 'robes and leaf brooch'),
 'throne': ('#1d1d1d', '#d9672b', 'black and ember orange', 'black stone, lava and long banners', 'robes and scales of office'),
 'horde': ('#2e3430', '#c0281f', 'iron black and red', 'war banners, tent cloth and iron spikes', 'iron plates and red cloth')}
N = dict(F); e = html.escape
sw = lambda k, i: f'<span class="sw" style="background:{C[k][0]}"></span><span class="sw" style="background:{C[k][1]}"></span> {C[k][2][0].upper() + C[k][2][1:]}: {C[k][i]}.'
W = {  # where we stand in each picture
 'kingdom': 'from the high ground across the gorge', 'woods': 'from the terrace over the lake', 'jarldom': 'from the water, looking up', 'empire': 'from the sky', 'isles': 'from a palace terrace, looking down',
 'tribes': 'from a rock ledge over its valley', 'bazaar': 'from a high rooftop', 'throne': 'from the foot of the stairs, looking up', 'horde': 'from the watchtower at the gate'}
O2 = ['kingdom', 'woods', 'jarldom', 'empire', 'isles', 'tribes', 'bazaar', 'throne', 'horde']; R = {}  # the picture's round; 4 for the rest
NEW = []
FL = {  # round 3: what each flag shows, left to right, Claude's; the symbol is also the faction's icon in the game
 'tribes': ['the same wolf, thicker lines', 'the same wolf, one solid shape'], 'bazaar': ['a cat’s face', 'a cat’s eye', 'a key', 'a clawed paw print'],
 'throne': ['a dragon in a ring', 'a dragon’s wing', 'a winding dragon', 'a horned head from the front'], 'horde': ['a fist', 'two great tusks', 'a handprint', 'a simple tusked skull']}
def cut(p, n, x):  # flag x of the n in a row, alone, without the white
    i = Image.open(p).convert('RGB'); w, h = i.size
    ink = i.convert('L').point(lambda v: 255 if v < 238 else 0).resize((w, 1), Image.BOX).tobytes(); runs, st = [], None  # where the columns have ink
    for q in range(w + 1):
        on = q < w and ink[q] > 8
        if on and st is None: st = q
        if not on and st is not None: runs.append((st, q)); st = None
    runs = sorted(sorted(runs, key=lambda r: r[0] - r[1])[:n]); assert len(runs) == n, (p, runs)
    c = i.crop((max(0, runs[x][0] - 4), 0, runs[x][1] + 4, h)); return c.crop(c.convert('L').point(lambda v: 255 if v < 238 else 0).getbbox())
def small(c, lab=''):
    o = ''
    for z in (72, 36, 24):
        b = io.BytesIO(); c.resize((max(1, round(c.width * z * 2 / c.height)), z * 2), Image.LANCZOS).save(b, 'PNG')
        o += f'<img src="data:image/png;base64,{base64.b64encode(b.getvalue()).decode()}" alt="{lab} small" style="height:{z}px;width:auto">'
    return f'<span class="ic"><b>{lab}</b>{o}</span>'
OK = [('Elven Woods', 'raw/pics/flag-woods-2.png'), ('Eastern Empire', 'raw/pics/flag-empire-2.png'), ('Southern Isles', 'raw/pics/flag-isles-2.png')]  # A of round 2
B0 = '<section><h2>Flags to choose from</h2><p class="c">Under each picture, every flag at 72, 36 and 24 pixels.</p><div class="two">'
for k, o in FL.items():
    p = f'raw/pics/flag-{k}-3.png'
    if os.path.exists(p): B0 += '<div>' + fig(put(p, f'flag3-{k}.webp', 92), N[k] + '. ' + ', '.join(f'{n + 1}: {x}' for n, x in enumerate(o))) + '<div class="ics">' + ''.join(small(cut(p, len(o), n), str(n + 1)) for n in range(len(o))) + '</div></div>'
B0 += '</div></section><section><h2>Chosen flags</h2><div class="ics">' + ''.join(small(cut(p, 2, 0), n) for n, p in OK) + ''.join(small(cut(f'raw/ref/banner-{k}.png', 1, 0), N[k]) for k in ('jarldom', 'kingdom')) + '</div></section>'
B0 += '<section><h2>Western Kingdom, closer and from higher up</h2>' + fig(put('raw/pics/home-kingdom-11.png', 'pilot-kingdom-3.webp', 93), 'NEW', 'wide') + '<div class="row">' + fig(put('raw/pics/home-kingdom-9.png', 'pilot-kingdom-1.webp', 93), 'Pilot 1, before') + '</div></section>'
B = B0 + '<section><h2>The nine homes so far, flags not fixed yet</h2><div class="two">' + ''.join(fig(put(f'raw/pics/home-{k}-{R.get(k, 8)}.png', f'new-{k}-full.webp', 93), ('NEW: ' if k in NEW else '') + N[k] + ', ' + W[k]) for k in O2) + '</div></section>'
B += '<section><h2>The envoys: one personality a faction</h2><p class="c">Four men and four women each, with different bodies, faces and hair, and all with this personality and their faction’s colours.</p><dl>' + ''.join(f'<dt>{n}</dt><dd><b>{e(P[k][0])}.</b> {e(P[k][1])}<br>{sw(k, 4)}</dd>' for k, n in F) + '</dl></section>'
B += '<section><h2>The lady knight, from before</h2><div class="row">' + fig(put('raw/look/kingdom-woman.png', 'screen-kingdom-woman.webp', 88), 'On the faction screen') + fig(put('raw/pics/envoy-kingdom-woman.png', 'envoy-kingdom-woman.webp'), 'Cut out', 'cut small') + '</div></section>'
open(O + 'index.html', 'w').write('''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Faction homes and envoys</title><meta name="claude:search" content="Concept art for the factions of a fantasy mercenary company game: each faction home as a painting, its envoys as cut-out figures, and both together on the game screen. Dark gallery page; pictures enlarge."><meta name="viewport" content="width=device-width,initial-scale=1"><style>
:root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;background:#17130f;color:#eee3cf;font:17px/1.5 Georgia,serif}main{max-width:1500px;margin:auto;padding:24px 16px 60px}h1{font-size:30px;margin:0 0 4px}h2{font-size:24px;margin:34px 0 10px}p{margin:0;color:#c9b997}
figure{margin:0 0 14px}button{all:unset;display:block;cursor:zoom-in;width:100%}button:focus-visible{outline:3px solid #d9b44a}img{display:block;width:100%;height:auto;border-radius:4px}figcaption{color:#c9b997;font-size:15px;padding-top:4px}
.row{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));gap:14px;align-items:start}p.c{margin:0 0 12px;max-width:70ch}.small{max-width:325px}.ics{display:flex;flex-wrap:wrap;gap:28px;background:#e9dfc8;border-radius:4px;padding:10px 14px;margin:0 0 22px;color:#2a1c08}.ic{display:flex;gap:12px;align-items:center}.two{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(560px,100%),1fr));gap:14px}dl{display:grid;grid-template-columns:minmax(120px,190px) minmax(0,1fr);gap:8px 18px;margin:0;max-width:1000px}dt{color:#e8c56a}dd{margin:0}dd i{color:#c9b997}.sw{display:inline-block;width:18px;height:18px;border:1px solid #c9b997;border-radius:3px;vertical-align:-3px;margin-right:4px}.cut img,dialog.cut img{background:repeating-conic-gradient(#8f8778 0 25%,#b5ad9d 0 50%) 0 0/28px 28px}@media(max-width:620px){dl{grid-template-columns:1fr;gap:2px}dd{margin-bottom:10px}}
dialog{border:0;padding:0;background:#000c;max-width:100vw;max-height:100vh;width:100vw;height:100vh}dialog[open]{display:grid;place-items:center}dialog img{max-width:100vw;max-height:100vh;width:auto}</style></head><body><main><h1>Faction homes and envoys</h1><p>First the flags still to choose, then the chosen ones, then the homes. Press a picture to see it large.</p>''' + B + '''</main><dialog><img alt=""></dialog><script>const d=document.querySelector('dialog'),i=d.firstElementChild;document.querySelectorAll('figure button').forEach(b=>b.onclick=()=>{const s=b.firstElementChild;i.src=s.src;i.alt=s.alt;d.className=b.parentElement.className;d.showModal()});d.onclick=()=>d.close()</script></body></html>''')
print(sum(os.path.getsize(f) for f in glob.glob(O + '*')) // 1024, 'KB', sorted(os.listdir(O)))
