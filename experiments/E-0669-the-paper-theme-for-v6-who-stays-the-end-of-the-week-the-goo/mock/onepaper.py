"""Pictures of the one-paper report mock -> mock/onepaper/i/ (git-ignored): the loose woodcut pieces (pieces.sh), E-0687's faces, buildings and icons, E-0670's goods, E-0690's quests. python3 mock/onepaper.py"""
import glob, json, os, re, shutil, sys, numpy as np; from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); X = lambda n: glob.glob(f'../E-{n}-*')[0] + '/'; O = 'mock/onepaper/i/'; A = X('0687') + 'mock/play/'; I0 = X('0670')
def wood(f, w=0, h=0, src='raw/pics/'): # cropped to its ink, toned to the approved sepia (E-0690 mock/assets.py), on white: it multiplies into the paper; never stretched
    im = Image.open(f'{src}{f}.png').convert('RGB'); m = np.asarray(im).min(2) < 215; r, c = np.where(m.sum(1) > 1)[0], np.where(m.sum(0) > 1)[0]; im = im.crop((c[0], r[0], c[-1] + 1, r[-1] + 1)); x = np.asarray(im).astype(float); m = x.min(2) < 215; d = 255 - x; ink = np.array([.700, .577, .453]) * 255
    im = Image.fromarray(np.clip(255 - d * ((255 - ink) / d[m].mean(0)), 0, 255).astype('u1')); k = w / im.width if w else h / im.height; im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS); im.save(f'{O}{f}.webp', quality=90); print(f, im.size)
for f, w, h in (('div-v', 0, 1760), *((f'div-{k}', 1160, 0) for k in 'gold castle tools cart logs chain'.split()), ('mural-land', 1440, 0), ('mural-forest', 1160, 0), ('mural-tavern', 900, 0)):
    if os.path.exists(f'raw/pics/{f}.png'): wood(f, w, h)
    else: print('NOT DRAWN', f)
wood('goth-gate', 1160, src=X('0690') + 'raw/pics/'); wood('goth-dog', 1300, src=X('0690') + 'raw/pics/')
U = json.loads(re.search(r'window\.U=(.*?);window\.CO', open(A + 'data.js').read(), re.S)[1]); P = {k: {a: v[a] for a in ('n', 'r', 'st', 't', 'sk')} for k, v in U.items()}
for f in glob.glob(A + 'i/[fbk]-*.webp') + [A + f'i/{k}.webp' for k in 'ground gold morale prestige control defy obey lock bed hurt'.split()]: shutil.copy(f, O)
shutil.copy(A + 'mw.woff2', 'mock/onepaper/'); [shutil.copy(X('0690') + f'mock/play/i/{k}.webp', O) for k in ('q-snow', 'q-crypt', 'chest', 'fort')]
W = json.load(open(I0 + 'where.json')); cut = lambda n: Image.open(f'{I0}raw/cut/{W[n]}.webp').convert('RGBA').resize((150, 150), Image.LANCZOS)
for g in ['Wood', 'Boots', 'Ore', 'Soap', 'Bread', 'Beer', 'Leather', 'Iron tools', 'Grain', 'Rags', 'Medicines', 'Coal', 'Salt', 'Meal', 'Cloak', 'Stone', 'Hides']: cut('Goods / ' + g).save(f'{O}g-{g.lower().replace(" ", "-")}.webp', quality=88)
for k, n in dict(income='Company numbers / Income', fee='Company numbers / Healing fee', terror='Company numbers / Terror', weeks='Time / Weeks left', lost='Company numbers / Gold lost').items(): cut(n).save(f'{O}{k}.webp', quality=88)
open('mock/onepaper/data.js', 'w').write('window.P=' + json.dumps(P) + ';\n'); print(len(P), 'people'); [print(k, v['n'], v['r'], 'thrall' if v['t'] else '', v['sk'][:2]) for k, v in list(P.items()) if '-v' in sys.argv]
