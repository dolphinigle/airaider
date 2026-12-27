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
print(sum(not s[1] for p in G.PATHS for s in p[5]), 'steps without a word of explanation:', [(p[1], s[0]) for p in G.PATHS for s in p[5] if not s[1]]); print(len(os.listdir(O)), 'pictures', sum(os.path.getsize(O + f) for f in os.listdir(O)) >> 10, 'KB')
