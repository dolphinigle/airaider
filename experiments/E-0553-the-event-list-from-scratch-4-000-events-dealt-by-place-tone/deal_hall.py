# E-0553 (D-1103 points 1685, 1686): frames for the reworked Broker's Hall's events and for extra side quests (the Hall's and the Contracts Office's).
# python3 deal_hall.py -> deals-hall.jsonl (H01..), the Hall's training places added to places.jsonl, batches h01.. added to raw/plan.json. Refuses a second run.
import json, random, collections, os
here = os.path.dirname(os.path.abspath(__file__)); C = collections.Counter; R = random.Random(1685); assert not os.path.exists(here + '/deals-hall.jsonl')
src = open(here + '/deal.py').read(); ns = {'__file__': here + '/deal.py'}; exec(src[:src.index('JOBS = [')], ns); ns['R'] = R
TONES, SHAPES, FRAMES, LIGHTS, CAST, NOBODY, ONE, BEAST = (ns[k] for k in 'TONES SHAPES FRAMES LIGHTS CAST NOBODY ONE BEAST'.split())
DARK = ['menacing', 'fierce', 'tense', 'eerie', 'cool', 'strange']; FACE = {'close on the faces', 'waist up', "over one figure's shoulder", 'in profile'}
NEWP = [('The chalk yard', 'stone', False, 'Sunken court of pale limestone, white chalk lines and numbered circles on the ground, iron rings set at every circle, a tall stepped platform for the drill merc, high walls without a window.'),
 ('The hall of lanterns', 'metal', True, 'Long black room with one bright hooded lantern over each of twelve floor plates, chains running from plate to plate through brass pulleys, the rest lost in the dark.'),
 ('The bell stair', 'brick', True, 'Steep red brick stair climbing four floors round an open shaft, a small bronze bell at every landing, iron handrails worn bright by cuffs, buckets hung on a hoist.'),
 ('The wind terrace', 'rock', False, 'Bare shelf of dark rock on the outer wall, a thick post at each corner, a chain strung round the edge, banners cracking, a long drop to the river.'),
 ('The kneeling floor', 'tile', True, 'Round room of black and ochre tiles laid in rings, a raised oak chair at the centre, shuttered slits throwing bars of sun over the floor, coiled leads on pegs.'),
 ('The yoke shed', 'wood', True, 'Tall tarred barn hung with carved wooden yokes, weighted collars and harness chains sorted by size, a treadmill wheel big enough for three, sand on the floor.'),
 ('The glass gallery', 'glass', True, 'Narrow upper walk with slanted panes looking down into a row of roofless training rooms, velvet stools for clients, a brass speaking horn at each pane.'),
 ('The salt court', 'sand', False, 'Dazzling courtyard floored with raked white salt, a single black post in the middle, footprints showing every step, canvas awnings, water jars out of reach on a shelf.')]
L = [l for l in open(here + '/places.jsonl') if l.strip() and not any(f'"broker-{k}"' in l for k in range(7, 15))]
for k, (n, m, i, look) in enumerate(NEWP, 7): L.append(json.dumps({'id': f'broker-{k}', 'group': "Broker's Hall", 'where': 'fort', 'name': n, 'material': m, 'inside': i, 'look': look}) + '\n')
PL = [json.loads(l) for l in L]; W = {p['id']: p for p in PL}; by = collections.defaultdict(list); [by[p['group']].append(p) for p in PL]; home = [p for p in PL if p['where'] != 'quest']; used = C()
OLD = [json.loads(l) for f in ('deals.jsonl', 'deals-old.jsonl') for l in open(f'{here}/{f}')]; AW = C(t['place'] for x in OLD for t in x['tellings'])
for x in OLD:
    for t in x['tellings']:
        for p in t['people']: ns['dealt'][p['gender'], p['race']] += 1
HALL, OFF = "the Broker's Hall", 'the Contracts Office'; S = []  # source, star, side, trigger, cast, effects
job = "somebody works as the Handler at the Broker's Hall (a merc who trains captives to obey)"
for st, sd in [(1, 'good'), (1, 'good'), (1, 'good'), (1, 'bad'), (1, 'bad'), (2, 'good'), (2, 'good'), (2, 'bad'), (3, 'good'), (3, 'bad')]: S.append(('job', st, sd, job, None, None))
A = {'A': 'the Handler, always a merc'}; none = 'none (captives, guards or the weather do it; captives are seen, unnamed)'; any_ = {'A': 'any merc or thrall of the company, who is not the Handler'}
for st, sd, c in [(1, 'good', A), (1, 'good', none), (1, 'bad', A), (1, 'bad', none), (1, 'good', any_), (2, 'good', A), (2, 'good', any_), (2, 'bad', A), (2, 'bad', none), (3, 'good', A), (3, 'bad', any_), (3, 'good', none), (4, 'good', A), (5, 'good', A)]:
    S.append(('training', st, sd, "a captive is in training at the Broker's Hall", c, [{'row': 34, 'text': f'the captives in training {"gain" if sd == "good" else "lose"} obedience (' + {1: 'a little', 2: 'some', 3: 'a lot', 4: 'very much', 5: 'a huge leap'}[st] + ')'}]))
GIFT = {'extra gold': (2, 4), 'a load of goods': (2, 3), 'favour with {faction}': (2, 3, 4), 'a relic nobody has studied yet': (3, 4), 'somebody who wants to join the company': (3, 4), 'a new captive': (3, 4),  # reward type: the stars of its events
        'a locked strongbox': (4, 5), 'a lesson book': (2, 3), 'a healing potion': (3, 4), 'extra experience': (2, 3)}
for b in ('the quest board', HALL, OFF):  # point 1686: one to three events for each board x reward type
    for g, sts in GIFT.items():
        for st in sts:
            fa = 'the Embassy stands; the one asking comes from {faction}' if 'faction' in g else ''; tr = '; '.join(x for x in (b + ' stands' if b != 'the quest board' else '', fa) if x) or None
            S.append(('side quest', st, 'good', tr, {'A': 'the merc who meets them, always a merc'} if len(S) % 2 else 'none (whoever comes asking, and people of the company, unnamed)',
                      [{'row': 40, 'text': 'one extra ' + ('quest on the board, for the squad to fight' if b == 'the quest board' else 'side quest at ' + b) + f'; doing it surely brings {g} on top of its pay'}]))
def bag(xs, n):
    out = []
    while len(out) < n: ys = list(xs); R.shuffle(ys); out += ys
    return out
def pick(xs, no):
    ks = [k for k, x in enumerate(xs[:40]) if x not in no] or [0]; return xs.pop(R.choice(ks))
def place(xs, no):
    xs = [p for p in xs if p['id'] not in no] or home; far = [p for p in xs if p['material'] not in {W[i]['material'] for i in no}] or xs
    m = min((used[p['id']] * 4 + AW[p['id']]) for p in far); p = R.choice([p for p in far if used[p['id']] * 4 + AW[p['id']] <= m + 2]); used[p['id']] += 1; return p['id']
n = len(S); tones, shapes, frames, lights = (bag(x, 4 * n + 80) for x in (TONES, SHAPES, FRAMES, LIGHTS)); dark = bag(DARK, 4 * n); casts = {m: bag([k for k, w in c.items() for _ in range(w)], 2 * n + 80) for m, c in CAST.items()}; [R.shuffle(v) for v in casts.values()]
OUT = []
for i, (s, st, sd, tr, c, ef) in enumerate(S, 1):
    T = []; hall = "Broker's" in (tr or ''); one = not isinstance(c, str)
    for k, w in enumerate(['all men', 'all women', 'mixed', 'mixed']):
        ct = pick(casts['mixed' if w == 'mixed' else 'alone or not'], {t['cast'] for t in T} | ({NOBODY} if one or s == 'side quest' else set()) | ({ONE, BEAST} if s == 'training' else set()))
        own = by["Broker's Hall"] + (by['Prison'] if s == 'training' else []) if hall else by['Contracts Office'] if 'Contracts' in (tr or '') else by['War Room']; own = own if k < (3 if s in ('job', 'training') else 1) else home
        T.append({'who': w, 'place': place(own, [t['place'] for t in T]), 'tone': pick(dark if s in ('job', 'training') and R.random() < .75 else tones, {t['tone'] for t in T}), 'kind': pick(shapes, {t['kind'] for t in T}), 'light': pick(lights, {t['light'] for t in T}),
                  'frame': pick(frames, {t['frame'] for t in T} | (FACE if ct == NOBODY else set())), 'cast': ct, 'people': ns['people'](w, k, ct, ('', None))})
    x = {'id': f'H{i:02d}', 'star': st, 'side': sd, 'source': s, 'trigger': tr}
    if ef: x |= {'cast': c, 'effects': ef, 'was': '(a new event: there is no old story)'}
    OUT.append(x | {'tellings': T})
open(here + '/places.jsonl', 'w').writelines(L); open(here + '/deals-hall.jsonl', 'w').write(''.join(json.dumps(x, ensure_ascii=False) + '\n' for x in OUT))
Q = {k: v for k, v in json.load(open(here + '/raw/plan.json')).items() if k[0] != 'h'}; m = round(len(OUT) / 11); Q |= {f'h{k + 1:02d}': [x['id'] for x in OUT[k::m]] for k in range(m)}; json.dump(Q, open(here + '/raw/plan.json', 'w'))
A_ = [t for x in OUT for t in x['tellings']]; print(len(OUT), 'events', m, 'batches', C((x['source'], x['star']) for x in OUT)); print('places', len(used), used.most_common(4)); print(C(t['tone'] for t in A_)); print(C(t['cast'] for t in A_))
for g in ('man', 'woman'): print(g, C(p['race'] for t in A_ for p in t['people'] if p['gender'] == g))
