# E-0354 review page: python3 page.py <run> <out dir>  ->  <out>/index.html, <out>/img/*.jpg
import html, json, os, re, sys
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); run, out = sys.argv[1], sys.argv[2]
os.makedirs(os.path.join(out, 'img'), exist_ok=True)
rows = json.load(open(os.path.join(here, 'sample-rows.json')))
RACES = [('northerner', 'Northern human'), ('westerner', 'Western human'), ('easterner', 'Eastern human'), ('southerner', 'Southern human')]
DRESS = {'northern': 'Northern', 'western': 'Western', 'eastern': 'Eastern', 'southern': 'Southern'}
OWN = {'northerner': 'northern', 'westerner': 'western', 'easterner': 'eastern', 'southerner': 'southern'}
HER = {'nordic': 'Nordic', 'slavic': 'Slavic', 'medieval': 'Medieval European', 'mediterranean-latin': 'Mediterranean / Latin', 'european': 'European', 'roman': 'Roman', 'japanese': 'Japanese', 'korean': 'Korean', 'chinese': 'Chinese', 'desert': 'Desert', 'beach': 'Beach / island', 'tribal': 'Tribal', 'indian': 'Indian-style', 'gothic-victorian': 'Gothic / Victorian'}
e = html.escape
def jpg(src, dst, size=None, box=None):
    im = Image.open(src).convert('RGB')
    if box: im = im.crop(box)
    if size: im = im.resize(size, Image.LANCZOS)
    im.save(os.path.join(out, 'img', dst), quality=88, optimize=True); return 'img/' + dst
def key(src, dst, box):  # the idle box with the magenta background and cyan lines keyed out, for the sprite stage
    import numpy as np
    a = np.asarray(Image.open(src).convert('RGB').crop(box), dtype=int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    bg = ((r > 170) & (b > 170) & (g < 120) & (abs(r - b) < 80)) | ((g > 200) & (b > 200) & (r < 90)) | ((r > 200) & (g > 180) & (b < 90) & (abs(r - g) < 60))
    yel = (r > 190) & (g > 170) & (b < 110)  # the dashed height line (pure yellow), found in the top part of the box
    y0 = int(np.argmax(yel[:160].sum(1)))
    band = slice(max(0, y0 - 3), y0 + 4); near = (r[band] > 150) & (b[band] < 170) & (g[band] > 110) & (abs(r[band] - g[band]) < 90) | (r[band] > 150) & (g[band] < 130) & (b[band] > 110)
    bg[band] |= near
    clear = bg[max(0, y0 - 6)] & bg[min(bg.shape[0] - 1, y0 + 6)]  # columns where the line runs over background: clear the whole band
    bg[band] |= clear[None, :]
    alpha = np.where(bg, 0, 255).astype('uint8')
    im = Image.fromarray(a.astype('uint8')); im.putalpha(Image.fromarray(alpha)); im.save(os.path.join(out, 'img', dst), optimize=True); return 'img/' + dst
cards, lineup, sprites = {}, {}, []
for race, shown in RACES:
    for g in ('man', 'woman'):
        t = f'{race}-{g}'; r = rows[t][0]; sp = json.load(open(os.path.join(here, 'specs', t + '.json')))[r['key']]
        fid = f"{t}__{r['key']}"; R = [x for x in run.split(',') if os.path.exists(os.path.join(here, 'raw', x, fid + '-sheet.png'))][-1:]  # runs in order, newest wins
        S = os.path.join(here, 'raw', R[0] if R else run, fid + '-splash.png'); H = os.path.join(here, 'raw', R[0] if R else run, fid + '-sheet.png')
        if not (os.path.exists(S) and os.path.exists(H)): continue
        s = jpg(S, fid + '-splash.jpg'); h = jpg(H, fid + '-sheet.jpg')
        idle = key(H, fid + '-idle.png', (4, 4, 252, 337))
        own = r['dress'] == OWN[race]
        dress = 'own dress' if own else f"{DRESS.get(r['dress'], r['dress'].title())} dress"
        info = dict(t=t, race=race, shown=shown, g=g, name=sp['name'], her=HER.get(r['heritage'], r['heritage']), skin=r['skin'], dress=dress, own=own,
                    persona=sp['persona'], body=r['body'], skill=sp['skill'], h=sp['height_cm'], face=sp['face'], clothes=sp['clothes'], s=s, sheet=h, idle=idle)
        cards[t] = info
def chip(i): return f'<span class="chip {"own" if i["own"] else "cross"}">{e(i["dress"])}</span>'
grid = ''
for g, lab in (('man', 'Men'), ('woman', 'Women')):
    grid += f'<div class="rowlab">{lab}</div>'
    for race, shown in RACES:
        i = cards.get(f'{race}-{g}')
        grid += '<figure class="cell">' + (f'<img src="{i["s"]}" alt="{e(i["name"])} splash" loading="lazy"><figcaption><b>{e(i["her"])}</b>, {e(i["skin"])} skin {chip(i)}</figcaption>' if i else '<div class="miss">not drawn</div>') + '</figure>'
spr = ''.join(f'<figure class="spr"><img src="{i["idle"]}" alt="{e(i["name"])} idle sprite"><figcaption>{e(i["shown"].split()[0])} {"♂" if i["g"]=="man" else "♀"}<br><span>{e(i["her"])}</span></figcaption></figure>' for i in cards.values())
det = ''
for i in cards.values():
    det += f'''<article class="merc" id="{i["t"]}">
<header><h3>{e(i["name"])}</h3><p class="meta">{e(i["shown"])} · {e(i["g"])} · {e(i["skill"])} · {e(i["persona"])} · {e(i["body"])} · {i["h"]} cm</p>
<p class="tags"><span class="chip her">{e(i["her"])}</span><span class="chip skin">{e(i["skin"])} skin</span>{chip(i)}</p></header>
<div class="pics"><a href="{i["s"]}" target="_blank" rel="noopener"><img src="{i["s"]}" alt="splash and faces" loading="lazy"></a><a href="{i["sheet"]}" target="_blank" rel="noopener"><img src="{i["sheet"]}" alt="sprite sheet" loading="lazy"></a></div>
<dl><dt>Face</dt><dd>{e(i["face"])}</dd><dt>Outfit</dt><dd>{e(i["clothes"])}</dd></dl></article>'''
# the bulge wording test (D-0588): run "bulge", four trouser wordings on the Nordic man's splash, beside s1
BV = json.load(open(os.path.join(here, 'tests', 'bulge.json'))) if os.path.exists(os.path.join(here, 'tests', 'bulge.json')) else {}
bul = ''
for k, f, txt in [('s1', os.path.join(here, 'raw', 's1', 'northerner-man__two-handed-heavy-splash.png'), 'loose undyed wool trousers full at the front (as drawn in s1)')] + [(i.split('-')[-1], os.path.join(here, 'raw', 'bulge', i.replace('/', '__') + '-splash.png'), re.split(r'belt(?: with nothing hanging from it)?, ', v['clothes'])[1].split(', cross-gartered')[0]) for i, v in BV.items()]:
    if not os.path.exists(f): continue
    full = jpg(f, f'bulge-{k}-full.jpg', size=(390, 520), box=(0, 0, 768, 1024)); zoom = jpg(f, f'bulge-{k}-zoom.jpg', size=(360, 360), box=(200, 380, 560, 740))
    bul += f'<figure class="bul"><img src="{zoom}" alt="crotch close-up {k}"><img src="{full}" alt="splash {k}" loading="lazy"><figcaption><b>{e(k)}</b> {e(txt)}</figcaption></figure>'
# run "bulge2": the four sizes across the races, 8 men with a bulge, splash only
B2 = json.load(open(os.path.join(here, 'tests', 'bulge-races.json'))) if os.path.exists(os.path.join(here, 'tests', 'bulge-races.json')) else {}
bul2 = ''
for i, v in B2.items():
    f = os.path.join(here, 'raw', 'bulge2', i.replace('/', '__') + '-splash.png')
    if not os.path.exists(f): continue
    fid = i.replace('/', '__')
    full = jpg(f, f'b2-{fid}-full.jpg', size=(390, 520), box=(0, 0, 768, 1024)); zoom = jpg(f, f'b2-{fid}-zoom.jpg', size=(360, 360), box=(150, 380, 600, 830))
    bul2 += f'<figure class="bul"><img src="{zoom}" alt="close-up {e(v["name"])}"><img src="{full}" alt="{e(v["name"])}" loading="lazy"><figcaption><b>{e(v["_bulge"])}</b> · {e(v["name"])} · {e(v["body"].split(":")[0][:40])}</figcaption></figure>'
tpl = open(os.path.join(here, 'page-template.html')).read().replace('{{BULGE}}', bul).replace('{{BULGE2}}', bul2)
open(os.path.join(out, 'index.html'), 'w').write(tpl.replace('{{GRID}}', grid).replace('{{SPRITES}}', spr).replace('{{DETAIL}}', det).replace('{{N}}', str(len(cards))))
print(len(cards), 'cards')
