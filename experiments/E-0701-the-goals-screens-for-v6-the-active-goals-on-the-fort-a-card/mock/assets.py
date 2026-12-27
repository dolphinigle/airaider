"""Pictures of the goals mock -> raw/page/i/, and data.js from E-0696's paths.py. python3 mock/assets.py (the cards, faces and paper come from folder 4's E-0687, read only)"""
import glob, json, os, shutil, sys, numpy as np; from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); X = lambda n: glob.glob(f'../E-{n}-*')[0] + '/'; O = 'raw/page/i/'; os.makedirs(O, exist_ok=True); C = '../../docs/img/concept-art/'; A = glob.glob('/mnt/work/airaider/4/experiments/E-0687-*/mock/play/')[0]; I0 = X('0670')
def put(k, im, q=88): im.save(f'{O}{k}.webp', quality=q, alpha_quality=88, method=4)
for f in 'k1 k2 k3 k4 k5 ground sign-ew f-liss f-fenn'.split(): shutil.copy(f'{A}i/{f}.webp', O)
shutil.copy(A + 'mw.woff2', 'raw/page/')
W = json.load(open(I0 + 'where.json')); cut = lambda n, s: Image.open(f'{I0}raw/cut/{W[n]}.webp').convert('RGBA').resize((s, s), Image.LANCZOS)
M, N, U, Q, B, S, P, E = 'Menus and layers / ', 'Company numbers / ', 'What a unit is or does / ', 'Quest and route / ', 'Buttons / ', 'States of things and buildings / ', 'Prizes and items / ', 'Paper and events / '
ICON = dict(q=M+'Quests', s=B+'Supply contract', p=N+'Prestige', i=M+'Goods', b=M+'Build', w=N+'Effectiveness', n=N+'Morale', e=N+'Manpower', m=M+'Market menu', r='Buildings / Reliquary', x=M+'Items', c=N+'Captives held', t=U+'Thrall', f=M+'Factions',
 goals=M+'Goals', points=N+'Creation points', lock=S+'Locked', squad=U+'In the squad', gold=N+'Gold', recruit=P+'Recruit', chest=P+'Lootbox', crate=P+'Goods as a prize', client=U+'Wanted by a side quest', worker=S+"Worker's place", pb='Parts of the build menu and tabs / Prestige buildings', prize=N+'Next prize', ups='Parts of the build menu and tabs / Upgrades', grain='Goods / Grain', kitchen='Buildings / Kitchen', bread='Goods / Bread', planks='Goods / Planks', dig=B+'Dig', here=B+'Build here', toggle=M+'Toggles', work=N+'Work', mess='Buildings / Mess Hall', xp=N+'Experience', market='Buildings / Market', cover=M+'Unknowns', uncover=B+'Uncover', merc=U+'Merc', strong='Marks in a fight / Strengthened', potion=P+'Healing Potion', hurt=U+'Hurt', healed=U+'Healed', captive=U+'Captive', train=B+'Train', mk=B+'Make a thrall', win=B+'Win over', defy=N+'Defiance', control=N+'Control', wagon='Embassy, empty and winter tiles / Embassy wagons: Kingdom', favor=E+'Favour', xq=E+'Extra quest')
for k, n in ICON.items(): put(k, cut(n, 192))
w = Image.open(X('0695') + 'raw/pics/icon-wheel.png').convert('RGBA'); print('wheel', w.size, w.getchannel('A').getextrema())
if w.getchannel('A').getextrema()[0] == 0: w = w.crop(w.getbbox())
w.thumbnail((192, 192), Image.LANCZOS); put('o', w)
for k, f in dict(q='warroom', s='contracts', p='gate', i='farm', b='workshop', w='smithy', n='messhall', e='inn', m='market', o='museum', r='reliquary', x='warehouse', c='prison', t='pillory', f='embassy').items(): put('strip-' + k, Image.open(f'{C}building-strips/{f}.webp').convert('RGB').crop((0, 0, 112, 9999 if 0 else Image.open(f'{C}building-strips/{f}.webp').height)))
for k, f in (('fort-new', 'fort-3-starter'), ('fort-old', 'fort-1-busy')): put(k, Image.open(f'{C}screens/{f}.jpg').convert('RGB'), 86)
def wood(f, w, thin=0):
    im = Image.open(f).convert('RGB'); m = np.asarray(im).min(2) < 215; r, c = np.where(m.any(1))[0], np.where(m.any(0))[0]; im = im.crop((c[0], r[0], c[-1] + 1, r[-1] + 1)); x = np.asarray(im).astype(float); m = x.min(2) < 215; d = 255 - x; ink = np.array([.700, .577, .453]) * 255
    im = Image.fromarray(np.clip(255 - d * ((255 - ink) / d[m].mean(0)), 0, 255).astype('u1')); return im.resize((w, round(w * im.height / im.width)), Image.LANCZOS)
for k, f, s in (('w-road', X('0690') + 'raw/pics/goth-road.png', 900), ('w-gate', X('0690') + 'raw/pics/goth-gate.png', 900), ('w-dog', X('0690') + 'raw/pics/goth-dog.png', 900), ('w-tavern', X('0669') + 'raw/pics/tavern-three.png', 900), ('w-land', X('0669') + 'raw/pics/low-land.png', 1100), ('w-vine', X('0669') + 'raw/pics/thin-logs.png', 1000)): im = wood(f, s); put(k, im); print(k, im.size)
sys.path.insert(0, X('0696')); import paths as G
open('raw/page/data.js', 'w').write('const FAM=%s,\nP=%s;\n' % tuple(json.dumps(x, ensure_ascii=False) for x in ([[*f, G.UNLOCK[f[0]]] for f in G.FAM], [[p[0], p[1], p[2].split(), p[3], p[4], p[5], G.APPEAR.get(p[0], '')] for p in G.PATHS])))
0 and print(sum(not s[1] for p in G.PATHS for s in p[5]), 'steps without a word of explanation:', [(p[1], s[0]) for p in G.PATHS for s in p[5] if not s[1]]); print(len(os.listdir(O)), 'pictures', sum(os.path.getsize(O + f) for f in os.listdir(O)) >> 10, 'KB')
# round 2: the fifteen subjects (raw/pics/subjects2.png, three rows of five), the celebration, the screens behind the buttons
if os.path.exists('raw/pics/subjects2.png'):
    from scipy import ndimage as nd
    im = Image.open('raw/pics/subjects2.png').convert('RGB'); a = np.asarray(im).astype(int); ink = a.min(2) < 200; H, L = ink.shape; lab, n = nd.label(nd.binary_dilation(ink, iterations=2)); boxes = nd.find_objects(lab); cells = {}
    for i, b in enumerate(boxes):
        if (lab[b] == i + 1).sum() < 60: continue
        cy, cx = (b[0].start + b[0].stop) / 2, (b[1].start + b[1].stop) / 2; k = min(2, int(cy / H * 3)) * 5 + min(4, int(cx / L * 5)); c = cells.get(k); cells[k] = [min(b[0].start, c[0]), min(b[1].start, c[1]), max(b[0].stop, c[2]), max(b[1].stop, c[3])] if c else [b[0].start, b[1].start, b[0].stop, b[1].stop]
    print('subjects', im.size, len(cells))
    for k, (y0, x0, y1, x1) in sorted(cells.items()): put('v-' + 'qspibwnemorxctf'[k], im.crop((x0, y0, x1, y1)), 92); print('qspibwnemorxctf'[k], x1 - x0, y1 - y0, end='; ')
from scipy import ndimage as nd
a = np.asarray(Image.open('raw/pics/celebrate2.png').convert('RGB')); lab, n = nd.label(nd.binary_dilation(a.min(2) < 200, iterations=3)); B = nd.find_objects(lab)  # its three pieces, so the popup can have any size: the garland, the two at the left, the two at the right
for k, t in (('c-top', lambda y, x: y.stop < 330), ('c-left', lambda y, x: y.start > 280 and x.stop < 492 and y.stop > 420), ('c-right', lambda y, x: y.start > 300 and x.start > 1030)):
    g = [i + 1 for i, b in enumerate(B) if t(*b)]; m = np.isin(lab, g); r, c = np.where(m.any(1))[0], np.where(m.any(0))[0]; o = a.copy(); o[~m] = 255; put(k, Image.fromarray(o[r[0]:r[-1] + 1, c[0]:c[-1] + 1]), 92); print(k, c[-1] - c[0], r[-1] - r[0])
os.makedirs('raw/page/d', exist_ok=True)
D = {**{f'b-{f}': f'raw/dest/b-{f}.png' for f in 'morale industry prestige quests thralls others'.split()}, **{k: C + v + '.jpg' for k, v in dict(quest='screens/quest-3-early-board', squad='screens/quest-2-assignment', week='screens/end-week-1-busy', side='screens/quest-6-side-quest', prestige='prestige/menu-1', jobs='screens/jobs-1-main', farm='screens/building-1-farm', goods='screens/fort-2-goods-expanded', toggles='screens/toggles-layer-1', morale='screens/mood-1-morale', terror='screens/mood-2-terror', market='screens/market-1-short', fortune='opening/fortune', stays='opening/stays-1-recruit', captives='opening/stays-2-captive', unit='merc/unit-page-2-merc-with-everything', relics='opening/relics', store='screens/building-5-warehouse', embassy='screens/building-13-embassy', warroom='screens/building-14-war-room', arsenal='screens/building-19-arsenal', infirmary='screens/building-17-infirmary', gate='screens/building-15-gate', control='screens/building-11-torture-chamber', training='screens/building-16-training-hall', obey='screens/building-6-obedience-classroom', yard='screens/building-12-training-pit-captive').items()}}
for k, f in D.items(): im = Image.open(f).convert('RGB'); im.resize((1280, round(1280 * im.height / im.width)), Image.LANCZOS).save(f'raw/page/d/{k}.webp', quality=62, method=6)
print(len(D), 'screens behind the buttons', sum(os.path.getsize('raw/page/d/' + f) for f in os.listdir('raw/page/d')) >> 10, 'KB')

# the goals' own drawings (goal-pictures.py; three sheets of 4 x 3): v-<goal>.webp
if os.path.exists('raw/pics/goals-1.png'):
    sys.path.insert(0, '.'); from scipy import ndimage as nd; import importlib; GP = importlib.import_module('goal-pictures')
    for n in range(3):
        a = np.asarray(Image.open(f'raw/pics/goals-{n + 1}.png').convert('RGB')); H, L = a.shape[:2]; ink = a.min(2) < 200; lab, m = nd.label(nd.binary_dilation(ink, iterations=2)); cells = {}
        for q, b in enumerate(nd.find_objects(lab)):
            if (lab[b] == q + 1).sum() > 60: cells.setdefault(min(2, int((b[0].start + b[0].stop) / 2 / H * 3)) * 4 + min(3, int((b[1].start + b[1].stop) / 2 / L * 4)), []).append(q + 1)
        for c in range(12):
            t = np.isin(lab, cells[c]); r, k = np.where(t.any(1))[0], np.where(t.any(0))[0]; o = a.copy(); o[~t] = 255; im = Image.fromarray(o[r[0]:r[-1] + 1, k[0]:k[-1] + 1]); put('v-' + GP.KEYS[n * 12 + c], im, 90); print(GP.KEYS[n * 12 + c], *im.size, end='; ')
    print()
for k, f in dict(menu='menu-final', fort='fort-final', card='page-card', done='page-done2').items():  # the paintings
    if os.path.exists(f'raw/pics/{f}.png'): Image.open(f'raw/pics/{f}.png').convert('RGB').save(f'raw/page/d/paint-{k}.webp', quality=88, method=5)
if os.path.exists('raw/pics/goals-4.png'):  # e3 and f5 again
    from scipy import ndimage as nd; a = np.asarray(Image.open('raw/pics/goals-4.png').convert('RGB')); w = a.shape[1] // 2
    for k, x in (('e3', a[:, :w]), ('f5', a[:, w:])): r, c = np.where((x.min(2) < 200).any(1))[0], np.where((x.min(2) < 200).any(0))[0]; im = Image.fromarray(x[r[0]:r[-1] + 1, c[0]:c[-1] + 1]); im.thumbnail((400, 340), Image.LANCZOS); put('v-' + k, im, 90)
if os.path.exists('raw/pics/goals-5.png'):  # c2 again
    x = np.asarray(Image.open('raw/pics/goals-5.png').convert('RGB')); r, c = np.where((x.min(2) < 200).any(1))[0], np.where((x.min(2) < 200).any(0))[0]; im = Image.fromarray(x[r[0]:r[-1] + 1, c[0]:c[-1] + 1]); im.thumbnail((400, 340), Image.LANCZOS); put('v-c2', im, 90)
# the points: the map star at the top right of raw/pics/star.png (the designer, round 7: "change the points icon then to like star or something"), cut from its white sheet
from scipy import ndimage as nd
a = np.asarray(Image.open('raw/pics/star.png').convert('RGB')); h, w = a.shape[0] // 2, a.shape[1] // 2; a = a[:h, w:]; lab, n = nd.label(a.min(2) > 225); bg = np.isin(lab, list(set(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])) - {0})); bg = nd.binary_dilation(bg, iterations=2)
c = Image.fromarray(np.dstack([a, np.where(bg, 0, 255)]).astype('u1'), 'RGBA'); c = c.crop(c.getchannel('A').getbbox()); c.thumbnail((192, 192), Image.LANCZOS); put('points', c); print('points', c.size, round(np.asarray(c)[..., 3].mean() / 255, 2))
for f in 'k1 k2 k3 k4 k5 sign-ew f-liss f-fenn market w-vine w-dog w-gate w-road w-tavern w-land celebrate'.split():  # not on the page any more
    if os.path.exists(O + f + '.webp'): os.remove(O + f + '.webp')
