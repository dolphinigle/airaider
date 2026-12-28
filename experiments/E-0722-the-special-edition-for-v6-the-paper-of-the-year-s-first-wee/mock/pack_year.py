"""The year's page, scrolling to the right -> raw/year/ (opens from the disk; the artifact takes it as it is). nice python3 mock/pack_year.py"""
import glob, json, math, os, re, shutil, sys; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as TP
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
    return dict(k=k, s=d['star'], h=re.sub(r'\{(\w+)\}', lambda m: sl.get(m[1], m[1]), d.get('head') or ''), t=c['title'], x=x, c=C, n=who if sl else [])
ff, rooms = set(), set()
def quest(q):
    n, foe, loc, types, who, won, hurt, pay = q; e = foe.lower().replace(' ', '-'); rooms.add(loc); C = []; F = []
    up = next((w for w in who if w not in hurt), 0); pose = lambda w: 'hurt' if w in hurt else 'serious' if not won else 'celebrate' if w == up else 'idle'   # one of them cheers
    for w in who: p = pose(w); cast.add((w, p)); C.append([f'{w}-{p}', int(w in hurt), w])
    for t in types.split(): f = f'{e}--{t}'; ff.add(f); F.append('f-' + f)
    return dict(n=n, foe=foe, loc='l-' + loc.replace('/', '-'), c=C, f=F, won=won, pay=pay, a=fold([f'{UN}{D.U[w]}-{pose(w)}.webp' for w in who], 290, [1] * 9), b=fold([f'{UN}foes/arch/{e}--{t}-idle.webp' for t in types.split()], 215, [1.35 if 'boss' in t else 1 for t in types.split()]))
def wide(f): im = Image.open(f).convert('RGBA').getchannel('A').point(lambda v: 255 if v > 30 else 0).getbbox(); return (im[2] - im[0]) / (im[3] - im[1])
def fold(fs, room, hs):   # the overlap in px a figure, at 165 px of height
    w = [wide(f) * 165 * h for f, h in zip(fs, hs)]; return max(14, round((sum(w) - room) / max(1, len(w) - 1)))
for x in D.PEOPLE + D.PEOPLE2 + [q for _, l in D.AWARDS for q in l if q[0] != 'thrall']: cast.add((x[0], x[1]))
POSE = dict(injured='hurt', healed='celebrate', level='celebrate', star='celebrate')   # else idle; as KIND in game.js
for w in D.N:
    for x in w: x[0] in D.U and cast.add((x[0], POSE.get(x[1], 'idle')))
for w in D.U: cast |= {(w, 'celebrate')}   # the sheet of the box shows a crowd
SK = {f for w in D.N for x in w for f in x[2:] if isinstance(f, str)} | {'leadership', 'nature', 'cooking', 'smithing', 'intimidation', 'negotiation', 'athletics'}
Y = [dict(e=e and story(e), m=[story(m) for m in ms], q=[dict(quest(x), d=dd) for x in q], n=nn) for (e, ms), q, nn, dd in zip(D.W, D.Q, D.N, D.DIF)]
SKY = {'mountains-frozen-north': ((138, 158, 178), (226, 230, 230)), 'ruins': ((122, 132, 150), (222, 206, 182)), 'stronghold': ((134, 134, 146), (226, 208, 180))}
def room(l):
    f = O + 'i/l-' + l.replace('/', '-') + '.webp'
    if os.path.exists(f): return
    a, b, r = l.split('/'); im = Image.open(f'../../v5/public/loc/{a}/{b}/cut/room-{r}.webp').convert('RGBA'); W, Hh = im.size; top, low = SKY.get(a, ((120, 160, 190), (232, 222, 196)))   # the rooms are cut out: their sky is a layer of its own
    sky = Image.new('RGB', (1, Hh)); sky.putdata([tuple(round(u + (v - u) * min(1, y / (Hh * .55))) for u, v in zip(top, low)) for y in range(Hh)]); sky = sky.resize((W, Hh)); sky.paste(im, (0, 0), im); sky.resize((1020, round(1020 * Hh / W)), Image.LANCZOS).save(f, quality=80, method=4)
def ink(src, box, dst, w):   # a woodcut cut out of its sheet: the ink stays, the white goes; the paper shows through
    im = Image.open(src).convert('L').crop(box).point(lambda v: 0 if v > 225 else min(255, round((225 - v) * 1.45))); bb = im.point(lambda v: 255 if v > 60 else 0).getbbox(); im = im.crop(bb); im = im.resize((w, round(w * im.height / im.width)), Image.LANCZOS)
    o = Image.new('RGBA', im.size, (62, 40, 22, 255)); o.putalpha(im); o.save(O + 'i/' + dst + '.webp', quality=88, method=4)
def loose(box, dst, r, paper, sheet='ribbon-pieces'):   # a coloured piece cut off its white sheet: the white round it goes, its edge fades by its own ink; an emblem's inner white becomes the paper's
    from PIL import ImageDraw, ImageFilter, ImageChops
    im = Image.open(f'raw/pics/{sheet}.png').convert('RGB').crop(box); W, Hh = im.size; low = Image.merge('RGB', [im.getchannel('B')] * 3).point(lambda v: 255 if v > 236 else 0); ImageDraw.floodfill(low, (0, 0), (255, 0, 0)); out = Image.new('L', im.size); out.putdata([255 if p == (255, 0, 0) else 0 for p in low.getdata()])
    ink = im.convert('L').point(lambda v: min(255, round((255 - v) * 1.3))); near = out.filter(ImageFilter.MaxFilter(5)); al = Image.composite(ink, Image.new('L', im.size, 255), near); al = Image.composite(Image.new('L', im.size, 0), al, out)
    if paper: im = ImageChops.multiply(im, Image.new('RGB', im.size, (245, 234, 208)))
    im.putalpha(al); im = im.crop(al.getbbox()); im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS).save(O + 'i/' + dst + '.webp', quality=90, method=4); return im.size
def small(src, dst, h):
    if os.path.exists(dst): return
    im = Image.open(src).convert('RGBA'); im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 30 else 0).getbbox()); im.resize((round(im.width * h / im.height), h), Image.LANCZOS).save(dst, quality=84, method=4)
ST = {s['k']: s['s'] for w in Y for s in [w['e'], *w['m']] if s}
def pic(k):
    f = O + f'i/{k}.webp'
    if os.path.exists(f): return
    im = Image.open('raw/pics/marshal.png' if k == 'marshal' else EV + k + '.webp').convert('RGB'); w = 1500 if ST[k] > 3 else 900; im.resize((w, round(w * im.height / im.width)), Image.LANCZOS).save(f, quality=82, method=4)
def spr(a):
    w, p = a; f = O + f'i/s-{w}-{p}.webp'
    if os.path.exists(f): return
    im = Image.open(f'{UN}{D.U[w]}-{p}.webp').convert('RGBA'); im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 30 else 0).getbbox()); r = 420 / im.height; im.resize((round(im.width * r), 420), Image.LANCZOS).save(f, quality=84, method=4)
with TP(3) as p: list(p.map(pic, shots)); list(p.map(spr, cast)); list(p.map(room, rooms)); list(p.map(lambda f: small(f'{UN}foes/arch/{f}-idle.webp', f'{O}i/f-{f}.webp', 300), ff)); 0
im = Image.open(glob.glob('../E-0711-*')[0] + '/raw/page/i/northerner-woman--thrall-roguery-2.webp').convert('RGBA').crop((36, 6, 214, 368)); im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 30 else 0).getbbox()); im.save(O + 'i/s-thrall-idle.webp', quality=90, method=4)   # the sheet's first figure
for k in (17, 5): small(glob.glob('../E-0711-*')[0] + f'/raw/page/i/rl-{k}.webp', f'{O}i/rl-{k}.webp', 260)   # relics, for NEW RELIC
for k in SK: shutil.copy(glob.glob('../E-0711-*')[0] + f'/raw/page/i/sk-{k}.webp', O + 'i/')
print('ribbon', loose((90, 45, 1446, 270), 'rib', .6, 0))
for k, b in dict(injured=(80, 332, 382, 576), healed=(382, 332, 734, 576), level=(734, 332, 1134, 576), learned=(1134, 332, 1500, 576), hired=(146, 656, 565, 976), made=(565, 656, 940, 976), sold=(940, 656, 1404, 976)).items(): loose(b, 'm-' + k, .55, 1)
for i, k in enumerate('star collar trait relic freed attack'.split()): x, y = i % 3, i // 3; loose((x * 512, y * 512, x * 512 + 512, y * 512 + 512), 'm-' + k, .5, 1, 'ribbon-pieces-2')
for i, k in [(4, 'goods')]: x, y = i % 3, i // 3; ink('raw/pics/notice-scenes.png', ((0, 484, 1020)[x], y * 512, (484, 1020, 1536)[x], y * 512 + 512), 'w-' + k, 440)
FT = {}   # an award's pedestal: [its height at 338 px of width, how far up the feet stand]
for k, y in json.load(open('raw/pics/ped/feet.json')).items(): im = Image.open(f'raw/pics/ped/{k}.png'); h = 338 * im.height / im.width; FT[k] = [round(h), round(h * (1 - y))]; im.resize((620, round(620 * im.height / im.width)), Image.LANCZOS).save(f'{O}i/pd-{k}.webp', quality=88, method=4)
ink('raw/pics/frame-woodcut.png', (0, 0, 1122, 1402), 'frame', 700)
if os.path.exists('raw/pics/season-strips.png'):
    for i in range(4): y = (0, 264, 512, 768, 1024); [ink('raw/pics/season-strips.png', (a, y[i], b, y[i + 1]), f'b-{i}{c}', 760) for c, a, b in (('l', 0, 764), ('r', 764, 1536))]
shutil.copy(glob.glob('../E-0711-*')[0] + '/raw/page/i/hurt.webp', O + 'i/r-hurt.webp')
AR = ''.join(open(glob.glob('../E-0679-*')[0] + '/raw/page/' + f).read() for f in ('art-market.js', 'art.js'))   # the goods' pictures as the Market's mock has them
import base64
for r in {r for q in D.Q for x in q for r in x[-1]} | {'gold'}:
    b = re.search('"' + ('gold' if r == 'gold' else 'g-' + r) + '": *"data:image/\\w+;base64,([^"]+)"', AR); f = f'{O}i/r-{r}.webp'
    if r == 'relic': shutil.copy(glob.glob('../E-0711-*')[0] + '/raw/page/i/rl-17.webp', f)
    else: open(f, 'wb').write(base64.b64decode(b[1]))
for n, f in (('front', 'front-3m'), ('raid', 'raid-2m')):
    if os.path.exists(f'raw/pics/{f}.png'): Image.open(f'raw/pics/{f}.png').convert('RGB').save(f'{O}i/{n}.webp', quality=90, method=4)
shutil.copy(glob.glob('../E-0720-*')[0] + '/raw/look/mw.woff2', O)
open(O + 'data.js', 'w').write('window.Y=' + json.dumps(dict(w=Y, p=D.PEOPLE, p2=D.PEOPLE2, aw=D.AWARDS, ft=FT, n=D.NUM), ensure_ascii=False) + ';')
for f in ('index.html', 'style.css', 'game.js'): shutil.copy('mock/year/' + f, O)
print(len(shots), 'pictures', len(cast), 'figures', sum(os.path.getsize(O + 'i/' + f) for f in os.listdir(O + 'i')) >> 10, 'KB')
