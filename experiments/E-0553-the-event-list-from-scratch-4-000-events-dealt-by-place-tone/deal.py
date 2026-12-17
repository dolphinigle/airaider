# E-0553: deals every new event's frame, so variety is built in and counted, not left to the writers (D-1103 points 1640-1651).
# python3 deal.py  -> deals.jsonl (1,893 frames, each with four tellings), and a summary. Seeded: a rerun deals the same.
import json, random, collections, os
here = os.path.dirname(os.path.abspath(__file__)); R = random.Random(553)
N = json.load(open(here + '/names.json')); PL = [json.loads(l) for l in open(here + '/places.jsonl') if l.strip()]
STARS = {1: 984, 2: 548, 3: 250, 4: 89, 5: 22}              # new ones, to 2,000 / 1,000 / 500 / 300 / 200 with the 2,107 that can come now (points 1640, 1652)
TONES = ['funny', 'warm', 'proud', 'cool', 'tense', 'eerie', 'grim', 'sad', 'strange', 'tender', 'rowdy', 'hopeful']  # point 1651: spread evenly
SHAPES = ['a mishap', 'a win', 'a visitor', 'a find', 'a contest', 'a quarrel', 'a secret comes out', 'a custom or feast', 'a lesson', 'a scare', 'a promise kept or broken', 'a theft',
          'an animal', 'a rumour', 'a rescue', 'something breaks', 'something is made', 'a bargain', 'a dream or an omen', 'a memory or news from home', 'a punishment or a dare', 'a goodbye or a return',
          'the weather', 'a strange object', 'an old enemy', 'a kindness']
CAST = {'nobody (the place or thing itself)': 8, 'one person': 22, 'two people': 26, 'three people': 16, 'a small group of four to six': 14, 'a crowd': 8, 'a person and an animal or creature': 6}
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
    r += [('character', f'a merc\'s archetype is "{x}"') for x in R.sample(N['archetypes'], 60)]
    r += [('thrall', f'a thrall\'s disposition is "{x}"') for x in N['temperaments'] for _ in range(2)]
    r += [('body', f'somebody is {x}') for x in N['body'] + N['marks'] + N['moods'] for _ in range(1)]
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
tones, shapes, cast = bag(TONES, 4 * n), bag(SHAPES, 4 * n), bag([k for k, w in CAST.items() for _ in range(w)], 4 * n); R.shuffle(cast)
by = collections.defaultdict(list); [by[p['group']].append(p) for p in PL]; used = collections.Counter(); W = {p['id']: p for p in PL}
home, wild = [p for p in PL if p['where'] != 'quest'], [p for p in PL if p['where'] == 'quest']
def place(src, key, k, not_):  # the event's own place for its first telling or two, then anywhere that differs in material and group
    own = by.get(key, []) if src in ('job', 'building', 'quest place') else wild if src == 'quest' else []
    xs = [p for p in (own if own and (k < 2 or src in ('quest', 'quest place')) else home) if p['id'] not in not_] or home
    far = [p for p in xs if p['material'] not in {W[i]['material'] for i in not_}] or xs
    m = min(used[p['id']] for p in far); p = R.choice([p for p in far if used[p['id']] <= m + 1]); used[p['id']] += 1; return p['id']
def pick(xs, not_):  # the next of the shuffled bag this event does not have yet
    k = next((k for k, x in enumerate(xs) if x not in not_), 0); return xs.pop(k)
out = []
for i, (s, st) in enumerate(zip(S, stars)):
    two = s[0] in ('pair', 'merc and thrall'); T = []
    for k, w in enumerate(WHO):
        c = pick(cast, {t['people'] for t in T} | ({'nobody (the place or thing itself)', 'one person', 'a person and an animal or creature'} if two else set()))
        T.append({'who': w, 'place': place(s[0], s[2] if len(s) > 2 else None, k, [t['place'] for t in T]), 'tone': pick(tones, {t['tone'] for t in T}), 'kind': pick(shapes, {t['kind'] for t in T}), 'people': c})
    out.append({'id': f'N{i + 1:04d}', 'star': st, 'side': 'good' if R.random() < .6 else 'bad', 'source': s[0], 'trigger': s[1], 'tellings': T})
open(here + '/deals.jsonl', 'w').write(''.join(json.dumps(x, ensure_ascii=False) + '\n' for x in out))
C = collections.Counter; A = [t for x in out for t in x['tellings']]
print(len(out), 'events', len(A), 'tellings; sources', dict(C(x['source'] for x in out)))
for f in ('people', 'tone', 'kind'): c = C(t[f] for t in A).most_common(); print(f, len(c), 'most', c[0], 'least', c[-1])
print('places used', len(used), 'most', used.most_common(2), 'least', used.most_common()[-2:]); print('material', C(W[t['place']]['material'] for t in A).most_common()); print('where', C(W[t['place']]['where'] for t in A))
