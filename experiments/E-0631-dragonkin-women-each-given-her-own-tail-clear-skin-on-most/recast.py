"""E-0631: every dragonkin woman gets her own tail and most lose the scales on their skin (D-1103 point 2097). cast.json: one Opus agent read all 304 side by side.
  count | write (Opus low, 14 a call -> raw/w-*.json) | check | save (table rows and splash batches; nothing else touched)"""
import collections, concurrent.futures as cf, glob, json, os, re, sys, importlib.util
H = os.path.dirname(os.path.abspath(__file__)); X = H + '/..'; W = glob.glob(X + '/E-0620-*')[0]; ROWS = sorted(glob.glob(X + '/E-0564-*/tables/dragonkin-woman/rows/*.json')); BAT = sorted(glob.glob(W + '/dragonkin-woman-*/batches/*.json'))
A = sys.argv; sys.argv = ['x', 'dragonkin-woman', 'merc']; sp = importlib.util.spec_from_file_location('w20', W + '/write.py'); W20 = importlib.util.module_from_spec(sp); sp.loader.exec_module(W20); sys.argv = A; P = W20.P
R = {x['id']: x for f in ROWS for x in json.load(open(f))}; L = {x['id']: x for f in BAT for x in json.load(open(f))}; assert set(R) == set(L); DR = json.load(open(H + '/drawn.json'))
C = json.load(open(H + '/cast.json')); assert set(C) == set(R), set(C) ^ set(R)
job = lambda i: i.rsplit('-', 1)[0]
GOAL = dict(type={'smooth': 95, 'spikes': 65, 'plates': 45, 'crest': 30, 'eastern': 32, 'flame or crystal': 30, 'fins': 7}, thickness={'medium': 42, 'thick': 262}, skin={'clear': 213, 'faint': 76, 'patch': 15}); NEW = list(R)
def count():
    for k, g in GOAL.items(): n = collections.Counter(x[k] for x in C.values()); print(k, {q: (n[q], v) for q, v in g.items()}, set(n) - set(g))
    q = collections.Counter((job(i), C[i]['type']) for i in R); print('three in a job', [k for k, v in q.items() if v > 2]); t = collections.Counter(x['tail'] for x in C.values()); print('same tail', [(k, v) for k, v in t.items() if v > 1]); print('tail words', collections.Counter(len(x['tail'].split()) for x in C.values()))
    print('odd', [(i, x['tail'], x['scales']) for i, x in C.items() if not re.match(r'an? ', x['tail']) or 'tail' not in x['tail'] or (x['skin'] == 'clear') != (not x['scales']) or re.search('neck|chest|cheek|temple|throat|face|breast', x['scales'])])
def look(i):
    """the painter's line without scales and tail: the tail stands in the race line, the scales only on the few who have them"""
    a, w, b = L[i]['look'].partition('; wings'); hair = r'hair|braid|fringe|locks|curls|waves|tresses|dreads|bangs'
    c = [q for q in re.split(r'(?<=[,;]) ', a) if not re.search(r'\bscal(?:es?|ed|y)\b', q) and (not re.search(r'\btail\b', q) or re.search(hair, q))]; t = ' '.join(c).strip(' ,;.')
    return t + (', ' + C[i]['scales'] if C[i]['scales'] else '') + w + b
S = f'''You edit the finished characters of {P.WORLD}: dragonkin women, human women with dragon horns and a dragon tail, all grown and beautiful. Each was given a new tail ("tail") and new skin ("scales": the only scales on her skin, or "none"). Write both into her lines. Everything else stays word for word: skin tone, hair, eyes, horns, wings, build, clothes, marks.
- "face": as it was, without any scales and without a tail (take the scale words out and mend the sentence).
- "bodyText": as it was, with the new tail in place of the old one, and only the scales she is given.
- any other field you are given: send it back only if it names her old tail or scales on her skin, corrected.
Reply with one JSON object per woman, in this order, each on ONE line: {{"id", "row": {{"face", "bodyText", and any other changed field}}}}.'''
RF = ('twist', 'face', 'bodyText', 'mark', 'clothes', 'kit', 'work')
def send(i): return json.dumps(dict(id=i, tail=C[i]['tail'], scales=C[i]['scales'] or 'none', row={k: R[i][k] for k in RF if R[i].get(k) and (k in ('face', 'bodyText') or re.search(r'scale|tail', R[i][k]))}), ensure_ascii=False)
def bad(x):
    i = x['id']; r = x['row']; e = []
    if not {'face', 'bodyText'} <= set(r) or set(r) - set(RF): return ['fields']
    if re.search(r'\bscal(?:es?|ed|y)\b', r['face']): e.append('scales on the face')
    if 'tail' not in r['bodyText']: e.append('no tail')
    if not C[i]['scales'] and re.search(r'\bscales\b', re.sub(r'tail[^,;.]*', '', r['bodyText'])): e.append('scales on the body')
    if abs(len(r['face'].split()) - len(R[i]['face'].split())) > 25: e.append('face length')
    return e
def write():
    os.makedirs(H + '/raw', exist_ok=True); todo = [i for i in NEW if not os.path.exists(f'{H}/raw/w-{i}.json')]; N = -(-len(todo) // 14); B = [todo[n::N] for n in range(N)]
    def one(b):
        def go():
            r = P.lastjson(P.ask(S, '\n'.join(map(send, b)), effort='low', writes=False)[0], len(b)); assert [x['id'] for x in r] == b, 'ids'; q = {x['id']: bad(x) for x in r if bad(x)}; assert not q, q; return r
        for x in P.tries(go, 'write ' + b[0]): json.dump(x, open(f'{H}/raw/w-{x["id"]}.json', 'w'), ensure_ascii=False)
    with cf.ThreadPoolExecutor(5) as e: list(e.map(one, B))
def got(): return {i: json.load(open(f'{H}/raw/w-{i}.json')) for i in NEW}
def check():
    G = got(); print(len(G), 'men' if 0 else 'women; fields changed', collections.Counter(k for x in G.values() for k in x['row']))
    for i, x in G.items():
        for k, v in x['row'].items():
            if k not in ('face', 'bodyText') and v != R[i].get(k): print('CHG', i, k, '|', R[i].get(k), '->', v)
    for i in list(R)[::23]: print(i, '|', L[i]['look'], '->', look(i), '|', C[i]['tail'], '|', G[i]['row']['bodyText'])
    print('short looks', [(i, look(i)) for i in R if len(look(i).split()) < 9], 'no horns', [i for i in R if 'horn' not in look(i)], 'left', [i for i in R if re.search('scal|tail', look(i).replace(C[i]['scales'], ''))])
def swap(files, new):
    hit = 0
    for f in files:
        s = open(f).read(); d = json.loads(s); t = '\n' + s if False else s
        for x in d:
            for k, v in new.get(x['id'], {}).items(): x[k] = v
            hit += x['id'] in new
        ind = 1 if s.startswith('[\n {') else 0; o = json.dumps(d, indent=ind, ensure_ascii=False); o += '\n' if s.endswith('\n') else ''; assert json.dumps(json.loads(s), indent=ind, ensure_ascii=False) + ('\n' if s.endswith('\n') else '') == s, ('format', f)
        if o != s: open(f, 'w').write(o)
    assert hit == len(new), (hit, len(new))
def retail():
    """second round, after the first `save`: "most of the tails look like devil tails not dragon tails" (the designer). cast-1.json = the first, slim tails; each phrase is swapped where it stands in bodyText."""
    O = json.load(open(H + '/cast-1.json')); new = {}
    for i in R:
        a, b = O[i]['tail'], C[i]['tail']; t = R[i]['bodyText']
        assert (O[i]['skin'], O[i]['scales']) == (C[i]['skin'], C[i]['scales']), i
        if b not in t: assert t.count(a) == 1, i; new[i] = dict(bodyText=t.replace(a, b))
    swap(ROWS, new); print('tails swapped', len(new))
def save(): G = got(); swap(ROWS, {i: x['row'] for i, x in G.items()}); swap(BAT, {i: dict(look=look(i)) for i in R}); print('saved')
if __name__ == '__main__': {'count': count, 'write': write, 'check': check, 'save': save, 'retail': retail}[sys.argv[1]]()
