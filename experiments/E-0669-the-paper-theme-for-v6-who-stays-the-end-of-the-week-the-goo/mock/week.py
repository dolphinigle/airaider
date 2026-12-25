"""The end of the week on paper: E-0636's settled mock (its sim.js, lines.js, app.js) with paper.css, dark ink, v6 faces and a drawing behind -> mock/play/week.{html,js}, week-pics.js, week-sim.js, week-lines.js. Usage: week.py (needs E-0636 mock/build-img.py run once; the drawing raw/pics/dr-week.png)"""
import base64, glob, io, json, os, re, subprocess, sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
H = os.path.dirname(os.path.abspath(__file__)); X = os.path.dirname(os.path.dirname(H)); W = glob.glob(X + '/E-0636*/mock')[0]; O = H + '/play/'; S = '/mnt/work/airaider/airaider-splash-v6/'; FX = '/mnt/work/airaider-splash/pages/fx/'; F = H + '/../raw/faces/'; os.makedirs(F, exist_ok=True)
def uri(im, q=84): b = io.BytesIO(); im.save(b, 'WEBP', quality=q, alpha_quality=85, method=4); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
A = open(glob.glob(X + '/E-0663*/mock/art.py')[0]).read(); ns = {}; exec("import numpy as np\nfrom PIL import Image, ImageFilter\nS = %r\nO = %r\n" % (S, F) + A[A.index('def edge('):A.index('for p in P:\n')], ns)
cast = json.loads(subprocess.run(['node', '-e', f"global.window=undefined;const S=require('{W}/sim.js');process.stdout.write(JSON.stringify(S.CAST))"], capture_output=True, text=True, check=True).stdout); PT = json.load(open(FX + 'points.json')); used = set(); who = {}
P = json.loads(re.sub(r',\s*}', '}', open(W + '/pics.js').read().split('=', 1)[1].rstrip().rstrip(';'))); al = {'elemental-magic': ('elemental', 'frost', 'fire'), 'dark-magic': ('dark',), 'spirit-nature': ('spirit-nature',)}; th = {'elemental-magic': 'magic', 'polearm': 'melee', 'weapon-and-shield': 'melee', 'bow': 'ranged'}
for u in cast:
    i = u['id']
    if i in who: continue
    k = u['skill']; want = ['thrall-' + th.get(k, k)] if u['thrall'] else list(al.get(k, (k,))); L = [p for p in PT if p.startswith(u['race'] + '--') and p not in used and os.path.exists(f"{S}pics/{u['race']}/{p.split('--')[1]}.png")]; pid = next((p for w in want for p in L if p.split('--')[1].rsplit('-', 1)[0] == w), None)
    if not pid: print('no', i, u['race'], k); pid = next(p for p in L if ('thrall' in p) == u['thrall'])
    used.add(pid); who[i] = pid; sk = pid.split('--')[1]
    if not os.path.exists(f'{F}{pid}-f2.webp'): ns['faces'](u['race'], sk, ns['edge'](u['race'], sk), pid)
    f = lambda n, w=170: uri(Image.open(f'{F}{pid}-f{n}.webp').convert('RGBA').resize((w, w), Image.LANCZOS)); P[f'img/u/{i}.webp'] = f(1); P[f'img/u/{i}-happy.webp'] = f(2, 120); P[f'img/u/{i}-serious.webp'] = f(1, 120)
    b = json.load(open(f'{FX}cut/{pid}.json'))['frames']['celebrate']['box']; c = Image.open(f'{FX}cut/{pid}.png').convert('RGBA').crop(b); P[f'img/c/{i}.webp'] = uri(c)
P = {k: v for k, v in P.items() if not k.startswith('img/n/')}
f = H + '/../raw/pics/dr-week.png' # the drawing as three colour masks, as E-0667 mock/assets.py
if os.path.exists(f):
    a = np.asarray(Image.open(f).convert('L')).astype(float); s = np.clip((232 - a) / 190, 0, 1); L, m = nd.label(s > .25, np.ones((3, 3))); size = nd.sum(s > .25, L, range(1, m + 1)); R = np.random.RandomState(7); own = np.r_[0, R.randint(0, 3, m)]; N = np.stack([nd.gaussian_filter(R.randn(*[-(-v // 8) for v in s.shape]), 7) for _ in range(3)]); N = np.kron((N / N.std((1, 2), keepdims=True)).argmax(0), np.ones((8, 8), int))[:s.shape[0], :s.shape[1]]; q = nd.distance_transform_edt(L == 0, return_distances=False, return_indices=True); L = L[q[0], q[1]]; w = np.where(np.r_[0, size][L] > 2500, N, own[L])
    for c in range(3): i = Image.new('RGBA', (1600, 900), 'black'); i.putalpha(Image.fromarray((s * (w == c) * 255).astype('u1')).resize((1600, 900), Image.LANCZOS)); P[f'd{c + 1}'] = uri(i, 60)
open(O + 'week-pics.js', 'w').write('window.PICS = ' + json.dumps(P, indent=0) + ';\n')
a = open(W + '/app.js').read(); D = {'#e8dcc2': '#4d3822', '#ddd5c6': '#4d3822', '#cfd3da': '#3d4650', '#ffd27a': '#8a5a10', '#ff9d8c': '#8f2419', '#ff8f7d': '#a3261a', '#ffc45c': '#8a5a10', '#bfe3ff': '#22618c', '#8fd97f': '#1f6b2a', '#e0a878': '#8a4d1c', '#d5bdff': '#6a42b8', '#ffe0a0': '#a56c12', '#ffb3a3': '#a3392c', '#a47df0': '#8a62e0', 'fill="#fff"/></svg>`;': 'fill="#2b2218"/></svg>`;'}
for k, v in D.items(): assert k in a or k == '#e0a878', k; a = a.replace(k, v)
a = a.replace('<div class="fort"></div>', '<div class="dr">${[1, 2, 3].map(n => `<i style="background:var(--c${n});-webkit-mask:url(${PICS[`d${n}`]});mask:url(${PICS[`d${n}`]})"></i>`).join(\'\')}</div>'); assert 'class="dr"' in a
open(O + 'week.js', 'w').write(a)
for n in ('sim', 'lines'): open(f'{O}week-{n}.js', 'w').write(open(f'{W}/{n}.js').read())
css = open(W + '/style.css').read(); h = open(W + '/index.html').read(); h = re.sub(r'<link rel="stylesheet" href="https[^>]*>', '', h); h = re.sub(r'<section id="art".*?</section>', '<section id="art" hidden></section>', h, flags=re.S); h = re.sub(r'<p class="note">.*?</p>', '<p class="note" hidden></p>', h, flags=re.S).replace('<header>', '<header hidden>')
h = h.replace('<link rel="stylesheet" href="style.css">', '<link rel="stylesheet" href="week.css"><link rel="stylesheet" href="paper.css"><link rel="stylesheet" href="paper-ground.css">').replace('"pics.js"', '"week-pics.js"').replace('"sim.js"', '"week-sim.js"').replace('"lines.js"', '"week-lines.js"').replace('"app.js"></script>', '"week.js"></script><script src="week-start.js"></script>').replace('End of week mockup', 'End of the week')
open(O + 'week.css', 'w').write(css); open(O + 'week.html', 'w').write(h); open(O + 'paper-ground.css', 'w').write(re.search(r':root\{--paper:url[^}]*\}', open(O + 'unit.css').read())[0].replace('--paper', '--ground')); print(len(who), 'faces', os.path.getsize(O + 'week-pics.js') // 1000, 'KB')
