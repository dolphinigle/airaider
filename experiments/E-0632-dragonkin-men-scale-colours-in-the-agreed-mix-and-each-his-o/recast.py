"""E-0632: the dragonkin men move to the approved scale colours and every man gets his own tail (D-1103 point 2097). cast.json: one Opus agent read all 305 side by side.
  count | write (Opus low, 14 a call -> raw/w-*.json) | check | save (table rows and splash batches; nothing else touched)"""
import collections, concurrent.futures as cf, glob, json, os, re, sys, importlib.util
H = os.path.dirname(os.path.abspath(__file__)); X = H + '/..'; W = glob.glob(X + '/E-0620-*')[0]; ROWS = sorted(glob.glob(X + '/E-0564-*/tables/dragonkin-man/rows/*.json')); BAT = sorted(glob.glob(W + '/dragonkin-man-*/batches/*.json'))
A = sys.argv; sys.argv = ['x', 'dragonkin-man', 'merc']; sp = importlib.util.spec_from_file_location('w20', W + '/write.py'); W20 = importlib.util.module_from_spec(sp); sp.loader.exec_module(W20); sys.argv = A; P = W20.P
R = {x['id']: x for f in ROWS for x in json.load(open(f))}; L = {x['id']: x for f in BAT for x in json.load(open(f))}; assert set(R) == set(L); DR = json.load(open(H + '/drawn.json'))
C = json.load(open(H + '/cast.json')); assert set(C) == set(R), set(C) ^ set(R)
job = lambda i: i.rsplit('-', 1)[0]
GOAL = dict(colour={'red': 67, 'black': 55, 'blue or teal': 46, 'white': 31, 'gold or bronze': 31, 'green': 31, 'grey or silver': 18, 'purple or pink': 12, 'orange or copper': 9, 'brown': 6}, type={'spikes': 92, 'blade': 43, 'flame or crystal': 37, 'fins': 30, 'eastern': 30, 'smooth': 30, 'crocodile': 24, 'spade': 18}, thickness={'slim': 40, 'medium': 216, 'thick': 49}); NEW = list(R)
def count():
    for k, g in GOAL.items(): n = collections.Counter(x[k] for x in C.values()); print(k, {q: (n[q], v) for q, v in g.items()}, set(n) - set(g))
    Z = [i for i in R if C[i]['note']]; print('change colour', len(Z), 'drawn', sum(i in DR['drawn'] for i in Z), 'of them bulge', sum(i in DR['bulge'] for i in Z))
    for f in ('type', 'colour'): q = collections.Counter((job(i), C[i][f]) for i in R); print('three in a job', f, [k for k, v in q.items() if v > 2])
    t = collections.Counter(x['tail'] for x in C.values()); print('same tail', [(k, v) for k, v in t.items() if v > 1]); print('odd', [(i, x['tail']) for i, x in C.items() if not re.match(r'an? ', x['tail']) or 'tail' not in x['tail'] or len(x['tail'].split()) > 11])
S = f'''You edit the finished characters of {P.WORLD}: dragonkin men, fully scaled anthro dragons, all grown, handsome men. Each was given his own tail ("tail"), and some a new scale colour ("colour"; "same" means his colours stay). Write them into his lines. Everything else stays word for word: the shape of his head, horns, snout, crest and beard, eyes, build, clothes, marks.
- "face": as it was, with the new scale and horn colours if he has them.
- "bodyText": as it was, with the new tail in place of the old one, and the new colours if he has them.
- "look" (the painter's line, his wings at its end if he has them): as it was, with only the colour words of scales, belly, jaw, horns and wings changed (and the hair if the new colour names it); send it back only when his colour changes. Never name the tail in it.
- "wings" and any other field you are given: send it back only if it names the old colour of his scales, corrected.
- "faces": only if one names a colour he no longer has.
Reply with one JSON object per man, in this order, each on ONE line: {{"id", "row": {{"face", "bodyText", and any other changed table field}}, "splash": {{any changed splash field}}}}.'''
RF = ('name', 'twist', 'face', 'bodyText', 'mark', 'clothes', 'kit', 'work'); LF = ('look', 'wings', 'pose', 'plan', 'faces')
def send(i): return json.dumps(dict(id=i, colour=C[i]['note'] or 'same', tail=C[i]['tail'], row={k: R[i][k] for k in RF if R[i].get(k) and (k in ('name', 'face', 'bodyText') or re.search(r'scale|tail', R[i][k]))}, splash={k: L[i][k] for k in LF if L[i].get(k)}), ensure_ascii=False)
def bad(x):
    i = x['id']; r, l = x['row'], x['splash']; e = []
    if not {'face', 'bodyText'} <= set(r) or set(r) - set(RF) or set(l) - set(LF): return ['fields']
    if 'tail' not in r['bodyText']: e.append('no tail')
    if C[i]['note'] and 'look' not in l: e.append('look missing')
    if 'look' in l and abs(len(l['look'].split()) - len(L[i]['look'].split())) > 6: e.append('look length')
    if len(l.get('faces', [1] * 4)) != 4: e.append('faces')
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
    G = got(); print(len(G), collections.Counter(k for x in G.values() for k in list(x['row']) + ['L.' + q for q in x['splash']]))
    for i, x in G.items():
        for k, v in list(x['row'].items()) + [('L.' + k, v) for k, v in x['splash'].items()]:
            o = L[i].get(k[2:]) if k.startswith('L.') else R[i].get(k)
            if k not in ('face', 'bodyText') and v != o and (k != 'L.look' or not C[i]['note'] or hash(i) % 9 == 0): print('CHG', i, C[i]['note'], k, '|', o, '->', v)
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
def save(): G = got(); swap(ROWS, {i: x['row'] for i, x in G.items()}); swap(BAT, {i: x['splash'] for i, x in G.items() if x['splash']}); print('saved')
if __name__ == '__main__': {'count': count, 'write': write, 'check': check, 'save': save}[sys.argv[1]]()
