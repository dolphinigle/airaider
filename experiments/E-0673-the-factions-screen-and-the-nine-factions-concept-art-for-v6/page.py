"""The plan page: a rough Factions screen made of what we have, then what to draw -> raw/page/. page.py"""
import glob, json, os, html
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); R = H + '/../../'; O = os.path.realpath(H + '/raw') + '/page'; os.makedirs(O, exist_ok=True)
EV = '/mnt/work/airaider/airaider-events/pics/'; CA = R + 'docs/img/concept-art/'; NEW = '/mnt/work/airaider/airaider-events/redraw/n0148-1.png'
wp = lambda f: f[:-4] + '.webp' if os.path.exists(f[:-4] + '.webp') else f # the finished sets are WebP, their PNGs in the archive (D-1103 point 2644)
E553 = R + 'experiments/' + [d for d in os.listdir(R + 'experiments') if d.startswith('E-0553')][0]
F = json.load(open(H + '/raw/factions.json')); ONE = {r['id']: r for r in map(json.loads, open(E553 + '/table/final/one.jsonl'))}
def jpg(src, out, w, q=84):
    im = Image.open(src).convert('RGB'); im.thumbnail((w, 4000)); im.save(f'{O}/{out}.jpg', quality=q); return f'{out}.jpg'
# the first job and the last blueprint of each: the picture drawn in v6's event set, with the telling it was drawn for
PIC = dict(jarldom=('n0136-3', 'n0486-1'), kingdom=('n0331-2', 'n0796-2'), empire=('n0749-2', 'n0424-1'), isles=('n0666-4', 'n0100-1'), tribes=('n0623-4', 'n0570-2'),
           bazaar=('n0622-2', 'n0717-1'), woods=('n0431-2', 'n0818-1'), throne=('n0148-1', 'n0439-2'), horde=('n0738-2', 'n0351-1'))
FAV = dict(jarldom=172, kingdom=96, empire=655, isles=44, tribes=25, bazaar=12, woods=330, throne=4, horde=-14)  # examples
PEOPLE = dict(jarldom='Northern', kingdom='Western', empire='Eastern', isles='Southern', tribes='Wolfkin', bazaar='Catfolk', woods='Elf', throne='Dragonkin', horde='Orc')
LEAN = {'Recruit ticket': 'often a recruit', 'Gold': 'often gold', 'Items': 'often potions and tools', 'Goods': 'often goods', None: 'a bit of everything', 'Lootbox': 'often a lootbox', 'XP items': 'often books of experience', 'Relic ticket': 'often a relic', 'Captive ticket': 'often a captive'}
def tell(p):
    c = ONE[p[:5]]['cards'][int(p[6]) - 1]; return dict(img=jpg(NEW if p == 'n0148-1' and os.path.exists(NEW) else wp(EV + p + '.png'), 'wagon-new' if p == 'n0148-1' else p, 1200), t=c['title'], x=c['text'].replace('{cookhouse}', 'kitchen'))
D = []
for f in F:
    Image.open(R + f'v5/public/img/factions/seal-{f["id"]}.webp').convert('RGBA').resize((160, 160)).save(f'{O}/seal-{f["id"]}.png')
    a, b = PIC[f['id']]
    D.append(dict(id=f['id'], n=f['name'], home=f['home'], leader=f['leader'], envoy=f['envoy'], story=f['story'], form=f['form'], line=f['line'], c=f['colors'], lean=LEAN[f['lean']], skills=f['skills'],
                  goods=[g for t in '4321' for g in f['goods'][t]][:4], t5=f['t5'], fav=FAV[f['id']], who=PEOPLE[f['id']], cap=f['id'] == 'horde', a=tell(a), b=tell(b)))
S = lambda n, o=None, w=1400: jpg(CA + n, o or n.split('/')[-1][:-4], w)
def crop(n, box, out, w=1200):
    im = Image.open(CA + n).convert('RGB'); W, Hh = im.size; im = im.crop((int(box[0]*W), int(box[1]*Hh), int(box[2]*W), int(box[3]*Hh))); im.thumbnail((w, 3000)); im.save(f'{O}/{out}.jpg', quality=86); return out + '.jpg'
seals = '<div class="nine">' + ''.join(f'<img src="seal-{f["id"]}.png" alt="{f["name"]}">' for f in F) + '</div>'
pic = lambda src, alt: f'<button class="z" aria-label="Enlarge: {alt}"><img src="{src}" alt="{alt}" loading="lazy"></button>'
none = '<div class="none">Nothing drawn yet</div>'
DRAW = [
 ('The Factions screen', 'The one roughed out above, with a small mark for a war or a debt. <b>Start here.</b>', none),
 ('The nine marks', 'Seal, banner and paper for each, in v6’s style. These seals are v5’s.', seals),
 ('The nine homes', 'The snow city, the castle, the city in the trees and so on. Each would be the big picture on its faction’s page, and the place for quests there.', none),
 ('The nine envoys', 'Who brings their jobs. One is drawn, the Northern shieldbearer.', pic(S('quest/snow-wastes/snow-wastes-1-faction-envoy.jpg'), 'The Northern envoy gives a quest'))]
DONE = [
 ('Embassy', 'Where you win their favour', S('screens/building-13-embassy.jpg')),
 ('Their quests', 'On their own paper', S('screens/quest-1-selection.jpg')),
 ('Quests in a war', 'One side gains, the other loses', S('screens/quest-4-complications.jpg')),
 ('Their first times', '90 events: first job, gifts, people', D[4]['a']['img']),
 ('War and friendship', '330 events: brewing, starting, ending', jpg(wp(EV + 'n0002-1.png'), 'n0002-1', 1200)),
 ('Debt', 'Warnings, soldiers at the gate, debts settled', jpg(wp(EV + 'e0057-3.png'), 'e0057-3', 1200)),
 ('A new blueprint', 'Comes with its own event, two for each faction', D[6]['b']['img'])]
draw = ''.join(f'<li><h3>{i+1}. {t}</h3><p>{x}</p>{p}</li>' for i, (t, x, p) in enumerate(DRAW))
done = ''.join(f'<figure>{pic(s, t)}<figcaption><b>{t}</b> {x}</figcaption></figure>' for t, x, s in DONE)
LOC = {l['dir']: l['name'] for l in json.load(open(R + 'v5/src/engine/data/locations.json'))['locations']}
from core import CORE
Q = {v: [dict(dir=d, foe=e, t=t) for d, e, t in r] for v, r in CORE.items()}
def card(v, name, c, seal, line=''):
    return f'<article style="background:{c["light"]};color:{c["ink"]}"><h3>{seal}{name}</h3>' + (f'<div class="sam"><small>The sample from their story</small><p>{html.escape(line).replace(" / ", "<br>")}</p></div>' if line else '') + ''.join(f'<div><small>{"War with the " if q["foe"] in LOCF else ""}{q["foe"]}, {LOC[q["dir"]][0].lower() + LOC[q["dir"]][1:]}</small><p>{html.escape(q["t"]).replace(" / ", "<br>")}</p></div>' for q in Q[v]) + '</article>'
LOCF = {f['name'] for f in F}
ask = ''.join(card(f['id'], f['name'], f['colors'], f'<img src="seal-{f["id"]}.png" alt="">', f['line']) for f in F) + card('none', 'No faction', dict(light='#efe3c6', ink='#2a1c08'), '')
NEW = [('closed', '1. With the Embassy, closed', 'Each row has its favour, this week’s change and its wagons. − and + move a wagon.'), ('open', '1. The same, one faction open', 'Its page covers the room; the arrow hides it again.'),
       ('b', '2. The other way', 'The wagons as a grid of tiles at the right, like every building; everything open.')]
LAY = [('a', 'A. Nine banners', 'All nine at once; the picked one’s sheet along the bottom.'), ('b', 'B. One people at a time', 'Their home and their envoy fill the screen; the nine down the left.'),
       ('c', 'C. The map', 'Each at home on the land, wars drawn between them.'), ('d', 'D. The envoys in the hall', 'Nine faces; how they look at you is how much they like you.')]
lay = ''.join(f'<figure><figcaption><b>{t}</b> {x}</figcaption>{pic(jpg(H + f"/raw/pics/f1-{k}.png", f"f1-{k}", 2048, 90), t)}</figure>' for k, t, x in LAY)
new = ''.join(f'<figure><figcaption><b>{t}</b> {x}</figcaption>{pic(jpg(H + f"/raw/pics/f2-{k}.png", f"f2-{k}", 2048, 90), t)}</figure>' for k, t, x in NEW)
F3 = [('embassy', 'Painted: the embassy'), ('jarldom', 'Painted: a faction picked')]; PICK = json.load(open(H + '/pick.json')) if os.path.exists(H + '/pick.json') else {}
f3 = ''.join(f'<figure><figcaption><b>{t}</b></figcaption>{pic(jpg(H + f"/raw/pics/{PICK[k]}.png", f"f3-{k}", 2048, 90), t)}</figure>' for k, t in F3 if k in PICK)
for n in (1, 2): Image.open(H + f'/raw/look/e-bar-{n}.png').convert('RGB').crop((0, 0, 1920, 110)).save(H + f'/raw/look/top-n{n}.png')
for k in 'pq': o = Image.open(H + f'/raw/pics/bar-{k}.png').convert('RGB'); o.crop((0, round(o.height * .1), o.width, round(o.height * .9))).save(H + f'/raw/look/raw-{k}.png')
r7 = '<h2>Top bar with hanging signs</h2>' + pic(jpg(H + '/raw/look/top-2.png', 'top-2', 1920, 95), 'Top bar 2') + '<h2>Top bars, the round before</h2><div class="lay">' + ''.join(f'<figure><figcaption><b>{k.upper()}</b></figcaption>{pic(jpg(H + f"/raw/look/j-screen-{k}.jpg", f"j-screen-{k}", 1920, 93), "Top bar " + k.upper())}</figure>' for k in 'abc') + '</div><h2>The nine at the left: 1 is picked</h2><div class="cols">' + ''.join(f'<figure><figcaption><b>{i + 1}</b></figcaption>{pic(jpg(H + f"/raw/pics/col-{k}.png", f"col-{k}", 1536, 92), "Column " + str(i + 1))}</figure>' for i, k in enumerate('abc')) + '</div>'
COL = [('Northern Jarldom', 'jarldom', '#9ec7dc', '#1c3452'), ('Western Kingdom', 'kingdom', '#233468', '#efe2c0'), ('Eastern Empire', 'empire', '#af3328', '#f3dfb4'), ('Southern Isles', 'isles', '#f3a310', '#3a2410'), ('Wolfkin Tribes', 'tribes', '#775441', '#f0e2c4'), ('Catfolk Bazaar', 'bazaar', '#704063', '#f0dcb0'), ('Elven Woods', 'woods', '#b2d67e', '#22461e'), ('Dragon Throne', 'throne', '#2c2828', '#e8a83a'), ('Orc Horde', 'horde', '#1e4a2c', '#e8d6aa')]
W6 = json.load(open(glob.glob(H + '/../E-0670-*')[0] + '/where.json')); FN = {f['id']: f['name'] for f in json.load(open(H + '/raw/factions.json'))}; cw = Image.new('RGB', (1920, 640), '#efe3c6'); from PIL import ImageDraw, ImageFont; dc = ImageDraw.Draw(cw); fo = ImageFont.truetype(glob.glob('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf')[0], 25)
for i, (n, k, c, m) in enumerate(COL):
    x, y = 14 + i % 5 * 380 + (190 if i > 4 else 0), 14 + i // 5 * 314; dc.rectangle((x, y, x + 364, y + 298), fill=c, outline='#2f2015', width=4); o = Image.open(glob.glob(H + '/../E-0670-*')[0] + '/raw/cut/' + W6['Factions / ' + FN[k]] + '.webp').convert('RGBA').resize((190, 190), Image.LANCZOS); dc.ellipse((x + 78, y + 14, x + 286, y + 222), fill='#f4e8cc', outline='#2f2015', width=3); cw.paste(o, (x + 87, y + 23), o); dc.text((x + 182, y + 260), FN[k], font=fo, fill=m, anchor='mm')
cw.save(H + '/raw/look/colours.png')
r8 = '<h2>The nine colours, to settle</h2>' + pic(jpg(H + '/raw/look/colours.png', 'colours', 1920, 95), 'The nine factions\' colours') + '<h2>The two top bars</h2><div class="lay one">' + ''.join(f'<figure><figcaption><b>{n}</b> {x}</figcaption>{pic(jpg(H + f"/raw/look/top-n{n}.png", f"top-n{n}", 1920, 95), "Top bar " + str(n))}</figure>' for n, x in ((2, 'Picked: numbers all one size, a smaller tug of war, the grace weeks'), (1, 'The one before'))) + '</div><h2>The AI\'s two drawings, as they came</h2><div class="lay">' + ''.join(f'<figure><figcaption><b>{x}</b></figcaption>{pic(jpg(H + f"/raw/look/raw-{k}.png", f"raw-{k}", 2172, 93), x)}</figure>' for k, x in (('p', 'On plain paper'), ('q', 'On a pale landscape'))) + '</div>'

import shutil
for x in ('embassy.html', 'art.js', 'spectral.woff2'): shutil.copy(H + '/mock/play/' + x, O)
page = open(H + '/page.html').read().replace('<!--F3-->', f3).replace('<!--R7-->', r7).replace('<!--R8-->', r8).replace('<!--LAY-->', lay).replace('<!--NEW-->', new).replace('/*SAMPLE*/', open(H + '/raw/quests/sample.json').read().replace('</', '<\\/')).replace('/*DATA*/', json.dumps(D, ensure_ascii=False).replace('</', '<\\/')).replace('<!--ASK-->', ask).replace('<!--DRAW-->', draw).replace('<!--DONE-->', done)
open(O + '/index.html', 'w').write(page); print(sum(os.path.getsize(f'{O}/{x}') for x in os.listdir(O)) // 1024, 'KB', len(os.listdir(O)), 'files')
