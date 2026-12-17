# E-0553 (D-1103 point 1677): frames for the game's live old events, dealt as deal.py deals the new ones; and the last changes to the new ones.
# python3 deal_old.py -> deals-old.jsonl (2,107 events of events-list.json: trigger, effect, star, side and cast kept, the rest dealt), and
# deals.jsonl rewritten in place, its pilot events untouched: dark tones for the thrall events (point 1666), no face frames with nobody in them,
# and the newer places (places.jsonl now holds both sets). Run once: it refuses a second run.
import json, random, collections, os, glob, re
here = os.path.dirname(os.path.abspath(__file__)); E16 = glob.glob(here + '/../E-0516-*')[0]; C = collections.Counter
assert not os.path.exists(here + '/deals-old.jsonl'), 'deals-old.jsonl is there: delete it and restore deals.jsonl from git first'
src = open(here + '/deal.py').read(); NEW = [json.loads(l) for l in open(here + '/deals.jsonl')]
ns = {'__file__': here + '/deal.py'}; exec(src[:src.index("JOBS = [")], ns)  # its tables and people(): the same bags, weights and race counter
R = random.Random(1677); ns['R'] = R; TONES, SHAPES, FRAMES, LIGHTS, CAST, NOBODY, ONE, BEAST = (ns[k] for k in 'TONES SHAPES FRAMES LIGHTS CAST NOBODY ONE BEAST'.split())
DARK = ['menacing', 'fierce', 'tense', 'eerie', 'cool', 'strange']; FACE = {'close on the faces', 'waist up', "over one figure's shoulder", 'in profile'}
PL = [json.loads(l) for l in open(here + '/places.jsonl')]; W = {p['id']: p for p in PL}; used = C(); by = collections.defaultdict(list); [by[p['group']].append(p) for p in PL]
DONE = {json.loads(l)['id'] for f in glob.glob(here + '/out/p[12].jsonl') + [here + '/out-thralls/t1.jsonl'] for l in open(f) if l.strip()}
home, wild = [p for p in PL if p['where'] != 'quest'], [p for p in PL if p['where'] == 'quest']
def place(xs, not_):
    xs = [p for p in xs if p['id'] not in not_] or home; far = [p for p in xs if p['material'] not in {W[i]['material'] for i in not_}] or xs
    m = min(used[p['id']] for p in far); p = R.choice([p for p in far if used[p['id']] <= m + 1]); used[p['id']] += 1; return p['id']
def bag(xs, n):
    out = []
    while len(out) < n: ys = list(xs); R.shuffle(ys); out += ys
    return out[:n]
def pick(xs, not_):
    ks = [k for k, x in enumerate(xs[:60]) if x not in not_] or [k for k, x in enumerate(xs) if x not in not_][:1] or [0]; return xs.pop(R.choice(ks))
def tones4(dark):  # a thrall event: about four in five dark
    if not dark: return None
    xs = R.sample(DARK, 4); return [R.choice([t for t in TONES if t not in DARK]) if R.random() < .2 else x for x in xs]
# ---- the new events
for x in NEW:
    for t in x['tellings']:
        for p in t['people']: ns['dealt'][p['gender'], p['race']] += 1
    if x['id'] in DONE:
        for t in x['tellings']: used[t['place']] += 1
        continue
    d = tones4(x['source'] in ('thrall', 'merc and thrall')); seen = []
    for k, t in enumerate(x['tellings']):
        if d: t['tone'] = d[k]
        if t['cast'] == NOBODY and t['frame'] in FACE: t['frame'] = R.choice([f for f in FRAMES if f not in FACE and f not in {y['frame'] for y in x['tellings']}])
        o = W[t['place']]; t['place'] = place(by[o['group']] if o['where'] in ('fort', 'quest') and (k < 2 or o['where'] == 'quest') else home, seen); seen.append(t['place'])
# ---- the old ones
L = {x['id']: x for f in glob.glob(E16 + '/list/p*.jsonl') for x in map(json.loads, open(f))}; G = json.load(open(here + '/../../v5/src/engine/data/events-list.json'))
def captive(c): return (c['k'] == 'unit' and c.get('unit') == 'captive') or (c['k'] == 'held' and 'captive' in str(c.get('what'))) or any(captive(u) for u in c.get('units') or [])
LIVE = [g for g in G if not g.get('key') and not any(captive(c) for c in g['when'])]; n = len(LIVE); B = ns['N']['buildings']
def units(g):  # (role, unit kind, race) of every unit condition
    for c in g['when']:
        for u in [c] + (c.get('units') or []):
            if u['k'] == 'unit':
                rs = [r for a in u.get('has') or [] for r in a.get('race') or []]; yield u.get('role'), u.get('unit'), rs
tones, shapes, frames, lights = (bag(x, 4 * n) for x in (TONES, SHAPES, FRAMES, LIGHTS)); casts = {m: bag([k for k, w in c.items() for _ in range(w)], 2 * n) for m, c in CAST.items()}; [R.shuffle(v) for v in casts.values()]
OUT = []; shapes2, frames2, lights2 = (bag(x, 40) for x in (SHAPES, [f for f in FRAMES if f not in FACE], LIGHTS)); casts['mixed'] += bag(list(CAST['mixed']), 40); casts['alone or not'] += bag(list(CAST['alone or not']), 40)
for g in LIVE:
    l = L[g['id']]; us = list(units(g)); two = g['cast'] != 'all' and 'B' in g['cast']; one = g['cast'] != 'all'; txt = ' '.join(l['triggers']) + ' ' + l['cast'].replace('’', "'")
    kinds = {r: {u for q, u, _ in us if q and r in q} for r in 'AB'}; race = {r: next((R.choice(rs) for q, _, rs in us if q and r in q and rs), None) for r in 'AB'}
    thrall = 'thrall' in json.dumps(g['when']) + json.dumps([{k: v for k, v in x.items() if k != 'kin'} for x in g['give']]) and 'freed thrall' not in txt.lower()
    own = [p for b in B if b in txt.replace('’', "'") for p in by[b]]; quest = any(c['k'] in ('quest',) for c in g['when']) or 'on the week' in txt or l['cast'] == 'the squad'; d = tones4(thrall); T = []
    for k, w in enumerate(['all men', 'all women', 'mixed', 'mixed']):
        no = {t['cast'] for t in T} | ({NOBODY, ONE, BEAST} if two else {NOBODY} if one else set())
        c = pick(casts['mixed' if w == 'mixed' else 'alone or not'], no)
        if one and c == NOBODY or two and c in (ONE, BEAST): c = 'two people'
        P = ns['people'](w, k, c, ('', None)); 
        for r, p in zip('AB', P):
            if race[r] and p['race'] != race[r]: ns['dealt'][p['gender'], p['race']] -= 1; ns['dealt'][p['gender'], race[r]] += 1; p['race'] = race[r]
        if two and 'kin:' in txt and len(P) > 1 and P[1]['race'] != P[0]['race']: ns['dealt'][P[1]['gender'], P[1]['race']] -= 1; ns['dealt'][P[1]['gender'], P[0]['race']] += 1; P[1]['race'] = P[0]['race']
        f = pick(frames, {t['frame'] for t in T} | (FACE if c == NOBODY else set()))
        T.append({'who': w, 'place': place(own if own and k < 2 else wild if quest and k < 2 else home, [t['place'] for t in T]), 'tone': d[k] if d else pick(tones, {t['tone'] for t in T}),
                  'kind': pick(shapes, {t['kind'] for t in T}), 'light': pick(lights, {t['light'] for t in T}), 'frame': f, 'cast': c, 'people': P})
    role = lambda r: g['cast'][r] + (', always a merc' if kinds[r] == {'merc'} else ', always a thrall' if kinds[r] == {'thrall'} else '')
    OUT.append({'id': g['id'], 'star': g['star'], 'side': 'good' if g['good'] else 'bad', 'source': 'thrall' if thrall else 'old', 'trigger': '; '.join(l['triggers']) or None,
                'cast': {r: role(r) for r in 'AB' if r in g['cast']} if one else l['cast'], 'effects': [{'row': e['row'], 'text': e['text']} for e in l['effects']], 'was': l['moment'], 'tellings': T})
# ---- the eight pilot thrall events with one telling each: their other three are dealt, the written one stands in the slot of its genders
for x in map(json.loads, open(here + '/out-thralls/deals-t.jsonl')):
    t0 = x['tellings'][0]; slot = {'all men': 0, 'all women': 1}.get(t0['who'], 2 if t0['people'][0]['gender'] == 'man' else 3); T = []
    for k, w in enumerate(['all men', 'all women', 'mixed', 'mixed']):
        if k == slot: T.append(t0); continue
        c = pick(casts['mixed' if w == 'mixed' else 'alone or not'], {NOBODY}); T.append({'who': w, 'place': place(home, [t['place'] for t in T if t['place'] in W]), 'tone': R.choice(DARK), 'kind': pick(shapes2, set()), 'light': pick(lights2, set()), 'frame': pick(frames2, set()), 'cast': c, 'people': ns['people'](w, k, c, ('', None))})
    x['tellings'] = T; x['slot'] = slot; NEW.append(x)
# ---- no telling with three of one race by chance: the third figure on swaps races with somebody of its gender elsewhere (the totals stand)
free = [(t, k) for x in OUT + NEW if x['id'] not in DONE for t in x['tellings'] for k in range(2, len(t['people']))]
pool = collections.defaultdict(list); [pool[t['people'][k]['gender']].append((t, k)) for t, k in free]
for _ in range(3):
    for t, k in free:
        p = t['people'][k]; rs = [q['race'] for q in t['people']]
        if rs.count(p['race']) < 2: continue
        for _ in range(60):
            u, j = R.choice(pool[p['gender']]); q = u['people'][j]; us_ = [y['race'] for y in u['people']]
            if u is not t and q['race'] not in rs and p['race'] not in us_: p['race'], q['race'] = q['race'], p['race']; break
dump = lambda f, xs: open(here + '/' + f, 'w').write(''.join(json.dumps(x, ensure_ascii=False) + '\n' for x in xs)); dump('deals.jsonl', NEW); dump('deals-old.jsonl', OUT)
A = [t for x in OUT + NEW for t in x['tellings']]; print(len(OUT), len(NEW), len(A), 'thrall', sum(x['source'] == 'thrall' for x in OUT))
for f in ('cast', 'tone', 'kind', 'light', 'frame'): print(f, C(t[f] for t in A).most_common())
print('places', len(used), used.most_common(3), used.most_common()[-3:]); print('material', C(W[t['place']]['material'] for t in A if t['place'] in W).most_common()); print('where', C(W[t['place']]['where'] for t in A if t['place'] in W))
for g in ('man', 'woman'): print(g, {x: ns['dealt'][g, x] for x in ns['RACES']})
print('tellings of 3+ with a race twice', sum(len(t['people']) > 2 and len({p['race'] for p in t['people']}) < len(t['people']) for t in A), 'of', sum(len(t['people']) > 2 for t in A)); print(sum(t['cast'] == NOBODY and t['frame'] in FACE for t in A), 'faceless face frames')
