"""The deal of the FULL writing (D-1103 points 2059, 2062): every event of table/plan.json less the approved ones, once, cut into tables of about 100 that are each spread over all the categories in their share.
python3 run_deal.py -> table/run/f01-deal.json ... (four stories an event, six.py) and table/run/o01-deal.json ... (one card a seed, full.py; the versions of one event stand side by side). `thing` is what a seed is about (or ''); `ev` names the event."""
import collections, glob, json, random, re, sys
import full_deal as F, small as SM
from favour import W as FAV, X as FX
D = 'table/run/'; P = F.P; rng = random.Random(2060)
class R(random.Random):  # deals the sexes of a version: the first two man/woman draws of a seed
    force = []
    def choice(s, x): return s.force.pop(0) if x == ['man', 'woman'] and s.force else super().choice(x)
name = lambda x: '' if x is None else x if isinstance(x, str) else ' + '.join(map(str, x)) if isinstance(x, tuple) else x.get('name') or f"{x.get('building', x.get('need'))}: {x['label']}"
LIKE = ['trusts us', 'is friendly to us', 'honours us above', 'hates us', 'is cold to us']; ITEMS = ['a healing potion', 'an old book', 'a thing that makes']; BOX = ['a sealed chest', 'a relic nobody']
SUB = {  # what a row spreads over besides its things: the words the seed must hold, in turn
 'Only while a conflict or alliance runs (6 kinds × 3)': [f' in {w} with' for w in F.WAR.values()], 'How much a faction likes us (5 levels × 2)': LIKE, 'In each season (4 seasons × 2)': [f' merc in {s}.' for s in ('spring', 'summer', 'autumn', 'winter')],
 'An item: a healing potion, or one that teaches or improves a skill': ITEMS, 'A lootbox or an unknown relic': BOX, 'Somebody comes to us': ['A recruit', 'A captive'], 'Holy days, feasts and fight nights': ['A holy day', 'A feast', 'A fight night'],
 'A conflict or an alliance ends': [f'{w[0].upper()}{w[1:]} ' for w in F.WAR.values()], 'A need gets easier or harder': [f'({n})' for n in ('food', 'drink', 'washing', 'clothing', 'medicine', 'leisure', 'bedrooms')]}
def make(k, r, x, i, sexless, sexes=None):
    """seed i of thing x of row r"""
    w = r['what']; q = R(rng.random()); st, sd = F.star_side(k, r, x, q); pick = F.given(k, r)
    if w == 'Ordinary and bigger days at a job': st = [1, 1, 1, 1, 1, 2, 2, 2, 3][i % 9]
    if k == 'drawn' and w == 'Personality': st, sd, pick = ((1, 'good', ''), (1, 'bad', ''), (3 if i % 3 == 2 and BIGGER.pop() else 2, sd, ''))[i % 3]
    if w == 'The weather there': st, pick = 1 + i % 2, ''
    if w == 'A need going very well or badly': sd = ['good', 'bad'][i % 2]
    if w == 'How much a faction likes us (5 levels × 2)': sd = 'good' if i % 5 < 3 else 'bad'
    if w == 'A building grows a step': n = len(F.steps(x)) - 1; st = 1 + i % n
    need = SUB.get(w) and SUB[w][i % len(SUB[w])]; who = ['a thrall', 'a captive from our cells'][i % 2] if w == 'A captive or thrall escapes' else ''
    for _ in range(3000):
        q.force = list(sexes or []); c, s = F.seed(k, r, x, q, st, sd, sexless)
        if (not need or need in s) and (not who or who in c): break
    else: raise SystemExit(('no seed holds', w, need))
    return dict(kind=k, cat=r.get('cat') or w, row=w, star=st, side=sd, cast=c, seed=s, pick=pick, own=r['star'] if k == 'small' and r['star'].endswith('own') and '4★' not in w else '', thing=name(x) + (f' / {need.strip()}' if need else ''))
def ok(s): assert 12 < len(s['seed']) < 1000 and 'None' not in s['seed'] and '{}' not in s['seed'] and '  ' not in s['seed'], s
def spread(rows, size):
    """rows: lists of groups (a group stays together); every row is laid evenly over the whole run, then cut into tables"""
    L = sorted(((i + rng.random()) / len(g), rng.random(), x) for g in rows for i, x in enumerate(g)); L = [x for *_, x in L]; T = round(sum(map(len, L)) / size); total = sum(map(len, L)); out = [[] for _ in range(T)]; n = 0
    for x in L: out[min(T - 1, n * T // total)].append(x); n += len(x)
    return out
def write(pre, tables):
    for i, t in enumerate(tables, 1):
        rng.shuffle(t); S = [{**s, 'n': n} for n, s in enumerate((s for g in t for s in g), 1)]; json.dump(S, open(f'{D}{pre}{i:02d}-deal.json', 'w'), indent=0, ensure_ascii=False)
if __name__ == '__main__':
    assert not glob.glob(D + '*-plan.jsonl') and not glob.glob(D + '*-ideas.jsonl'), 'the writing has started: the deal stays as it is'
    BIGGER = [1] * 8 + [0] * 16; rng.shuffle(BIGGER); FOUR, rep = {}, []
    BIG4 = [r for r in P['fixed'] if r['versions'] == 4]; assert sum(r['total'] for r in BIG4) == 156
    for k, rows in (('drawn', P['random']), ('big', BIG4)):
        for r in rows:
            T = list(F.things(r)); w = r['what']; n = r['total']; L = []
            if w == 'Huge days at a job': T = rng.sample(T, 33)
            each = n // len(T) if T[0] is not None else n; assert each * len(T) == n, (w, len(T), n)
            for i in range(each):
                rng.shuffle(T); L += [make(k, r, x, i, True) for x in T]
            FOUR[w] = L
    A = json.load(open('table/p100/six-deal.json')); lost = collections.Counter()
    for a in A:  # the approved ones go out: the same thing where a seed of it stands, else the same row
        L = FOUR[a['row']]; sig = lambda s: set(re.findall(r'[a-z★]+', s['seed'].lower())); b = max(L, key=lambda s: (len(sig(s) & sig(a)) / len(sig(s) | sig(a)), s['star'] == a['star'], s['side'] == a['side'])); L.remove(b); rep.append((a['row'], a['seed'][:80], b['seed'][:80]))
    n4 = sum(map(len, FOUR.values())); print('four stories:', n4, 'events to write,', len(A), 'approved'); assert n4 == 5356 - 100
    # one card a seed
    ONE, done = {}, collections.Counter(); final = [json.loads(l) for l in open('table/p100/five-final.jsonl')]
    r = next(r for r in P['fixed'] if r['what'].startswith('A faction does something')); G = []; have = collections.Counter((e['what'], e['faction']) for e in map(json.loads, open('table/p100/favour.jsonl'))); have['recruit320', 'isles'] += 1; have['recruit80', 'horde'] += 1
    TELL = dict(quests=4, recruit20=3, gift40=3, race=3); ST = dict(quests=1, recruit20=3, gift40=2, race=3, recruit80=4, gift160=3, recruit320=4, gift640=4, recruit1000=5, t5=5); LAST = {'quests': 'a first quest from them is on our board', 'race': 'their blueprint: from now on we can find and hire their people', 't5': 'their secret plans'}
    for i in FX:
        for m, words in FAV.items():
            f = FX[i]; k = TELL.get(m, 2); assert k == TELL.get(m, 2); left = k - have[m, i]; h = re.sub(r'favour \d+(, |: )', '', words).replace('{t5}', f['t5'])
            G.append([dict(kind='big', cat=r['what'], row=r['what'], star=ST[m], side='good', cast='nobody named, "we"', seed=f"The {f['name']}, for the first time: {h}. It does this because it likes us, and that is plain in the words; never the word favour. {f['story']}", pick='', own='', thing=f"{f['name']} / {m}") for _ in range(left)])
    rng.shuffle(G); ONE[r['what']] = [g for g in G if g]
    for w in ('Two factions start a conflict or an alliance', 'A conflict or an alliance ends', 'A faction may start raiding us'):
        r = next(r for r in P['fixed'] if r['what'] == w); T = list(F.things(r)); each = r['total'] // len(T); ONE[w] = [[make('big', r, x, i, False)] for i in range(each) for x in rng.sample(T, len(T))]
    for r in P['small']:
        if not r['texts']: continue
        T = list(F.things(r)); each = r['total'] // len(T); assert each * len(T) == r['total'], r['what']; V = {1: [None], 2: [('man', 'man'), ('woman', 'woman')], 4: [('man', 'man'), ('woman', 'woman'), ('man', 'woman'), ('woman', 'man')]}[r['versions']]; L = []
        for i in range(each):
            for x in rng.sample(T, len(T)):
                s0 = rng.randrange(2); L.append([make('small', r, x, i + s0 * 0, False, v) for v in V])
        ONE[r['what']] = L
    total = sum(len(g) for L in ONE.values() for g in L); assert total == 505 - 1 - 24 + 1407, total
    small = [json.loads(l) for l in open('table/p100/small.jsonl')]
    CAST = {x['n']: x['cast'] for x in json.load(open('table/p100/five-deal.json'))}
    OLD = [(e['row'], e['news'] or e['needs'], CAST[e['n']]) for e in final if (e['kind'] == 'small' or e['row'] in ONE and not e['row'].startswith('A faction does')) and e['row'] in ONE] + [(w, t, c[0] if c else '') for w, t, *c in [('A new building stands', 'Our Bathhouse is built'), ('We make something for the first time', 'cheese'), ('The two that happen most', '{A} and {B} have become friends', '{A} a man merc, {B} a woman merc'), ('The other ties', '{A} and {B} have fallen in love', '{A} a woman merc, {B} a man merc'), ('A merc joins, by what they were before', 'farmer before', '{A} a man'), ('A captive becomes a thrall, by disposition', 'captured noble', '{A} a woman'), ('A nickname for mastering a skill (level 20)', 'mastered Doctor', '{A} a man'), ('Somebody comes home hurt', 'a very bad one', '{A} a woman'), ('The first time we beat each enemy', 'dragons'), ('A merc or a thrall comes home from a loan, by the skill they were asked for', 'good at Cooking', '{A} a woman'), ('We deliver the goods somebody needed, by who made them', 'our Smithy'), ('Our fame drops a step (no grace left)', 'less famous'), ('Favour falls under 10: no more work from them', 'Northern Jarldom'), ('Summer and autumn begin', 'Autumn begins'), ('A week without food or drink', 'no food')]]
    sx = lambda c: re.findall(r'\b(?:man|woman)\b', c)
    for w, t, c in OLD:  # an approved card takes the place of one version of its event
        sig = lambda s: set(re.findall(r'[a-z]+', s.lower())); g = max(ONE[w], key=lambda g: (len(sig(g[0]['seed']) & sig(t)) - .01 * len(sig(g[0]['seed']) - sig(t)), len(g))); s = g.pop(next((i for i, y in enumerate(g) if sx(y['cast']) == sx(c)), -1)); rep.append((w, t[:90], s['cast'][:40], c[:40], s['seed'][:90])); ONE[w] = [g for g in ONE[w] if g]
    for w, L in ONE.items():
        for j, g in enumerate(L):
            for i, s in enumerate(g):
                s['ev'] = f'{w[:30]}|{j}'
                if len(g) > 1: s['seed'] += f' (Told in {len(g)} versions side by side here; this is version {i + 1}: the same trigger, another incident than the others.)'
    n1 = sum(len(g) for L in ONE.values() for g in L); print('one card each:', n1, 'cards,', len(OLD), 'more approved', collections.Counter(s['kind'] for L in ONE.values() for g in L for s in g))
    t4 = spread([[[s] for s in L] for L in FOUR.values()], 99); t1 = spread(list(ONE.values()), 95)
    for t in t4 + t1:
        for g in t:
            for s in g: ok(s)
    write('f', t4); write('o', t1); print(len(t4), 'tables of', {sum(map(len, t)) for t in t4}, '|', len(t1), 'tables of', {sum(map(len, t)) for t in t1})
    print('categories in the thinnest table:', min(len({s['cat'] for g in t for s in g}) for t in t4), 'of', len({s['cat'] for L in FOUR.values() for s in L}), '|', min(len({s['cat'] for g in t for s in g}) for t in t1), 'of', len({s['cat'] for L in ONE.values() for g in L for s in g}))
    open('raw/run-deal.txt', 'w').write('\n'.join(' | '.join(x) for x in rep))
