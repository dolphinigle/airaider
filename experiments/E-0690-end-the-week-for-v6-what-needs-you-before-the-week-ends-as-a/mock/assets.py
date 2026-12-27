"""Pictures of the "End the week?" mock -> mock/play/i/ (git-ignored): E-0687's cards, faces, building icons and paper; E-0670's icons; E-0669's woodcuts; the accepted fort, quests and end of the week. python3 mock/assets.py"""
import glob, json, os, re, shutil, numpy as np; from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); X = lambda n: glob.glob(f'../E-{n}-*')[0] + '/'; O = 'mock/play/i/'; A = X('0687') + 'mock/play/'; I0 = X('0670'); C = '../../docs/img/concept-art/'
def put(k, im, q=88): im.save(f'{O}{k}.webp', quality=q, alpha_quality=88, method=4)
U = json.loads(re.search(r'window\.U=(.*?);window\.CO', open(A + 'data.js').read(), re.S)[1])
# who is on the screen: the busy week's are the Jobs mock's middle company, the late ones its late company
WHO = dict(bram='bram', brannoc='brannoc', liss='liss', fenn='fenn', vashti='vashti', marek='marek', sefa='sefa', kesh='kesh')
late = [i for i in U if i not in WHO]; away = [i for i in late if U[i]['away']]; rest = [i for i in late if not U[i]['away'] and not U[i]['t'] and not i.startswith('z') and U[i]['r'] >= 3]
P = {k: U[k] for k in WHO}; P.update({f'q{n}': U[i] for n, i in enumerate(away[:3])}); P.update({f'l{n}': U[i] for n, i in enumerate(rest[4:7])}); P.update({i: U[i] for i in U if i.startswith('z') and i != 'zorai'})
src = {k: k for k in P if k in U}; src.update({f'q{n}': i for n, i in enumerate(away[:3])}); src.update({f'l{n}': i for n, i in enumerate(rest[4:7])})
for k in P: shutil.copy(f'{A}i/f-{src[k]}.webp', f'{O}f-{k}.webp')
for f in 'k1 k2 k3 k4 k5 ground gold sign-ew strip-mess-hall-2 work morale prestige'.split(): shutil.copy(f'{A}i/{f}.webp', O)
for k in {re.sub('[^a-z]', '-', v['sk'][0][0].lower()) for v in P.values()}: shutil.copy(f'{A}i/k-{k}.webp', O)
for b in 'smithy farm bathhouse kitchen laundry zoo mine tailor workshop brewery'.split(): shutil.copy(f'{A}i/b-{b}.webp', O)
shutil.copy(A + 'mw.woff2', 'mock/play/')
W = json.load(open(I0 + 'where.json')); cut = lambda n, s: Image.open(f'{I0}raw/cut/{W[n]}.webp').convert('RGBA').resize((s, s), Image.LANCZOS)
for g in 'Grain Meal Beer Boots Salt Soap Cloak Stone Hides'.split(): put('g-' + g.lower(), cut('Goods / ' + g, 176))
for k, n in dict(leave='What a unit is or does / Leaves this week', idle='What a unit is or does / Idle', out='States of things and buildings / Out of stock', waste='States of things and buildings / Needs attention', empty="States of things and buildings / Worker's place", side='What a unit is or does / Wanted by a side quest', lesson='What a unit is or does / Studying', hurt='Quest and route / Injury chance', winter='Time / Winter', festival='Paper and events / Festival', quest='Menus and layers / Quests', chest='Prizes and items / Lootbox', cloak='Goods / Cloak').items(): put(k, cut(n, 176))
for k, f in dict(bar='p', bar2='full').items(): put(k, Image.open(f"{X('0673')}raw/look/w-bar-{f}.png").convert('RGB'), 95)
put('fort', Image.open(C + 'screens/fort-1-busy.jpg').convert('RGB').resize((1920, 1080), Image.LANCZOS), 84); put('after', Image.open(C + 'screens/week-1-merc-company.jpg').convert('RGB').resize((1920, 1080), Image.LANCZOS), 84)
for k, f in dict(snow='snow-wastes/snow-wastes-6-fight-melee', crypt='crypt/crypt-4-fight-melee').items():
    im = Image.open(f'{C}quest/{f}.jpg').convert('RGB'); w, h = im.size; put('q-' + k, im.crop((0, round(h * .07), w, round(h * .97))).resize((1060, round(1060 * h * .90 / w)), Image.LANCZOS))
for n in ('held', 'mood', 'quest'):  # a woodcut in one brown ink
    a = np.asarray(Image.open(f"{X('0669')}raw/pics/dr-w-{n}.png").convert('L')).astype(float); s = np.clip((232 - a) / 190, 0, 1); r = np.where((s > .4).mean(1) > .004)[0]; s = s[max(0, r[0] - 12):r[-1] + 12]; im = Image.new('RGBA', s.shape[::-1], '#6b4524'); im.putalpha(Image.fromarray((s * 255).astype('u1'))); put('w-' + n, im.resize((1500, round(1500 * s.shape[0] / s.shape[1])), Image.LANCZOS), 70)
# vivid woodcuts, stand-ins cut from accepted paintings: the company celebrating ("Smithy built!") and the market (the building tree), on white so they multiply into the paper
def viv(f, b, w):
    im = Image.open(f'{C}screens/{f}.jpg').convert('RGB').crop(b); x = np.asarray(im).astype(float); pap = np.percentile(x.reshape(-1, 3), 88, 0); im = Image.fromarray(np.clip(x / pap * 255, 0, 255).astype('u1')); return im.resize((w, round(w * im.height / im.width)), Image.LANCZOS)
L, R = viv('build-1-it-stands', (236, 170, 640, 648), 700), viv('build-1-it-stands', (1032, 170, 1436, 648), 700); im = Image.new('RGB', (1400, L.height), 'white'); im.paste(L, (0, 0)); im.paste(R, (700, 0)); put('v-well', im); put('v-hearth', viv('build-2-building-tree', (220, 48, 440, 334), 520)); put('v-quiet', viv('build-2-building-tree', (598, 850, 884, 938), 640))
open('mock/play/data.js', 'w').write('window.P=' + json.dumps(P) + ';\n'); print({k: (v['n'], v['pic'], v['r'], v['sk'][0]) for k, v in P.items()}); print(sum(os.path.getsize(O + f) for f in os.listdir(O)) >> 10, 'KB')
