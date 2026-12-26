"""the Fae's names: foe names (1,000), boss first halves (100), boss names (5 on each of the 22 title words), by the briefs of the other 35 (tools/pools/specs.mts, copied to names/specs.json), Opus -> names/fae.json
  RUN=1 python3 -B names.py write | check"""
import collections, concurrent.futures as cf, json, re, sys, faction as F
P, H = F.P, F.HERE; S = json.load(open(H + '/names/specs.json')); T = F.J(H + '/table/fae.json'); W = 'Warden Butcher Brute Glutton Hunter Tyrant Jailer Captain Hermit Prophet Saint Smith Fool Shepherd King Baron Bishop Knight Widow Hag Matron Queen'.split(); TITLE = re.compile(r"^[A-Z][A-Za-z'-]*( ([A-Z][A-Za-z'-]*|of|the|and|in|with|under|from|on))*$")
def brief(boss): return f"Foe type: Fae. {F.D['fae']['about']} Its {'bosses' if boss else 'fighters'}, as the game draws them:\n" + '\n'.join('- ' + x['who'].rstrip('.') for x in T if ('-boss-' in x['id']) == boss or not boss) + ('\nBosses of this type are men or women.' if boss else '')
NO = re.compile(r'playground|\btoy|school|nurser|cradle|\bdolls?\b(?<!wax doll)|dollhouse|changeling|carousel|lullab|rainbow', re.I)   # nothing of children (pt 2690), nothing modern
MORE = {'Tyrant': ['Masquerade Tyrant', 'Sugarplum Tyrant'], 'Hag': ['Cobweb Hag'], 'Matron': ['Matron of the Revels']}
def ok(k, x):
    if NO.search(x): return False
    n = len(x.split()); lim = {'foe-names': (3, 28), 'boss-descriptors': (2, 16), 'boss-names': (5, 32)}[k]
    return n <= lim[0] and len(x) <= lim[1] and bool(TITLE.match(x)) and not F.E.YOUNG.search(x) and not re.search(r'\biron\b', x, re.I) and not (k == 'boss-descriptors' and set(x.split()) & set(W))
def ask(k, more='', n=''):
    u = S[k]['user'].replace('@@BRIEF@@', brief(k != 'foe-names')) + more
    def go(): r = [l.strip() for l in P.ask(S[k]['system'], u, effort='low', writes=False)[0].splitlines() if l.strip()]; assert len(r) > 60, len(r); return r
    return P.tries(go, f'names {k}{n}')
def write():
    S['foe-names']['user'] = S['foe-names']['user'].replace('Write 1100', 'Write 600')
    A = (' Write these for the fae lords, ladies and knights, the fairy court, and the people they lured away.', ' Write these for the pixies, satyrs, redcaps and trolls.')
    with cf.ThreadPoolExecutor(4) as e: a, b, c, d = [e.submit(ask, *z) for z in (('foe-names', A[0], ' 1'), ('foe-names', A[1], ' 2'), ('boss-descriptors',), ('boss-names',))]; a, b, c, d = a.result(), b.result(), c.result(), d.result()
    json.dump({'foe-names': [a, b], 'boss-descriptors': c, 'boss-names': d}, open(H + '/raw/names-fae.json', 'w'), indent=1, ensure_ascii=False); merge()
def merge():
    r = json.load(open(H + '/raw/names-fae.json')); uniq = lambda k, X: [x for x in {x.lower(): x for x in reversed(X)}.values() if ok(k, x)][::-1]; a, b = r['foe-names']; mix = [x for p in __import__('itertools').zip_longest(a, b) for x in p if x]
    o = {'foe-names': uniq('foe-names', mix)[:1000], 'boss-descriptors': uniq('boss-descriptors', [x.split('|')[0].strip() for x in r['boss-descriptors']])[:100]}; B = collections.defaultdict(list)
    for x in r['boss-names']:
        w, _, y = x.partition('|'); w, y = w.strip(), y.strip()
        if w in W and re.search(rf'\b{w}\b', y) and ok('boss-names', y) and y not in B[w]: B[w].append(y)
    o['boss-names'] = {w: (B[w] + [x for x in MORE.get(w, []) if x not in B[w]])[:5] for w in W}; F.save(o, 'names/fae.json'); check()
def check():
    o = json.load(open(H + '/names/fae.json')); print({k: len(v) for k, v in o.items()}, {w: len(v) for w, v in o['boss-names'].items() if len(v) != 5}); import random; r = random.Random(4); print(r.sample(o['foe-names'], 24)); print(r.sample(o['boss-descriptors'], 20)); print([r.choice(v) for v in o['boss-names'].values()]); print(collections.Counter(x.split()[-1] for x in o['foe-names']).most_common(12), collections.Counter(x.split()[0] for x in o['foe-names']).most_common(8))
if __name__ == '__main__': globals()[sys.argv[1]]()
