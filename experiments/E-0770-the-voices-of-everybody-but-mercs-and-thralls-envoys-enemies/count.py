"""How many voices and clips are still to make for everybody but mercs and thralls (E-0770). python3 count.py"""
import json, glob, collections as C
R = '../'
E = lambda n: glob.glob(f'{R}E-{n}-*')[0]
snd = json.load(open(E('0758') + '/sounds/enemies.json'))
MONSTER = {'demon', 'ghost', 'undead', 'imp', 'brute'}                       # human in shape: a voice, not a library cry
who, types = C.Counter(), C.defaultdict(C.Counter)
for f in glob.glob(E('0654') + '/table/*.json'):
    ty = f.split('/')[-1][:-5]
    for r in json.load(open(f)):
        cry, sex = snd[f"{ty}-{r['id']}"]['cry'], r.get('sex')
        k = 'people' if not cry or (cry == 'dragon' and sex == 'man') else 'monsters' if cry in MONSTER else 'animals and things'
        who[k] += 1; types[ty][k] += 1
own = sorted(t for t in types if types[t]['people'] >= 20)
print('enemies', sum(who.values()), dict(who)); print(len(own), 'types with people of their own:', ', '.join(own))
print('people in the other types:', sum(types[t]['people'] for t in types if t not in own))
holds, n, second = C.Counter(), 0, 0
for f in glob.glob(E('0676') + '/final/*.json'):
    d = json.load(open(f))
    for c in d.get('curios', []) if isinstance(d, dict) else []:
        if c['kind'] == 'person': n += 1; h = c['holds'][0]; holds['danger' if h.startswith('danger') else h if h in ('recruit', 'captive') else 'gives or helps'] += 1
        second += bool(c.get('other'))
print('curio people', n, dict(holds), '; a second person of the other sex:', second or '721 (in files of their own)')
PLAN = dict(envoys=(9 * 2, 10 + 20), enemies=(len(own) * 4 + len(MONSTER) * 2, 12), curios=(12 * 2, 8))   # voices, clips each
V = C1 = 0
for k, (v, c) in PLAN.items(): V += v; C1 += v * c; print(f'{k}: {v} voices x {c} = {v*c} clips, ${v*.03 + v*c*.00026:.2f} at the prices of January 2027')
print(f'cheers: 48 clips by the curio voices, ${48*.00026:.2f}'); C1 += 48; print(f'all: {V} voices, {C1} clips, ${V*.03 + C1*.00026:.2f}')
