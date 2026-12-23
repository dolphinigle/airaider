"""Reads the concepts of whole tables side by side, on text only, and has the weak ones rewritten.
  RUN=1 python3 -B check.py read [N] [table regex] [round]     code (near-doubles over all 18 tables) + Opus readers (alike in a table; sense) -> read/<round>/<table>.json
  RUN=1 python3 -B check.py fix [N] [table regex] [round]      new concepts for the flagged pictures -> fix/<round>-<table>.json"""
import collections, concurrent.futures as cf, glob, json, os, random, re, sys, table as T
from motif import stem, STOP
H = T.HERE; P = T.P; A = sys.argv; N = int(A[2]) if len(A) > 2 else 6; RX = A[3] if len(A) > 3 else ''; RD = A[4] if len(A) > 4 else '1'; POSES = [c for c in T.C if c != 'walk']
AIM = {'idle': 'who they are at a glance', 'sad': 'low spirits', 'leisure': 'a pleasure in a free hour', 'rest': 'worn out, hurt or asleep', 'talk': 'mid-sentence', 'angry': 'anger', 'surprised': 'a blow or a shock, clothes torn', 'celebrate': 'joy', 'work': 'at their job', 'blow': 'how they hit'}
END = '\n\nReply with one JSON object on ONE line for each one you name, and nothing else: {"id", "like": ["the ids it is like"], "why": "six words"}. If there are none, reply NONE.'
def people(t): K = T.concepts(); return {f'{t}/{i}': K[f'{t}/{i}'] for i in T.table(t)[0] if f'{t}/{i}' in K}
def rows(txt, ids):
    r = [json.loads(m.rstrip(',')) for m in re.findall(r'^\s*(\{.*\},?)\s*$', txt, re.M)]; assert r or 'NONE' in txt, txt[:120]; return [x for x in r if x.get('id') in ids]
def alike(t, c):
    D = {s.split('/')[1]: x[c] for s, x in people(t).items()}; ids = list(D); random.Random(c).shuffle(ids)
    q = f'Each line is a small picture of one of the {len(D)} people of one group in a fantasy game, all in the pose "{c}" ({AIM[c]}). Players collect these people and see them side by side. Find the pictures a player would call the same: the same movement with the same kind of thing and the same feel, so that they would say "I have seen this one". Different words for the same picture count; sharing only a common thing or only a mood does not. In each group keep the one with the most character and name the others.' + END
    return [dict(x, pose=c, kind='alike') for x in P.tries(lambda: rows(P.ask(q, '\n'.join(f'{i} | {D[i]}' for i in ids), effort='low', writes=False)[0], D), f'{t} {c}')]
def sense(t, k):
    D = people(t); ids = list(D)[k::4]; q = '''Each line is a person of a medieval-fantasy game (a medieval-to-musket world) and the ideas for eleven small pictures of them, each one still picture of this person, full body. The ideas are short on purpose, and odd, funny and exaggerated ones are welcome. Name only an idea that is truly wrong:
- it cannot be seen in one still picture;
- it makes no sense for this person or with what they carry, or two hands would have to do three things;
- a child is in it, or somebody bleeds or hurts themselves, or it is not safe for work;
- the thing in it is modern;
- the angry, sad, talk or celebrate picture shows some other mood than its own;
- the work picture does not show the job.
Most lines are fine.

Reply with one JSON object on ONE line for each one you name, and nothing else: {"id", "pose", "why": "six words"}. If there are none, reply NONE.'''
    m = '\n'.join(json.dumps({'id': s.split('/')[1], 'who': (r := T.get(s)[0])['twist'], 'carries': r['kit'], 'job': T.job(r), **{c: D[s][c] for c in T.C}}, ensure_ascii=False) for s in ids); own = {s.split('/')[1] for s in ids}
    return [dict(x, kind='sense') for x in P.tries(lambda: rows(P.ask(q, m, effort='low', writes=False)[0], own), f'{t} sense {k}') if x.get('pose') in T.C]
def doubles():
    """near-doubles in the whole game, by shared words: the later one of a pair is named"""
    K = T.concepts(); out = collections.defaultdict(list); words = lambda s: frozenset(stem(w) for w in re.findall('[a-z]+', s.lower()) if w not in STOP or w == 'fist')
    for c in POSES:
        ix = collections.defaultdict(list)
        for s in sorted(K, key=lambda s: hash_(s)):
            w = words(K[s][c]); seen = collections.Counter(o for x in w for o in ix[x]); hit = next((o for o, n in seen.most_common(8) if n >= 2 and n / len(w | WD[c, o]) >= .6), None) if seen else None
            if hit: out[s.split('/')[0]].append({'id': s.split('/')[1], 'like': [hit], 'why': 'nearly the same words: ' + K[hit][c], 'pose': c, 'kind': 'double'}); continue
            WD[c, s] = w; [ix[x].append(s) for x in w]
    return out
WD = {}
def hash_(s): import hashlib; return hashlib.md5(s.encode()).hexdigest()
def read():
    os.makedirs(f'{H}/read/{RD}', exist_ok=True); D = doubles(); print('near-doubles', sum(map(len, D.values()))); TT = [t for t in T.TABLES if re.search(RX, t) and not os.path.exists(f'{H}/read/{RD}/{t}.json')]
    with cf.ThreadPoolExecutor(N) as ex:
        J = {t: [ex.submit(alike, t, c) for c in POSES] + [ex.submit(sense, t, k) for k in range(4)] for t in TT}
        for t, fs in J.items():
            r = D.get(t, []) + [x for f in fs for x in f.result()]; seen = {}; [seen.setdefault((x['id'], x['pose']), x) for x in r]; json.dump(list(seen.values()), open(f'{H}/read/{RD}/{t}.json', 'w'), indent=1, ensure_ascii=False); print(t, collections.Counter(x['kind'] for x in seen.values()), flush=True)
    print('END read')
FIX = '''

THIS TIME most of their ideas are settled ("ideas"). Write new ones only for the pictures named in "again", with the reason: another person already does this, or it did not work. Each new idea is something nobody in "taken" does, and unlike this person's other ideas.'''
def fix():
    os.makedirs(H + '/fix', exist_ok=True); K = T.concepts(); L = []
    for t in T.TABLES:
        f = f'{H}/read/{RD}/{t}.json'
        if not re.search(RX, t) or not os.path.exists(f): continue
        W = collections.defaultdict(dict); [W[f"{t}/{x['id']}"].__setitem__(x['pose'], x['why']) for x in json.load(open(f))]; s = sorted(W); L += [(t, i, {k: W[k] for k in s[i:i + 10]}) for i in range(0, len(s), 10)]
    L = [z for z in L if not os.path.exists(f'{H}/fix/{RD}-{z[0]}-{z[1]:03}.json')]; print(len(L), 'batches to fix', flush=True)
    def one(z):
        t, i, W = z; ids = list(W); own = people(t); po = sorted({c for w in W.values() for c in w}, key=T.C.index); r = random.Random(f'{RD}{t}{i}')
        sys_ = T.HEAD + T.read('concept.md') + T.ideas(ids + [ids[0]] * int(RD)) + FIX + '\n\nTAKEN by others:' + ''.join(f'\n{c}: ' + '; '.join(own[s][c] for s in r.sample(list(own), min(110, len(own))) if s not in W) for c in po)
        m = '\n'.join(T.row(s, ideas={c: K[s][c] for c in T.C if c not in W[s]}, again={c: f'was "{K[s][c]}": {w}' for c, w in W[s].items()}) for s in ids) + '\n\nReply with one JSON object per character, in this order, each on ONE line: {"id", and only the pictures named in its "again"}.'
        def go():
            q = P.lastjson(P.ask(sys_, m, effort='low', writes=False)[0], len(ids)); assert [x['id'] for x in q] == ids, 'ids'; o = []
            for x in q: assert set(W[x['id']]) <= set(x), 'missing'; y = {**K[x['id']], **{c: x[c].strip() for c in W[x['id']]}}; b = T.check(y, T.C); assert not b, (x['id'], b); o.append(y)
            return o
        try: r2 = P.tries(go, f'fix {t} {i}')
        except SystemExit as e: print('GAVE UP', e, flush=True); return
        json.dump(r2, open(f'{H}/fix/{RD}-{t}-{i:03}.json', 'w'), indent=1, ensure_ascii=False)
    with cf.ThreadPoolExecutor(N) as ex: list(ex.map(one, L))
    print('END fix')
if __name__ == '__main__': {'read': read, 'fix': fix}[A[1]]()
