"""Which picture each archetype (mercs) and each disposition (thralls) gets. How to use it: README.md beside this file.
  python3 -B likes.py status            what is missing or changed
  python3 -B likes.py update [--go]     grade what is missing or changed, deal, check   (--go: allow more than 20 groups)
  python3 -B likes.py show GROUP|ID     who gets which picture in one group
  python3 -B likes.py check             the whole table held against its rules
Data: docs/design/look-likes/grades.jsonl (the AI's grades, 0 to 4) and likes.jsonl (the table the game reads)."""
import collections, concurrent.futures as cf, glob, hashlib, json, os, re, sys
import numpy as np
from scipy.optimize import linear_sum_assignment

ROOT = os.path.realpath(os.path.dirname(os.path.abspath(__file__)) + '/../..')
X, OUT = ROOT + '/experiments', ROOT + '/docs/design/look-likes'
g1 = lambda p: glob.glob(X + '/' + p)[0]
E564, E707, E710 = g1('E-0564-*'), g1('E-0707-*'), g1('E-0710-*')
D = json.load(open(ROOT + '/docs/design/archetypes-data.json'))
ARCH, DISP = D['archetypes'], D['dispositions']
OLD = {'Captured noble': 'Still in charge', 'Willing': 'Content in slavery'}  # a thrall's row may still have the old name
CLASSES = ('thrall-melee', 'thrall-ranged', 'thrall-magic', 'thrall-spirit')  # the first 362 combat thralls: their style stands in styles.json
# How much a disposition may be chained, % none, light, middle, heavy (D-0863, D-0864, pt 1383; v5 deal.ts); the new ones': archetypes-data.json
SHARES = {'Defiant': (0, 10, 40, 50), 'Menacing': (0, 0, 30, 70), 'Shy': (50, 40, 10, 0), 'Devoted': (60, 30, 10, 0), 'Docile': (60, 30, 10, 0), 'Obsessive': (60, 30, 10, 0),
          'Unruffled': (20, 30, 40, 10), 'Cheerful survivor': (60, 30, 10, 0), 'Charmer': (40, 50, 10, 0), 'Schemer': (10, 30, 50, 10), 'Enduring': (20, 50, 20, 10),
          'Resigned': (20, 30, 40, 10), 'Earnest worker': (70, 30, 0, 0), 'Serene': (60, 30, 10, 0), 'Dramatic': (20, 50, 20, 10), 'Cold': (20, 50, 30, 0), 'Fearful': (20, 50, 30, 0),
          'Resentful': (0, 10, 40, 50), 'Masochistic': (0, 20, 40, 40), 'Broken will': (70, 30, 0, 0), 'Perfectly trained': (40, 60, 0, 0), 'Content in slavery': (60, 40, 0, 0),
          'Longing': (30, 50, 20, 0), 'Brainwashed': (40, 60, 0, 0), 'Blind loyalty': (60, 40, 0, 0), 'Violent': (0, 0, 30, 70), 'Gagged defiant': (0, 10, 40, 50), 'Gagged obedient': (40, 60, 0, 0)}
SHARES.update({d['name']: tuple(d['art']['restraints'][k] for k in ('none', 'light', 'middle', 'heavy')) for d in DISP if 'art' in d})
WEIGHT = {'none': 0, 'very light': 1, 'light': 1, 'middle': 2, 'heavy': 3}


def groups():
    """{group: [(id, row)]}: every look of the cast, by race and gender, then work skill or fighting style"""
    style, G = json.load(open(E707 + '/styles.json')), collections.defaultdict(list)
    for f in sorted(glob.glob(E564 + '/tables/*-*/rows/*.json') + glob.glob(E707 + '/tables/*-*/rows/*.json')):
        table = f.split('/')[-3]
        for r in json.load(open(f)):
            i, k = f"{table}/{r['id']}", r['group']
            if k in CLASSES:
                if i not in style: sys.exit(f'{i}: a combat thrall without a fighting style; add it to {E707}/styles.json')
                k = 'thrall-' + style[i]
            k = {'thrall-natural-weapons': 'thrall-melee-natural-or-beast'}.get(k, k)
            G[f'{table}/{k}'].append((i, r))
    return {k: sorted(v, key=lambda x: (int(x[0].rsplit('-', 1)[1]), x[0])) for k, v in sorted(G.items())}


def names(group):
    """whom the group's pictures are shared out among: the archetypes this race and gender can have, or the dispositions"""
    table, job = group.split('/')
    if job.startswith('thrall-'): return [d['name'] for d in DISP]
    race, gender = table.split('-')
    return [a['name'] for a in ARCH if a['gender'] in ('any', gender) and (not a['races'] or race in a['races'])]


def text(r):
    """what the grader is told of one look"""
    if r['kind'] == 'merc': return f"{r['name']}. {r['twist']} Nature: {r['personality']}. Face: {r['expression']}. Wears: {r['clothes']}"
    return f"{r['name']}. {r['twist']} Nature: {r['personality']}. Drawn as {OLD.get(r['disposition'], r['disposition'])}. Face: {r['expression']}. Wears: {r['clothes']} Held by: {r['restraint'] or 'nothing'}"


mark = lambda v: hashlib.sha1('\n'.join(i + text(r) for i, r in v).encode()).hexdigest()[:10]
load = lambda n: {x['group']: x for x in map(json.loads, open(f'{OUT}/{n}.jsonl'))} if os.path.exists(f'{OUT}/{n}.jsonl') else {}


def save(n, T):
    os.makedirs(OUT, exist_ok=True); t = f'{OUT}/.{n}.tmp'
    with open(t, 'w') as f: f.writelines(json.dumps(T[k], ensure_ascii=False, separators=(',', ':')) + '\n' for k in sorted(T))
    os.replace(t, f'{OUT}/{n}.jsonl')


def missing(G, GR):
    """{group: names to grade}: all of them for a group with a new or changed look, else only the new names"""
    out = {}
    for k, v in G.items():
        n, o = names(k), GR.get(k)
        need = n if not o or o['mark'] != mark(v) else [x for x in n if x not in o['grades']]
        if need: out[k] = need
    return out


SYS = """You match personalities to finished character pictures for a fantasy role-playing game. When the game makes a person, it knows their {what} and must pick one of a few pictures drawn for their trade. You say how well each picture suits each {what}, going by how the person in it looks and behaves: their nature, their face, how they dress and carry themselves.

Grades:
4 = this {what} to the life
3 = suits it well
2 = believable
1 = a stretch
0 = contradicts it (a beaming clown for a grim loner)

Judge each picture by itself and use the whole scale. A picture is drawn for one kind of person but must serve many, so think about which others would look and act like that. The trade in the picture is not the point; anybody can have any trade.

The {what}s:
{list}"""


def grade(k_need):
    """one call: a few groups of one kind that need the same names -> {group: {name: '30214'}}"""
    from llm import ask
    ks, need, G = k_need; thrall = '/thrall-' in ks[0]
    desc = {d['name']: d['who'] for d in (DISP if thrall else ARCH)}
    s = SYS.format(what='disposition' if thrall else 'archetype', list='\n'.join(f'- {n}: {desc[n]}' for n in need))
    cap = 'ABCDEFGH'
    m = '\n\n'.join(f'Group {cap[a]}\n' + '\n'.join(f'{b + 1}. {text(r)}' for b, (_, r) in enumerate(G[k])) for a, k in enumerate(ks))
    ex = ' '.join(cap[a] + ' ' + ' '.join('0' for _ in G[k]) for a, k in enumerate(ks))
    m += f"\n\nOne line for each of the {len(need)} {'disposition' if thrall else 'archetype'}s, in the order of the list, nothing else: its name, a colon, then for each group its letter and one grade for each of its pictures in order. The form, with zeros where your grades go:\n{need[0]}: {ex}"
    out = ask(s, m)
    got = {k: {} for k in ks}
    for l in out.splitlines():
        n, _, rest = l.strip().lstrip('- ').partition(':')
        if n not in need: continue
        for a, k in enumerate(ks):
            q = re.search(cap[a] + r'((?:\s+[0-4])+)(?=\s*(?:[A-H]|$))', rest)
            v = re.sub(r'\s', '', q.group(1)) if q else ''
            if len(v) == len(G[k]): got[k][n] = v
    return got


def run(G, GR, need, slots):
    """grades everything in `need`; saved after every call, so a stopped run goes on where it was"""
    by = collections.defaultdict(list)
    for k, n in need.items(): by[(k.split('/')[0], '/thrall-' in k, tuple(n))].append(k)
    jobs = []
    for (_, thrall, n), ks in by.items():
        size = 6 if thrall else 3
        jobs += [(ks[a:a + size], list(n), G) for a in range(0, len(ks), size)]
    print(len(need), 'groups to grade,', len(jobs), 'calls', flush=True); left = []
    with cf.ThreadPoolExecutor(slots) as ex:
        fs = {ex.submit(grade, j): j for j in jobs}
        for c, f in enumerate(cf.as_completed(fs), 1):
            ks, n, _ = fs[f]
            try: got = f.result()
            except Exception as e: print('FAILED', ks, str(e)[:200], flush=True); left += ks; continue
            for k in ks:
                miss = [x for x in n if x not in got[k]]
                if len(miss) > len(n) // 5: left.append(k); print('incomplete', k, len(miss), 'of', len(n), flush=True); continue
                same = k in GR and GR[k]['mark'] == mark(G[k])
                GR[k] = {'group': k, 'mark': mark(G[k]), 'looks': [i.split('/')[1] for i, _ in G[k]], 'grades': {**(GR[k]['grades'] if same else {}), **got[k]}}
            save('grades', GR)
            if c % 10 == 0 or c == len(jobs): print(c, 'of', len(jobs), 'calls', flush=True)
    return left


COST = {'4': 0, '3': 1, '2': 3, '1': 7, '0': 14}  # a contradiction is worse than several near misses


def deal_mercs(v, n, gr):
    """every archetype one picture, every picture the same number of archetypes (within one; pt 1623), the best total fit there is"""
    k = len(v); lo = len(n) // k; slots = [p for p in range(k) for _ in range(lo + 1)]
    C = np.array([[COST[gr[a][p]] for p in slots] for a in n], float)
    C += np.array([0 if j % (lo + 1) < lo else 0.001 for j in range(len(slots))])
    pad = len(slots) - len(n)  # empty places: only the last place of a picture may stay empty
    E = np.array([[0 if j % (lo + 1) == lo else 1e6 for j in range(len(slots))]] * pad).reshape(pad, len(slots))
    r, c = linear_sum_assignment(np.vstack([C, E]))
    out = [[] for _ in v]
    for a, j in zip(r, c):
        if a < len(n): out[slots[j]].append(n[a])
    return out


def deal_thralls(v, n, gr, gender):
    """every disposition one picture; the pictures seen about equally often, for a disposition comes as often as its archetypes do"""
    often = collections.Counter(a['disposition'] for a in ARCH if a['gender'] in ('any', gender))
    w = [often[d] for d in n]; heavy = [WEIGHT[r.get('restraintWeight') or 'none'] for _, r in v]
    c = [[COST[gr[d][p]] + (6 if SHARES[d][heavy[p]] == 0 else 0) for p in range(len(v))] for d in n]
    fair = sum(w) / len(v); at = [min(range(len(v)), key=lambda p: c[a][p]) for a in range(len(n))]
    def total(at):
        s = [0] * len(v); m = [0] * len(v)
        for a, p in enumerate(at): s[p] += w[a]; m[p] += 1
        return sum((w[a] + 1) * c[a][p] for a, p in enumerate(at)) + sum(60 * max(0, abs(x - fair) / fair - .25) ** 2 * len(v) for x in s) + sum(100 * max(0, 2 - x) for x in m)
    best = total(at)
    while True:
        moves = [[(a, p)] for a in range(len(n)) for p in range(len(v)) if p != at[a]] + [[(a, at[b]), (b, at[a])] for a in range(len(n)) for b in range(a) if at[a] != at[b]]
        t, mv = min(((total([dict(m).get(a, p) for a, p in enumerate(at)]), m) for m in moves), key=lambda x: x[0], default=(best, None))
        if t >= best - 1e-9: break
        best = t
        for a, p in mv: at[a] = p
    return [[d for a, d in enumerate(n) if at[a] == p] for p in range(len(v))]


def deal(G, GR, only=None):
    L = load('likes')
    for k, v in G.items():
        if only is not None and k not in only: continue
        n, gr = names(k), GR[k]['grades']; m = [x for x in n if x not in gr]
        if m: sys.exit(f'{k}: no grade for {m[:5]}; run update')
        o = deal_thralls(v, n, gr, k.split('/')[0].split('-')[1]) if '/thrall-' in k else deal_mercs(v, n, gr)
        L[k] = {'group': k, 'likes': {i.split('/')[1]: x for (i, _), x in zip(v, o)}}
    save('likes', {k: L[k] for k in G if k in L}); return L


def check():
    G, GR, L, bad = groups(), load('grades'), load('likes'), []
    bg = json.load(open(E710 + '/backgrounds/map.json'))
    for k, v in G.items():
        ids = [i.split('/')[1] for i, _ in v]
        if len(set(ids)) != len(ids): bad.append(f'{k}: an id twice')
        if k not in L: bad.append(f'{k}: not dealt'); continue
        lk = L[k]['likes']
        if set(lk) != set(ids): bad.append(f'{k}: other pictures than the cast has: {sorted(set(lk) ^ set(ids))}')
        if sorted(x for z in lk.values() for x in z) != sorted(names(k)): bad.append(f'{k}: an archetype or disposition missing, twice or unknown')
        c = [len(z) for z in lk.values()]
        if '/thrall-' not in k and max(c) - min(c) > 1: bad.append(f'{k}: not even {c}')
        if min(c) == 0: bad.append(f'{k}: a picture nobody gets')
    bad += [f'{k}: a group with no looks' for k in L if k not in G]
    bad += [f'{k}: {"new or changed look" if len(n) == len(names(k)) else "new names " + str(n[:3])}, run update' for k, n in missing(G, GR).items()]
    nb = [i for v in G.values() for i, _ in v if i not in bg]
    if nb: bad.append(f'{len(nb)} looks without a background in E-0710 backgrounds/map.json: {nb[:4]}')
    print('\n'.join(bad[:40]) or 'ok', f'\n{len(G)} groups, {sum(map(len, G.values()))} looks, {len(bad)} faults'); return not bad


def show(k, G, L, GR):
    k = k if k in G else next((g for g, v in G.items() if k in [i for i, _ in v]), None)
    if not k: sys.exit('no such group or look')
    print(k)
    for i, r in G[k]:
        s = i.split('/')[1]; p = [x[0] for x in G[k]].index(i)
        print(f"\n{s}  {r['name']} ({r.get('disposition') or r['archetypeFamily']}{', ' + r['restraintWeight'] if r.get('restraintWeight') else ''}): {r['twist']}\n   " + ', '.join(f"{x} {GR[k]['grades'][x][p]}" for x in L.get(k, {'likes': {}})['likes'].get(s, [])))


if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if not x.startswith('--')]; go = '--go' in sys.argv; cmd = a[0] if a else ''
    slots = int(os.environ.get('SLOTS', 4))
    if cmd == 'check': sys.exit(not check())
    if cmd not in ('status', 'update', 'show', 'deal'): sys.exit(__doc__)
    G, GR = groups(), load('grades')
    if cmd == 'show': [show(k, G, load('likes'), GR) for k in a[1:]]; sys.exit()
    need = missing(G, GR)
    if cmd == 'update' and len(a) > 1: need = {k: n for k, n in need.items() if any(k.startswith(p) for p in a[1:])}
    if cmd == 'status': print(len(need), 'groups to grade:', *[f'\n  {k}: ' + ('a new or changed look' if len(n) == len(names(k)) else f'new names {n}') for k, n in list(need.items())[:30]]); sys.exit()
    if cmd == 'update':
        if len(need) > 20 and not go: sys.exit(f'{len(need)} groups to grade: more than 20, so say --go')
        for _ in range(3):
            if not need: break
            run(G, GR, need, slots); need = {k: n for k, n in missing(G, GR).items() if k in need}
        if need: print('still missing:', list(need)[:10])
    todo = list(missing(G, GR)); asked = [k for k in G if k in GR and k not in todo]
    was = load('likes'); L = deal(G, GR, asked); new = [k for k in asked if was.get(k) != L[k]]
    if len(new) <= 5: [show(k, G, L, GR) for k in new]
    print(f'\n{len(new)} groups dealt anew')
    if not todo: sys.exit(not check())
