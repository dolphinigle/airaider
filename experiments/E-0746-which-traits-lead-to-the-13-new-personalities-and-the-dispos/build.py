"""The proposal for v6-todo B30: which traits lead to the new personalities, and what each is as a thrall. Reads v5's archetypes.json
(152) and tools/pools/archetypes.json (the core document's 165 + 32), adds the rows below, checks every deal, counts how often each
personality comes, and writes data.json (the page) and archetypes-v6.json (the game's file, the same form as v5's).
  python3 build.py"""
import json, multiprocessing, random, collections, itertools, pathlib, re
H = pathlib.Path(__file__).resolve().parent; R = H.parents[1]
v5 = json.loads((R/'v5/src/engine/data/archetypes.json').read_text()); DOC = json.loads((R/'tools/pools/archetypes.json').read_text())
# name: (traits, clashes, as a thrall, why)
NEW = {
 'bimbo': (['Fickle', 'Lustful'], ['Cruel', 'Cynical', 'Chaste'], 'Docile', 'Off to the next pretty thing, and flirts without noticing'),
 'country soul': (['Humble', 'Patient', 'Temperate'], ['Proud', 'Cruel'], 'Earnest worker', 'Plain, slow and sensible'),
 'beast friend': (['Kind', 'Quiet'], ['Cruel'], 'Serene', 'Gentle, and easier with animals than with people'),
 'reformed villain': (['Cruel', 'Greedy', 'Zealous'], ['Cynical'], 'Repentant', 'Two old habits, and the zeal to be good now'),
 'chatterbox': (['Gregarious', 'Fickle'], ['Quiet'], 'Cheerful survivor', 'Loves company, and never stays on one subject'),
 'hothead': (['Wrathful', 'Proud'], ['Calm', 'Patient'], 'Defiant', 'A short fuse, and pride is the sore spot'),
 'envious one': (['Greedy', 'Deceitful', 'Cynical'], ['Kind', 'Humble'], 'Resentful', 'Wants what others got, and says so sweetly'),
 'soft-hearted sellsword': (['Kind', 'Greedy', 'Cynical'], ['Cruel'], 'Enduring', 'Talks of money, then gives it away'),
 'outsider': (['Honest', 'Diligent'], ['Deceitful'], 'Earnest worker', 'Means every word, and works with all their strength'),
 'empty one': (['Calm', 'Quiet', 'Chaste'], ['Wrathful', 'Kind', 'Zealous'], 'Cold', 'No anger, no desire, few words'),
 'ancient one': (['Calm', 'Patient', 'Lazy'], ['Wrathful', 'Reckless'], 'Unruffled', 'Centuries old: never in a hurry'),
 'crybaby': (['Craven', 'Honest'], ['Calm', 'Cruel'], 'Fearful', 'Scared, and hides no feeling'),
 'bard': (['Gregarious', 'Deceitful'], ['Quiet'], 'Dramatic', 'Sings to everyone, and improves the truth'),
}
# personalities v5 has, whose life as a thrall fits one of the new dispositions better
MOVE = {'honor-bound': 'Oathbound', 'proud warrior': 'Oathbound', 'knight in shining armor': 'Oathbound', 'penitent': 'Repentant'}
RENAME = {'ice queen': 'ice queen/king', 'nice guy': 'nice guy/girl', 'cool guy': 'cool guy/girl'}
RACES = {'ancient one': ['elf', 'dragonkin']}
A = {}
for a in v5['archetypes']:
    n = RENAME.get(a['name'], a['name'])
    A[n] = dict(name=n, traits=[t for t, p in v5['byTrait'].items() if a['name'] in p], clashes=a['clashes'], thrall=MOVE.get(n, a['temperament']),
                was=a['temperament'] if n in MOVE else '', new=False, why='')
for n, (t, c, d, w) in NEW.items(): A[n] = dict(name=n, traits=t, clashes=c, thrall=d, was='', new=True, why=w)
mercs = {k: v for k, v in DOC.items() if v['kind'] == 'merc'}; disp = [k[8:] for k, v in DOC.items() if v['kind'] == 'thrall']
assert set(A) == set(mercs), set(A) ^ set(mercs)
for n, a in A.items():
    m = mercs[n]; a.update(gender=m['gender'] if m['gender'] in ('man', 'woman') else 'any', family=m['family'], who=m['who'], races=RACES.get(n, []))
    assert a['thrall'] in disp, (n, a['thrall']); assert not set(a['traits']) & set(a['clashes']), n
PAIRS = [('Brave', 'Craven'), ('Calm', 'Wrathful'), ('Humble', 'Proud'), ('Patient', 'Reckless'), ('Gregarious', 'Quiet'), ('Kind', 'Cruel'), ('Stubborn', 'Fickle'),
         ('Zealous', 'Cynical'), ('Chaste', 'Lustful'), ('Honest', 'Deceitful'), ('Temperate', 'Greedy'), ('Diligent', 'Lazy')]
T = [t for p in PAIRS for t in p]; assert set(T) == set(v5['byTrait'])
opp = {a: b for p in PAIRS for a, b in (p, p[::-1])}
for n, a in A.items():
    for t in a['traits']: assert opp[t] not in a['traits'], n
pool = {t: [n for n in A if t in A[n]['traits']] for t in T}
def deal(tr, g, race, rnd, n=6):  # the engine's dealArchetypes, with the race rule added
    fit = lambda x: A[x]['gender'] in ('any', g) and not set(A[x]['clashes']) & set(tr) and (not A[x]['races'] or race in A[x]['races'])
    order = [rnd.sample(p, len(p)) for p in ([x for x in pool[t] if fit(x)] for t in tr)]
    out, at = [], [0]*len(tr)
    def nxt(i):
        while at[i] < len(order[i]):
            x = order[i][at[i]]; at[i] += 1
            if x not in out: out.append(x); return True
        return False
    for i in range(len(tr)):
        for _ in range(n//len(tr) + (i < n % len(tr))): nxt(i)
    moved = True
    while len(out) < n and moved:
        moved = False
        for i in range(len(tr)):
            if len(out) < n: moved = nxt(i) or moved
    return out
# every legal set of one to three traits, both genders: is a whole hand of six always there?
rnd = random.Random(746); short = collections.Counter(); sets = 0
for k in (1, 2, 3):
    for ps in itertools.combinations(PAIRS, k):
        for tr in itertools.product(*ps):
            for g in ('man', 'woman'):
                sets += 1; h = deal(list(tr), g, 'orc', rnd)
                if len(h) < 6: short[(tr, g)] = len(h)
# how often each comes: recruits as the game rolls them (1, 2 or 3 traits at 25 / 50 / 25)
RW = ['northerner', 'westerner', 'easterner', 'southerner', 'wolfkin', 'catfolk', 'elf', 'dragonkin', 'orc']
def count(seed, N=100000):
    rnd = random.Random(seed); c = collections.Counter()
    for _ in range(N):
        tr = [rnd.choice(p) for p in rnd.sample(PAIRS, rnd.choices((1, 2, 3), (25, 50, 25))[0])]
        for x in deal(tr, rnd.choice(('man', 'woman')), rnd.choice(RW), rnd): c[x] += 1
    return c
with multiprocessing.Pool(3) as p: cnt = sum(p.map(count, (1, 2, 3)), collections.Counter())
tot = sum(cnt.values())
for n in A: A[n]['per1000'] = round(cnt[n]/tot*1000, 1)
rows = sorted(A.values(), key=lambda a: a['name'])
(H/'data.json').write_text(json.dumps(dict(rows=rows, pairs=PAIRS, disp=disp, dwho={d: DOC['thrall: '+d]['who'] for d in disp}), ensure_ascii=False, indent=1))
print('sets', sets, 'short hands', len(short), list(short.items())[:5])
print('traits a personality', sorted(collections.Counter(len(a['traits']) for a in rows).items()), 'mean', sum(len(a['traits']) for a in rows)/len(rows))
print('pool', {t: f"{len([x for x in pool[t] if not A[x]['new']])}->{len(pool[t])}" for t in T})
print('disp', collections.Counter(a['thrall'] for a in rows).most_common())
s = sorted(rows, key=lambda a: a['per1000']); print('rare', [(a['name'], a['per1000'], len(a['traits'])) for a in s[:14]]); print('often', [(a['name'], a['per1000'], len(a['traits'])) for a in s[-12:]])
print('new', [(a['name'], a['per1000']) for a in rows if a['new']])
for k in (1, 2, 3, 4): x = [a['per1000'] for a in rows if len(a['traits']) == k]; print(k, round(sum(x)/len(x), 1), min(x), max(x))
