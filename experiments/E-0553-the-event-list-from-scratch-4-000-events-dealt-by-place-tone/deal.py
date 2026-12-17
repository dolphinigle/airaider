# E-0553: deals every event's frame, so variety is built in and counted, not left to the writers (D-1103 points 1640-1651).
# python3 deal.py  -> deals.jsonl (4,000 frames), and a summary. Seeded: a rerun deals the same.
import json, random, collections, os
here = os.path.dirname(os.path.abspath(__file__)); R = random.Random(553)
N = json.load(open(here + '/names.json')); PL = [json.loads(l) for l in open(here + '/places.jsonl') if l.strip()]
STARS = {1: 2000, 2: 1000, 3: 500, 4: 300, 5: 200}          # the designer, point 1640
TONES = ['funny', 'warm', 'proud', 'cool', 'tense', 'eerie', 'grim', 'sad', 'strange', 'tender', 'rowdy', 'hopeful']  # point 1651: spread evenly
SHAPES = ['a mishap', 'a win', 'a visitor', 'a find', 'a contest', 'a quarrel', 'a secret comes out', 'a custom or feast', 'a lesson', 'a scare', 'a promise kept or broken', 'a theft',
          'an animal', 'a rumour', 'a rescue', 'something breaks', 'something is made', 'a bargain', 'a dream or an omen', 'a memory or news from home', 'a punishment or a dare', 'a goodbye or a return',
          'the weather', 'a strange object', 'an old enemy', 'a kindness']
CAST = {'nobody (the place or thing itself)': 8, 'one person': 22, 'two people': 26, 'three people': 16, 'a small group of four to six': 14, 'a crowd': 8, 'a person and an animal or creature': 6}
JOBS = [(b, j) for b, js in N['jobs'].items() for j in js if j != 'Patient']
B = N['buildings']; QK = sorted({p['group'] for p in PL if p['where'] == 'quest'})
def rows():  # (source, count, trigger maker): what the event is about and when it can come
    r = []
    r += [('no trigger', None)] * 1000                                                                        # point 1642
    r += [('job', f'somebody works as the {j} at the {b}', b) for b, j in JOBS for _ in range(8)]             # point 1643: 3-10 a job
    r += [('quest place', f'last week\'s quest went to a place of the kind "{k}"', k) for k in QK for _ in range(16)]
    r += [('quest', t) for t in ('last week\'s quest was won', 'last week\'s quest was lost', 'somebody went down on last week\'s quest', 'nobody went down on last week\'s quest') for _ in range(15)]
    r += [('personality', f'somebody is {x}') for x in N['personality'] for _ in range(9)]
    r += [('background', f'somebody was a {x}') for x in N['backgrounds'] for _ in range(6)]
    r += [('people', f'somebody is a {x}') for x in N['races'] for _ in range(22)]
    r += [('character', f'a merc\'s archetype is "{x}"') for x in N['archetypes'] for _ in range(1)]
    r += [('thrall', f'a thrall\'s disposition is "{x}"') for x in N['temperaments'] for _ in range(4)]
    r += [('body', f'somebody is {x}') for x in N['body'] + N['marks'] + N['moods'] for _ in range(4)]
    r += [('season', f'it is {x}') for x in ('spring', 'summer', 'autumn', 'winter') for _ in range(50)]
    r += [('biome', f'the fort stands in {x}') for x in N['biomes'] for _ in range(6)]
    r += [('building', f'the {b} stands', b) for b in B for _ in range(7)]
    r += [('need', f'the company has a need for {x} (met or short)') for x in N['needs'] for _ in range(10)]
    r += [('pair', f'two of the company are {x}') for x in ('friends', 'good friends', 'best friends', 'rivals', 'nemeses', 'lovers', 'married', 'parent and child', 'brothers or sisters') for _ in range(20)]
    r += [('merc and thrall', 'the company has a thrall')] * 160
    r += [('faction', f'the Embassy stands; the faction is the {f["name"]}') for f in N['factions'] for _ in range(16)]
    r += [('company', t) for t in ('the company has plenty of gold', 'the company is nearly out of gold', 'a big pile of one good is in the stores', 'somebody is new (under 4 weeks)', 'somebody has been here a year') for _ in range(14)]
    k = 4000 - len(r); assert k > 0, k
    two = [('two easy triggers', f'somebody is {R.choice(N["personality"])}, and {R.choice([f"the {b} stands" for b in B] + ["it is " + x for x in ("spring", "summer", "autumn", "winter")])}') for _ in range(k)]
    return r + two
def bag(xs, n):  # an even, shuffled spread of n draws
    out = []
    while len(out) < n: ys = list(xs); R.shuffle(ys); out += ys
    return out[:n]
S = rows(); R.shuffle(S); n = len(S)
stars = [s for s, c in STARS.items() for _ in range(c)]; R.shuffle(stars)
tones, shapes = bag(TONES, n), bag(SHAPES, n); R.shuffle(tones); R.shuffle(shapes)
cast = bag([k for k, w in CAST.items() for _ in range(w)], n)
by = collections.defaultdict(list); [by[p['group']].append(p) for p in PL]; used = collections.Counter()
allp = [p for p in PL if p['where'] != 'quest']
def place(src, key):
    if src == 'quest place': xs = by[key]
    elif src == 'job' and R.random() < .7 or src == 'building' and R.random() < .7: xs = by[key]
    elif src == 'quest': xs = [p for p in PL if p['where'] == 'quest']
    else: xs = allp
    m = min(used[p['id']] for p in xs); p = R.choice([p for p in xs if used[p['id']] <= m + 1]); used[p['id']] += 1; return p
out = []
for i, (s, st, t, sh, c) in enumerate(zip(S, stars, tones, shapes, cast)):
    if s[0] in ('pair', 'merc and thrall') and c in ('nobody (the place or thing itself)', 'one person', 'a person and an animal or creature'): c = R.choice(['two people', 'two people', 'three people', 'a small group of four to six'])
    p = place(s[0], s[2] if len(s) > 2 else None)
    out.append({'id': f'E{i + 1:04d}', 'star': st, 'side': 'good' if R.random() < .6 else 'bad', 'source': s[0], 'trigger': s[1], 'tone': t, 'kind': sh, 'people': c, 'place': p['id']})
open(here + '/deals.jsonl', 'w').write(''.join(json.dumps(x, ensure_ascii=False) + '\n' for x in out))
C = collections.Counter
print(len(out), 'sources', dict(C(x['source'] for x in out))); print('people', dict(C(x['people'] for x in out))); print('tone max/min', C(x['tone'] for x in out).most_common()[0], C(x['tone'] for x in out).most_common()[-1])
print('places used', len(used), 'most', used.most_common(4), 'least', used.most_common()[-3:]); W = {p['id']: p for p in PL}; print('material', C(W[x['place']]['material'] for x in out).most_common()); print('where', C(W[x['place']]['where'] for x in out))
