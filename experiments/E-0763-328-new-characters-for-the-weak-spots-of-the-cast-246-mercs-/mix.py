"""The mix of the new people against the finished cast, in %: clothes, main colour, hair, family, restraints.  python3 -B mix.py"""
import json, glob, collections as C, re, colorsys, os
os.chdir(os.path.dirname(os.path.abspath(__file__))); RA = 'northerner westerner easterner southerner elf orc wolfkin catkin dragonkin'.split(); T = [f'{r}-{g}' for g in ('man', 'woman') for r in RA]
new = {t: json.load(open(f'tables/{t}.json')) for t in T}; old = {t: [r for e in ('0564', '0707') for f in glob.glob(f'../E-{e}-*/tables/{t}/rows/*.json') for r in json.load(open(f))] for t in T}; print('finished', sum(map(len, old.values())))
def ocl(r):
    if r['kind'] == 'merc': return r['clothingFamily']
    k = r.get('clothesKind') or ''; return (k + ', ' + ((r.get('ragsCut') or '') if k == 'rags' else r.get('clothingFamily') or '')).strip(', ') or '?'
def hue(h):
    r, g, b = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]; H, L, S = colorsys.rgb_to_hls(r, g, b); H *= 360
    if L > .85: return 'white'
    if L < .17: return 'black'
    if S < .18: return 'grey'
    return 'brown' if 12 < H < 45 and L < .42 else next(n for m, n in ((15, 'red'), (40, 'orange'), (65, 'yellow'), (165, 'green'), (200, 'teal'), (255, 'blue'), (300, 'purple'), (345, 'pink'), (361, 'red')) if H < m)
HAIR = (('none', r'\bno hair|bald'), ('white, silver, grey', r'white|silver|grey|\bash|ivory|platinum'), ('blond', r'blond|gold|honey|wheat|straw|flax|sand'), ('red', r'red|copper|ginger|auburn|rust|henna|burgundy|wine|crimson'), ('brown', r'brown|chestnut|walnut|caramel|mahogany|umber'), ('black', r'black|raven|\bjet'), ('pink, blue, green, violet', r'pink|rose|blue|green|violet|lilac|purple|teal|lavender|mint|peach'))
CW = r'(?:white|silver|grey|ash|ivory|platinum|blonde?|gold(?:en)?|honey|straw|flaxen|sand(?:y)?|red|copper|ginger|auburn|rust|burgundy|wine|crimson|brown|chestnut|walnut|caramel|mahogany|black|raven|pink|rose|blue|green|violet|lilac|purple|teal|lavender|mint|peach)'
def hair(s):   # the colour word nearest before the word hair: "ash-brown hair" is brown, "black hair with one white lock" black
    if re.search(r'\bno hair|\bbald', s): return 'none'
    c = next((c for c in re.split('[;,]', s) if re.search(CW, c) and re.search(r'hair|braid|mane|curls|waves|bob\b|locks|mop', c)), ''); m = re.search(r'hair|braid|mane|curls|waves|bob\b|locks|mop', c); w = re.findall(CW, c[:m.start()] if m else '') or re.findall(CW, c)
    return next((n for n, p in HAIR if w and re.search(p, w[-1])), 'unsaid')
def show(name, a, b, m=20):
    A, B = C.Counter(a), C.Counter(b); na, nb = sum(A.values()), sum(B.values()); print(f'\n{name} (new {na}, finished {nb}): % new / % finished\n  ' + '; '.join(f'{k} {100 * A[k] / na:.0f}/{100 * B[k] / nb:.0f}' for k, _ in (A if m < 20 else A + B).most_common(m)))
for g in ('man', 'woman'):
    for th in ('merc', 'thrall'):
        N = [x for t in T if t.endswith('-' + g) for x in new[t].values() if ('before' in x) == (th == 'thrall')]; O = [r for t in T if t.endswith('-' + g) for r in old[t] if r['kind'] == th and (th == 'merc' or '(work skill)' not in r['job'])]; print('\n=====', g, th)
        show('clothes', [x['clothing'].split(':')[0] for x in N], map(ocl, O)); show('main colour', [hue(re.findall('#[0-9a-fA-F]{6}', x['colours'])[0]) for x in N], [hue(r['palette'][0][1]) for r in O if r.get('palette')]); show('family', [x['family'] for x in N], [r['archetypeFamily'] for r in O], 10)
        if th == 'thrall': show('restraint', [x['restraint'].split(':')[0] for x in N], [r.get('restraintWeight') or '?' for r in O])
    show('hair, ' + g, [hair(x['look']) for t in T if t.endswith('-' + g) for x in new[t].values()], [hair(r['face']) for t in T if t.endswith('-' + g) for r in old[t]])
for th in (0, 1): f = C.Counter(x['for'] for t in T for x in new[t].values() if ('before' in x) == bool(th)); print('\nmade for:', 'dispositions' if th else 'archetypes', len(f), f.most_common(12))
