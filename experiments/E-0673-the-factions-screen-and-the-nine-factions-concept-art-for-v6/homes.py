"""A pressed faction's picture on the Embassy: its accepted home (D-1103 point 3567) with one of its accepted envoys where every envoy stands (point 3604, E-0725 envoys.py place()) -> raw/pics/slot-<id>.png, one and a half times the slot's 1156 x 804. In the game the two are layers."""
import glob, os
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__))); D = '../../docs/img/concept-art/factions/'; E = glob.glob('../E-0725-*')[0] + '/raw/pics/'; Z = 1.5; W, H = round(1156 * Z), round(804 * Z); TALL, TOP, OUT = 1.42, .10, .08
F = dict(jarldom=('northern-jarldom', D + 'envoy-axeman-bara.webp'), kingdom=('western-kingdom', D + 'envoy-knight-bara.webp'), empire=('eastern-empire', E + 'envoy-empire-woman1.png'), isles=('southern-isles', E + 'envoy-isles-woman2.png'), tribes=('wolfkin-tribes', D + 'envoy-wolfkin-bara.webp'),
         bazaar=('catfolk-bazaar', D + 'envoy-fence-bara.webp'), woods=('elven-woods', E + 'envoy-woods-woman3.png'), throne=('dragon-throne', D + 'envoy-appraiser-bara.webp'), horde=('orc-horde', D + 'envoy-orc-bara.webp'))
for k, (n, e) in F.items():
    h = Image.open(f'{D}home-{n}.jpg').convert('RGB'); r = max(W / h.width, H / h.height); h = h.resize((round(h.width * r), round(h.height * r)), Image.LANCZOS); x, y = (h.width - W) // 2, (h.height - H) // 2; h = h.crop((x, y, x + W, y + H)).convert('RGBA')
    v = Image.open(e).convert('RGBA')
    if e.endswith('.png'): v.putalpha(v.getchannel('A').point(lambda a: max(0, round((a - 60) * 255 / 195))))   # the painter's faint haze
    A = v.getchannel('A').point(lambda a: 255 * (a > 120)); l, t, _, b = A.getbbox(); q = b - t; al, _, ar, _ = A.crop((0, round(t + .2 * q), v.width, round(t + .5 * q))).getbbox(); z = TALL * H / q
    v = v.resize((round(v.width * z), round(v.height * z)), Image.LANCZOS); L = Image.new('RGBA', h.size); L.paste(v, (round(W + OUT * (ar - al) * z - ar * z), round(TOP * H - t * z))); h.alpha_composite(L); h.convert('RGB').save(f'raw/pics/slot-{k}.png'); print(k, n)
