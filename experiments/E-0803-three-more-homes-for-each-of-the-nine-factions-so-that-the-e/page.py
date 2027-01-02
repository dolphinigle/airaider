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
def pic(i): f = here / f'raw/pics/{i}.png'; return Image.open(f) if f.exists() else old(i)
def sec(k, inner, tab): return f'<section id="{tab}-{k}" style="--c:{COL[k][0]};--t:{COL[k][1]}"><h2>{T[k][0]}</h2>{inner}</section>\n'
# round 4 (point 4581): the better take, its envoy, the one it takes the place of
BEST = {'isles-7': ['isles-7c', 'isles-7a'], 'tribes-8': ['tribes-8a', 'tribes-8b'], 'throne-7': ['throne-7b', 'throne-7a'], 'horde-8': ['horde-8b', 'horde-8a', 'horde-7b', 'horde-7c', 'horde-7a']}   # the best take first
WHO2 = {'isles-7': 'isles-woman1', 'tribes-8': 'tribes-man4', 'throne-7': 'throne-man1', 'horde-8': 'horde-woman1'}
R3 = [('kingdom', 'kingdom-6', 'The great market', 1), ('kingdom', 'kingdom-7', 'The river gate', 1), ('isles', 'isles-6', 'The great port', 0), ('tribes', 'tribes-7', 'The snowy pine forest', 0), ('throne', 'throne-6', 'The dragon’s lair', 0), ('horde', 'horde-6', 'The great bonfire', 0)]
tabs = {'r4': '', 'r3': '', 'ok': ''}
for k, (name, R) in T.items():
    for r in R:
        i = f'{k}-{r[0]}'
        if i not in NEW: continue
        best, *more = BEST[i]; o = NEW[i]; jpg(pic(o), f'{o}.jpg')
        big = fig(jpg(pic(best), f'{best}.jpg'), r[1], 'First choice', r[2], 'new') + ''.join(fig(jpg(pic(x), f'{x}.jpg'), f'{r[1]}, take {n}', 'Another take', 'Well drawn, but one orc beats a drum.' if x == 'horde-8a' else '', 'new') for n, x in enumerate(more, 2))
        tabs['r4'] += sec(k, f'<div class="r"><div class="two">{big}</div><div class="side">{fig(o + ".jpg", r[1] + " of round 3", "Old", "", "old")}{envoy(k, best.split("-")[1], WHO2[i], r[1], "With an envoy")}</div></div>', 'r4')
for k in dict.fromkeys(x[0] for x in R3): tabs['r3'] += sec(k, '<div class="g">' + ''.join(fig(jpg(pic(i), f'{i}.jpg'), t, 'Accepted' if good else 'Painted anew in round 4', '', 'now' if good else '') for f, i, t, good in R3 if f == k) + '</div>', 'r3')
for k, (name, R) in T.items():
    s = fig(jpg(Image.open(A / f'faction-homes/{NAME[k]}.webp'), f'{k}-1.jpg'), NOW[k], 'Accepted, in the game now', '', 'now')
    for r in R:
        if f'{k}-{r[0]}' not in NEW: s += fig(jpg(pic(f'{k}-{r[0]}'), f'{k}-{r[0]}.jpg'), r[1], 'Accepted', r[2], 'now')
    if k in USE: s += envoy(k, *USE[k], next(r[1] for r in R if r[0] == USE[k][0]))
    tabs['ok'] += sec(k, f'<div class="g">{s}</div>', 'ok')
body = ''.join(f'<div role="tabpanel" id="{t}" aria-labelledby="t-{t}"{"" if t == "r4" else " hidden"}>{v}</div>\n' for t, v in tabs.items())
nav = ''.join(f'<button type="button" role="tab" id="t-{t}" aria-controls="{t}" aria-selected="{str(t == "r4").lower()}">{n}</button>' for t, n in (('r4', 'Round 4'), ('r3', 'Round 3'), ('ok', 'Accepted')))
for p in out.glob('*.jpg'):   # pictures no longer on the page
    if f'"{p.name}"' not in body: p.unlink()
(out / 'index.html').write_text((here / 'page.html').read_text().replace('<!--NAV-->', nav).replace('<!--BODY-->', body)); print(len(list(out.glob('*'))), 'files', round(sum(f.stat().st_size for f in out.glob('*')) / 1e6, 1), 'MB')
