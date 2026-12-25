"""Art of the working screen: a v6 splash, face and sprite sheet for each of people.json's forty, and the icons they use -> mock/play/art, mock/play/people.js. Usage: art.py"""
import glob, json, os, re, shutil
from PIL import Image
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(H); O = 'mock/play/art/'; V = '../../v5/public/img/'; A = glob.glob('../E-0650*/mock/art')[0] + '/'; B = glob.glob('../E-0657*/raw/art')[0] + '/'
S = '/mnt/work/airaider/airaider-splash-v6/'; FX = '/mnt/work/airaider-splash/pages/fx/'; import numpy as np
P = json.load(open('mock/people.json')); PT = json.load(open(FX + 'points.json')); used = {p['pid'] for p in P if p.get('pid')}; slug = lambda s: s.lower().replace(' ', '-').replace("'", ''); BA = dict(Melee=['single-weapon', 'two-handed-heavy', 'polearm', 'weapon-and-shield', 'dual-wield', 'unarmed'], Ranged=['bow', 'crossbow', 'throwing', 'firearm'], Magic=['fire', 'frost', 'lightning', 'dark', 'elemental'], Spirit=['holy', 'faith', 'spirit-nature', 'blood'])
import sys; FACES = 'faces' in sys.argv
def icon(src, n, w=96):
    if not os.path.exists(O + n): im = Image.open(src).convert('RGBA'); im.thumbnail((w, w), Image.LANCZOS); im.save(O + n, quality=88)
def edge(rg, sk): t = np.asarray(Image.open(f'{S}keyed/{rg}/{sk}.png'))[..., 3] < 30; return next(x for x in range(500, 1254) if t[:, x:x + 6].mean() > .3) - 6
def face(rg, sk, x, i): # the first of the four faces, cut free: no key colour left at its edge
    k = Image.open(f'{S}keyed/{rg}/{sk}.png').convert('RGBA').crop((x + 6, 0, 1254, 313)); q = np.asarray(k.getchannel('A')) > 200; ys, xs = np.nonzero(q); k = k.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)); w = min(k.size); k = k.crop(((k.width - w) // 2, 0, (k.width + w) // 2, w)).resize((150, 150), Image.LANCZOS); k.save(f'{O}{i}-f.webp', quality=88)
for p in P:
    rg = f"{dict(catfolk='catkin').get(p['race'].lower(), p['race'].lower())}-{p['gender']}"
    if not p.get('pid'):
        st = [slug(n) for k, n in p['traits'] if k == 'style']; want = (st + BA[p['main']]) if p['main'] in BA else [slug(p['main'])]; L = [s for s in PT if s.startswith(rg + '--') and 'thrall' not in s and s not in used and os.path.exists(f"{S}pics/{rg}/{s.split('--')[1]}.png")]
        p['pid'] = next((s for w in want for s in L if s.split('--')[1].rsplit('-', 1)[0] == w), None) or L[0]; used.add(p['pid'])
    i, sk = p['pid'], p['pid'].split('--')[1]; J = json.load(open(f'{FX}cut/{i}.json')); p['f'] = {k: v['box'] for k, v in J['frames'].items()}; p['z'] = J['size']
    if not os.path.exists(f'{O}{i}.webp'):
        im = Image.open(f'{S}pics/{rg}/{sk}.png').convert('RGB'); x = edge(rg, sk); im.crop((0, 0, x, 1254)).save(f'{O}{i}.jpg', quality=86); im.crop((0, 0, x, 1254)).resize((60, 80), Image.LANCZOS).resize((240, 320), Image.BICUBIC).save(f'{O}{i}-b.jpg', quality=70)
        face(rg, sk, x, i)
        Image.open(f'{FX}cut/{i}.png').convert('RGBA').save(f'{O}{i}.webp', quality=86, method=4)
    if FACES: face(rg, sk, edge(rg, sk), i)
    p['w'] = Image.open(f'{O}{i}.jpg').width
    for k, n in p['traits']: 
        f = V + f'traits/{k}-{slug(n)}.png'; p.setdefault('ti', []).append(os.path.exists(f)); os.path.exists(f) and icon(f, f'tr-{k}-{slug(n)}.webp')
    for k, *_ in p['sk']: icon(V + f'skills/{slug(k)}.png', f'sk-{slug(k)}.webp')
    for _, _, G in p['needs']: [icon(V + f'goods/{x}.png', f'g-{x}.webp') for x in G]
    icon(V + f"traits/race-{slug(p['race'])}.png", f"tr-race-{slug(p['race'])}.webp"); icon(V + f"traits/gender-{p['gender']}.png", f"tr-gender-{p['gender']}.webp")
    shutil.copy(B + f"bd-{slug(p['work'])}.webp", O)
    if p.get('rel'):
        shutil.copy(B + f"rel-{p['rel']['id']}.webp", O)
        for t, n, _ in p['rel']['m']: t == 'building' and shutil.copy(B + f'bd-{slug(n)}.webp', O); t == 'skill' and icon(V + f'skills/{slug(n)}.png', f'sk-{slug(n)}.webp')
    if p['n'] == 'Ilyra': p['atk'].update(hit='53 every 2s', dps='26 a second')
    else: z = p['hp'] / 45 * .85; f = lambda t: re.sub(r'\d+(\.\d+)?(?!s|\.|\d)', lambda m: str(round(float(m[0]) * z)), t); p['atk'].update(hit=f(p['atk']['hit']), dps=f(p['atk']['dps']))
for a in ('str', 'dex', 'int', 'cha', 'con'): shutil.copy(B + f'at-{a}.webp', O)
for a in ('melee', 'ranged', 'magic', 'spirit'): icon(V + f'skills/{a}.png', f'sk-{a}.webp')
shutil.copy(B + 'bd-training-ground.webp', O)
open('mock/play/people.js', 'w').write('const PEOPLE = ' + json.dumps(P, ensure_ascii=False, separators=(',', ':')) + ';\n'); print(len(P), sum(os.path.getsize(O + f) for f in os.listdir(O)) // 1e6, 'MB', [(p['n'], p['pid'], p['w']) for p in P][:12], 'no icon:', {n for p in P for (k, n), t in zip(p['traits'], p['ti']) if not t}, 'long:', max((p['n'] for p in P), key=len))
