"""Pieces of the two plans -> mock/i/ (git-ignored): E-0656's covers, the accepted foyer and fort, E-0690's paper, boards and woodcuts, E-0670's icons. python3 mock/assets.py"""
import glob, json, os, shutil; from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); X = lambda n: glob.glob(f'../E-{n}-*')[0] + '/'; O = 'mock/i/'; A = '/mnt/work/airaider/assets/v6/covers/'; E = X('0690') + 'mock/play/'; I0 = X('0670'); C = '../../docs/img/concept-art/'
S = json.load(open(A + 'set.json')); W = json.load(open(I0 + 'where.json')); H = {}
for k in 'magic-4-standing wolfkin-3-sitting melee-3-caged relics-5-veiled relics-3-wrapped cooking-2-sitting roguery-2-tied plain-1-standing'.split():
    shutil.copy(f'{A}cut/{k}.webp', O); w, h = S['size'][f'cut/{k}.webp']; a, _, v = k.rsplit('-', 2); p = S['person'].get(f'{a}-{v}'); H[k] = [w, h, p]
for f in 'k1 k2 k3 k4 k5 ground sign-ew strip-mess-hall-2 bar fort goth-road goth-gate'.split(): shutil.copy(f'{E}i/{f}.webp', O)
for k in ('box-4-1', 'box-2-2'): im = Image.open(f'{C}lootbox/boxes/{k}-closed.webp').convert('RGBA'); im = im.crop(im.getbbox()); im.save(O + k + '.webp', quality=92); H[k] = [*im.size, None]
shutil.copy(E + 'mw.woff2', 'mock/')
for k, n in dict(magic='Skills and attributes / Magic', melee='Skills and attributes / Melee', cooking='Skills and attributes / Cooking', roguery='Skills and attributes / Roguery', elf='Peoples, bodies, marks / Elf', orc='Peoples, bodies, marks / Orc', wolf='Peoples, bodies, marks / Wolfkin', woman='Peoples, bodies, marks / Woman', strong='Peoples, bodies, marks / Strong', quest='Menus and layers / Quests', box='Prizes and items / Lootbox', prestige='Company numbers / Prestige', tribes='Factions / Wolfkin Tribes', woods='Factions / Elven Woods', inn='Buildings / Inn', cmarket='Buildings / Captive Market', joins='Paper and events / Someone joins').items():
    Image.open(f'{I0}raw/cut/{W[n]}.webp').convert('RGBA').resize((176, 176), Image.LANCZOS).save(f'{O}{k}.webp', quality=90)
Image.open(C + 'opening/foyer-T3.jpg').convert('RGB').resize((1920, 1080), Image.LANCZOS).save(O + 'foyer.webp', quality=90)
open('mock/size.js', 'w').write('window.H=' + json.dumps(H) + ';\n'); print(H)
# round 4: the wheel of the title and the frieze beside it (prompts/icon-wheel, prompts/frieze3), its ink toned to the Morale page's sepia (E-0690 wood())
import numpy as np
Image.open('raw/pics/wheel-2.png').save(O + 'wheel.webp', quality=92); im = Image.open('raw/pics/frieze3.png').convert('RGB'); x = np.asarray(im).astype(float); m = x.min(2) < 215; r, c = np.where(m.mean(1) > .002)[0], np.where(m.any(0))[0]; d = 255 - x; ink = np.array([.700, .577, .453]) * 255
Image.fromarray(np.clip(255 - d * ((255 - ink) / d[m].mean(0)), 0, 255).astype('u1')).crop((c[0], r[0], c[-1] + 1, r[-1] + 1)).save(O + 'frieze.webp', quality=92)
