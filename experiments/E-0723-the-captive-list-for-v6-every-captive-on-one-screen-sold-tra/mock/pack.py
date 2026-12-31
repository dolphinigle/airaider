"""The captive list's mock -> raw/play/. nice python3 mock/pack.py [code]   'code': only the code.
The Roster's mock (E-0715) is the base: its style sheet, strips and icons. Eight captives rolled by v5's engine (E-0663), eight more made up here from v6's thrall looks (names, stars and traits are stand-ins)."""
import webp_open   # a finished picture may be WebP only
import base64, glob, io, json, os, shutil, sys; from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); X = lambda n: glob.glob(f'../E-{n}-*')[0] + '/'; O = 'raw/play/'; os.makedirs(O, exist_ok=True)
R = X('0715') + 'raw/page/'
open(O + 'style.css', 'w').write(open(X('0715') + 'mock/play/style.css').read().replace('url(i/bar.webp)', 'var(--bar)').replace('url(i/ground.webp)', 'var(--ground)') + open('mock/play/captives.css').read())
for f in ('index.html', 'game.js'): shutil.copy('mock/play/' + f, O + f)
if 'code' in sys.argv: sys.exit()
W = json.load(open(X('0670') + 'where.json')); slug = lambda s: s.lower().replace(' ', '-').replace("'", '').replace(',', ''); A = {}
def put(k, im, q=84): b = io.BytesIO(); im.save(b, 'webp', quality=q); A[k] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
def ico(k, n, s=88): im = Image.open(f'{X("0670")}raw/cut/{W[k]}.webp').convert('RGBA'); im = im.crop(im.getchannel('A').getbbox()); im.thumbnail((s, s), Image.LANCZOS); put(n, im)
for f in glob.glob(R + 'i/*.webp'):
    k = os.path.basename(f)[:-5]
    if k[:3] in ('sk-', 'ra-', 'at-') or k in ('ground', 'bar'): A[k] = 'data:image/webp;base64,' + base64.b64encode(open(f, 'rb').read()).decode()
for f in glob.glob('raw/strips/captive-*.webp'): im = Image.open(f); im.thumbnail((48, 4000), Image.LANCZOS); put('ws-' + os.path.basename(f)[:-5], im)
U_ = 'What a unit is or does / '; B_ = 'Buttons / '
for n, k in {'captive': U_ + 'Captive', 'trained': U_ + 'Trained captive', 'run': U_ + 'On the run', 'turning': U_ + 'Being made a thrall or won over', 'studying': U_ + 'Studying', 'wanted': U_ + 'Wanted by a side quest', 'sold': U_ + 'Sold', 'leaves': U_ + 'Leaves this week', 'thrall': B_ + 'Make a thrall', 'merc': B_ + 'Win over', 'letgo': B_ + 'Let go', 'sell': B_ + 'Sell', 'hold': B_ + 'Keep, no training', 'first': B_ + 'Train first', 'hand': B_ + 'Hand over a captive', 'gold': 'Company numbers / Gold', 'obedience': 'Company numbers / Obedience', 'weeks': 'Time / Weeks left', 'endweek': 'Time / End week', 'pens': 'Company numbers / Captives held', 'office': 'Buildings / Contracts Office', 'classroom': 'Buildings / Captive Classroom', 'quests': 'Menus and layers / Quests', 'locked': 'States of things and buildings / Locked'}.items(): ico(k, n)
s = open(X('0663') + 'mock/play/others.js').read(); C = [p for p in json.loads(s[s.index('[{'):s.rindex(']') + 1]) if p.get('kind') == 'captive']
P = [dict(n=p['n'].split(' ')[0], race=p['race'], g=p['gender'], pid=p['pid'], sk=[[z[0], z[1]] for z in p['sk']], tr=p['traits'], at=[round(v) for v in p['at']]) for p in C]
def new(n, race, g, look, sk, tr, at): P.append(dict(n=n, race=race, g=g, pid=f'{race}-{g}--thrall-{look}', sk=[[a, b] for a, b in sk], tr=tr, at=at))
bg, ps, md, sy, bo = 'background', 'personality', 'mood', 'style', 'body'
new('Urgosh', 'orc', 'man', 'intimidation-3', [('Intimidation', 2.5), ('Athletics', 2), ('Melee', 1)], [[bg, 'Bandit'], [ps, 'Wrathful'], [ps, 'Proud'], [bo, 'Strong']], [13, 8, 7, 9, 12])
new('Nimriel', 'elf', 'woman', 'artistry-4', [('Artistry', 4.5), ('Lore', 3), ('Negotiation', 2), ('Spirit', 1)], [[bg, 'Noble'], [ps, 'Proud'], [ps, 'Diligent'], [md, 'Sanguine']], [7, 12, 12, 13, 8])
new('Fenrik', 'wolfkin', 'man', 'crafting-2', [('Crafting', 1), ('Mining', 1)], [[bg, 'Apprentice'], [ps, 'Lazy'], [ps, 'Kind']], [11, 9, 8, 9, 11])
new('Mirra', 'catkin', 'woman', 'cooking-5', [('Cooking', 3), ('Roguery', 1.5), ('Survival', 1)], [[bg, 'Cook'], [ps, 'Greedy'], [ps, 'Gregarious'], [bo, 'Nimble']], [7, 13, 9, 11, 8])
new('Haldor', 'northerner', 'man', 'mining-3', [('Mining', 2), ('Smithing', 1), ('Melee', 1)], [[bg, 'Craftsman'], [ps, 'Stubborn'], [ps, 'Honest'], [bo, 'Tough']], [13, 8, 8, 8, 13])
new('Zahra', 'southerner', 'woman', 'alchemy-4', [('Alchemy', 3.5), ('Doctor', 2), ('Nature', 1)], [[bg, 'Healer'], [ps, 'Patient'], [ps, 'Deceitful'], [bo, 'Clever']], [8, 10, 14, 10, 9])
new('Caelir', 'elf', 'man', 'leadership-3', [('Leadership', 2), ('Ranged', 2), ('Lore', 1)], [[bg, 'Officer'], [ps, 'Brave'], [ps, 'Cynical'], [sy, 'Bow']], [9, 12, 10, 12, 8])
new('Teshi', 'catkin', 'man', 'roguery-3', [('Roguery', 1.5), ('Athletics', 1.5), ('Artistry', 1)], [[bg, 'Thief'], [ps, 'Fickle'], [ps, 'Lustful'], [md, 'Optimist']], [8, 13, 9, 11, 8])
Z, TR, KIND = {}, {}, ('Backgrounds', 'Personality and mood', 'Peoples, bodies, marks', 'Fighting styles')
for i, p in enumerate(P):
    p['i'] = i; p['r'] = max(z[1] for z in p['sk']); d = p.pop('pid'); f = f'{X("0711")}raw/page/i/{d}-f.webp'
    if not os.path.exists(f): f = '../../v6/thrall-looks/' + d.replace('--', '/') + '/u-face.webp'
    im = Image.open(f).convert('RGBA'); im.thumbnail((180, 180), Image.LANCZOS); put(f'f{i}', im, 82)
    im = Image.open('/mnt/work/airaider/airaider-splash-v6/pics/' + d.replace('--', '/') + '.png').convert('RGB'); w, h = im.size; im = im.crop((0, 0, w * 3 // 4 - 6, h)); k = h * 852 // 1136; x = max(0, (im.width - k) // 2); im = im.crop((x, 0, min(im.width, x + k), h)).resize((852, 1136), Image.LANCZOS); b = io.BytesIO(); im.save(b, 'webp', quality=78); Z[i] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
    for kd, n in p['tr']:
        k = next((f'{g} / {m}' for g in (('Fighting styles',) if kd == 'style' else KIND) for m in (n, n.replace(' (', ', ').rstrip(')')) if f'{g} / {m}' in W), None)
        if not k: print('no icon', kd, n); continue
        if n not in TR: TR[n] = 'tr-' + slug(n); ico(k, TR[n])
SK = 'Melee Ranged Magic Spirit Leadership Negotiation Intimidation Roguery Lore Artistry Doctor Alchemy Cooking Tailoring Crafting Smithing Mining Nature Survival'.split() + ['Animal Handling', 'Athletics']
open(O + 'data.js', 'w').write('window.D=' + json.dumps(dict(U=P, SK=SK, TR=TR), ensure_ascii=False)); open(O + 'art.js', 'w').write('window.A=' + json.dumps(A, indent=0)); open(O + 'splash.js', 'w').write('window.Z=' + json.dumps(Z, indent=0)); shutil.copy(R + 'mw.woff2', O)
print(len(P), 'captives', len(A), 'pictures; most skills', max(len(p['sk']) for p in P), 'traits', max(len(p['tr']) for p in P), [(f, os.path.getsize(O + f) // 1024) for f in os.listdir(O)])
