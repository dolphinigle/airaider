"""concepts.txt + picture.txt (the picture table) + prompt.py -> raw/concepts/index.html, the page of the room concepts being written again. Exit 1 on a bad row."""
import base64, html, os, re, sys
import prompt as Q
here = os.path.dirname(os.path.abspath(__file__))
B = []
for l in open(f'{here}/concepts.txt'):
    l = l.strip()
    if not l or l[0] == '#': continue
    p = [x.strip() for x in l.lstrip('= ').split('|')]
    if l[0] == '=': B.append((*p, []))
    else: B[-1][3].append(p)
names = {}
for l in open(f'{here}/tiers.txt'):
    if l.startswith('= '): cur = names.setdefault(l[2:].split('>')[0].strip(), [])
    elif m := re.match(r'([1-6]) (.+?) \|', l): cur.append(m[2])
bad = [f'{b[0]}: names differ from tiers.txt' for b in B if [t[0] for t in b[3]] != names.get(b[0], [])[:4]]
bad += [f'{t[0]}: {len(t[1].split())} words' for b in B for t in b[3] if not 10 <= len(t[1].split()) <= 26]
P, F = {}, {}
for l in open(f'{here}/picture.txt'):
    l = l.strip()
    if not l or l[0] == '#': continue
    p = [x.strip() for x in l.lstrip('= ').split('|')]
    if l[0] == '=': b = p[0]; F[b] = p[1:]
    else: P[b, p[0]] = p[1:]
S = [(b[0], t[0]) for b in B if b[1] == 'sample' for t in b[3]]
bad += [f'{k}: no picture row' for k in S if len(P.get(k, [])) != 4] + [f'{k}: row without a concept' for k in P if k not in S]
bad += [f'{k}: {n} props' for k, v in P.items() if (n := len(v[3].split(','))) != 4]
if bad: sys.exit('\n'.join(bad))
e = html.escape
PR = {(b, n): p for b, n, p in Q.every()}
def full(b, n):   # the entire prompt, the AI's own words marked
    own = [F[b][0], F[b][1], P[b, n][1], P[b, n][2], *[x.strip() for x in P[b, n][3].split(',')], (c := Q.CON[b, n])[0].lower() + c[1:]]; o = ''
    for _, t in PR[b, n]:
        t = e(t)
        for w in own:
            if w not in ('-', 'nobody'): t = t.replace(e(w), f'<mark>{e(w)}</mark>', 1)
        o += '<p>' + t.replace('\n', '<br>') + '</p>'
    return o
rows = ''.join(f'<section><h2>{e(n)}</h2><p>{e(why)} <b>In the background:</b> {e(F[n][0])}. <b>In front of people:</b> {e(F[n][1])}.</p><ol>' + ''.join(
    f'<li class=t{i}><h3>{e(a)}</h3><p class=c>{e(b)}</p>' + ''.join(f'<h4>{h}</h4><p>{e(x)}</p>' for h, x in zip(('Where each person stands', 'Mood', 'Extra props (only some of them)'), (P[n, a][0], *P[n, a][2:]))) + f'<details><summary>Full prompt</summary>{full(n, a)}</details>' + '</li>' for i, (a, b) in enumerate(ts, 1)) + '</ol></section>'
    for n, st, why, ts in B if st == 'sample')
page = open(f'{here}/concepts.src.html').read().replace('{{ROWS}}', rows)
import rooms
if x := rooms.check(rooms.load()): sys.exit('\n'.join(x))
page = page.replace('{{SAMPLES}}', rooms.page())   # tables 2 and 3 as they will be; the older samples (picture.txt) are off the page
import collections, cast   # the cast of every building: one strip each (cast.py strips), who from place-art.md's slots table
W = collections.defaultdict(list); AN = {'windup': 'wind-up'}
for l in open(f'{here}/../../docs/design/place-art.md').read().split('<!-- slots:start -->')[1].split('<!-- slots:end -->')[0].split('\n')[3:]:
    if l:
        b, n, who, pose = [x.strip() for x in l.strip('|').split('|')]; at = b.strip('*') or at; W[at].append(f'{who[0].upper() + who[1:]}: {pose}')
NM = {l[2:].split('>')[0].strip(): l.split('>')[1].split('|')[0].strip() for l in open(f'{here}/tiers.txt') if l.startswith('= ')}; CA = cast.cast()
if set(CA) != set(NM): sys.exit(f'cast.txt and tiers.txt differ: {set(CA) ^ set(NM)}')
if set(W) != set(NM.values()): sys.exit(f'place-art.md slots and tiers.txt differ: {set(W) ^ set(NM.values())}')
def one(i, b):
    n = len(CA[b][0]); w = re.sub(r' \(the second place spare for now\)', '', '; '.join(W[NM[b]])) + '.' if n else 'Nobody has a place here yet.'; v = {0: ' All five are visitors, for size.', 4: ' The last one is a visitor, for size.', 5: ''}.get(n, f' The last {5-n} are visitors, for size.') if b != 'Prison' else ''
    return f'<figure><img src="cast/{i:02d}.jpg" alt="The people of the {e(NM[b])}" loading="lazy"><figcaption><b>{e(NM[b])}</b> {e(w + v)}' + (' <b>Our sprites for this skill do other work.</b>' if CA[b][1] else '') + '</figcaption></figure>'
page = page.replace('{{CAST}}', ''.join(one(i, b) for i, b in enumerate(CA)))
PL, r = {}, None   # places.txt: the places table's examples, each on its numbered picture
for l in open(f'{here}/places.txt'):
    p = [x.strip() for x in l.strip('= \n').split('|')]
    if l[0] == '=': r = tuple(p); PL[r] = []
    elif l[0] != '#' and l.strip(): PL[r].append(p)
def tab(rows): return '<div class="tw"><table class="pl"><tr>' + ''.join(f'<th>{x}' for x in ('Place', 'Who', 'Animation', 'Across', 'Feet', 'Size', 'Faces', 'Stands on')) + '</tr>' + ''.join('<tr>' + ''.join(f'<td>{e("" if x == "-" else x)}' for x in p[1:]) + '</tr>' for p in rows) + '</table></div>'
NOTE = {}; IMG = {'Mage Tower': 'mage', 'Captive Yard': 'balcony'}; o = ''
from PIL import Image, ImageDraw, ImageFont
for (b, n), rows in PL.items():
    k = IMG[b]; im = Image.open(f'{here}/raw/concepts/{k}-people.jpg').convert('RGB'); d = ImageDraw.Draw(im); ft = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 58)
    for p in rows:
        if p[0] == 'final': x, y = float(p[4])*25.6, min(float(p[5])*14.4, 1385); d.ellipse([x-46, y-46, x+46, y+46], fill=(163, 34, 43), outline=(255, 255, 255), width=6); d.text((x, y), p[1], font=ft, fill=(255, 255, 255), anchor='mm')
    im.save(f'{here}/raw/concepts/{k}-places.jpg', quality=88)
    o += f'<section><h3 class="s">{e(n)}</h3>{NOTE.get(b, "")}<button class="im"><img src="{k}-places.jpg" alt="{e(n)} with its five places numbered" width="2560" height="1440"></button>{tab(rows)}</section>'
page = page.replace('{{PLACES}}', o)
def id_(r): return re.sub('[^a-z]+', '-', r['name'].lower()) + ('-below' if r['v'] == 'underground' else '')
def tier(n):   # a tier of every building, above and underground (finish.py's pictures); tier 1's small pictures are inside the page, the others are files, or the page passes 32 MB
    R = rooms.load(); o, kind = f'<section><h2>Tier {n} of every building</h2><p>All 101 rooms, on every floor where the building can stand. The small people at the back are painted in; ours are not set in yet. Click a picture to see it at full size.</p></section>', None
    for l in open(f'{here}/tiers.txt'):
        if l.startswith('== '): kind = l[3:].strip(); o += ('</section>' if '<section class="k">' in o else '') + f'<section class="k"><h2>{e(kind)}</h2>'
        elif l.startswith('= '):
            b, L = l[2:].split('>')[0].strip(), []
            for r in R:
                if r['b'] == b and r['tier'] == n:
                    i = id_(r); src = 'data:image/webp;base64,' + base64.b64encode(open(f"{here}/raw/concepts/t/{i}-s.webp", 'rb').read()).decode() if n == 1 else f't/{i}-s.webp'; w = 'Underground' if r['v'] == 'underground' else 'Ground floor' if r['back'] in ('land', 'road') else 'Above the ground'
                    L.append(f'<div><h4>{w}</h4><button class="im" data-big="t/{i}.webp"><img src="{src}" alt="{e(r["name"])}, {w.lower()}" width="760" height="428" loading="lazy"></button></div>')
            o += f'<h3>{e(L and next(r["name"] for r in R if r["b"] == b and r["tier"] == n))}</h3><div class="g1">{"".join(L)}</div>'
    return o + '</section>'
DONE = [n for n in (1, 2, 3, 4) if all(os.path.exists(f"{here}/raw/concepts/t/{id_(r)}-s.webp") for r in rooms.load() if r['tier'] == n)]   # a tier gets its tab when every room of it is finished
page = page.replace('{{TIERS}}', ''.join(f'<div class="tab" id="one{n}" hidden>{tier(n)}</div>' for n in DONE)).replace('{{TABS}}', ''.join(f'<button role="tab" data-t="one{n}">Tier {n}, all buildings</button>' for n in DONE)).replace('{{FIRST}}', f'one{DONE[-1]}')
os.makedirs(f'{here}/raw/concepts', exist_ok=True)
open(f'{here}/raw/concepts/index.html', 'w').write(page)
print(sum(b[1] == 'sample' for b in B), 'sample buildings,', os.path.realpath(f'{here}/raw/concepts/index.html'))
