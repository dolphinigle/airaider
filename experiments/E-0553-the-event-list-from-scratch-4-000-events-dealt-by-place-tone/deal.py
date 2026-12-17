# E-0553: deals every new event's frame, so variety is built in and counted, not left to the writers (D-1103 points 1640-1651).
# python3 deal.py  -> deals.jsonl (1,893 frames, each with four tellings), and a summary. Seeded: a rerun deals the same.
import json, random, collections, os
here = os.path.dirname(os.path.abspath(__file__)); R = random.Random(553)
N = json.load(open(here + '/names.json')); PL = [json.loads(l) for l in open(here + '/places.jsonl') if l.strip()]
STARS = {1: 984, 2: 548, 3: 250, 4: 89, 5: 22}              # new ones, to 2,000 / 1,000 / 500 / 300 / 200 with the 2,107 that can come now (points 1640, 1652)
TONES = ['funny', 'warm', 'proud', 'cool', 'tense', 'eerie', 'menacing', 'fierce', 'strange', 'tender', 'rowdy', 'hopeful']  # point 1651: spread evenly; grim and sad became menacing and fierce (point 1663: dark is the look, not a sad story)
SHAPES = ['a mishap', 'a win', 'a visitor', 'a find', 'a contest', 'a quarrel', 'a secret comes out', 'a custom or feast', 'a lesson', 'a scare', 'a promise kept or broken', 'a theft',
          'an animal', 'a rumour', 'a rescue', 'something breaks', 'something is made', 'a bargain', 'a dream or an omen', 'a memory or news from home', 'a punishment or a dare', 'a goodbye or a return',
          'the weather', 'a strange object', 'an old enemy', 'a kindness']
NOBODY, ONE, TWO, THREE, GROUP, CROWD, BEAST = 'nobody (the place or thing itself)', 'one person', 'two people', 'three people', 'a small group of four to six', 'a crowd', 'a person and an animal or creature'
HEADS = {NOBODY: 0, ONE: 1, TWO: 2, THREE: 3, GROUP: 4, CROWD: 4, BEAST: 1}                                       # how many get a race and a build (a crowd: the ones in front)
CAST = {'alone or not': {NOBODY: 8, ONE: 30, TWO: 24, THREE: 12, GROUP: 10, CROWD: 5, BEAST: 11}, 'mixed': {NOBODY: 8, TWO: 40, THREE: 24, GROUP: 18, CROWD: 10}}  # a mixed telling needs two
FRAMES = ['the whole place, people small in it', 'full figures, the place around them', 'waist up', 'close on the faces', 'over one figure\'s shoulder', 'from below', 'from above', 'in profile', 'from behind, toward what they face', 'through a doorway, window or gap']
LIGHTS = ['misty dawn', 'bright noon sun', 'golden late afternoon', 'red dusk', 'night, firelight', 'lamplight or candlelight', 'moonlight', 'grey rain', 'fog', 'storm light', 'flat grey sky', 'clear cold morning']
# The races are even among all nine, men and women each, with one lean: orc women half as often as any other (the designer, 2026-12-17; point 1655)
RACES = N['races']; LEAN = {('woman', 'orc'): .5}; dealt = collections.Counter(); BW = json.load(open(here + '/../E-0516-event-concepts-the-full-list-2-000-by-family-with-variations/body-weights.json'))
def race(g, force=None):
    need = {x: dealt[g, x] / LEAN.get((g, x), 1) for x in RACES}; low = min(need.values())
    x = force or R.choice([x for x in RACES if need[x] <= low + 2]); dealt[g, x] += 1; return x
def people(who, k, cast, s):  # the figures of one telling: gender, race, build; {A} first
    n = HEADS[cast]; g = {'all men': ['man'] * n, 'all women': ['woman'] * n}.get(who) or [('man', 'woman')[(i + k) % 2] for i in range(n)]
    out = []
    for i, x in enumerate(g):
        own = s[1].split()[-1] if s[0] == 'people' and i == 0 else out[0]['race'] if i == 1 and s[0] == 'pair' and ('parent' in s[1] or 'brothers' in s[1]) else None
        r = race(x, own); w = BW[f'{r}-{x}'] if f'{r}-{x}' in BW else None; out.append({'gender': x, 'race': r, 'build': R.choices(list(w), weights=list(w.values()))[0] if w else None})
    return out
JOBS = [(b, j) for b, js in N['jobs'].items() for j in js if j != 'Patient']
B = N['buildings']; QK = sorted({p['group'] for p in PL if p['where'] == 'quest'})
def rows():  # (source, count, trigger maker): what the event is about and when it can come
    r = []
    r += [('no trigger', None)] * 500                                                                         # point 1642
    r += [('job', f'somebody works as the {j} at the {b}', b) for b, j in JOBS for _ in range(6)]             # point 1643: 3-10 a job
    r += [('quest place', f'last week\'s quest went to a place of the kind "{k}"', k) for k in QK for _ in range(8)]
    r += [('quest', t) for t in ('last week\'s quest was won', 'last week\'s quest was lost', 'somebody went down on last week\'s quest', 'nobody went down on last week\'s quest') for _ in range(8)]
    r += [('personality', f'somebody is {x}') for x in N['personality'] for _ in range(4)]
    r += [('background', f'somebody was a {x}') for x in N['backgrounds'] for _ in range(3)]
    r += [('people', f'somebody is a {x}') for x in N['races'] for _ in range(10)]
    r += [('character', f'a merc\'s archetype is "{x}"') for x in R.sample([a['name'] for a in json.load(open(here + '/../../v5/src/engine/data/archetypes.json'))['archetypes'] if a['gender'] == 'any'], 60)]
    r += [('thrall', f'a thrall\'s disposition is "{x}"') for x in N['temperaments'] for _ in range(2)]
    r += [('body', f'somebody is {x}') for x in [b for b in N['body'] if 'Beautiful' not in b and 'Handsome' not in b] + ['Handsome or Beautiful', 'Very Handsome or Very Beautiful'] + N['marks'] + N['moods']]
    r += [('season', f'it is {x}') for x in ('spring', 'summer', 'autumn', 'winter') for _ in range(22)]
    r += [('biome', f'the fort stands in {x}') for x in N['biomes'] for _ in range(2)]
    r += [('building', f'the {b} stands', b) for b in B for _ in range(3)]
    r += [('need', f'the company has a need for {x} (met or short)') for x in N['needs'] for _ in range(4)]
    r += [('pair', f'two of the company are {x}') for x in ('friends', 'good friends', 'best friends', 'rivals', 'nemeses', 'lovers', 'married', 'parent and child', 'brothers or sisters') for _ in range(8)]
    r += [('merc and thrall', 'the company has a thrall')] * 70
    r += [('faction', f'the Embassy stands; the faction is the {f["name"]}') for f in N['factions'] for _ in range(6)]
    r += [('company', t) for t in ('the company has plenty of gold', 'the company is nearly out of gold', 'a big pile of one good is in the stores', 'somebody is new (under 4 weeks)', 'somebody has been here a year') for _ in range(8)]
    k = sum(STARS.values()) - len(r); assert k > 0, k
    two = [('two easy triggers', f'somebody is {R.choice(N["personality"])}, and {R.choice([f"the {b} stands" for b in B] + ["it is " + x for x in ("spring", "summer", "autumn", "winter")])}') for _ in range(k)]
    return r + two
def bag(xs, n):  # an even, shuffled spread of n draws
    out = []
    while len(out) < n: ys = list(xs); R.shuffle(ys); out += ys
    return out[:n]
S = rows(); R.shuffle(S); n = len(S)
stars = [x for x, c in STARS.items() for _ in range(c)]; R.shuffle(stars)
WHO = ['all men', 'all women', 'mixed', 'mixed']
tones, shapes, frames, lights = (bag(x, 4 * n) for x in (TONES, SHAPES, FRAMES, LIGHTS)); casts = {}
for m, c in CAST.items(): casts[m] = bag([k for k, w in c.items() for _ in range(w)], 2 * n); R.shuffle(casts[m])
by = collections.defaultdict(list); [by[p['group']].append(p) for p in PL]; used = collections.Counter(); W = {p['id']: p for p in PL}
home, wild = [p for p in PL if p['where'] != 'quest'], [p for p in PL if p['where'] == 'quest']
def place(src, key, k, not_):  # the event's own place for its first telling or two, then anywhere that differs in material and group
    own = by.get(key, []) if src in ('job', 'building', 'quest place') else wild if src == 'quest' else []
    xs = [p for p in (own if own and (k < 2 or src in ('quest', 'quest place')) else home) if p['id'] not in not_] or home
    far = [p for p in xs if p['material'] not in {W[i]['material'] for i in not_}] or xs
    m = min(used[p['id']] for p in far); p = R.choice([p for p in far if used[p['id']] <= m + 1]); used[p['id']] += 1; return p['id']
def pick(xs, not_):  # one of the shuffled bag's next that this event does not have yet (any of the next 40, so what one event skips does not pile up on the next one's first telling)
    ks = [k for k, x in enumerate(xs[:40]) if x not in not_] or [k for k, x in enumerate(xs) if x not in not_][:1] or [0]; return xs.pop(R.choice(ks))
out = []
for i, (s, st) in enumerate(zip(S, stars)):
    two = s[0] in ('pair', 'merc and thrall'); T = []
    for k, w in enumerate(WHO):
        c = pick(casts['mixed' if w == 'mixed' else 'alone or not'], {t['cast'] for t in T} | ({NOBODY, ONE, BEAST} if two else {NOBODY} if s[0] in ('people', 'personality', 'background', 'character', 'body', 'thrall') else set()))
        T.append({'who': w, 'place': place(s[0], s[2] if len(s) > 2 else None, k, [t['place'] for t in T]), **{f: pick(b, {t[f] for t in T}) for f, b in (('tone', tones), ('kind', shapes), ('light', lights), ('frame', frames))}, 'cast': c, 'people': people(w, k, c, s)})
    out.append({'id': f'N{i + 1:04d}', 'star': st, 'side': 'good' if R.random() < .6 else 'bad', 'source': s[0], 'trigger': s[1], 'tellings': T})
open(here + '/deals.jsonl', 'w').write(''.join(json.dumps(x, ensure_ascii=False) + '\n' for x in out))
C = collections.Counter; A = [t for x in out for t in x['tellings']]
print(len(out), 'events', len(A), 'tellings; sources', dict(C(x['source'] for x in out)))
for f in ('cast', 'tone', 'kind', 'light', 'frame'): c = C(t[f] for t in A).most_common(); print(f, len(c), 'most', c[0], 'least', c[-1])
print('places used', len(used), 'most', used.most_common(2), 'least', used.most_common()[-2:]); print('material', C(W[t['place']]['material'] for t in A).most_common()); print('where', C(W[t['place']]['where'] for t in A))
for g in ('man', 'woman'): print(g, {x: dealt[g, x] for x in RACES})
