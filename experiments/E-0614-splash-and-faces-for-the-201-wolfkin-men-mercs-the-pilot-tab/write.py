"""E-0614: splash and faces for the wolfkin men mercs. The writer (Opus low) plans about 22 mercs side by side, told every plan already written; code only sorts them into batches with mixed jobs, and counts.
  python3 write.py batch N [N..]   -> batches/N.json (runs the named batches at once; each is told the plans of the batches already on disk)
  python3 write.py count           -> the counts over everything written
  python3 write.py alike           -> alike.json (one Opus low reader compares every pose text)
  python3 write.py redo            -> rewrites the looks named in alike.json, told what to stay away from
  python3 write.py prompts ID..    -> prompts/ID.txt through E-0564's own lean()"""
import collections, concurrent.futures as cf, glob, importlib.util, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); T = 'wolfkin-man'; NB = 9
s = importlib.util.spec_from_file_location('s13', glob.glob(HERE + '/../E-0613-*/splash.py')[0]); S = importlib.util.module_from_spec(s); s.loader.exec_module(S)
M = S.table(T); P = M.P; ALL = sorted((x for x in M.rows() if x['kind'] == 'merc'), key=lambda x: ('(work skill)' in x['job'], x['group'], x['id'])); R = {x['id']: x for x in ALL}
BATCH = {n + 1: ALL[n::NB] for n in range(NB)}; work = lambda i: '(work skill)' in R[i]['job']
SHAPES = 'overhead, side swing, thrust, leap, draw or aim, cast, throw, brace or block, haul or carry, work with the hands, power stance, turn, lean, sit, kneel or crouch, lie, walk'.split(', ')
F = ('id', 'plan', 'kind', 'shape', 'low', 'eyes', 'pose', 'place', 'out', 'kit', 'look', 'faces')
def system(n):
    return S.system(P.WORLD, n) + f'''
- "shape": the body's one main shape, from: {', '.join(SHAPES)}. No shape for more than about one in eight of these {n}; an overhead swing or raise for one or two at most.
These {n} are part of one table of {len(ALL)} wolfkin men, so players see them next to each other. The big movements are shared evenly between fighters and workers. A fighter need not be mid-fight, and a worker's attitude or quiet moment may be away from the bench.
- In "out", clothes that cover the body say so as the table does: closed to the neck, falling to the ankles, long sleeves.'''
def lines(): return {x['id']: x for f in sorted(glob.glob(HERE + '/batches/*.json')) for x in json.load(open(f))}
def row(r): return json.dumps({k: r[k] for k in ('id', 'name', 'archetypeFamily', 'twist', 'personality', 'expression', 'job', 'work', 'face', 'body', 'clothingFamily', 'clothes', 'kit', 'mark') if r.get(k)}, ensure_ascii=False)
ASK = '\n\nReply with one JSON object per character, in this order, each on ONE line: {' + ', '.join(f'"{k}"' for k in F) + '}.'
def run(rows, extra, what):
    def go():
        r = P.lastjson(P.ask(system(len(rows)), '\n'.join(map(row, rows)) + extra + ASK, effort='low', writes=False)[0], len(rows)); assert [x['id'] for x in r] == [x['id'] for x in rows], 'ids'
        for x in r: assert set(F) <= set(x) and len(x['faces']) == 4 and x['kind'] in ('movement', 'attitude', 'quiet') and x['shape'] in SHAPES and x['eyes'] in ('viewer', 'away'), (x['id'], x.get('shape'), x.get('kind'))
        return r
    return P.tries(go, what)
def told(L): return '\n\nAlready written for this table. Make other pictures, in other places:\n' + '\n'.join(f"- {x['plan']} ({x['shape']}). {x['place']}" for x in L.values()) if L else ''
def batch(ns):
    os.makedirs(HERE + '/batches', exist_ok=True); L = lines()
    with cf.ThreadPoolExecutor(4) as e:
        for n, r in zip(ns, e.map(lambda n: run(BATCH[n], told(L), f'batch {n}'), ns)): json.dump(r, open(f'{HERE}/batches/{n}.json', 'w'), indent=1, ensure_ascii=False)
def count():
    L = lines(); C = collections.Counter; n = len(L); print(n, 'of', len(ALL), 'written')
    print('kind', C(x['kind'] for x in L.values()), '| fighters', C(x['kind'] for i, x in L.items() if not work(i)), '| workers', C(x['kind'] for i, x in L.items() if work(i)))
    print('low', sum(x['low'] for x in L.values()), '| at the viewer', sum(x['eyes'] == 'viewer' for x in L.values()), '| shapes', C(x['shape'] for x in L.values()).most_common())
    W = [len(x['pose'].split()) for x in L.values()]; print('pose words', min(W), sum(W) / n, max(W), '| over 26:', [i for i, x in L.items() if len(x['pose'].split()) > 26])
    norm = lambda s: re.sub(r'[^a-z ]', '', s.lower())
    for k in ('plan', 'place', 'pose'): print('same', k, [v for v in C(norm(x[k]) for x in L.values()).items() if v[1] > 1])
    stop = set('a an the in on at of by with to and his he before under from after dawn dusk noon night morning afternoon evening midday sunset sunrise late early rain snow fog sun wind clear light heavy cold warm bright'.split())
    print('place words', C(w for x in L.values() for w in set(norm(x['place']).split()) - stop).most_common(25))
    print('faces repeated', C(f.lower() for x in L.values() for f in x['faces']).most_common(6))
    print('viewer not said in the pose', [i for i, x in L.items() if x['eyes'] == 'viewer' and not re.search(r'viewer|at us', x['pose'])])
    print('words to look at', [(i, m) for i, x in L.items() for m in re.findall(r'\b(?:boy|child\w*|petite|slave|latex|denim|tiled?|cheer\w*|foot|feet|fingers?|eyebrows?|brows?)\b', ' '.join([x['pose'], x['place'], x['out']]), re.I)])
def alike():
    L = lines(); msg = '\n'.join(f"{i} | {x['kind']}, {x['shape']} | {x['pose']} | {x['place']} | kit: {x['kit']}" for i, x in L.items())
    sysm = f'''These are the pose lines of {len(L)} splash pictures of wolfkin men in one game table; players see them side by side. Find the pictures that would look alike: the same movement or held pose with the same kind of thing in hand and the same feel, so that a player would say "I have seen this one". The same trade or weapon alone is not alike; the same trade caught in the same instant is. Different words for the same picture count. Read every line against every other.
For each group of lookalikes keep the one that suits its owner best and name the others to be rewritten. Reply with one JSON object per picture to rewrite, each on ONE line: {{"id", "like": [ids it looks like], "why": under 12 words}}. If there are none, reply NONE.'''
    def go():
        t = P.ask(sysm, msg, effort='low', writes=False)[0]; r = [json.loads(m.rstrip(',')) for m in re.findall(r'^\s*(\{.*\},?)\s*$', t, re.M)]; assert (r or 'NONE' in t) and all(x['id'] in L and set(x['like']) <= set(L) for x in r), t[:200]; return r
    A = P.tries(go, 'alike'); json.dump(A, open(HERE + '/alike.json', 'w'), indent=1, ensure_ascii=False); print(len(A), 'to rewrite')
    for a in A: print(a['id'], '~', a['like'], '|', a['why'], '|', L[a['id']]['plan'], '~', L[a['like'][0]]['plan'] if a['like'] else '')
def redo():
    A = json.load(open(HERE + '/alike.json')); L = lines(); ids = [a['id'] for a in A]; keep = {i: x for i, x in L.items() if i not in ids}
    extra = '\n\nEach of these was written once and came too close to another picture. Keep its kind (movement, attitude or quiet) and give it another moment:\n' + '\n'.join(f"- {a['id']}: {L[a['id']]['kind']}; it was \"{L[a['id']]['plan']}\"; {a['why']}" for a in A) + told(keep)
    new = {x['id']: x for x in run([R[i] for i in ids], extra, 'redo')}
    for f in glob.glob(HERE + '/batches/*.json'): b = json.load(open(f)); json.dump([new.get(x['id'], x) for x in b], open(f, 'w'), indent=1, ensure_ascii=False)
    for i, x in new.items(): print(i, '|', L[i]['plan'], '->', x['kind'], x['plan'], '|', x['pose'])
def prompts(ids):
    L = lines(); D = []; os.makedirs(HERE + '/prompts', exist_ok=True)
    for i in ids:
        l = L[i]; p = l['pose'].strip(); assert R[i]['bulge'] == 'none', i + ': only the plain-clothed looks are drawn here'
        D.append(dict(id=i, out=l['out'], lower='', res='', kit=l['kit'], look=l['look'], pose='Dynamic action shot: ' + p if l['kind'] == 'movement' else p[0].upper() + p[1:], place=l['place'], faces=l['faces']))
    M.ask = lambda a, b, effort='low': ('\n'.join(json.dumps(d, ensure_ascii=False) for d in D), 0); f = HERE + '/raw/tmp'; M.lean(os.path.relpath(f, M.D), ids)
    sys.path.insert(0, glob.glob(HERE + '/../E-0630-*')[0]); import animal  # his own animal: wolf, husky, fox (E-0630)
    for i in ids: open(f'{HERE}/prompts/{i}.txt', 'w').write(animal.own(i, open(f'{f}/prompts/{i}.txt').read()))
if __name__ == '__main__':
    c = sys.argv[1]; {'batch': lambda: batch([int(x) for x in sys.argv[2:]]), 'count': count, 'alike': alike, 'redo': redo, 'prompts': lambda: prompts(sys.argv[2:])}[c]()
