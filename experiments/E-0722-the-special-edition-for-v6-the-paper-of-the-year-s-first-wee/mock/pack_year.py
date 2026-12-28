"""The year's page, scrolling to the right -> raw/year/ (opens from the disk; the artifact takes it as it is). nice python3 mock/pack_year.py"""
import json, os, re, shutil, sys; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as TP
H = os.path.dirname(os.path.abspath(__file__)); os.chdir(os.path.dirname(H)); sys.path.insert(0, H + '/year'); import glob, data as D
E = glob.glob('../E-0553-*')[0] + '/table/final/'; O = 'raw/year/'; os.makedirs(O + 'i', exist_ok=True); EV = '/mnt/work/airaider/airaider-events/pics/'; UN = '../../v5/public/img/units/'
L = {}
for f in ('four', 'one'):
    for l in open(E + f + '.jsonl'): d = json.loads(l); L[d['id']] = d
FR = dict(talk='happy', angry='serious', sad='hurt', surprised='shocked'); shots, cast = set(), set()
def story(s):
    k, sl, who, pose = s
    if k == 'marshal': shots.add(k); return dict(k=k, s=D.MARSHAL['star'], t=D.MARSHAL['title'], x=D.MARSHAL['text'], c=[], n=['Hesk', 'Tamsin', 'Maren'])
    i, v = k.split('-'); d = L[i]; c = d['cards'][int(v) - 1]; shots.add(k); x = re.sub(r'\{([^}|]+)(\|[^}]*)?\}', lambda m: sl.get(m[1], m[1]), c['text']); C = []
    inv = {b: a for a, b in sl.items()}
    for w in who: p = c['sprites'].get(inv.get(w), '') or pose or 'idle'; p = FR.get(p, p); p = p if os.path.exists(f'{UN}{D.U[w]}-{p}.webp') else 'happy' if os.path.exists(f'{UN}{D.U[w]}-happy.webp') else 'idle'; C.append(f'{w}-{p}'); cast.add((w, p))
    return dict(k=k, s=d['star'], t=D.T.get(k, c['title']), x=x, c=C, n=who if sl else [])
Y = [dict(e=e and story(e), m=[story(m) for m in ms], q=q) for (e, ms), q in zip(D.W, D.Q)]
def pic(k):
    f = O + f'i/{k}.webp'
    if os.path.exists(f): return
    im = Image.open('raw/pics/marshal.png' if k == 'marshal' else EV + k + '.webp').convert('RGB'); im.resize((840, round(840 * im.height / im.width)), Image.LANCZOS).save(f, quality=82, method=4)
def spr(a):
    w, p = a; f = O + f'i/s-{w}-{p}.webp'
    if os.path.exists(f): return
    im = Image.open(f'{UN}{D.U[w]}-{p}.webp').convert('RGBA'); im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 30 else 0).getbbox()); r = 300 / im.height; im.resize((round(im.width * r), 300), Image.LANCZOS).save(f, quality=84, method=4)
with TP(3) as p: list(p.map(pic, shots)); list(p.map(spr, cast))
AR = ''.join(open(glob.glob('../E-0679-*')[0] + '/raw/page/' + f).read() for f in ('art-market.js', 'art.js'))   # the goods' pictures as the Market's mock has them
import base64
for r in {r for q in D.Q for _, _, w in q for r in w}:
    b = re.search('"' + ('gold' if r == 'gold' else 'g-' + r) + '": *"data:image/\\w+;base64,([^"]+)"', AR); f = f'{O}i/r-{r}.webp'
    if r == 'relic': shutil.copy(glob.glob('../E-0711-*')[0] + '/raw/page/i/rl-17.webp', f)
    else: open(f, 'wb').write(base64.b64decode(b[1]))
for f in glob.glob('/home/irvan/.claude/jobs/4d8d5c8b/tmp/face-*.png'): Image.open(f).convert('RGB').save(O + 'i/' + os.path.basename(f)[:-4] + '.webp', quality=88)
for n, f in (('front', 'front-3m'), ('raid', 'raid-2m')):
    if os.path.exists(f'raw/pics/{f}.png'): Image.open(f'raw/pics/{f}.png').convert('RGB').save(f'{O}i/{n}.webp', quality=90, method=4)
shutil.copy(glob.glob('../E-0720-*')[0] + '/raw/look/mw.woff2', O)
open(O + 'data.js', 'w').write('window.Y=' + json.dumps(dict(w=Y, p=D.PEOPLE, n=D.NUM), ensure_ascii=False) + ';')
for f in ('index.html', 'style.css', 'game.js'): shutil.copy('mock/year/' + f, O)
print(len(shots), 'pictures', len(cast), 'figures', sum(os.path.getsize(O + 'i/' + f) for f in os.listdir(O + 'i')) >> 10, 'KB')
