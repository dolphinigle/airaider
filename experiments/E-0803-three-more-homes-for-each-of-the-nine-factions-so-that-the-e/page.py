"""page.py: the proposal page -> /mnt/work/airaider/airaider-data/faction-backdrops/ (index.html and its pictures). 'In use' pictures: a new home with a real envoy, placed by the game's own numbers (assets/v6/envoys/envoys.json, slot 1156 x 804)."""
import html, json, pathlib, sys
from PIL import Image
here = pathlib.Path(__file__).resolve().parent; out = pathlib.Path('/mnt/work/airaider/airaider-data/faction-backdrops'); A = pathlib.Path('/mnt/work/airaider/assets/v6'); out.mkdir(exist_ok=True)
from look_names import NAME
from table import NEW, T
NOW = dict(kingdom='The white castle', jarldom='The city on the fjord', empire='The palace from the sky', isles='The harbour city', tribes='The great village', bazaar='The golden dome', woods='The city in the trees', throne='The great stairs', horde='The war camp')
COL = dict(jarldom=('#9ec7dc', '#10243f'), kingdom=('#233468', '#fbf3df'), empire=('#af3328', '#fff3dc'), isles=('#f3a310', '#2c1b08'), tribes=('#775441', '#fff4dc'), bazaar=('#704063', '#fff0d2'), woods=('#deebc8', '#1b3a18'), throne=('#2c2828', '#f6c266'), horde=('#1e4a2c', '#f5e6c0'))
USE = dict(kingdom=(2, 'kingdom-man4'), jarldom=(4, 'jarldom-man1'), empire=(3, 'empire-woman1'), isles=(4, 'isles-woman1'), bazaar=(2, 'bazaar-woman2'), woods=(3, 'woods-woman3'), throne=(2, 'throne-man1'))   # which new one, which envoy
E = json.load(open(A / 'envoys/envoys.json'))['envoys']; e = html.escape
def jpg(im, name):
    p = out / name
    im.convert('RGB').save(p, 'JPEG', quality=90, optimize=True, progressive=True); return name
def use(k, n, who):
    W, H = 1734, 1206; im = Image.open(here / f'raw/pics/{k}-{n}.png').convert('RGB'); r = max(W / im.width, H / im.height); im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS); x = (im.width - W) // 2; y = (im.height - H) // 2; im = im.crop((x, y, x + W, y + H)).convert('RGBA')
    v = Image.open(A / f'envoys/{who}.webp').convert('RGBA'); q = E[who]; h = round(H * q['height'] / 100); v = v.resize((round(v.width * h / v.height), h), Image.LANCZOS); L = Image.new('RGBA', im.size); L.paste(v, (round(W - W * q['right'] / 100 - v.width), round(H * q['top'] / 100))); return Image.alpha_composite(im, L)
def fig(src, title, tag, line, cls=''):
    return f'<figure class="{cls}"><button type="button" data-t="{e(title)}"><img src="{src}" alt="{e(title)}{": " + e(line) if line else ""}" loading="lazy" width="1536" height="1024"></button><figcaption><b>{e(title)}</b><span class="tag">{e(tag)}</span>' + (f'<p>{e(line)}</p>' if line else '') + '</figcaption></figure>'
def envoy(k, n, who, title, tag=''):
    u = jpg(use(k, n, who), f'{k}-{n}-use.jpg')
    return f'<figure class="use"><button type="button" data-t="{e(title)}, with an envoy"><img src="{u}" alt="An envoy of the {T[k][0]} in front of {e(title)}" loading="lazy" width="1734" height="1206"></button><figcaption><b>{e(tag or title)}</b><p>With an envoy, standing where every envoy stands in the Embassy.</p></figcaption></figure>'
def old(i): return Image.open(sorted((here / 'raw/old').glob(f'{i}-?.png'))[-1])
# round 2 (point 4526): the envoy of each new one, the name of the one it takes the place of
WHO2 = {'kingdom-5': 'kingdom-man4', 'empire-5': 'empire-woman1', 'empire-6': 'empire-woman1', 'isles-5': 'isles-woman1', 'tribes-5': 'tribes-man4', 'tribes-6': 'tribes-man4', 'woods-5': 'woods-woman3', 'throne-5': 'throne-man1', 'horde-5': 'horde-woman1'}
OLD = {'kingdom-4': 'The water gardens', 'empire-2': 'The audience hall, first painting', 'empire-4': 'The mountain academy', 'isles-2': 'The great lighthouse', 'tribes-3': 'The mammoth road', 'woods-4': 'The star tower', 'throne-4': 'The dragons’ terrace', 'horde-4': 'The horde on the move', 'tribes-1': 'The great village in the game now'}
NOTE = {'tribes-6': 'An extra proposal: the village from the game painted once more, as grand as the others. The one in the game stays unless you choose this one.'}
body = '<section id="r2" class="part"><h2>Round 2: painted anew</h2></section>\n'
for k, (name, R) in T.items():
    s = ''
    for r in R:
        i = f'{k}-{r[0]}'
        if i not in NEW: continue
        o = NEW[i]; t = r[1]; im = jpg(Image.open(here / f'raw/pics/{i}.png'), f'{i}.jpg')
        if o[-1] != '1': jpg(old(o), f'{o}.jpg')
        s += f'<div class="r">{fig(im, t, "New", r[2] + (" " + NOTE[i] if i in NOTE else ""), "new")}<div class="side">{fig(o + ".jpg", OLD[o], "Now" if o[-1] == "1" else "Old", "", "old")}{envoy(k, r[0], WHO2[i], t, "With an envoy")}</div></div>'
    if s: body += f'<section id="{k}-new" style="--c:{COL[k][0]};--t:{COL[k][1]}"><h2>{name}</h2>{s}</section>\n'
body += '<section id="kept" class="part"><h2>The ones that stay</h2></section>\n'
for k, (name, R) in T.items():
    s = fig(jpg(Image.open(A / f'faction-homes/{NAME[k]}.webp'), f'{k}-1.jpg'), NOW[k], 'In the game now', 'The accepted picture.', 'now')
    for r in R:
        if f'{k}-{r[0]}' not in NEW: s += fig(jpg(Image.open(here / f'raw/pics/{k}-{r[0]}.png'), f'{k}-{r[0]}.jpg'), r[1], 'Stays', r[2], 'new')
    if k in USE: s += envoy(k, *USE[k], next(r[1] for r in R if r[0] == USE[k][0]))
    body += f'<section id="{k}" style="--c:{COL[k][0]};--t:{COL[k][1]}"><h2>{name}</h2><div class="g">{s}</div></section>\n'
nav = ''.join(f'<a href="#{k}{"-new" if any(i.startswith(k) for i in NEW) else ""}" style="--c:{COL[k][0]};--t:{COL[k][1]}">{v[0]}</a>' for k, v in T.items()) + '<a href="#kept" class="k">The ones that stay</a>'
for p in out.glob('*.jpg'):   # pictures no longer on the page
    if f'"{p.name}"' not in body: p.unlink()
(out / 'index.html').write_text((here / 'page.html').read_text().replace('<!--NAV-->', nav).replace('<!--BODY-->', body)); print(len(list(out.glob('*'))), 'files', round(sum(f.stat().st_size for f in out.glob('*')) / 1e6, 1), 'MB')
