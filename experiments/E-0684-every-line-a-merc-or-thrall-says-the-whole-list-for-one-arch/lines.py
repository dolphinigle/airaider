"""The keys of every line (E-0684 BRIEF.md): lines.txt gives the moments and flags, moments.txt and skills.txt what is true at each. Read by write.py, checks.py, read.py.
python3 lines.py            counts, and that every moment has its text"""
import json, pathlib, collections
H = pathlib.Path(__file__).resolve().parent; R = H.parents[1]
VOICES = json.loads((R / 'tools/pools/archetypes.json').read_text())
GAGGED = [v for v in VOICES if 'Gagged' in v]; SPEAK = [v for v in VOICES if v not in GAGGED]
thrall = lambda v: v.startswith('thrall: ')
def blocks(f):  # {section: (intro, {title: text})}, titles as "a | b"
    out, cur = {}, None
    for l in (H / f).read_text().splitlines():
        if l.startswith('## '): k, _, i = l[3:].partition(' | '); cur = out[k] = (i, {})
        elif l and l[0] != '#': a, _, b = l.partition(' :: '); cur[1][' | '.join(x.strip() for x in a.split('|') if x.strip())] = b.strip()
    return out
SRC = {}
for l in (H / 'lines.txt').read_text().splitlines():
    if l.startswith('## '): cur = SRC[l[3:].split(' | ')[0]] = []; continue
    if l and l[0] != '#': p = [x.strip() for x in l.split('|')]; cur.append((' | '.join(x for x in p[:2] if x), p[2], p[3] != '-', p[5] != '-'))
M, S = blocks('moments.txt'), blocks('skills.txt')
SAMPLES = set()  # the samples of lines.txt and the six lines of an entry: never lines of the game
for l in (H / 'lines.txt').read_text().splitlines():
    if l and l[0] != '#': SAMPLES.update(x.strip().replace('Torv', '{n}') for x in l.split('|')[3:6])
OWN = [x[0] for x in SRC['own']]; COUNT = {x[0]: int(x[1]) for x in SRC['own']}; JOBM = next(x for x in OWN if x.startswith('Put to work'))
def genders(v): g = VOICES[v]['gender']; return [g] if g in ('man', 'woman') else ['man', 'woman']
def put(b, x): p = b.split('/', 2 if b.startswith('own/') else 1); return '/'.join(p[:-1] + [x] + p[-1:])  # base and gender -> key
def moments(group, v): i = 3 if thrall(v) else 2; return [x[0] for x in SRC[group] if x[i]]
def own_moments(v): return [x for x in OWN if x not in ('' if not thrall(v) else [OWN[0]])]
GROUPS = {  # the calls of one voice, in the brief's order; a big group in parts, the slices of its moments
    'prestige': 1, 'own': 0, 'orders': 0, 'week': 3, 'paper': 2, 'out': 1, 'envoy': 1, 'lands': 1, 'foes': 2, 'boss': 2, 'after': 1, 'home': 1, 'retire': 1, 'road': 1, 'year': 1, 'curio': 0}  # orders and curio go with lands
PAIR = {'retire', 'road', 'year'}  # groups whose man's and woman's lines are written in one call, side by side under each moment
ROAD = {'A thing or an animal | Anything in the road that is no person': 12, 'A person | Said to them, face to face': 8}
def need(group, title): return ROAD[title.split('/', 1)[-1]] if group == 'road' else {'curio': 1}.get(group, 3)  # three a comment since D-1103 point 2875, Prestige too since it was written again with thinking
def key(group, sex, title): return f'{group}/{sex}/{title}'  # own lines: own/<skill>/<gender>/<moment>
def called(v, x=None):  # "ice queen/king" -> "ice king" for a man, "ice queen" for a woman
    n = {'thrall: Still in charge': 'one who still gives the orders', 'thrall: Enduring': 'one who endures'}.get(v) or v.replace('thrall: ', '')
    if '/' not in n or x not in ('man', 'woman'): return n
    a, b = n.split('/'); *pre, a = a.split(' '); w, m = (a, b) if a in ('mom', 'queen', 'girl') else (b, a); return ' '.join(pre + [m if x == 'man' else w])
def sex(k): p = k.split('/'); return p[2] if p[0] == 'own' else p[1]
def base(k): p = k.split('/', 3 if k.startswith('own/') else 2); return '/'.join(x for i, x in enumerate(p) if i != (2 if p[0] == 'own' else 1))  # the moment, whoever says it
def text(k, v):  # what is true at a key, for the writer and the reader
    g, t = k.split('/', 1)
    if g != 'own': return M[g][1][t.split('/', 1)[1]]
    skill, _, m = t.split('/')
    return S['own'][1][m] + (' THE WORK: ' + S['jobthrall'][1].get(skill, S['job'][1][skill]) if thrall(v) and m == JOBM else ' THE WORK: ' + S['job'][1][skill] if m == JOBM else ' WHAT THEY ARE GOOD AT: ' + S['main'][1][skill])
def own_keys(v, skills=None):  # own/<skill>/<gender>/<moment>
    out = []
    for s in list(S['main'][1]) + [x for x in S['job'][1] if x not in S['main'][1]]:
        if skills and s not in skills: continue
        for g in genders(v):
            out += [f'own/{s}/{g}/{m}' for m in own_moments(v) if (s in S['main'][1] if m != JOBM else s in S['job'][1])]
    return out
def wants(k): g, t = k.split('/', 1); return COUNT[t.split('/', 2)[2]] if g == 'own' else need(g, t)
def keys(v, skills=None): return [key(g, x, t) for g in SRC if g != 'own' for t in moments(g, v) for x in genders(v)] + own_keys(v, skills)
for g in SRC:
    if g == 'own': assert list(S['own'][1]) == OWN, 'own'
    else: assert list(M[g][1]) == [x[0] for x in SRC[g]], (g, [a for a, b in zip(M[g][1], [x[0] for x in SRC[g]]) if a != b][:3])
if __name__ == '__main__':
    n = sum(wants(k) for v in SPEAK for k in keys(v)); print(len(SPEAK), 'voices', sum(len(x) for x in SRC.values()), 'moments', n, 'lines'); c = json.loads((H / 'counts.json').read_text())['now'][1]; print('counts.json', c)
    print('sweetheart', sum(wants(k) for k in keys('sweetheart')), 'thrall', sum(wants(k) for k in keys('thrall: Shy')), len(S['main'][1]), len(S['job'][1]))
