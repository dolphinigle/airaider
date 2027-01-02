"""page.py: the proposal page -> /mnt/work/airaider/airaider-data/faction-backdrops/ (index.html and its pictures). 'In use' pictures: a new home with a real envoy, placed by the game's own numbers (assets/v6/envoys/envoys.json, slot 1156 x 804)."""
import html, json, pathlib, sys
from PIL import Image
here = pathlib.Path(__file__).resolve().parent; out = pathlib.Path('/mnt/work/airaider/airaider-data/faction-backdrops'); A = pathlib.Path('/mnt/work/airaider/assets/v6'); out.mkdir(exist_ok=True)
from look_names import NAME
from table import T
NOW = dict(kingdom='The white castle', jarldom='The city on the fjord', empire='The palace from the sky', isles='The harbour city', tribes='The great village', bazaar='The golden dome', woods='The city in the trees', throne='The great stairs', horde='The war camp')
COL = dict(jarldom=('#9ec7dc', '#10243f'), kingdom=('#233468', '#fbf3df'), empire=('#af3328', '#fff3dc'), isles=('#f3a310', '#2c1b08'), tribes=('#775441', '#fff4dc'), bazaar=('#704063', '#fff0d2'), woods=('#deebc8', '#1b3a18'), throne=('#2c2828', '#f6c266'), horde=('#1e4a2c', '#f5e6c0'))
USE = dict(kingdom=(2, 'kingdom-man4'), jarldom=(4, 'jarldom-man1'), empire=(3, 'empire-woman1'), isles=(4, 'isles-woman1'), tribes=(3, 'tribes-man4'), bazaar=(2, 'bazaar-woman2'), woods=(3, 'woods-woman3'), throne=(2, 'throne-man1'), horde=(4, 'horde-woman1'))   # which new one, which envoy
E = json.load(open(A / 'envoys/envoys.json'))['envoys']; e = html.escape
def jpg(im, name):
    p = out / name
    im.convert('RGB').save(p, 'JPEG', quality=90, optimize=True, progressive=True); return name
def use(k):
    n, who = USE[k]; W, H = 1734, 1206; im = Image.open(here / f'raw/pics/{k}-{n}.png').convert('RGB'); r = max(W / im.width, H / im.height); im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS); x = (im.width - W) // 2; y = (im.height - H) // 2; im = im.crop((x, y, x + W, y + H)).convert('RGBA')
    v = Image.open(A / f'envoys/{who}.webp').convert('RGBA'); q = E[who]; h = round(H * q['height'] / 100); v = v.resize((round(v.width * h / v.height), h), Image.LANCZOS); L = Image.new('RGBA', im.size); L.paste(v, (round(W - W * q['right'] / 100 - v.width), round(H * q['top'] / 100))); return Image.alpha_composite(im, L)
def fig(src, title, tag, line, cls=''):
    return f'<figure class="{cls}"><button type="button" data-t="{e(title)}"><img src="{src}" alt="{e(title)}: {e(line)}" loading="lazy" width="1536" height="1024"></button><figcaption><b>{e(title)}</b><span class="tag">{e(tag)}</span><p>{e(line)}</p></figcaption></figure>'
body = ''
for k, (name, R) in T.items():
    im = jpg(Image.open(A / f'faction-homes/{NAME[k]}.webp'), f'{k}-1.jpg'); s = fig(im, NOW[k], 'In the game now', 'The accepted picture.', 'now')
    for i, r in enumerate(R, 2): s += fig(jpg(Image.open(here / f'raw/pics/{k}-{i}.png'), f'{k}-{i}.jpg'), r[0], f'New {"ABC"[i - 2]}', r[1], 'new')
    u = jpg(use(k), f'{k}-use.jpg'); n = USE[k][0]
    s += f'<figure class="use"><button type="button" data-t="{e(R[n - 2][0])}, with the envoy"><img src="{u}" alt="An envoy of the {name} in front of {e(R[n - 2][0].lower())}" loading="lazy" width="1734" height="1206"></button><figcaption><b>In use: {e(R[n - 2][0][0].lower() + R[n - 2][0][1:])}</b><p>New {"ABC"[n - 2]} with one of the faction’s envoys, standing where he or she stands in the Embassy.</p></figcaption></figure>'.replace('he or she stands', 'every envoy stands')
    body += f'<section id="{k}" style="--c:{COL[k][0]};--t:{COL[k][1]}"><h2>{name}</h2><div class="g">{s}</div></section>\n'
nav = ''.join(f'<a href="#{k}" style="--c:{COL[k][0]};--t:{COL[k][1]}">{v[0]}</a>' for k, v in T.items())
(out / 'index.html').write_text((here / 'page.html').read_text().replace('<!--NAV-->', nav).replace('<!--BODY-->', body)); print(len(list(out.glob('*'))), 'files', round(sum(f.stat().st_size for f in out.glob('*')) / 1e6, 1), 'MB')
