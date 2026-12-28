"""The body types of everybody in the image concepts that are not drawn yet, to the locked shares (docs/design/body-shares.json, body-types.md; D-1103 points 3573, 3587).
The AI chooses who has which body, by the story and the people; code only sets each batch's aims and counts. The scene, the people and the story stay as they are; drawn pictures keep their rows and prompts.
python3 bodies.py deal ; RUN=1 python3 bodies.py run A B ; python3 bodies.py count ; python3 bodies.py show N SEED ; python3 bodies.py apply      -> table/art/bodies/"""
import collections, glob, json, os, random, re, sys, time
from concurrent.futures import ThreadPoolExecutor
import art_lean as A, behind as B, body_events, llm
O = A.D + 'bodies/'; os.makedirs(O, exist_ok=True); DOC = '../../docs/design/'; SH = json.load(open(DOC + 'body-shares.json')); RACES = A.T.RACES
MUST = body_events.lead({b for g in ('woman', 'man') for b in SH[g]} | {'muscular', 'beefy', 'burly'})
SIDE = lambda: [f for f in sorted(glob.glob(A.D + 'ep7[a-h].jsonl'))]
def rows():  # {id: (file, row, story)} : every concept without a picture, the epithets' among them
    P = {}; S = {}; D = json.load(open(A.D + 'drawn.json'))
    for e in A.everything():
        for k, c in enumerate(e.get('cards') or [e]): S[f"{e['id']}-{k + 1}"] = f"{c['title']}: {c['text']}"
    for f in B.files():
        for r in A.load(f):
            if r['id'] in S and r['id'] not in D and r.get('people'): P[r['id']] = (f, r, S[r['id']])
    for f in SIDE():
        T = {e['id']: f"{e['title']}: {e['text']}" for e in json.load(open(f.replace('.jsonl', '-in.json')))}
        for r in A.load(f):
            if not os.path.exists(f"raw/epithets2/pics/{r['id']}.png"): P[r['id']] = (f, r, T[r['id']])
    return P
def seeds():  # each people's own leaning (quotas-v4.json), in the new names
    Q = json.load(open(glob.glob('../E-0354*/quotas-v4.json')[0]))['tables']; M = {}
    for x in RACES:
        for g in ('woman', 'man'):
            b = Q[f"{'catkin' if x == 'catfolk' else x}-{g}"]['body']; n = lambda k: b.get(k, 0) + .15
            M[x, g] = dict(curvy=n('curvy'), slender=n('slender'), voluptuous=n('voluptuous'), thick=n('thick'), plump=n('thick'), toned=n('athletic'), muscular=n('athletic') * (3 if x == 'orc' else 1), mature=1) if g == 'woman' else dict(hunk=n('hunk'), bara=n('bara'), musclegut=n('musclegut'), bear=n('bear'), chubby=1, lean=n('lean'), slender=n('slender'), mature=0 if x in ('wolfkin', 'catfolk') else .08 if x == 'dragonkin' else n('mature'))
    return M
def aims(P):  # the shares over all races together, each people keeping its leaning -> {(people, sex): {body: how many of 1}}
    N = collections.Counter((q[1], q[2]) for _, r, _ in P.values() for q in r['people']); M = seeds()
    for g in ('woman', 'man'):
        tot = sum(N[x, g] for x in RACES); want = {b: tot * s / sum(SH[g].values()) for b, s in SH[g].items()}
        for _ in range(400):
            for x in RACES: s = sum(M[x, g].values()); M[x, g] = {b: v * N[x, g] / s for b, v in M[x, g].items()}
            for b in SH[g]:
                s = sum(M[x, g][b] for x in RACES)
                for x in RACES: M[x, g][b] *= want[b] / s
    return {k: {b: v / max(1, N[k]) for b, v in m.items()} for k, m in M.items()}, N
def deal(size=120):
    P = rows(); I = sorted(P); random.Random(29).shuffle(I); m, N = aims(P); L = [I[i:i + size] for i in range(0, len(I), size)]; run = collections.defaultdict(float); given = collections.Counter(); out = []
    for ids in L:
        n = collections.Counter((q[1], q[2]) for i in ids for q in P[i][1]['people']); a = {}
        for k in n:
            for b, v in m[k].items(): run[k, b] += v * n[k]
            c = {b: max(0, round(run[k, b] - given[k, b])) for b in m[k]}
            while sum(c.values()) != n[k]:  # as many aims as people
                up = sum(c.values()) < n[k]; b = max((b for b in c if up or c[b]), key=lambda b: (run[k, b] - given[k, b] - c[b]) * (1 if up else -1)); c[b] += 1 if up else -1
            for b, v in c.items(): given[k, b] += v
            a[f'{k[0]} {k[1]}'] = {b: v for b, v in sorted(c.items(), key=lambda t: -t[1]) if v}
        out.append(dict(ids=ids, aims=a))
    json.dump(out, open(O + 'deal.json', 'w'), indent=0); print(len(P), 'concepts', sum(N.values()), 'people', len(out), 'batches')
    for g in ('woman', 'man'): t = sum(v for (k, b), v in given.items() if k[1] == g); print(g, t, {b: f"{100 * sum(v for (k, y), v in given.items() if k[1] == g and y == b) / t:.1f}" for b in SH[g]})
    for x in RACES: print('  ', x, {g: {b: round(100 * v) for b, v in m[x, g].items()} for g in ('woman', 'man')})
S = 'You are the art director of a fantasy RPG about a mercenary company, its mercs and its thralls. The pictures of its events are planned; you choose only the body type of every person in them. Answer with JSON lines only.'
def types():
    t = open(DOC + 'body-types.md').read(); t = t[t.index('**How to choose one**'):t.index('Rules that stay in')]; return re.sub(r'\*\*Athletic is gone:.*', '', t)
R = '''The body types, eight for women and eight for men:

{types}
In your answer use these keys. Women: curvy, slender, voluptuous, thick, plump, toned, muscular, mature. Men: hunk, bara (Muscular), musclegut (Beefy), bear (Burly), chubby, lean, slender, mature.

For every person below choose the body that fits who they are and what they do in the story.
- What the story or the description says comes first: somebody strong lifts with a strong body, somebody frail or weak is slender, a fat man is chubby, somebody old or grey is mature.
- "must be" after a person is the event's own trigger: that body, always.
- After that, meet the aims at the end of the list, people by people. They come from the game's fixed shares and add up exactly to the persons in this list, so give each body away about as often as it says. A cook, an innkeeper or a farmer's wife is as readily curvy, slender or voluptuous as anybody: a job is no reason for a belly.
- Never mature: wolfkin and catfolk men. A crocodile man is bara, or now and then musclegut.
- Two main people in one picture have different bodies where the aims allow it.

One line a picture, in the same order: ["id","curvy","bara"], one body for each person in their order. Only where a person's description names a build that now is wrong ("the plump cook", now slender), add an object at the end with the description made right: ["id","slender",{"1":"the cook"}].

The pictures:
'''
def ask(n):
    p = O + f'b{n:03d}.json'; H = json.load(open(p)) if os.path.exists(p) else {}; d = json.load(open(O + 'deal.json'))[n]; P = ROWS
    for t in range(3):
        todo = [i for i in d['ids'] if i not in H]
        if not todo: return n, 0
        q = R.replace('{types}', types()) + '\n'.join(f"{i} | {P[i][2]} | " + '; '.join(f"{k}. {A.who_is(q[0], P[i][1].get('names') or {})} ({q[1]} {q[2]}{', crocodile' if q[4].startswith('crocodile') else ''}{', must be ' + must(i, P[i][1])[k - 1] if k - 1 in must(i, P[i][1]) else ''})" for k, q in enumerate(P[i][1]['people'], 1)) for i in todo) + '\n\nThe aims for this list:\n' + '\n'.join(f'{k}: ' + ', '.join(f'{b} {v}' for b, v in a.items()) for k, a in sorted(d['aims'].items()))
        for l in llm.ask(S, q, 'low', writes=False)[0].splitlines():
            try: x = json.loads(l.strip().rstrip(','))
            except Exception: continue
            if not (isinstance(x, list) and x and x[0] in todo): continue
            o = x.pop() if isinstance(x[-1], dict) else {}; Q = P[x[0]][1]['people']
            if len(x) - 1 == len(Q) and all(x[k + 1] == b for k, b in must(x[0], P[x[0]][1]).items()) and all(b in SH[q[2]] and not (b == 'mature' and q[2] == 'man' and q[1] in ('wolfkin', 'catfolk')) and not (q[4].startswith('crocodile') and b not in ('bara', 'musclegut')) for b, q in zip(x[1:], Q)): H[x[0]] = [x[1:], {k: v for k, v in o.items() if isinstance(v, str) and k.isdigit() and 0 < int(k) <= len(Q)}]
        json.dump(H, open(p, 'w'), ensure_ascii=False)
    return n, len([i for i in d['ids'] if i not in H])
def run(a, b):
    global ROWS; ROWS = rows(); t = time.time()
    with ThreadPoolExecutor(5) as ex:
        for n, left in ex.map(ask, range(a, min(b, len(json.load(open(O + 'deal.json')))))): print(n, 'left' if left else 'ok', left or '', round(time.time() - t), 's', flush=True)
def lead(r):  # which main person is {A}
    a = (r.get('names') or {}).get('A'); return next((k for k, q in enumerate(r['people']) if a and a in q[0] or '{A}' in q[0]), 0)
def must(i, r): return {lead(r): MUST[i]} if i in MUST and MUST[i] in SH[r['people'][lead(r)][2]] else {}
def got(): return {i: v for f in sorted(glob.glob(O + "b[0-9]*.json")) for i, v in json.load(open(f)).items()}  # b900: the last mends (Mature women without any sign of age; two men recast), they win
def count():
    P = rows(); H = got(); print(len(H), 'of', len(P), 'concepts; descriptions changed', sum(bool(v[1]) for v in H.values()))
    C = collections.defaultdict(collections.Counter); X = collections.defaultdict(collections.Counter)
    for i, (b, _) in H.items():
        if i in P:
            for q, y in zip(P[i][1]['people'], b): C[q[2]][y] += 1; X[q[1], q[2]][y] += 1
    for g, c in C.items(): t = sum(c.values()); print(g, t, ', '.join(f'{b} {100 * c[b] / t:.1f} ({s})' for b, s in SH[g].items()))
    for k in sorted(X): t = sum(X[k].values()); print('  ', *k, t, {b: round(100 * v / t) for b, v in X[k].most_common()})
def show(n, seed):
    P = rows(); H = got()
    for i in random.Random(int(seed)).sample(sorted(H), int(n)): print(i, '|', P[i][2], '|', '; '.join(f"{H[i][1].get(str(k), q[0])}, {q[1]} {q[2]}: {q[3]} -> {b}" for k, (q, b) in enumerate(zip(P[i][1]['people'], H[i][0]), 1)))
def apply():
    P = rows(); H = got(); assert not (set(P) - set(H)), len(set(P) - set(H)); W = collections.defaultdict(dict); n = 0; [W[f].__setitem__(i, H[i]) for i, (f, _, _) in P.items()]
    for f, ch in W.items():
        L = A.load(f)
        for r in L:
            if r['id'] in ch and len(r['people']) == len(ch[r['id']][0]):
                b, w = ch[r['id']]; n += 1
                for k, q in enumerate(r['people']): q[3] = b[k]; q[0] = w.get(str(k + 1), q[0])
        open(f, 'w').write('\n'.join(json.dumps(r, ensure_ascii=False) for r in L) + '\n')
    print(n, 'concepts written in', len(W), 'files')
if __name__ == '__main__': a = sys.argv; {'deal': deal, 'run': lambda: run(int(a[2]), int(a[3])), 'count': count, 'show': lambda: show(*a[2:4]), 'apply': apply}[a[1]]()
