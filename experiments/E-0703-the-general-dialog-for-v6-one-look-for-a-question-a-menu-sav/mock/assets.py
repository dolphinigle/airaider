"""Pictures of the dialog mock -> raw/page/i/ (all from accepted pieces). python3 mock/assets.py"""
import glob, json, os, shutil, numpy as np; from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); X = lambda n: glob.glob(f'../E-{n}-*')[0] + '/'; O = 'raw/page/i/'; os.makedirs(O, exist_ok=True); C = '../../docs/img/concept-art/'; A = glob.glob('/mnt/work/airaider/4/experiments/E-0687-*/mock/play/')[0]
PAINTED = dict(question='question', gold='gold', load='load-2', options='options-2', menu='menu')
def put(k, im, q=88): im.save(f'{O}{k}.webp', quality=q, alpha_quality=88, method=4)
for f in 'k3 f-fenn f-liss f-rurik ground sign-ew'.split(): shutil.copy(f'{A}i/{f}.webp', O)
shutil.copy(A + 'mw.woff2', 'raw/page/')
W = json.load(open(X('0670') + 'where.json')); cut = lambda n, s: Image.open(f'{X("0670")}raw/cut/{W[n]}.webp').convert('RGBA').resize((s, s), Image.LANCZOS)
for k, n in dict(settings='Menus and layers / Settings', book='Menus and layers / Chronicle', fort='Buildings / Gate', dismiss='Buttons / Dismiss', demolish='Buttons / Demolish', dorm='Buildings / Dormitory', man='Company numbers / Manpower', edit='Buttons / Edit', trash='Buttons / Delete', gold='Company numbers / Gold', prestige='Company numbers / Prestige', merc='What a unit is or does / Merc', potion='Prizes and items / Healing Potion', dice='Buttons / Random', keep='Buttons / Keep in stock', talk='Menus and layers / Talk', fallen='Menus and layers / The fallen').items(): put(k, cut(n, 192))
for k, f, s in (('bg-fort', 'fort-1-busy', None), ('bg-title', 'title', None)): put(k, Image.open(f'{C}screens/{f}.jpg').convert('RGB'), 84)
for n in range(1, 5):
    im = Image.open(f'{C}hold/tiers/fort-T{n}.jpg').convert('RGB'); w, h = im.size; hh = w * 9 // 16; y = (h - hh) // 2; put(f'save{n}', im.crop((0, y, w, y + hh)).resize((384, 216), Image.LANCZOS), 84)
for f in glob.glob('raw/strips/*-t[356].webp'): k, t = os.path.basename(f)[:-5].rsplit('-t', 1); shutil.copy(f, f'{O}st-{k}-{t}.webp')  # the six carvings (strips.py, cut.py)
for k, f in PAINTED.items():
    if os.path.exists(f'raw/pics/{f}.png'): put('paint-' + k, Image.open(f'raw/pics/{f}.png').convert('RGB'), 90)
