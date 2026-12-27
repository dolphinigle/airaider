"""Pictures of the dialog mock -> raw/page/i/ (all from accepted pieces). python3 mock/assets.py"""
import glob, json, os, shutil, numpy as np; from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); X = lambda n: glob.glob(f'../E-{n}-*')[0] + '/'; O = 'raw/page/i/'; os.makedirs(O, exist_ok=True); C = '../../docs/img/concept-art/'; A = glob.glob('/mnt/work/airaider/4/experiments/E-0687-*/mock/play/')[0]
def put(k, im, q=88): im.save(f'{O}{k}.webp', quality=q, alpha_quality=88, method=4)
for f in 'k3 f-fenn f-liss f-rurik ground sign-ew strip-mess-hall-2'.split(): shutil.copy(f'{A}i/{f}.webp', O)
shutil.copy(A + 'mw.woff2', 'raw/page/')
W = json.load(open(X('0670') + 'where.json')); cut = lambda n, s: Image.open(f'{X("0670")}raw/cut/{W[n]}.webp').convert('RGBA').resize((s, s), Image.LANCZOS)
for k, n in dict(settings='Menus and layers / Settings', book='Menus and layers / Memories', fort='Menus and layers / Build', dismiss='Buttons / Dismiss', demolish='Buttons / Demolish', dorm='Buildings / Dormitory', man='Company numbers / Manpower', edit='Buttons / Edit', trash='Buttons / Delete', gold='Company numbers / Gold', prestige='Company numbers / Prestige', merc='What a unit is or does / Merc', potion='Prizes and items / Healing Potion', dice='Buttons / Random', keep='Buttons / Keep in stock', talk='Menus and layers / Talk', fallen='Menus and layers / The fallen').items(): put(k, cut(n, 192))
for k, f, s in (('bg-fort', 'fort-1-busy', None), ('bg-title', 'title', None)): put(k, Image.open(f'{C}screens/{f}.jpg').convert('RGB'), 84)
for n in range(1, 5):
    im = Image.open(f'{C}hold/tiers/fort-T{n}.jpg').convert('RGB'); w, h = im.size; hh = w * 9 // 16; y = (h - hh) // 2; put(f'save{n}', im.crop((0, y, w, y + hh)).resize((384, 216), Image.LANCZOS), 84)
def wood(f, w):  # E-0701: a woodcut on clean white, in the page's one sepia
    im = Image.open(f).convert('RGB'); m = np.asarray(im).min(2) < 215; r, c = np.where(m.any(1))[0], np.where(m.any(0))[0]; im = im.crop((c[0], r[0], c[-1] + 1, r[-1] + 1)); x = np.asarray(im).astype(float); m = x.min(2) < 215; d = 255 - x; ink = np.array([.700, .577, .453]) * 255
    im = Image.fromarray(np.clip(255 - d * ((255 - ink) / d[m].mean(0)), 0, 255).astype('u1')); return im.resize((w, round(w * im.height / im.width)), Image.LANCZOS)
for k, f, s in (('w-land', X('0669') + 'raw/pics/low-land.png', 1300), ('w-vine', X('0669') + 'raw/pics/thin-logs.png', 900)): im = wood(f, s); put(k, im); print(k, im.size)
