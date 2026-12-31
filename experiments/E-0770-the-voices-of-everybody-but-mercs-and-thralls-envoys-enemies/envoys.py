"""envoys.txt.  python3 envoys.py check | fit (Opus low: each clip before three true lines) | voices | send"""
import re, sys, json, glob, random, pathlib, collections as C, itertools
from concurrent.futures import ThreadPoolExecutor
H = pathlib.Path(__file__).resolve().parent; N = {'Telling': 4, 'Calling out': 2, 'Asking': 1, 'Thinking': 1, 'Pleased': 2, 'Laughing': 2, 'Thankful': 2, 'Surprised': 1, 'Annoyed': 2, 'Angry': 2, 'Worried': 2, 'Sighing': 1, 'Sad': 2, 'Cool': 5, 'Warm': 5}
KW = 'full-voiced hard-hitting soft-spoken rich resonant deep booming commanding firm ringing textured raspy husky smoky airy mellow velvety silky crisp nasal animated'.split()
def read():
    R = {}
    for b in re.split(r'^## ', (H/'envoys.txt').read_text(), flags=re.M)[1:]:
        L = b.strip().splitlines(); k = tuple(L[0].split(' | ')); d = dict(x.split(' | ', 1) for x in L[1:]); v = d.pop('Voice')
        R[k] = dict(voice=v, kw=[w for w in KW if re.search(rf'(?<![\w-]){w}(?![\w-])', v)], clips={(n, i): (re.sub(r' \[.*', '', x), (re.search(r'\[(.*)\]', x) or [0, ''])[1]) for n, y in d.items() for i, x in enumerate(y.split(' / '), 1)})
    return R
def check():
    R = read(); bad = []
    for k, r in R.items():
        c = C.Counter(n for n, _ in r['clips']); bad += [(k, 'counts', dict(c))] if dict(c) != N else []; bad += [(k, r['kw'])] if len(r['kw']) != 2 else []
        t = [x.lower() for x, _ in r['clips'].values()]; bad += [(k, 'twice', x) for x, n in C.Counter(t).items() if n > 1 and len(x.split()) > 1]
        bad += [(k, n, 'long', x) for (n, _), (x, _) in r['clips'].items() if len(x.split()) > (6 if n in ('Cool', 'Warm') else 5)]
    for f in {k[0] for k in R}:
        a, b = ({re.sub(r'[^a-z ]', '', x.lower()) for (n, _), (x, _) in R[f, g]['clips'].items() if n not in ('Sighing', 'Thinking', 'Laughing')} for g in ('man', 'woman')); s = a & b; bad += [(f, 'him and her share', s)] if len(s) > 5 else []
    P = C.Counter((k[1], tuple(sorted(r['kw']))) for k, r in R.items()); bad += [p for p, n in P.items() if n > 1]; print(len(R), 'voices', sum(len(r['clips']) for r in R.values()), 'clips; findings', len(bad), *bad, sep='\n ')
def fit():
    sys.path.insert(0, glob.glob(str(H.parent/'E-0754-*'))[0]); import trial
    R = read(); K = json.load(open(H/'envoy-kinds.json')); G = json.load(open(glob.glob(str(H.parent/'E-0753-*'))[0] + '/lines.json')); O = {x['id']: x for x in map(json.loads, open(glob.glob(str(H.parent/'E-0725-*'))[0] + '/openings.jsonl'))}; g = random.Random(int(sys.argv[2]) if len(sys.argv) > 2 else 1)
    S = 'In a fantasy game an envoy speaks: the text stands on the screen, and as it appears one short recorded clip of their voice is heard, a word or a noise, not the text itself. One clip serves many texts. For each numbered clip you see three texts it may be heard with. Say if a player would find the clip WRONG with any of them: it contradicts the text, has the wrong feeling, or speaks of something that is not there. A clip that merely comes before the text without adding to it is fine. Answer only with the wrong ones, a line each: number | the text it clashes with, shortened | why in five words. If none is wrong answer: none.'
    def one(f):
        by = C.defaultdict(list); [by[k].append(t) for i, y in K.items() for k, t in zip(y.get(f, []), O[i].get(f, []))]; by['Cool'] = [t for s, L in G[f].items() if int(s) < 10 for t in L]; by['Warm'] = [t for s, L in G[f].items() if int(s) >= 10 for t in L]
        C_ = [(w, n, i, x, d) for w in ('man', 'woman') for (n, i), (x, d) in R[f, w]['clips'].items()]; u = '\n'.join(f'{j}. "{x}"' + (f' ({d})' if d else '') + ' || ' + ' | '.join(g.sample(by[n], min(3, len(by[n])))) for j, (w, n, i, x, d) in enumerate(C_, 1)); o, c = trial.ask(S, u, 'opus')
        return f, [(C_[int(m[1])-1][:4], m[2]) for m in re.finditer(r'^\s*(\d+)\s*\|\s*(.+)$', o, re.M)], c['usd']
    tot = [0]
    with ThreadPoolExecutor(9) as ex:
        for f, w, c in ex.map(one, list(dict.fromkeys(k[0] for k in R))): tot[0] += len(w); print('##', f, f'{c:.2f}'); [print('  ', a, '|', b[:150]) for a, b in w]
    print('wrong', tot[0], 'of', 3 * sum(len(r['clips']) for r in R.values()))
if __name__ == '__main__': {'check': check, 'fit': fit}[sys.argv[1]]()
