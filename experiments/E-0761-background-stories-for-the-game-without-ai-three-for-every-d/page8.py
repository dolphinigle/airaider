"""The pilot of 20 (pilot.py 20, seed 5), each beside a splash of the same background, gender and merc/captive: python3 page8.py [RUN of lines.py] -> raw/page8/"""
import html, os, re, subprocess, sys
from PIL import Image
from pilot3 import D, opening
H = os.path.dirname(os.path.abspath(__file__)); O = H + '/raw/page8'; os.makedirs(O, exist_ok=True); S = '/mnt/work/airaider/airaider-splash-v6/keyed/'; e = html.escape
PICK = [l.split() for l in """catkin-woman/two-handed-graceful-2 Tika
elf-woman/doctor-5 Liriel
easterner-woman/two-handed-graceful-2 Eunji
easterner-woman/doctor-2 Hanae
southerner-woman/dual-wield-2 Anjali
easterner-man/crafting-4 Joon
westerner-man/survival-4 Tobias
catkin-man/doctor-5 Jasper
southerner-man/crafting-2 Ravi
orc-man/doctor-2 Gorum
wolfkin-woman/thrall-crafting-1 Fenna
northerner-woman/thrall-doctor-5 Milena
orc-woman/thrall-spirit-2 Ursha
catkin-woman/thrall-doctor-1 Pella
westerner-woman/thrall-doctor-1 Livia
westerner-man/thrall-crafting-3 Marcus
orc-man/thrall-doctor-1 Drom
southerner-man/thrall-crafting-4 Kaleo
catkin-man/thrall-doctor-5 Corin
wolfkin-man/thrall-mining-4 Rolf""".splitlines()]
f20 = H + '/raw/page8/pilot20.txt'
if not os.path.exists(f20): open(f20, 'w').write(subprocess.run(['python3', H + '/pilot.py', '20'], capture_output=True, text=True, check=True).stdout)
R = re.findall(r'^(\w[\w ]*): (.+?) \| (.+?), (..) \| (.+?) \|\| (.+)$', open(f20).read(), re.M); assert len(R) == len(PICK) == 20
if sys.argv[1:] == ['hand']: R = [(*r[:4], *l.strip().split(' || ')) for r, l in zip(R, open(H + '/hand20.txt'))]
elif len(sys.argv) > 1: from same20 import W; R = [(b, j, a, k, *W[b, j, a, k]) for b, j, a, k, *_ in R]
def splash(pid, f):
    im = Image.open(S + pid + '.webp').convert('RGBA'); a = im.getchannel('A'); w, h = im.size
    c = [sum(v < 128 for v in a.crop((x, 0, x + 1, h)).getdata()) / h for x in range(w)]
    x = min((x for x in range(int(w * .68), int(w * .82)) if c[x] > .8), default=None); assert x, pid
    im = im.crop((0, 0, x - 2, h)); im = im.crop(im.getchannel('A').point(lambda v: 255 * (v > 200)).getbbox()); im = im.convert('RGB'); im.thumbnail((720, 960)); im.save(f'{O}/{f}', quality=88); return im.size
out = ''; heads = {'mw': 'Mercs, women', 'mm': 'Mercs, men', 'cw': 'Captives, women', 'cm': 'Captives, men'}; last = None
for (bg, job, arch, k, story, end), (pid, name) in zip(R, PICK):
    p = D[pid]; assert (p['bg'], p['held'], p['man']) == (bg, k[0] == 'c', k[1] == 'm'), (pid, p, bg, k)
    f = pid.replace('/', '-') + '.webp'; w, h = splash(pid, f); print(pid, w, h)
    if k != last: out += f'<h2>{heads[k]}</h2>'; last = k
    out += f'<article><img src="{f}" alt="{e(p["who"])}" width="{w}" height="{h}"><div><h3>{name}</h3><p class="who">{bg}: {e(job)}. {e(arch[0].upper() + arch[1:])}.</p><p>{e(opening(name, p["line"]))}</p><p>{e(story)} {"<em>" + e(end) + "</em>" if k[0] == "c" else e(end)}</p></div></article>'
t = open(H + '/raw/page/index.html').read()
t = re.sub(r'<header>.*</main>', lambda m: '<header><h1>Background stories: the pilot of 20</h1><p>The same twenty people, with simple, believable backgrounds, written by hand: the job, what it was like, and what they were like at it. The first line is the picture’s own. A captive’s slanted sentence tells how they were captured; it shows only for some captives, such as those from the Captive Market. Names are samples.</p></header><main>' + out + '</main>', t, flags=re.S)
t = re.sub(r'<title>.*?</title>', '<title>Background stories, pilot of 20</title>', t)
t = re.sub(r'(name="claude:search" content=")[^"]*', r'\1A page to read: twenty drawn characters of the fantasy mercenary game Fort Misfits, ten mercenaries and ten captives, each with a one-line background beside a large picture, on brown and cream paper. A writing sample.', t)
t = t.replace('</style>', 'article{grid-template-columns:minmax(0,5fr) minmax(0,6fr);align-items:center}img{max-height:none;border-radius:4px;display:block}h2{margin:18px 0 0;font-size:30px}h3{font-size:26px;line-height:1.1;margin:0}@media(max-width:680px){article{grid-template-columns:minmax(0,1fr)}img{max-height:none}}</style>')
open(O + '/index.html', 'w').write(t); print(sum(os.path.getsize(f'{O}/{x}') for x in os.listdir(O)) >> 10, 'KB')
