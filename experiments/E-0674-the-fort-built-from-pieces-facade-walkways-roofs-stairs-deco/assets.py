"""The rooms, their people and the walkers for the demo.  python3 assets.py -> raw/page/r/<room>.webp (1280 x 720), raw/page/p/<n>.webp, raw/kit/people.json"""
import os, sys, json, glob; from PIL import Image; from multiprocessing import Pool
H = os.path.dirname(os.path.abspath(__file__)); X = glob.glob(H + '/../E-0648-*')[0]; O = H + '/raw/page'; [os.makedirs(f'{O}/{d}', exist_ok=True) for d in 'rpk']
sys.path.insert(0, X); import demo as D, cast as C
UP = 'gate farm taproom smithy laundry map-room cookhouse guild-hall woodshop archery-range mage-s-study dormitory mess-hall infirmary reading-room alchemy-lab sewing-room garden shrine common-room'.split()
DOWN = [r + '-below' for r in 'prison supply-room warehouse brewhouse quarry wash-house arena torture-room herbalist dock relic-room thrall-mess training-hall scribe-s-room dormitory'.split()]
WALK = 'orc-man smithing, elf-woman bow, wolfkin-man crafting, dragonkin-woman melee-unorthodox, northerner-man two-handed-heavy, southerner-woman cooking, catkin-woman crafting, easterner-man thrall-cooking'.split(', ')
def room(r):
    for s in ('', '-front'):
        if os.path.exists(f := f'{X}/raw/final/{r}{s}.webp'): Image.open(f).convert('RGBA').resize((1280, 720), Image.LANCZOS).save(f'{O}/r/{r}{s}.webp', quality=84, method=4)
def cell(k, f): c = json.load(open(f'{C.X}cut/{k}.json'))['frames'][f]['cell']; im = Image.open(f'{C.X}cut/{k}.png').convert('RGBA').crop(c); return im, C.PT[k]['frames'][f]['points']['ground'], C.PT[k]['px_per_cm']
def pair(k, f):   # two frames of one action, held by the same point on the ground; ax: the middle of the first frame's figure
    im, g, c = cell(k, f); b = im.getbbox(); mid = (b[0]+b[2])/2; fs = C.frames(k); F = [(im, g)] + ([cell(k, f + '-b')[:2]] if f + '-b' in fs else []); return [(q, mid-g[0]+p[0], b[3] if n == 0 else q.getbbox()[3]) for n, (q, p) in enumerate(F)], c
if __name__ == '__main__':
    P, S = {}, {}
    def get(k, f):
        if (k, f) not in S:
            Q, c = pair(k, f); n = len(S); S[k, f] = {'n': n, 'c': c, 'f': [[q.width, q.height, round(ax, 1), y] for q, ax, y in Q]}
            for m, (q, _, _) in enumerate(Q): q.save(f'{O}/p/{n}{"ab"[m]}.webp', quality=86, method=4)
        return S[k, f]['n']
    for r in UP + DOWN: P[r] = [[get(k, f), x, h, y, int(l)] for k, f, x, h, y, l in D.people(r)]
    w = [get(C.unit(t + ' idle')[0], 'walk') for t in WALK]
    with Pool(3) as p: p.map(room, UP + DOWN)
    json.dump({'rooms': P, 'sprites': [{'c': s['c'], 'f': s['f']} for s in S.values()], 'walk': w, 'front': [r for r in UP + DOWN if os.path.exists(f'{O}/r/{r}-front.webp')], 'names': {r: D.IDS[r]['name'] for r in UP + DOWN}}, open(H + '/raw/kit/people.json', 'w'))
    print(len(P), 'rooms', len(S), 'sprites'); os.system(f'du -sh {O}/r {O}/p')
