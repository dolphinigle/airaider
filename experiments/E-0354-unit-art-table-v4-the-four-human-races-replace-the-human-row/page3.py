# E-0354 review page for the final samples (run s3): python3 page3.py <run> <out dir> <id ...>  ->  <out>/index.html, <out>/img/*
# Reuses page.py's helpers by import-free copy: jpg() and key() (the idle sprite keyed out).
import html, json, os, sys
from PIL import Image
import numpy as np
here = os.path.dirname(os.path.abspath(__file__)); run, out, ids = sys.argv[1], sys.argv[2], sys.argv[3:]
os.makedirs(os.path.join(out, 'img'), exist_ok=True)
e = html.escape
SHOWN = {'northerner': 'Northern human', 'westerner': 'Western human', 'easterner': 'Eastern human', 'southerner': 'Southern human', 'wolfkin': 'Wolfkin', 'orc': 'Orc', 'elf': 'Elf', 'catkin': 'Catkin', 'dragonkin': 'Dragonkin'}
def jpg(src, dst, size=None, box=None):
    im = Image.open(src).convert('RGB')
    if box: im = im.crop(box)
    if size: im = im.resize(size, Image.LANCZOS)
    im.save(os.path.join(out, 'img', dst), quality=88, optimize=True); return 'img/' + dst
def key(src, dst, box):
    a = np.asarray(Image.open(src).convert('RGB').crop(box), dtype=int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    bg = ((r > 170) & (b > 170) & (g < 120) & (abs(r - b) < 80)) | ((g > 200) & (b > 200) & (r < 90)) | ((r > 200) & (g > 180) & (b < 90) & (abs(r - g) < 60))
    alpha = np.where(bg, 0, 255).astype('uint8')
    im = Image.fromarray(a.astype('uint8')); im.putalpha(Image.fromarray(alpha)); im.save(os.path.join(out, 'img', dst), optimize=True); return 'img/' + dst
cards = []
for i in ids:
    t, k = i.split('/'); fid = f'{t}__{k}'; race, g = t.rsplit('-', 1)
    sp = json.load(open(os.path.join(here, 'specs', t + '.json')))[k]; sh = sp.get('_sheet', {})
    rows = json.load(open(os.path.join(here, 'table', t + '.json'))); row = next(x for x in rows if x['key'] == k)
    S, H = (os.path.join(here, 'raw', run, fid + x) for x in ('-splash.png', '-sheet.png'))
    if not os.path.exists(S): continue
    c = dict(id=i, t=t, race=race, g=g, name=sp['name'], shown=SHOWN.get(race, race), persona=sp['persona'], family=row.get('archetype_family', ''),
             body=row['body'], skill=sp['skill'], h=sp['height_cm'], face=sp['face'], clothes=sp['clothes'],
             bulge=sh.get('bulge', row.get('bulge', '')), hair=sh.get('body_hair', ''), redraw='_bulge_redo' in sp or '_bulge_done' in sp,
             s=jpg(S, fid + '-splash.jpg'))
    if os.path.exists(H): c['sheet'] = jpg(H, fid + '-sheet.jpg'); c['idle'] = key(H, fid + '-idle.png', (4, 4, 252, 337))
    if c['bulge'] == 'large': c['zoom'] = jpg(S, fid + '-zoom.jpg', size=(360, 360), box=(150, 380, 600, 830))
    cards.append(c)
def chips(c):
    x = f'<span class="chip">{e(c["body"])}</span><span class="chip">{e(c["family"])}</span>'
    if c['g'] == 'man': x += f'<span class="chip {"hot" if c["bulge"] == "large" else ""}">bulge: {e(c["bulge"] or "none")}</span>'
    if c['hair']: x += f'<span class="chip">body hair: {e(c["hair"])}</span>'
    if c['redraw']: x += '<span class="chip re">redraw</span>'
    return x
grid = ''.join(f'<figure class="cell"><a href="#{e(c["t"])}"><img src="{c["s"]}" alt="{e(c["name"])} splash" loading="lazy"></a><figcaption><b>{e(c["name"])}</b><span class="sub">{e(c["shown"])} {"♂" if c["g"] == "man" else "♀"}</span><span class="chips">{chips(c)}</span></figcaption></figure>' for c in cards)
spr = ''.join(f'<figure class="spr"><img src="{c["idle"]}" alt="{e(c["name"])} idle sprite"><figcaption>{e(c["shown"].split()[0])} {"♂" if c["g"] == "man" else "♀"}</figcaption></figure>' for c in cards if 'idle' in c)
zoom = ''.join(f'<figure class="bul"><img src="{c["zoom"]}" alt="crotch close-up, {e(c["name"])}"><figcaption>{e(c["name"])} · {e(c["body"])}</figcaption></figure>' for c in cards if 'zoom' in c)
det = ''.join(f'''<article class="merc" id="{e(c["t"])}"><header><h3>{e(c["name"])}</h3><p class="meta">{e(c["shown"])} · {e(c["g"])} · {e(c["skill"])} · {e(c["persona"])} · {c["h"]} cm</p><p class="chips">{chips(c)}</p></header>
<div class="pics"><a href="{c["s"]}" target="_blank" rel="noopener"><img src="{c["s"]}" alt="splash and faces" loading="lazy"></a>{f'<a href="{c["sheet"]}" target="_blank" rel="noopener"><img src="{c["sheet"]}" alt="sprite sheet" loading="lazy"></a>' if "sheet" in c else '<div class="miss">sheet not drawn</div>'}</div>
<dl><dt>Face</dt><dd>{e(c["face"])}</dd><dt>Outfit</dt><dd>{e(c["clothes"])}</dd></dl></article>''' for c in cards)
tpl = open(os.path.join(here, 'page3-template.html')).read()
open(os.path.join(out, 'index.html'), 'w').write(tpl.replace('{{GRID}}', grid).replace('{{SPRITES}}', spr).replace('{{ZOOM}}', zoom).replace('{{DETAIL}}', det).replace('{{N}}', str(len(cards))))
print(len(cards), 'cards')
