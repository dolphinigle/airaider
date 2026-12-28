"""Everything of this experiment into the tables: rows (E-0564, E-0707), splash lines (E-0614/0619/0620, E-0707), sprite lines (E-0646 mended.json, E-0707 sprites/mend.json).
  python3 -B apply.py dry | go      later layers win: work pictures, poses, the bell lines, the new people's own lines"""
from rows import *
import work_read as WR
EX = os.path.dirname(ROOT); g1 = lambda p: glob.glob(f'{EX}/{p}')[0]; go = ARG[:1] == ['go']
def dump(o, f, raw): open(f, 'w').write(json.dumps(o, indent=1 if raw.startswith(('[\n ', '{\n ')) else 0 if '\n' in raw[:3] else None, ensure_ascii=False) + ('\n' if raw.endswith('\n') else ''))
def put_rows(N, files, keep=()):
    n = 0; seen = set()
    for t, F in files.items():
        for f in F:
            raw = open(f).read(); q = json.loads(raw); hit = False
            for k, x in enumerate(q):
                i = f"{t}/{x['id']}"
                if i in N: q[k] = {**x, **{a: b for a, b in N[i].items() if a != 'id'}}; hit = True; n += 1; seen.add(i)
            if hit and go: dump(q, f, raw)
    return n, seen
SW = {'kitten': 'cat', 'puppy': 'dog', 'puppies': 'dogs', 'lamb': 'sheep', 'piglet': 'pig', 'duckling': 'duck', 'chick': 'bird', 'foal': 'pony', 'cub': 'fox', 'fledgling': 'bird', 'hatchling': 'turtle'}
def GROWN(t): t = re.sub(r'(?i)\b(fox|bear|wolf|griffin|lion|tiger|falcon|elephant|yak) (?:cub|chick|calf)(s?)\b', r'\1\2', t); return re.sub(r'(?i)\b(' + '|'.join(SW) + r')(s?)\b', lambda m: (lambda w: w[0].upper() + w[1:] if m.group(1)[0].isupper() else w)(SW[m.group(1).lower()] + (m.group(2) if m.group(1).lower() != 'lamb' else '')), t)
def layers():
    """{id: {field: line}} for everybody who changes, and the concept words"""
    L = collections.defaultdict(dict); K2 = {}; BW = {}; NEW = done(); D0 = people(); BIG = {i for i in NEW if D0[i]['how'] != 'only the bell goes'}
    for i, x in WR.lines().items(): L[i].update({f: x[f] for f in ('a', 'b', 'other')}); K2.setdefault(i, {})['work'] = x['work']
    for f in sorted(glob.glob(ME + '/poses/*.json')):
        for x in J(f): L[x['id']].update({k: v for k, v in x.items() if k != 'id'})
    for f in sorted(glob.glob(ME + '/bell/*.json')):
        for x in J(f):
            for k, v in x['sprites'].items():
                if BELL.search((L[x['id']].get(k) or A[KEY[x['id']]].get(k) or '')): L[x['id']][k] = v
    for f in sorted(glob.glob(ME + '/lines/*.json')):
        for x in J(f):
            if x['id'] in BIG: L[x['id']] = {k: v for k, v in x.items() if k != 'id'}
    for f in sorted(glob.glob(ME + '/bigwork/work/*.json')):   # the new workplaces, for the new people too
        for x in J(f): L[x['id']].update({k: x[k] for k in ('a', 'b', 'other')}); BW[x['id']] = x['work']
    for f in sorted(glob.glob(ME + '/concept/*.json')):
        for x in J(f):
            if x['id'] in BIG: K2[x['id']] = {k: v for k, v in x.items() if k != 'id'}
    for i, w in BW.items(): K2.setdefault(i, {})['work'] = w
    for k in A:   # a kitten that is part of somebody's look or blow becomes the grown animal
        if drawn(k): continue
        for f in ('who', 'carry', 'windup', 'attack', 'a', 'b', 'leisure'):
            v = L[k[1]].get(f, A[k].get(f) or '') if k[1] in L else A[k].get(f) or ''; w = GROWN(v)
            if w != v: L[k[1]][f] = w
    return L, K2, NEW, BIG
if __name__ == '__main__':
    L, K2, NEW, BIG = layers(); TB = sorted({i.split('/')[0] for i in KEY}); e64, e07, e46 = g1('E-0564-*'), g1('E-0707-*'), g1('E-0646-*')
    print('rows', len(NEW), 'written into', put_rows(NEW, {t: sorted(glob.glob(f'{e64}/tables/{t}/rows/*.json') + glob.glob(f'{e07}/tables/{t}/rows/*.json')) for t in TB})[0])
    SPN = {i: x for f in sorted(glob.glob(ME + '/splash/*.json')) for i, x in J(f).items() if i in BIG}; SB = {x['id']: x['splash'] for f in glob.glob(ME + '/bell/*.json') for x in J(f) if x['splash']}
    SF = {t: (glob.glob(g1('E-0614-*') + '/batches/*.json') + glob.glob(g1('E-0619-*') + '/batches/*.json') if t == 'wolfkin-man' else glob.glob(g1('E-0620-*') + f'/{t}-*/batches/*.json')) + glob.glob(f'{e07}/splash/tables/{t}.json') for t in TB}
    n, s = put_rows({**SB, **SPN}, SF); print('splash', len(SB), 'bells and', len(SPN), 'new; written into', len(s), 'missing', sorted(set({**SB, **SPN}) - s)[:5])
    old = {i: v for i, v in L.items() if KEY[i][0] == 'O'}; new = {i: v for i, v in L.items() if KEY[i][0] == 'N'}; print('sprite lines: mercs and older thralls', len(old), 'new combat thralls', len(new), 'whole new sheets', sum(i in BIG for i in L))
    if go:
        Z = {'art': {}, 'concept': {}} if ME == ROOT else J(e46 + '/mended.json')   # a later round is laid over the first
        for i, v in old.items(): Z['art'][i] = {**Z['art'].get(i, {}), **v}
        for i in old:
            if i in K2: Z['concept'][i] = {**Z['concept'].get(i, {}), **K2[i]}
        json.dump({k: dict(sorted(v.items())) for k, v in Z.items()}, open(e46 + '/mended.json', 'w'), indent=0, ensure_ascii=False)
        f = e07 + '/sprites/mend.json'; m = J(f); [m.setdefault(i, {}).update(v) for i, v in new.items()]; json.dump(m, open(f, 'w'), indent=1, ensure_ascii=False)
