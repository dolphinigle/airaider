"""v6-todo B30, accepted: which traits lead to the new personalities, and what each is as a thrall. Reads v5's archetypes.json
(152) and tools/pools/archetypes.json (the core document's 165 + 32), adds the 13 rows below, puts remap.txt over all of them, checks every deal, counts how often each
personality comes, and writes data.json (the page), docs/design/archetypes-data.json (the game's data) and the table at the end of docs/design/archetypes.md.
  python3 build.py"""
import json, multiprocessing, random, collections, itertools, pathlib, re
H = pathlib.Path(__file__).resolve().parent; R = H.parents[1]
v5 = json.loads((R/'v5/src/engine/data/archetypes.json').read_text()); DOC = json.loads((R/'tools/pools/archetypes.json').read_text())
# name: (traits, clashes, as a thrall, why)
NEW = {
 'bimbo': (['Fickle', 'Lustful'], ['Cruel', 'Cynical', 'Chaste'], 'Docile', 'Loves people, and flirts without noticing'),
 'country soul': (['Humble', 'Patient', 'Temperate'], ['Proud', 'Cruel'], 'Earnest worker', 'Plain, slow and sensible'),
 'beast friend': (['Kind', 'Quiet'], ['Cruel'], 'Serene', 'Gentle, and easier with animals than with people'),
 'reformed villain': (['Cruel', 'Greedy', 'Zealous'], ['Cynical'], 'Repentant', 'Learns to be good like a trade, and is proud of every step'),
 'chatterbox': (['Gregarious', 'Fickle'], ['Quiet'], 'Cheerful survivor', 'Loves company, and never stays on one subject'),
 'hothead': (['Wrathful', 'Proud'], ['Calm', 'Patient'], 'Defiant', 'A short fuse, and pride is the sore spot'),
 'envious one': (['Greedy', 'Deceitful', 'Cynical'], ['Kind', 'Humble'], 'Resentful', 'Wants what others got, and says so sweetly'),
 'soft-hearted sellsword': (['Kind', 'Greedy', 'Cynical'], ['Cruel'], 'Enduring', 'Has seen enough to trust nobody, and helps them anyway'),
 'outsider': (['Honest', 'Diligent'], ['Deceitful'], 'Earnest worker', 'Means every word, and works with all their strength'),
 'empty one': (['Calm', 'Quiet', 'Chaste'], ['Wrathful', 'Kind', 'Zealous'], 'Cold', 'No anger, no desire, few words'),
 'ancient one': (['Calm', 'Patient', 'Lazy'], ['Wrathful', 'Reckless'], 'Unruffled', 'Centuries old: never in a hurry'),
 'crybaby': (['Craven', 'Honest'], ['Calm', 'Cruel'], 'Fearful', 'Scared, and hides no feeling'),
 'bard': (['Gregarious', 'Deceitful'], ['Quiet'], 'Dramatic', 'Sings to everyone, and improves the truth'),
}
# the remap of all 165 (the designer, 2026-12-29: making sense first, two traits or more each): name -> traits, thrall disposition, why it moves
MAP = {x[0]: (x[1].split(', '), x[2], x[3] if len(x) > 3 else '') for x in (l.rstrip('\n').split('|') for l in open(H/'remap.txt') if l[0] != '#' and l.strip())}
RENAME = {'ice queen': 'ice queen/king', 'nice guy': 'nice guy/girl', 'cool guy': 'cool guy/girl'}
RACES = {'ancient one': ['elf', 'dragonkin']}
A = {}
for a in v5['archetypes']:
    n = RENAME.get(a['name'], a['name'])
    A[n] = dict(name=n, traits=[t for t, p in v5['byTrait'].items() if a['name'] in p], clashes=a['clashes'], thrall=a['temperament'], new=False, why='')
for n, (t, c, d, w) in NEW.items(): A[n] = dict(name=n, traits=t, clashes=c, thrall=d, new=True, why=w)
assert set(A) == set(MAP), set(A) ^ set(MAP)
for n, (t, d, w) in MAP.items():
    a = A[n]; a.update(before=a['traits'], was=a['thrall'] if a['thrall'] != d and (a['thrall'], d) != ('Captured noble', 'Still in charge') and not a['new'] else '', traits=t, thrall=d, move=w)
    assert w, n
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
    assert 2 <= len(a['traits']) <= 4, n
    for t in a['traits']: assert opp[t] not in a['traits'], n
pool = {t: [n for n in A if t in A[n]['traits']] for t in T}
def two(tr, g, race):  # the archetypes that carry at least two of these traits: a merc's first one comes from here
    return [x for x in A if len(set(A[x]['traits']) & set(tr)) > 1 and A[x]['gender'] in ('any', g) and not set(A[x]['clashes']) & set(tr)
            and not any(opp[t] in tr for t in A[x]['traits']) and (not A[x]['races'] or race in A[x]['races'])]
def deal(tr, g, race, rnd, n=6):  # the engine's dealArchetypes, with the race rule and "never against an own trait" added
    fit = lambda x: A[x]['gender'] in ('any', g) and not set(A[x]['clashes']) & set(tr) and not any(opp[t] in tr for t in A[x]['traits']) and (not A[x]['races'] or race in A[x]['races'])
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
        g, r = rnd.choice(('man', 'woman')), rnd.choice(RW); l = two(tr, g, r) or deal(tr, g, r, rnd)
        for x in l: c[x] += 1/len(l)
    return c
with multiprocessing.Pool(3) as p: cnt = sum(p.map(count, (1, 2, 3)), collections.Counter())
tot = sum(cnt.values())
for n in A: A[n]['per1000'] = round(cnt[n]/tot*1000, 1)
# of every hand of two and of three traits, both genders: how many archetypes fit two of them, before the remap and now
def fits(key):
    o = {}
    for k in (2, 3):
        c = collections.Counter()
        for ps in itertools.combinations(PAIRS, k):
            for tr in itertools.product(*ps):
                for g in ('man', 'woman'):
                    c[min(3, sum(len(set(a[key]) & set(tr)) > 1 and a['gender'] in ('any', g) and not set(a['clashes']) & set(tr) and not (key == 'traits' and any(opp[t] in tr for t in a[key])) for a in A.values()))] += 1
        o[k] = [round(c[i]/sum(c.values())*100) for i in range(4)]
    return o
fit = dict(before=fits('before'), now=fits('traits')); print('fit two traits: 0, 1, 2, 3+ archetypes, %', fit)
none = [p for p in itertools.combinations(T, 2) if opp[p[0]] != p[1] and not any(set(p) <= set(a['traits']) for a in A.values())]; print('pairs nobody has', len(none), none)
rows = sorted(A.values(), key=lambda a: a['name'])
(H/'data.json').write_text(json.dumps(dict(rows=rows, fit=fit, none=none, pairs=PAIRS, disp=disp, dwho={d: DOC['thrall: '+d]['who'] for d in disp}), ensure_ascii=False, indent=1))
# the accepted result: the game's data for v6, and the table at the end of the core document
PICK = ['Perfectly trained', 'Gagged defiant', 'Gagged obedient', 'Seasoned']; art = json.loads((H/'dispositions.json').read_text())
(R/'docs/design/archetypes-data.json').write_text(json.dumps(dict(
    _note='v6: made by E-0746 build.py; the texts are archetypes.md. A merc rolls its traits; its first archetype matches two of them when one does, else one; never one with a clash or the opposite of an own trait. The first archetype gives the disposition as a thrall.',
    pairs=PAIRS, archetypes=[dict(name=a['name'], who=a['who'], gender=a['gender'], races=a['races'], traits=a['traits'], clashes=a['clashes'], disposition=a['thrall'], why=a['move']) for a in rows],
    dispositions=[dict(name=d, who=DOC['thrall: '+d]['who'], onlyWhenPicked=d in PICK, **({'art': {k: v for k, v in (art.get(d) or art['_'+d]).items() if k != 'how'}} if d in art or '_'+d in art else {})) for d in disp]), ensure_ascii=False, indent=1)+'\n')
D = R/'docs/design/archetypes.md'; t = D.read_text(); mark = '## The traits of each, and what each is as a thrall'
t = t[:t.index(mark)].rstrip('\n') if mark in t else t.rstrip('\n')
own = lambda a: f" ({a['gender']} only)" if a['gender'] != 'any' else ' (elf and dragonkin only)' if a['races'] else ''
t += '\n\n'+mark+"""

**The thrall side is accepted, 2026-12-29 (D-1103 points 3813, @P@). The traits, done again, and 14 thralls changed in a last check are accepted too (points 3818 to 3830).** Made by E-0746 `build.py` from its `remap.txt`: change that file, never this table. The same as data for the game: [archetypes-data.json](archetypes-data.json).

- **The traits** are the first things you would say about the person, two to four each, never more; each trait leads to 16 to 30 archetypes. They decide who can get an archetype: the game tries to find a first archetype that matches two of a merc's traits; when none does, it deals one that matches one. It never goes to a merc with a trait under "Never with", or with the opposite of one of its own traits.
- **As a thrall:** what being locked up does to this person, never how they talk. That is how a new archetype gets its disposition too.
- **Four dispositions come only when the player picks them:** Perfectly trained, Gagged defiant, Gagged obedient, Seasoned.

| Archetype | Traits | Never with | As a thrall | Why |
|---|---|---|---|---|
""".replace('@P@', '3817')+'\n'.join(f"| {a['name']}{own(a)} | {', '.join(a['traits'])} | {', '.join(a['clashes'])} | {a['thrall']} | {a['move']} |" for a in rows)+'\n'
D.write_text(t)
print('sets', sets, 'short hands', len(short), list(short.items())[:5])
print('traits a personality', sorted(collections.Counter(len(a['traits']) for a in rows).items()), 'mean', sum(len(a['traits']) for a in rows)/len(rows))
print('pool', {t: f"{len([x for x in pool[t] if not A[x]['new']])}->{len(pool[t])}" for t in T})
print('disp', collections.Counter(a['thrall'] for a in rows).most_common())
s = sorted(rows, key=lambda a: a['per1000']); print('rare', [(a['name'], a['per1000'], len(a['traits'])) for a in s[:14]]); print('often', [(a['name'], a['per1000'], len(a['traits'])) for a in s[-12:]])
print('new', [(a['name'], a['per1000']) for a in rows if a['new']])
for k in (2, 3, 4): x = [a['per1000'] for a in rows if len(a['traits']) == k]; print(k, round(sum(x)/len(x), 1), min(x), max(x))
