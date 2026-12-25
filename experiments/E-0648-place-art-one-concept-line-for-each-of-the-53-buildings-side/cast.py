"""cast.txt -> the people of every room from the finished v6 sheets (E-0646), at their true heights (E-0658).
  python3 cast.py            checks every row
  python3 cast.py strips     raw/concepts/cast/<n>.jpg, one strip a building, for the page"""
import glob, json, os, re, sys; from PIL import Image, ImageDraw
H = os.path.dirname(os.path.abspath(__file__)); X = '/mnt/work/airaider-splash/pages/fx/'; PT = json.load(open(X + 'points.json'))
FR = {'idle': 'idle', 'talk': 'talk', 'leisure': 'leisure', 'rest': 'rest', 'work': 'work', 'windup': None, 'attack': None}
CALM = ['dragonkin-man bow idle', 'orc-woman mining idle', 'elf-man mining idle', 'wolfkin-man crafting idle', 'southerner-man mining idle', 'dragonkin-woman melee-unorthodox idle', 'easterner-man mining idle']
CALM_T = ['northerner-woman thrall-cooking idle', 'orc-man thrall-mining idle', 'easterner-man thrall-cooking idle', 'elf-woman thrall-lore idle', 'wolfkin-man thrall-smithing idle']
THRALLS = {'Prison', 'Thrall Mess', 'Discipline Yard', 'Captive Yard'}
def frames(k): return list(json.load(open(f'{X}cut/{k}.json'))['frames'])
def unit(t):   # 'orc-man smithing work' -> (sheet, frame)
    rg, sk, f = t.split(); L = [k for k in PT if re.fullmatch(re.escape(f'{rg}--{sk}') + ('' if sk[-1].isdigit() else r'-\d+'), k)]   # 'unarmed-4' names one unit
    if not L: raise KeyError(t)
    k = sorted(L)[0]; fs = frames(k); f = {'windup': next((x for x in fs if 'wind' in x), f)}.get(f, f)
    if f not in fs: raise KeyError(f'{t}: {fs}')
    return k, f
def cast():
    C = {}
    for l in open(H + '/cast.txt'):
        if l[0] == '#' or not l.strip(): continue
        b, p = [x.strip() for x in l.split('|')]; q = p.endswith('?'); C[b] = ([unit(t.strip()) for t in p.rstrip('? ').split(',') if t.strip()], q)
    return C
HOUSED = {'Prison': 4}   # it houses four and nobody else stands in it (D-1103 point 2224); the Dormitory houses four beside its Maid, five in all
def five(b, C=None):   # filled up to five (the Prison: four) with calm visitors of a kind not there yet
    u = list((C or cast())[b][0]); seen = {k.split('--')[0] for k, _ in u}
    for t in CALM_T if b in THRALLS else CALM:
        if len(u) < HOUSED.get(b, 5) and t.split()[0] not in seen: u.append(unit(t)); seen.add(t.split()[0])
    return u
def sprite(k, f):   # the figure and its pixels a centimetre
    im = Image.open(f'{X}cut/{k}.png').convert('RGBA').crop(json.load(open(f'{X}cut/{k}.json'))['frames'][f]['cell']); return im.crop(im.getbbox()), PT[k]['px_per_cm']
def strip(i, w):
    S = []
    for k, f in w: s, c = sprite(k, f); z = 1.35/c; S.append(s.resize((max(1, round(s.width*z)), max(1, round(s.height*z))), Image.LANCZOS))
    W = max(1100, sum(s.width for s in S) + 40*(len(S)+1)); g = (W - sum(s.width for s in S))/(len(S)+1); h = max(300, max(s.height for s in S)+36); im = Image.new('RGB', (W, h), (214, 212, 208)); ImageDraw.Draw(im).rectangle([0, h-70, W, h], fill=(176, 172, 166)); x = g
    for s in S: im.paste(s, (round(x), h-18-s.height), s); x += s.width+g
    im.save(f'{H}/raw/concepts/cast/{i:02d}.jpg', quality=86)
if __name__ == '__main__':
    C = cast(); W = {b: five(b, C) for b in C}; print(len(C), 'buildings,', sum(len(v[0]) for v in C.values()), 'people with a job there,', [b for b in C if C[b][1]], 'without a fitting work animation;', {len(w) for w in W.values()}, 'a room')
    if sys.argv[1:] == ['strips']:
        from multiprocessing import Pool
        os.makedirs(H + '/raw/concepts/cast', exist_ok=True)
        with Pool(3) as p: p.starmap(strip, [(i, W[b]) for i, b in enumerate(C)])
